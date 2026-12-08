import { getUserProfile } from '@/lib/db';
import { getInstitutionInfo } from '@/lib/nirf';
import { geminiGenerate } from '@/lib/research';
import { authenticateRequest } from '@/lib/auth';

const POLITE_EMAIL = 'team@profmailer.app';

// Simple in-memory cache (query key -> { timestamp, data })
const discoveryCache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

const GLOBAL_COUNTRIES = [
  { code: 'IN', name: 'India', limit: 40 },
  { code: 'US', name: 'United States', limit: 35 },
  { code: 'GB', name: 'United Kingdom', limit: 20 },
  { code: 'CA', name: 'Canada', limit: 20 },
  { code: 'DE', name: 'Germany', limit: 15 },
  { code: 'CH', name: 'Switzerland', limit: 10 },
  { code: 'SG', name: 'Singapore', limit: 15 },
  { code: 'AU', name: 'Australia', limit: 15 },
];

function inferOrgType(inst, fallbackType = 'academic') {
  const name = inst?.display_name || '';
  const info = getInstitutionInfo(name);
  if (info.orgType && info.orgType !== 'academic') return info.orgType;
  const oaType = (inst?.type || '').toLowerCase();
  if (oaType === 'government' || oaType === 'facility' || oaType === 'nonprofit') return 'national_lab';
  if (oaType === 'company') return 'industry_rd';
  return info.orgType || fallbackType;
}

function matchesInstitutionFilter(orgType, institutionType) {
  if (!institutionType || institutionType === 'all') return true;
  // Premier research institutes (IISERs, NISER, IIST, TIFR, ISI, IACS, JNCASR, RRI, IMSc, NCBS)
  // belong in BOTH 'national_labs' (National R&D & Research Institutes) AND 'academic' (Academic Institutes)
  if (orgType === 'research_institute') {
    return institutionType === 'national_labs' || institutionType === 'academic';
  }
  if (institutionType === 'national_labs') return orgType === 'national_lab';
  if (institutionType === 'academic') return orgType === 'academic';
  if (institutionType === 'industry_rd') return orgType === 'industry_rd';
  return true;
}

function roleLabelForOrg(orgType, explicitRole = '') {
  if (explicitRole) return explicitRole;
  if (orgType === 'national_lab') return 'Scientist / Principal Investigator';
  if (orgType === 'research_institute') return 'Faculty / Principal Investigator';
  if (orgType === 'industry_rd') return 'Research Scientist';
  return 'Professor / Faculty';
}

function parseJsonArraySafe(text) {
  if (!text) return [];
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/) || text.match(/(\[[\s\S]*\])/);
  const candidate = (match ? match[1] : text).trim();
  // Strip trailing commas before ] or }
  const cleaned = candidate.replace(/,\s*([}\]])/g, '$1');
  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
  } catch {}

  // Fallback: recover individual well-formed JSON objects inside array
  const items = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escaped) { escaped = false; continue; }
    if (ch === '\\' && inString) { escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        try {
          items.push(JSON.parse(cleaned.slice(start, i + 1)));
        } catch {}
        start = -1;
      }
    }
  }
  return items;
}

/**
 * Gemini fallback/supplement for Indian Universities, IISERs/NISER/TIFR/ISI,
 * DRDO/ISRO/CSIR/BARC/DST/DBT/MoES/ICMR/ICAR National Labs, and Industry R&D.
 */
async function generateIndiaResearchers(field, targetDegree, institutionType = 'all') {
  try {
    let scopePrompt = '';
    if (institutionType === 'national_labs') {
      scopePrompt = `Focus EXCLUSIVELY on real, prominent Scientists, Professors, Group Directors, and Principal Investigators working in "${field}" across India's National R&D Organizations and Premier Research Institutes, including:
- Science & Autonomous Research Institutes: All IISERs (Pune, Kolkata, Mohali, Bhopal, Thiruvananthapuram, Tirupati, Berhampur), NISER Bhubaneswar, IIST, ISI, CMI, IACS Kolkata, TIFR (Mumbai, ICTS, NCRA, Hyderabad), JNCASR, RRI, IMSc, HRI, SINP, S. N. Bose Centre, Bose Institute, NCBS, inStem
- DRDO labs (ADE, LRDE, CAIR, CABS, SSPL, DMRL, DRDL, RCI, DLRL, GTRE, ARDE, HEMRL, NSTL, NPOL, MTRDC, DYSLs)
- ISRO centres (VSSC, SAC, URSC/ISAC, LPSC, NRSC, SDSC-SHAR, ISTRAC, IIRS, PRL, NARL, SCL)
- CSIR labs (CSIR-NAL, CSIR-CEERI, CSIR-NCL, CSIR-CSIO, CSIR-IGIB, CSIR-CCMB, CSIR-CDRI, CSIR-NPL, CSIR-NML, CSIR-IICT, CSIR-CMERI, CSIR-NIO, CSIR-NEERI, CSIR-IMTECH, CSIR-4PI)
- DAE / DST / DBT / MoES / ICMR / ICAR / MeitY Centres: BARC, IGCAR, RRCAT, VECC, IPR, ARCI, INST, ARIES, IIA, NII, NCCS, CDFD, THSTI, NBRC, IITM Pune, INCOIS, NIOT, AIIMS, ICMR-NIV, NIPER, ICAR-IARI, C-DAC, SAMEER, SETS`;
    } else if (institutionType === 'industry_rd') {
      scopePrompt = `Focus EXCLUSIVELY on real, active Principal Scientists and Research Leads working in "${field}" at Corporate / Industrial R&D Centres in India (such as Microsoft Research India, Google Research India, IBM Research India, TCS Research, Adobe Research India, NVIDIA Research, Qualcomm Research, Intel Labs, Bosch Center for AI, GE Research, Tata Steel R&D, Samsung Research).`;
    } else if (institutionType === 'academic') {
      scopePrompt = `Focus on real, prominent University Professors and Principal Investigators working in "${field}" across top NIRF-ranked Indian universities & science institutes: IISc Bangalore, IIT Madras, IIT Delhi, IIT Bombay, IIT Kanpur, IIT Kharagpur, IIT Roorkee, IIT Guwahati, IIT Hyderabad, NIT Trichy, IIIT Hyderabad, all IISERs (Pune, Kolkata, Mohali, Bhopal, Thiruvananthapuram, Tirupati, Berhampur), NISER, IIST, ISI, CMI, ICT Mumbai, BITS Pilani, Jadavpur University, University of Hyderabad.`;
    } else {
      scopePrompt = `Provide a well-balanced mix across India's full research ecosystem working in "${field}":
1. National R&D Labs & Agencies: DRDO labs (LRDE, ADE, CAIR, CABS, SSPL, DMRL, DRDL, RCI, GTRE), ISRO centres (VSSC, SAC, URSC, NRSC, LPSC, PRL), CSIR labs (NAL, CEERI, NCL, CSIO, IGIB, NPL), BARC, IGCAR, C-DAC, DST/DBT/MoES/ICMR/ICAR institutes (NII, THSTI, NBRC, IITM Pune, NIOT, AIIMS, NIPER).
2. Premier Science & Research Institutes: IISERs (Pune, Kolkata, Mohali, Bhopal, TVM, Tirupati, Berhampur), NISER, TIFR, JNCASR, RRI, IACS, ISI, CMI, IIST, IMSc, SINP, NCBS.
3. Top Academic Universities: IISc Bangalore, IITs (Madras, Delhi, Bombay, Kanpur, Kharagpur, Hyderabad), NIT Trichy, IIIT Hyderabad, BITS Pilani.`;
    }

    const prompt = `Identify 25 real, prominent researchers (professors, scientists, or principal investigators) working actively in "${field}" in India.
${scopePrompt}

Return an array in this EXACT JSON format:
[
  {
    "name": "Full Name with title (e.g. Dr. ... or Prof. ...)",
    "role": "e.g. Scientist 'G' / Division Head, Principal Scientist, or Professor",
    "university": "Official Organization / Lab / University Name (e.g. DRDO - LRDE Bengaluru, ISRO - VSSC Thiruvananthapuram, CSIR-NAL, IIT Madras)",
    "department": "Specific Research Division, Centre, or Department",
    "research_focus": "Short summary of their exact research focus in ${field}",
    "publication_venue": "Top Journal / Conference / Technical Area",
    "match_reason": "Specific reason why this lab/division is a strong fit for a ${targetDegree} student"
  }
]
Only return valid JSON inside a \`\`\`json markdown block.`;

    const text = await geminiGenerate(prompt, 'You are an academic and R&D career advisor. Only identify real researchers, scientists, and professors at genuine institutions. Output strictly valid JSON only.');
    const list = parseJsonArraySafe(text);
    if (!list.length) return [];
    return list.map((p, idx) => {
      const info = getInstitutionInfo(p.university);
      const orgType = info.orgType || 'academic';
      return {
        id: `fb-in-${idx}`,
        name: p.name,
        role: roleLabelForOrg(orgType, p.role),
        university: p.university,
        country: 'India',
        country_code: 'IN',
        org_type: orgType,
        nirf_rank: info.rank,
        nirf_label: info.label,
        is_ranked: info.isRanked,
        department: p.department || `${field} Division`,
        research_focus: p.research_focus,
        publication_year: 2025,
        publication_venue: p.publication_venue || 'Peer-Reviewed Journal / Technical Division',
        doi: null,
        profile_url: null,
        email: null,
        email_source: null,
        match_reason: p.match_reason || `Active researcher in ${field} at ${p.university}.`
      };
    });
  } catch (e) {
    console.error('India researcher generation error:', e);
    return [];
  }
}

/**
 * Gemini supplement when querying Global non-academic labs (NASA, CERN, Max Planck, CNRS, NIST, etc.)
 */
async function generateGlobalNationalLabResearchers(field, targetDegree, targetRegions) {
  try {
    const regionStr = targetRegions.map(r => r.name).join(', ');
    const prompt = `Identify 20 real, prominent Research Scientists and Principal Investigators working in "${field}" at major government, space, defence, and national research laboratories across: ${regionStr} (for example NASA/JPL, NIST, Sandia/Argonne/Oak Ridge, CERN, Max Planck, Fraunhofer, CNRS, ETH/EMPA, A*STAR, CSIRO, DRDO, ISRO, CSIR, BARC).

Return an array in this EXACT JSON format:
[
  {
    "name": "Full Name with title",
    "role": "Research Scientist / Principal Investigator",
    "university": "Official Research Lab / Agency Name",
    "country": "Country Name (must match one of: ${regionStr})",
    "department": "Division / Lab Group",
    "research_focus": "Specific focus in ${field}",
    "publication_venue": "Conference / Journal / Lab Program",
    "match_reason": "Why this lab fits a ${targetDegree} applicant"
  }
]
Only return valid JSON inside a \`\`\`json markdown block.`;

    const text = await geminiGenerate(prompt, 'You are an international research advisor. Only cite real scientists and real national research laboratories. Output strictly valid JSON only.');
    const list = parseJsonArraySafe(text);
    if (!list.length) return [];
    return list.map((p, idx) => {
      const info = getInstitutionInfo(p.university);
      return {
        id: `fb-gl-${idx}`,
        name: p.name,
        role: p.role || 'Research Scientist / PI',
        university: p.university,
        country: p.country || 'United States',
        country_code: p.country === 'India' ? 'IN' : 'GL',
        org_type: 'national_lab',
        nirf_rank: p.country === 'India' ? info.rank : 10,
        nirf_label: p.country === 'India' ? info.label : 'National R&D Lab',
        is_ranked: true,
        department: p.department || `${field} Research Group`,
        research_focus: p.research_focus,
        publication_year: 2025,
        publication_venue: p.publication_venue || 'Research Division / Leading Journal',
        doi: null,
        profile_url: null,
        email: null,
        email_source: null,
        match_reason: p.match_reason || `Active researcher in ${field} at ${p.university}.`
      };
    });
  } catch (e) {
    console.warn('Global national lab generation error:', e.message);
    return [];
  }
}

export async function POST(request) {
  try {
    const user = await authenticateRequest(request);
    const userId = user ? user.id : '1';
    const body = await request.json();
    let {
      field,
      region = 'India',
      targetDegree = 'Research Internship',
      institutionType = 'all',
      applicantBackground = ''
    } = body;

    if (!field || !field.trim()) {
      const profile = await getUserProfile(userId);
      field = profile?.research_interests || profile?.skills || 'Artificial Intelligence';
      if (!applicantBackground) {
        applicantBackground = [profile?.education, profile?.projects, profile?.background].filter(Boolean).join('. ');
      }
    }

    const cleanedField = field.replace(/[^\w\s-]/g, ' ').trim();
    const cacheKey = `${cleanedField.toLowerCase()}_${region.toLowerCase()}_${targetDegree.toLowerCase()}_${institutionType.toLowerCase()}`;

    const cached = discoveryCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return Response.json(cached.data);
    }

    const profMap = new Map();

    if (region === 'India') {
      const openAlexQueries = [];

      if (institutionType === 'national_labs') {
        openAlexQueries.push(
          `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField + ' DRDO ISRO CSIR BARC TIFR IISER NISER IACS JNCASR CDAC ICMR')}&filter=institutions.country_code:IN&sort=publication_year:desc&per_page=50&mailto=${POLITE_EMAIL}`,
          `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField)}&filter=institutions.country_code:IN,institutions.type:government|facility|nonprofit&sort=publication_year:desc&per_page=50&mailto=${POLITE_EMAIL}`
        );
      } else if (institutionType === 'industry_rd') {
        openAlexQueries.push(
          `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField)}&filter=institutions.country_code:IN,institutions.type:company&sort=publication_year:desc&per_page=50&mailto=${POLITE_EMAIL}`
        );
      } else if (institutionType === 'academic') {
        openAlexQueries.push(
          `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField)}&filter=institutions.country_code:IN,institutions.type:education&sort=publication_year:desc&per_page=60&mailto=${POLITE_EMAIL}`
        );
      } else {
        // 'all': query both broad Indian research AND specifically government/facility R&D labs in parallel
        openAlexQueries.push(
          `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField)}&filter=institutions.country_code:IN&sort=publication_year:desc&per_page=45&mailto=${POLITE_EMAIL}`,
          `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField)}&filter=institutions.country_code:IN,institutions.type:government|facility|nonprofit&sort=publication_year:desc&per_page=35&mailto=${POLITE_EMAIL}`
        );
      }

      const oaSettled = await Promise.allSettled(
        openAlexQueries.map(async (url) => {
          const res = await fetch(url, {
            headers: { 'User-Agent': 'ProfMailer/1.0 (https://profmailer.app; mailto:team@profmailer.app)' },
            signal: AbortSignal.timeout(5500)
          });
          if (!res.ok) return [];
          const data = await res.json();
          return data.results || [];
        })
      );

      for (const item of oaSettled) {
        if (item.status !== 'fulfilled') continue;
        for (const work of item.value) {
          const topicField = work.primary_topic?.field?.display_name || work.primary_topic?.subfield?.display_name || `${field} Research`;
          for (const auth of work.authorships || []) {
            const a = auth.author;
            const inst = auth.institutions?.[0];
            if (a?.display_name && inst?.display_name && inst.country_code === 'IN' && !profMap.has(a.id)) {
              const orgType = inferOrgType(inst);
              if (!matchesInstitutionFilter(orgType, institutionType)) continue;
              const info = getInstitutionInfo(inst.display_name);
              profMap.set(a.id, {
                id: a.id,
                name: a.display_name,
                role: roleLabelForOrg(orgType),
                university: inst.display_name,
                country: 'India',
                country_code: 'IN',
                org_type: orgType,
                nirf_rank: info.rank,
                nirf_label: info.label,
                is_ranked: info.isRanked,
                department: topicField,
                research_focus: work.title,
                publication_year: work.publication_year,
                publication_venue: work.primary_location?.source?.display_name || 'Journal / Conference / Technical Report',
                doi: work.doi,
                profile_url: null,
                email: null,
                email_source: null,
                match_reason: `Active contributor on "${work.title}" (${work.publication_year}) in ${topicField}.`
              });
            }
          }
        }
      }

      // Ensure rich coverage including DRDO/ISRO/CSIR/BARC scientists & academic faculty
      const hasNationalLabs = Array.from(profMap.values()).some(p => p.org_type === 'national_lab');
      if (profMap.size < 25 || ((institutionType === 'all' || institutionType === 'national_labs') && !hasNationalLabs)) {
        try {
          const fallbacks = await generateIndiaResearchers(cleanedField, targetDegree, institutionType);
          for (const fb of fallbacks) {
            if (!profMap.has(fb.name) && matchesInstitutionFilter(fb.org_type, institutionType)) {
              profMap.set(fb.name, fb);
            }
          }
        } catch (e) {
          console.warn('India researcher supplement error:', e.message);
        }
      }

      const professors = Array.from(profMap.values()).sort((a, b) => a.nirf_rank - b.nirf_rank);

      const responsePayload = {
        success: true,
        field,
        region: 'India',
        institutionType,
        count: professors.length,
        professors,
        countsByCountry: { India: professors.length }
      };

      if (professors.length > 0) {
        discoveryCache.set(cacheKey, { timestamp: Date.now(), data: responsePayload });
      }
      return Response.json(responsePayload);

    } else {
      // GLOBAL DISCOVERY
      const targetCountries = region && region !== 'Global'
        ? GLOBAL_COUNTRIES.filter(c => {
            if (region === 'Europe') return ['GB', 'DE', 'CH'].includes(c.code);
            if (region === 'Asia') return ['SG', 'IN'].includes(c.code);
            return c.name.toLowerCase() === region.toLowerCase();
          })
        : GLOBAL_COUNTRIES;

      const countriesToQuery = targetCountries.length ? targetCountries : GLOBAL_COUNTRIES;
      const oaTypeFilter =
        institutionType === 'national_labs' ? ',institutions.type:government|facility|nonprofit' :
        institutionType === 'industry_rd' ? ',institutions.type:company' :
        institutionType === 'academic' ? ',institutions.type:education' : '';

      const fetchPromises = countriesToQuery.map(async (c) => {
        try {
          const url = `https://api.openalex.org/works?search=${encodeURIComponent(cleanedField)}&filter=institutions.country_code:${c.code}${oaTypeFilter}&sort=publication_year:desc&per_page=25&mailto=${POLITE_EMAIL}`;
          const res = await fetch(url, {
            headers: { 'User-Agent': 'ProfMailer/1.0 (https://profmailer.app; mailto:team@profmailer.app)' },
            signal: AbortSignal.timeout(5500)
          });
          if (!res.ok) return [];
          const data = await res.json();
          const countryProfs = [];
          const seen = new Set();

          for (const work of data.results || []) {
            const topicField = work.primary_topic?.field?.display_name || work.primary_topic?.subfield?.display_name || `${field} Research`;
            for (const auth of work.authorships || []) {
              const a = auth.author;
              const inst = auth.institutions?.[0];
              if (a?.display_name && inst?.display_name && !seen.has(a.id)) {
                const orgType = inferOrgType(inst, institutionType === 'national_labs' ? 'national_lab' : 'academic');
                if (!matchesInstitutionFilter(orgType, institutionType)) continue;
                seen.add(a.id);
                const info = c.code === 'IN' ? getInstitutionInfo(inst.display_name) : null;
                countryProfs.push({
                  id: a.id,
                  name: a.display_name,
                  role: roleLabelForOrg(orgType),
                  university: inst.display_name,
                  country: c.name,
                  country_code: c.code,
                  org_type: orgType,
                  nirf_rank: info ? info.rank : 999,
                  nirf_label: info ? info.label : (orgType === 'national_lab' ? 'National R&D Lab' : orgType === 'industry_rd' ? 'Industry R&D' : null),
                  department: topicField,
                  research_focus: work.title,
                  publication_year: work.publication_year,
                  publication_venue: work.primary_location?.source?.display_name || 'Leading Venue',
                  doi: work.doi,
                  profile_url: null,
                  email: null,
                  email_source: null,
                  match_reason: `Published "${work.title}" (${work.publication_year}), aligning with ${field} research goals.`
                });
                if (countryProfs.length >= c.limit) break;
              }
            }
            if (countryProfs.length >= c.limit) break;
          }
          return countryProfs;
        } catch (e) {
          console.warn(`Discovery failed for ${c.name}:`, e.message);
          return [];
        }
      });

      const settled = await Promise.allSettled(fetchPromises);
      const allProfessors = settled
        .filter(s => s.status === 'fulfilled' && Array.isArray(s.value))
        .flatMap(s => s.value);

      if (allProfessors.length < 15) {
        if (institutionType === 'national_labs') {
          const glLabs = await generateGlobalNationalLabResearchers(cleanedField, targetDegree, countriesToQuery);
          for (const g of glLabs) {
            if (!allProfessors.some(p => p.name === g.name)) allProfessors.push(g);
          }
        } else {
          const inFallbacks = await generateIndiaResearchers(cleanedField, targetDegree, institutionType);
          for (const fb of inFallbacks) {
            if (!allProfessors.some(p => p.name === fb.name)) allProfessors.push(fb);
          }
        }
      }

      const countryOrder = ['India', 'United States', 'United Kingdom', 'Canada', 'Germany', 'Switzerland', 'Singapore', 'Australia'];
      allProfessors.sort((a, b) => {
        const countryIdxA = countryOrder.indexOf(a.country);
        const countryIdxB = countryOrder.indexOf(b.country);
        if (countryIdxA !== countryIdxB) {
          return (countryIdxA === -1 ? 99 : countryIdxA) - (countryIdxB === -1 ? 99 : countryIdxB);
        }
        if (a.country === 'India' && b.country === 'India') {
          return a.nirf_rank - b.nirf_rank;
        }
        return (b.publication_year || 0) - (a.publication_year || 0);
      });

      const countsByCountry = {};
      for (const p of allProfessors) {
        countsByCountry[p.country] = (countsByCountry[p.country] || 0) + 1;
      }

      const responsePayload = {
        success: true,
        field,
        region,
        institutionType,
        count: allProfessors.length,
        professors: allProfessors,
        countsByCountry
      };

      if (allProfessors.length > 0) {
        discoveryCache.set(cacheKey, { timestamp: Date.now(), data: responsePayload });
      }
      return Response.json(responsePayload);
    }

  } catch (error) {
    console.error('Discover professors error:', error);
    return Response.json(
      { error: error.message || 'Failed to discover researchers' },
      { status: 500 }
    );
  }
}
