/**
 * Institutional Rankings & Research Ecosystem Recognition Dictionary (India + Global)
 * Covers:
 * 1. NIRF-ranked Engineering, Science & Research Universities in India
 * 2. Premier Research Institutes & Science Institutes of National Importance:
 *    All 7 IISERs, NISER, UM-DAE CEBS, IIST, ISI, CMI, IACS, ICT Mumbai, DIAT, TIFR, JNCASR, RRI, IMSc, HRI, SINP, etc.
 * 3. National R&D Agencies & Labs:
 *    DRDO (all labs + DYSLs), ISRO/DOS, CSIR (37 labs), DAE (BARC, IGCAR, RRCAT, VECC, IPR),
 *    DST, DBT, MoES, ICMR, AIIMS/NIPER, ICAR, MeitY (C-DAC, SAMEER, SETS)
 * 4. Industrial / Corporate Research Labs
 */
const NIRF_MAPPING = [
  { match: /iit\s+madras|indian\s+institute\s+of\s+technology\s+madras/i, rank: 1, name: 'IIT Madras' },
  { match: /iisc|indian\s+institute\s+of\s+science\b/i, rank: 2, name: 'IISc Bangalore' },
  { match: /iit\s+delhi|indian\s+institute\s+of\s+technology\s+delhi/i, rank: 3, name: 'IIT Delhi' },
  { match: /iit\s+bombay|indian\s+institute\s+of\s+technology\s+bombay/i, rank: 4, name: 'IIT Bombay' },
  { match: /iit\s+kanpur|indian\s+institute\s+of\s+technology\s+kanpur/i, rank: 5, name: 'IIT Kanpur' },
  { match: /iit\s+kharagpur|indian\s+institute\s+of\s+technology\s+kharagpur/i, rank: 6, name: 'IIT Kharagpur' },
  { match: /iit\s+roorkee|indian\s+institute\s+of\s+technology\s+roorkee/i, rank: 7, name: 'IIT Roorkee' },
  { match: /iit\s+guwahati|indian\s+institute\s+of\s+technology\s+guwahati/i, rank: 8, name: 'IIT Guwahati' },
  { match: /iit\s+hyderabad|indian\s+institute\s+of\s+technology\s+hyderabad/i, rank: 9, name: 'IIT Hyderabad' },
  { match: /nit\s+trichy|nit\s+tiruchirappalli|national\s+institute\s+of\s+technology\s+tiruchirappalli/i, rank: 10, name: 'NIT Trichy' },
  { match: /iit\s+bhu|iit\s+\(bhu\)|banaras\s+hindu\s+university.*technology/i, rank: 11, name: 'IIT (BHU) Varanasi' },
  { match: /iit\s+indore|indian\s+institute\s+of\s+technology\s+indore/i, rank: 12, name: 'IIT Indore' },
  { match: /bits\s+pilani|birla\s+institute\s+of\s+technology\s+and\s+science/i, rank: 13, name: 'BITS Pilani' },
  { match: /iiit\s+hyderabad|international\s+institute\s+of\s+information\s+technology.*hyderabad/i, rank: 14, name: 'IIIT Hyderabad' },
  { match: /nit\s+rourkela|national\s+institute\s+of\s+technology\s+rourkela/i, rank: 15, name: 'NIT Rourkela' },
  { match: /nit\s+surathkal|nitk|national\s+institute\s+of\s+technology\s+karnataka/i, rank: 16, name: 'NIT Surathkal' },
  { match: /iit\s+gandhinagar|indian\s+institute\s+of\s+technology\s+gandhinagar/i, rank: 17, name: 'IIT Gandhinagar' },
  { match: /iit\s+ropar|indian\s+institute\s+of\s+technology\s+ropar/i, rank: 18, name: 'IIT Ropar' },
  { match: /iit\s+patna|indian\s+institute\s+of\s+technology\s+patna/i, rank: 19, name: 'IIT Patna' },
  { match: /nit\s+calicut|national\s+institute\s+of\s+technology\s+calicut/i, rank: 20, name: 'NIT Calicut' },
  { match: /iit\s+jodhpur|indian\s+institute\s+of\s+technology\s+jodhpur/i, rank: 21, name: 'IIT Jodhpur' },
  { match: /iiit\s+bangalore|international\s+institute\s+of\s+information\s+technology.*bangalore/i, rank: 22, name: 'IIIT Bangalore' },
  { match: /iit\s+mandi|indian\s+institute\s+of\s+technology\s+mandi/i, rank: 23, name: 'IIT Mandi' },
  { match: /nit\s+warangal|national\s+institute\s+of\s+technology\s+warangal/i, rank: 24, name: 'NIT Warangal' },
  { match: /delhi\s+technological\s+university|\bdtu\b/i, rank: 25, name: 'Delhi Technological University (DTU)' },
  { match: /iit\s+bhubaneswar|indian\s+institute\s+of\s+technology\s+bhubaneswar/i, rank: 26, name: 'IIT Bhubaneswar' },
  { match: /iit\s+tirupati|indian\s+institute\s+of\s+technology\s+tirupati/i, rank: 27, name: 'IIT Tirupati' },
  { match: /iit\s+palakkad|indian\s+institute\s+of\s+technology\s+palakkad/i, rank: 28, name: 'IIT Palakkad' },
  { match: /nit\s+silchar|national\s+institute\s+of\s+technology\s+silchar/i, rank: 29, name: 'NIT Silchar' },
  { match: /nit\s+durgapur|national\s+institute\s+of\s+technology\s+durgapur/i, rank: 30, name: 'NIT Durgapur' },
  { match: /jadavpur\s+university/i, rank: 31, name: 'Jadavpur University' },
  { match: /vnit\s+nagpur|visvesvaraya\s+national\s+institute\s+of\s+technology/i, rank: 32, name: 'VNIT Nagpur' },
  { match: /mnit\s+jaipur|malaviya\s+national\s+institute\s+of\s+technology/i, rank: 33, name: 'MNIT Jaipur' },
  { match: /iiest\s+shibpur|indian\s+institute\s+of\s+engineering\s+science\s+and\s+technology/i, rank: 34, name: 'IIEST Shibpur' },
  { match: /mnnit\s+allahabad|motilal\s+nehru\s+national\s+institute\s+of\s+technology/i, rank: 35, name: 'MNNIT Allahabad' },
  { match: /coep|college\s+of\s+engineering\s+pune/i, rank: 36, name: 'COEP Technological University' },
  { match: /thapar\s+institute/i, rank: 37, name: 'Thapar Institute of Engineering' },
  { match: /psg\s+college/i, rank: 38, name: 'PSG College of Technology' },
  { match: /amrita\s+vishwa\s+vidyapeetham/i, rank: 39, name: 'Amrita Vishwa Vidyapeetham' },
  { match: /manit\s+bhopal|maulana\s+azad\s+national\s+institute\s+of\s+technology/i, rank: 40, name: 'MANIT Bhopal' },
  { match: /nit\s+kurukshetra|national\s+institute\s+of\s+technology\s+kurukshetra/i, rank: 41, name: 'NIT Kurukshetra' },
  { match: /iiit\s+allahabad|indian\s+institute\s+of\s+information\s+technology.*allahabad/i, rank: 42, name: 'IIIT Allahabad' },
  { match: /srm\s+institute/i, rank: 43, name: 'SRM Institute of Science and Technology' },
  { match: /aligarh\s+muslim\s+university|\bamu\b/i, rank: 44, name: 'Aligarh Muslim University (AMU)' },
  { match: /manipal\s+institute|mahe/i, rank: 45, name: 'Manipal Institute of Technology' },
  { match: /jamia\s+millia\s+islamia/i, rank: 46, name: 'Jamia Millia Islamia' },
  { match: /\bjnu\b|jawaharlal\s+nehru\s+university/i, rank: 47, name: 'Jawaharlal Nehru University' },
  { match: /banaras\s+hindu\s+university|\bbhu\b/i, rank: 48, name: 'Banaras Hindu University' },
  { match: /anna\s+university/i, rank: 49, name: 'Anna University' },
  { match: /nit\s+jalandhar|dr\s+b\s+r\s+ambedkar\s+national\s+institute/i, rank: 50, name: 'NIT Jalandhar' },
  { match: /iiit\s+delhi|indraprastha\s+institute\s+of\s+information\s+technology/i, rank: 52, name: 'IIIT Delhi' },
  { match: /university\s+of\s+hyderabad|\buoh\b/i, rank: 53, name: 'University of Hyderabad' },
  { match: /university\s+of\s+delhi|\bdelhi\s+university\b/i, rank: 54, name: 'University of Delhi' },
  { match: /\bvit\b|vellore\s+institute\s+of\s+technology/i, rank: 55, name: 'Vellore Institute of Technology (VIT)' },
];

/**
 * Premier Research Institutes (grant degrees / train students + pure fundamental/applied research)
 * Matched in BOTH 'academic' and 'national_labs' filters.
 */
const RESEARCH_INSTITUTES = [
  // All 7 IISERs
  { match: /iiser\s+pune|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+pune/i, rank: 5, label: 'IISER Pune · National Science' },
  { match: /iiser\s+kolkata|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+kolkata/i, rank: 6, label: 'IISER Kolkata · National Science' },
  { match: /iiser\s+mohali|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+mohali/i, rank: 8, label: 'IISER Mohali · National Science' },
  { match: /iiser\s+bhopal|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+bhopal/i, rank: 9, label: 'IISER Bhopal · National Science' },
  { match: /iiser\s+(thiruvananthapuram|tvm)|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+thiruvananthapuram/i, rank: 10, label: 'IISER TVM · National Science' },
  { match: /iiser\s+tirupati|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+tirupati/i, rank: 12, label: 'IISER Tirupati · National Science' },
  { match: /iiser\s+berhampur|indian\s+institute\s+of\s+science\s+education\s+and\s+research\s+berhampur/i, rank: 14, label: 'IISER Berhampur · National Science' },
  { match: /\biiser\b|indian\s+institute\s+of\s+science\s+education\s+and\s+research/i, rank: 10, label: 'IISER · National Science' },

  // NISER, CEBS, IIST, ISI, CMI, IACS, ICT, DIAT, AcSIR
  { match: /\bniser\b|national\s+institute\s+of\s+science\s+education\s+and\s+research/i, rank: 8, label: 'NISER · DAE Science Institute' },
  { match: /\bcebs\b|centre\s+for\s+excellence\s+in\s+basic\s+sciences/i, rank: 14, label: 'UM-DAE CEBS · Basic Sciences' },
  { match: /\biist\b|indian\s+institute\s+of\s+space\s+science\s+and\s+technology/i, rank: 9, label: 'IIST · Space Research' },
  { match: /indian\s+statistical\s+institute|\bisi\s+(kolkata|delhi|bangalore|bengaluru|chennai|tezpur)\b/i, rank: 6, label: 'ISI · National Research' },
  { match: /chennai\s+mathematical\s+institute|\bcmi\b/i, rank: 10, label: 'CMI · Math & CS Research' },
  { match: /\biacs\b|indian\s+association\s+for\s+the\s+cultivation\s+of\s+science/i, rank: 7, label: 'IACS · DST Research Institute' },
  { match: /institute\s+of\s+chemical\s+technology|\bict\s+mumbai\b/i, rank: 11, label: 'ICT Mumbai · Chemical Research' },
  { match: /\bdiat\b|defence\s+institute\s+of\s+advanced\s+technology/i, rank: 14, label: 'DIAT · Defence Research' },
  { match: /\bacsir\b|academy\s+of\s+scientific\s+and\s+innovative\s+research/i, rank: 10, label: 'AcSIR · CSIR Research' },

  // DAE & DST Autonomous Research Institutes with academic/PhD programmes
  { match: /\btifr\b|tata\s+institute\s+of\s+fundamental\s+research|\bicts\b|international\s+centre\s+for\s+theoretical\s+sciences|\bncra\b|national\s+centre\s+for\s+radio\s+astrophysics|\bhbcse\b/i, rank: 3, label: 'TIFR · National Research' },
  { match: /\bjncasr\b|jawaharlal\s+nehru\s+centre\s+for\s+advanced\s+scientific/i, rank: 5, label: 'JNCASR · DST Research' },
  { match: /\brri\b|raman\s+research\s+institute/i, rank: 6, label: 'RRI · DST Research' },
  { match: /\bimsc\b|institute\s+of\s+mathematical\s+sciences/i, rank: 6, label: 'IMSc · DAE Research' },
  { match: /\bhri\b|harish-chandra\s+research\s+institute/i, rank: 8, label: 'HRI · DAE Research' },
  { match: /\bsinp\b|saha\s+institute\s+of\s+nuclear\s+physics/i, rank: 7, label: 'SINP · DAE Research' },
  { match: /s\.?\s*n\.?\s*bose\s+national|\bsnbncbs\b|bose\s+institute/i, rank: 9, label: 'DST National Research' },
  { match: /\bncbs\b|national\s+centre\s+for\s+biological\s+sciences|\binstem\b/i, rank: 5, label: 'NCBS · Life Sciences' },
  { match: /\biiit\s+nava\s+raipur|\brgupt|\biipe\b/i, rank: 40, label: 'National Technical Institute' },
];

/**
 * National R&D Agencies & Government Laboratories (DRDO, ISRO, CSIR, BARC/DAE, DST, DBT, MoES, ICMR, ICAR, MeitY)
 */
const NATIONAL_LAB_PATTERNS = [
  // DRDO Labs + DYSLs
  {
    match: /\bdrdo\b|defence\s+research\s+and\s+development|aeronautical\s+development\s+(establishment|agency)|electronics\s+and\s+radar\s+development|centre\s+for\s+artificial\s+intelligence\s+and\s+robotics|centre\s+for\s+airborne\s+systems|defence\s+(electronics|metallurgical|research|bioengineering|food|terrain|avionics).*laboratory|solid\s+state\s+physics\s+laboratory|gas\s+turbine\s+research\s+establishment|research\s+centre\s+imarat|drdo\s+young\s+scientist|\b(lrde|cair|cabs|sspl|dmrl|drdl|dlrl|gtre|cvrde|arde|hemrl|nstl|npol|mtrdc|lastec|tbrl|ade|ada|dare|dfrl|drde|dysl|dgre|vrde|debel|inmas|dipas|deal|dtrl|pxe)\b/i,
    rank: 3,
    label: 'DRDO · National R&D',
    orgType: 'national_lab',
  },
  // ISRO & DOS Centres
  {
    match: /\bisro\b|indian\s+space\s+research|vikram\s+sarabhai\s+space\s+centre|space\s+applications\s+centre|u\s*r\s*rao\s+satellite|liquid\s+propulsion\s+systems|satish\s+dhawan\s+space|national\s+remote\s+sensing\s+centre|physical\s+research\s+laboratory|semi-conductor\s+laboratory|national\s+atmospheric\s+research\s+laboratory|laboratory\s+for\s+electro-optics|human\s+space\s+flight\s+centre|\b(vssc|ursc|isac|lpsc|nrsc|istrac|iirs|sdsc|narl|adrin|prl|hsfc|leos|iprc|mcf|nesac)\b/i,
    rank: 3,
    label: 'ISRO · Space R&D',
    orgType: 'national_lab',
  },
  // CSIR Labs
  {
    match: /\bcsir\b|council\s+of\s+scientific\s+and\s+industrial|national\s+aerospace\s+laboratories|national\s+chemical\s+laboratory|national\s+physical\s+laboratory|central\s+electronics\s+engineering\s+research|central\s+scientific\s+instruments|institute\s+of\s+genomics\s+and\s+integrative|centre\s+for\s+cellular\s+and\s+molecular\s+biology|central\s+drug\s+research|indian\s+institute\s+of\s+chemical\s+technology|national\s+institute\s+of\s+oceanography|\bcsir-[a-z0-9]+\b|\b(ceeri|igib|ccmb|cdri|nml|npl|iict|clri|cmeri|cftri|cecri|neeri|imtech|ihbt|niist|iicb|iitr|nbri|cbri|crri|csmcri|cimfr|immt|ampri|iiim|cimap|neist|cgcri|serc|4pi)\b/i,
    rank: 5,
    label: 'CSIR · National Lab',
    orgType: 'national_lab',
  },
  // DAE Labs
  {
    match: /\bbarc\b|bhabha\s+atomic\s+research|\bigcar\b|indira\s+gandhi\s+centre\s+for\s+atomic|\brrcat\b|raja\s+ramanna\s+centre|\bvecc\b|variable\s+energy\s+cyclotron|department\s+of\s+atomic\s+energy|institute\s+for\s+plasma\s+research|institute\s+of\s+physics\s+bhubaneswar|\b(iopb|ipr)\b/i,
    rank: 4,
    label: 'DAE · National Lab',
    orgType: 'national_lab',
  },
  // DST Labs & Observatories
  {
    match: /\barci\b|international\s+advanced\s+research\s+centre\s+for\s+powder|\binst\s+(mohali|nano)|institute\s+of\s+nano\s+science|\bcens\b|centre\s+for\s+nano\s+and\s+soft|\baries\b|aryabhatta\s+research\s+institute|indian\s+institute\s+of\s+astrophysics|\biia\s+(bengaluru|bangalore)|\biig\s+(mumbai|navi\s+mumbai)|indian\s+institute\s+of\s+geomagnetism|\bwihg\b|wadia\s+institute|birbal\s+sahni\s+institute|\bbsip\b|agharkar\s+research\s+institute|\biasst\b|\bsctimst\b|sree\s+chitra\s+tirunal/i,
    rank: 7,
    label: 'DST · National Lab',
    orgType: 'national_lab',
  },
  // DBT Life Sciences & Biotech Labs
  {
    match: /\bnii\s+(new\s+delhi|delhi|immunology)|national\s+institute\s+of\s+immunology|\bnccs\b|national\s+centre\s+for\s+cell\s+science|\bcdfd\b|centre\s+for\s+dna\s+fingerprinting|\bthsti\b|translational\s+health\s+science|\brcb\s+(faridabad|biotech)|regional\s+centre\s+for\s+biotechnology|\bnbrc\b|national\s+brain\s+research|\bils\s+(bhubaneswar|life)|institute\s+of\s+life\s+sciences|\bnipgr\b|\bniab\b|\bnabi\b|\bciab\b|\bibsd\b/i,
    rank: 7,
    label: 'DBT · National Bio Lab',
    orgType: 'national_lab',
  },
  // MoES (Earth, Ocean, Weather & Polar Sciences)
  {
    match: /\biitm\s+pune\b|indian\s+institute\s+of\s+tropical\s+meteorology|\bincois\b|\bncpor\b|national\s+centre\s+for\s+polar|\bniot\b|national\s+institute\s+of\s+ocean\s+technology|\bncess\b|\bncmrwf\b/i,
    rank: 8,
    label: 'MoES · Earth & Ocean R&D',
    orgType: 'national_lab',
  },
  // ICMR, AIIMS, NIPER, ICAR (Medical, Pharma & Agricultural Research)
  {
    match: /\bicmr\b|indian\s+council\s+of\s+medical\s+research|national\s+institute\s+of\s+virology|\bniv\s+pune\b|\bniper\b|national\s+institute\s+of\s+pharmaceutical|\baiims\b|all\s+india\s+institute\s+of\s+medical|\bpgimer\b|\bjipmer\b|\bnimhans\b|\bicar\b|\biari\b|\bivri\b|\bndri\b/i,
    rank: 7,
    label: 'National Medical / Agri R&D',
    orgType: 'national_lab',
  },
  // MeitY / Telecom / Electronics / Power / Computing R&D
  {
    match: /\bc-?dac\b|centre\s+for\s+development\s+of\s+advanced\s+computing|\bsameer\b|\bc-?dot\b|\bcpri\b|\bcmti\b|\bsets\b.*security|\bidrbt\b|\bngri\b|\bbisag\b/i,
    rank: 8,
    label: 'National Tech / Computing R&D',
    orgType: 'national_lab',
  },
];

const INDUSTRY_RD_PATTERN = /\b(microsoft\s+research|google\s+(research|deepmind)|ibm\s+research|adobe\s+research|tcs\s+research|tata\s+consultancy.*research|nvidia\s+research|qualcomm\s+research|intel\s+labs|bosch\s+(r&d|research|center\s+for\s+ai)|ge\s+research|samsung\s+research|amazon\s+science|siemens\s+research|xerox\s+research|shell\s+technology|tata\s+steel\s+r&d)\b/i;

/**
 * Returns institutional classification and priority ranking info.
 * Covers NIRF universities, IISERs/NISER/IIST/ISI/CMI/TIFR/JNCASR,
 * and National R&D organizations (DRDO, ISRO, CSIR, DAE/BARC, DST, DBT, MoES, ICMR, ICAR, MeitY).
 */
export function getNIRFInfo(institutionName) {
  if (!institutionName) {
    return { rank: 999, label: 'Unranked', isRanked: false, orgType: 'academic' };
  }

  // 1. Check National R&D Agencies & Government Labs (DRDO, ISRO, CSIR, BARC, DST, DBT, MoES, ICMR, C-DAC, etc.)
  for (const lab of NATIONAL_LAB_PATTERNS) {
    if (lab.match.test(institutionName)) {
      return {
        rank: lab.rank,
        label: lab.label,
        standardName: institutionName,
        isRanked: true,
        orgType: lab.orgType,
      };
    }
  }

  // 2. Check Premier National Research Institutes (IISERs, NISER, IIST, ISI, CMI, IACS, TIFR, JNCASR, RRI, IMSc, HRI, SINP, NCBS)
  for (const ri of RESEARCH_INSTITUTES) {
    if (ri.match.test(institutionName)) {
      return {
        rank: ri.rank,
        label: ri.label,
        standardName: institutionName,
        isRanked: true,
        orgType: 'research_institute',
      };
    }
  }

  // 3. Check Industrial / Corporate R&D Labs
  if (INDUSTRY_RD_PATTERN.test(institutionName)) {
    return {
      rank: 10,
      label: 'Industrial R&D Lab',
      standardName: institutionName,
      isRanked: true,
      orgType: 'industry_rd',
    };
  }

  // 4. Check NIRF Academic Institutions
  for (const item of NIRF_MAPPING) {
    if (item.match.test(institutionName)) {
      return {
        rank: item.rank,
        label: `NIRF #${item.rank}`,
        standardName: item.name,
        isRanked: true,
        orgType: 'academic',
      };
    }
  }

  // 5. Heuristics for other national academic / research institutes
  if (/iit|indian\s+institute\s+of\s+technology/i.test(institutionName)) {
    return { rank: 35, label: 'NIRF Top 35 (IIT)', standardName: institutionName, isRanked: true, orgType: 'academic' };
  }
  if (/iiit|information\s+technology/i.test(institutionName)) {
    return { rank: 55, label: 'NIRF Top 60 (IIIT)', standardName: institutionName, isRanked: true, orgType: 'academic' };
  }
  if (/nit|national\s+institute\s+of\s+technology/i.test(institutionName)) {
    return { rank: 58, label: 'NIRF Top 60 (NIT)', standardName: institutionName, isRanked: true, orgType: 'academic' };
  }
  if (/bits|birla/i.test(institutionName)) {
    return { rank: 25, label: 'NIRF Top 25 (BITS)', standardName: institutionName, isRanked: true, orgType: 'academic' };
  }
  if (/\b(research\s+(lab|laboratory|centre|center|institute)|national\s+laboratory)\b/i.test(institutionName)) {
    return { rank: 40, label: 'Research Institution', standardName: institutionName, isRanked: true, orgType: 'national_lab' };
  }

  return { rank: 150, label: 'Academic / Research', standardName: institutionName, isRanked: false, orgType: 'academic' };
}

export const getInstitutionInfo = getNIRFInfo;
