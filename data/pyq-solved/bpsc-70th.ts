import { BPSC_70TH_Q1_25 } from "./bpsc-70th-q1-25"
import { BPSC_70TH_Q26_50 } from "./bpsc-70th-q26-50"
import { BPSC_70TH_Q51_75 } from "./bpsc-70th-q51-75"
import { BPSC_70TH_Q76_100 } from "./bpsc-70th-q76-100"
import { BPSC_70TH_Q101_125 } from "./bpsc-70th-q101-125"
import { BPSC_70TH_Q126_150 } from "./bpsc-70th-q126-150"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_70TH_META: SolvedPaperMeta = {
  slug: "70th-bpsc-prelims-solved",
  title: "70th BPSC Prelims — Complete Solved Question Paper",
  shortTitle: "70th BPSC Prelims Solved",
  subtitle:
    "Complete 150-question PYQ analysis (Static + Current Affairs + Bihar Special): original questions, official answers, structured concept explanations, tables, flowcharts, option-wise analysis, factual corrections, and likely next BPSC questions.",
  examName: "BPSC",
  year: 2024,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1, 2, 3, 4, 5, 6],
  lastUpdated: "December 2026",
  quickRevFootnotes: [
    "* Q1: CO is an incomplete-combustion pollutant, not a universal indicator of total fossil-fuel burning.",
    "* Q8: All four statements are correct; option D.",
    "* Q9: Distinguish 12 Dec 1911 announcement, 22 Mar 1912 notification and 1 Apr 1912 administrative commencement.",
    "* Q10: Total distance = 100 m; displacement = 60 m west.",
    "* Q11: 12 in favour, 1 against (US veto) and 2 abstentions (UK & Switzerland); total non-support = 3.",
    "* Q14: Bihar Bandhu was an early Hindi weekly; Sarwa Hitaishi is the expected first Hindi daily.",
    "* Q15: Answer C is correct; the supplied coaching explanation mistakenly says B at the end.",
    "* Q16: Bauxite is the principal commercial ore of aluminium.",
    "* Q18: Correct elapsed time is 31 days (leap year 1996), giving Saturday.",
    "* Q19: Munger hills belong to the Southern Hilly Region, not the Someshwar Range.",
    "* Q20: Finland joined NATO in 2023; Sweden in 2024.",
    "* Q22: NDRC was inaugurated on 4 March 2024 in Patna.",
    "* Q25: The correct historical spelling is R. N. Mudholkar.",
    "* Q27: Traditional Chera capital is Vanji; modern identification with Karur is debated.",
    "* Q28: Original operator symbols were lost during copying; supplied key D is unverified.",
    "* Q31: 85 is the postal ballot eligibility age for senior citizens, not the voting age (still 18).",
    "* Q35: State-wise coal reserve/production rankings change with official reporting years.",
    "* Q36: Figure PQRS is missing; supplied key B (12) is unverified without the diagram.",
    "* Q57: Supplied explanation contradicts itself by saying B at the end; correct option is D (Coconut).",
    "* Q58: Standard Ashtapradhan title for foreign affairs is Sumant/Dabir; 'Samant' is likely a transcription error.",
    "* Q63: Deleted by BPSC — Civil Disobedience Movement was absent from the options.",
    "* Q64: Clock hands coincide every 65 5/11 minutes, not exactly every 65 minutes.",
    "* Q65: Deleted by BPSC — spore formation occurs in more than one listed group (fungi, ferns, algae).",
    "* Q70: Original figure/number pattern is missing; supplied key C (22) is NOT verified.",
    "* Q75: Giriraj Singh reflects the June 2024 ministerial allocation, not a timeless fact.",
    "* Q78: Among the four options, Katihar (5.86%) is highest (not Banka). Across ALL Bihar districts, West Champaran (~6.35%) is highest.",
    "* Q91: 'Far side' of the Moon is scientifically more accurate than 'dark side' — it also receives sunlight.",
    "* Q98: 1911 announcement (Delhi Durbar), 1912 administrative transfer (BPSC answer), 1931 New Delhi inauguration.",
    "* Q102: Female LFPR rose by 13.7 percentage points (23.3% → 37.0%), not a 13.7% relative increase.",
    "* Q108: Deleted by BPSC — RBI FY25 headline inflation forecast shifted across MPC reviews.",
    "* Q110: Deleted by BPSC — Bihar agriculture GDP share lacked year and GSDP/GSVA basis.",
    "* Q113: Thomson proposed Plum Pudding Model (1904); Rutherford proposed nuclear model (1911).",
    "* Q117: ₹1,000 crore net worth is only one of several RBI eligibility criteria for SFB → Universal Bank.",
    "* Q122: Correct answer is A (Sustainable Development), not C (Energy Security, which is Priority #6).",
    "* Q124: Vindhyashakti founded Vakataka dynasty; Pravarasena I expanded its power.",
    "* Q130: 'Mongoloid' reflects outdated textbook terminology; modern genetics rejects rigid biological races.",
    "* Q131: Supplied explanation says C at the end; correct option is A (UNESCO, Paris).",
    "* Q133: Madhepura hosts an electric locomotive facility (not a rail coach factory).",
    "* Q134: Congress Socialist Party (1934) had multiple founders including JP and Acharya Narendra Dev.",
    "* Q136: ₹54,111 is option C (supplied note mistakenly wrote A).",
    "* Q147: Article 200 has no fixed return deadline; 2025 SC rulings permit limited review of prolonged unexplained inaction.",
  ],
}

export const BPSC_70TH_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_70TH_Q1_25,
  ...BPSC_70TH_Q26_50,
  ...BPSC_70TH_Q51_75,
  ...BPSC_70TH_Q76_100,
  ...BPSC_70TH_Q101_125,
  ...BPSC_70TH_Q126_150,
]

export const BPSC_70TH_HIGH_PRIORITY_REVISION: {
  group: string
  items: { q: string; a: string }[]
}[] = [
  {
    group: "What to Revise After Batch 1 (Q1–Q25)",
    items: [
      { q: "1. Bihar formation & reorganisation", a: "12 Dec 1911 announcement · 22 Mar 1912 notification · 1 Apr 1912 commenced · 1936 Odisha · 2000 Jharkhand." },
      { q: "2. Congress sessions in Bihar", a: "1912 Bankipore (R. N. Mudholkar) · 1922 Gaya (C. R. Das) · 1940 Ramgarh (Maulana Azad)." },
      { q: "3. Bihar journalism & banned books", a: "Bihar Bandhu (1872 weekly) · Sarwa Hitaishi (1st Hindi daily) · Gharib Hindustan (Mohd. Wali Hassan)." },
      { q: "4. Ancient India & Magadha sects", a: "Ajivika (Makkhali Gosala, Niyati) · Amarakosha land classification (Nadimatrika vs Devamatrika)." },
      { q: "5. Bihar culture, fairs & geography", a: "Takht Sri Patna Sahib · Sonepur Mela (Saran) · NDRC Patna · Kharagpur/Munger Hills (Southern Hilly Region)." },
    ],
  },
  {
    group: "Science, World & Reasoning Rapid Review (Batch 1)",
    items: [
      { q: "6. First artificial element", a: "Technetium (Tc, Z = 43, discovered 1937); Tc-99m used in medical imaging." },
      { q: "7. Aluminium ores & extraction", a: "Bauxite (principal ore) · Bayer process → Hall-Héroult process (molten cryolite)." },
      { q: "8. International affairs (2024–2026)", a: "Sweden (32nd NATO member, Mar 2024) · Kuwait PM Sheikh Ahmad Abdullah Al-Sabah · UNSC Palestine vote (12–1–2)." },
      { q: "9. Biology essentials", a: "Bile → Duodenum (small intestine, emulsifies fats) · Chlorophyll absorbs light (thylakoids)." },
      { q: "10. Reasoning formulas", a: "Displacement vs distance (60 m vs 100 m) · Leap year odd days (31 mod 7 = 3 → Saturday)." },
    ],
  },
  {
    group: "High-Value Cross-Topic Revision (Batch 2 · Q26–Q50)",
    items: [
      { q: "1. Modern History", a: "Sahajanand Saraswati (Lok Sangraha, 1929 BPKS, 1936 AIKS), Ghadar (1913 San Francisco), newspapers & opium triangular trade." },
      { q: "2. Polity", a: "Articles 102, 103, 191, 192 (office of profit), 243I & 243J (Panchayat audit); 42nd Amendment (Socialist, Secular, Integrity)." },
      { q: "3. Geography", a: "Gondwana coalfields of Jharkhand (Jharia), Odisha (Talcher) & Chhattisgarh (Korba); Chera–Chola–Pandya regions." },
      { q: "4. Economy & World", a: "IIP (NSO/MoSPI; manufacturing 77.63%), WTO MC13 (Abu Dhabi, Feb 2024), PCRA, CANI (10 Aug 2020)." },
      { q: "5. Science & Bihar Special", a: "Exothermic (CaO + H₂O, H₂SO₄ dilution), Decomposition, Cell organelles, Plasma (~55%), Tesla = N/(A·m), Bihula (Bhagalpur)." },
    ],
  },
  {
    group: "High-Value Revision Themes (Batch 3 · Q51–Q75)",
    items: [
      { q: "1. Polity", a: "GoI Act 1935 · Articles 112, 113, 243J, 331, 333 · Cut motions (Policy/Economy/Token) · 104th Amendment." },
      { q: "2. Ancient & Modern History", a: "Haryanka → Shishunaga → Nanda → Maurya · Bhaskaravarman & Harsha · Faraizi Movement · S-T-S (Q63 deleted) · Ashtapradhan." },
      { q: "3. Bihar Special", a: "Vishnupad Corridor (Gaya) · Mahabodhi Corridor (Bodh Gaya) · Shreyasi Singh (Jamui) · Giriraj Singh (Begusarai) · Ghaghara." },
      { q: "4. Science", a: "Thermosetting plastics (melamine) · Solar constant (~1.36 kW/m²) · Spore formation (Q65 deleted) · Anthrax (splenic fever) · Soda-acid extinguisher." },
      { q: "5. Economy", a: "Corporate bond market (CRISIL ₹100–120 lakh cr by FY30) · Oilseed self-reliance (Coconut excluded)." },
    ],
  },
  {
    group: "High-Value Revision & Exam Traps (Batch 4 · Q76–Q100)",
    items: [
      { q: "1. History & Reforms", a: "New Lamps for the Old (Aurobindo, Indu Prakash 1893–94) · Ramakrishna Mission (1897, Belur Math) · Bombay Plan (1944) · Capital shift (1911/1912/1931)." },
      { q: "2. Polity", a: "104th Amendment (ended Anglo-Indian nomination, kept SC/ST) · 91st Amendment (15% limit, Art. 75(1A)/164(1A)) · Neelam Sanjiva Reddy." },
      { q: "3. Bihar Census & Economy", a: "ST % options: Katihar (5.86%), statewide: West Champaran (~6.35%) · FY24 GVA: Agri 17.7%, Ind 27.6%, Services 54.7%." },
      { q: "4. Science", a: "NPK (P = roots/ATP) · Limonite (iron ore) · R = V/I · Displacement (AgNO₃ + Cu) · Stomach HCl (parietal cells, intrinsic factor)." },
      { q: "5. Current Affairs & Infra", a: "Chang'e-6 (far side) · JIMEX-24 (Yokosuka) · All We Imagine as Light (Cannes Grand Prix) · Alok Shukla (Goldman Prize) · Zoji-la (Srinagar–Leh)." },
    ],
  },
  {
    group: "High-Value Revision & Exam Traps (Batch 5 · Q101–Q125)",
    items: [
      { q: "1. Economy & Labour", a: "Female LFPR 23.3% → 37.0% (+13.7 pp) · CGTMSE (2000, MSME+SIDBI) · SFB→Universal (₹1,000 cr) · Budget 2024–25 9 priorities (Sustainable Dev not listed)." },
      { q: "2. Modern & Ancient History", a: "Queen Victoria Empress (1876 Act / 1877 Durbar) · Do or Die (8 Aug 1942) · Direct Action Day (16 Aug 1946) · Azad Hind (9 countries) · Vakataka (Vindhyashakti)." },
      { q: "3. Bihar Special", a: "Sex Ratio 2011: 918 (density 1,106/km², literacy 61.8%) · BSHPC (31 Mar 1982) · Agri GDP share (Q110 deleted)." },
      { q: "4. Science & Astronomy", a: "Magnetic (non-contact) · Radiation (no medium) · Thomson (Plum Pudding 1904) · Igneous (lava) · Odometer (distance) · Comet (elongated orbit)." },
      { q: "5. Geography & IR", a: "BRICS 2024 (Russia; NDB Shanghai) · East→West: Garo Hills → Nanda Devi → Kamet → K2 · Rural–urban migration (push & pull)." },
    ],
  },
  {
    group: "Final Revision & Exam Traps (Batch 6 · Q126–Q150)",
    items: [
      { q: "1. Polity & Judiciary", a: "MLA disqualification (Art. 191/192 Governor; 10th Sch. Speaker) · Art. 200 (no fixed deadline, 2025 SC) · Art. 341 (Tanti-Tantwa, Parliament only) · Justice N. Kotiswar Singh." },
      { q: "2. Bihar Budget & Economy", a: "Bihar Budget 2024–25 (Samrat Chaudhary, 13 Feb 2024, Edu 21.4%, GSDP ₹9.76 L cr) · Green Budget (FY 2020–21) · Per Capita NSDP FY23: ₹54,111 (option C)." },
      { q: "3. History & Symbols", a: "National Flag adopted 22 Jul 1947 (2:3, 24 spokes) · Parallel Govts (Ballia, Tamluk, Satara) · Organisations (Khaksar 1931, CSP 1934, ILP 1936, Forward Bloc 1939) · Chamberlain 1913." },
      { q: "4. Geography & Sports", a: "Narmada (west-flowing, rift valley) · Chennai (artificial port) · Seine (Paris) · Silicon Valley (technopolis) · Kozhikode (UNESCO Literature) · Aman Sehrawat (57 kg bronze)." },
      { q: "5. Science", a: "Dalton's theory (no radioactivity) · Gas liquefaction (low T, high P) · Infrared radiation (heat therapy, remotes, thermal imaging)." },
    ],
  },
]

export const BPSC_70TH_SECTIONS = Array.from(
  BPSC_70TH_QUESTIONS.reduce((map, q) => {
    if (!map.has(q.sectionCode)) {
      map.set(q.sectionCode, {
        code: q.sectionCode,
        title: q.section,
        count: 0,
        start: q.number,
        end: q.number,
      })
    }
    const entry = map.get(q.sectionCode)!
    entry.count += 1
    entry.end = q.number
    return map
  }, new Map<string, { code: string; title: string; count: number; start: number; end: number }>())
    .values()
)
