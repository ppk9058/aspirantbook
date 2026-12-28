import { BPSC_68TH_Q1_25 } from "./bpsc-68th-q1-25"
import { BPSC_68TH_Q26_50 } from "./bpsc-68th-q26-50"
import { BPSC_68TH_Q51_75 } from "./bpsc-68th-q51-75"
import { BPSC_68TH_Q76_100 } from "./bpsc-68th-q76-100"
import { BPSC_68TH_Q101_125 } from "./bpsc-68th-q101-125"
import { BPSC_68TH_Q126_150 } from "./bpsc-68th-q126-150"
import type { SolvedPaperMeta, SolvedQuestion } from "./types"

export const BPSC_68TH_META: SolvedPaperMeta = {
  slug: "68th-bpsc-prelims-solved",
  title: "68th BPSC Prelims — Complete Solved Question Paper",
  shortTitle: "68th BPSC Prelims Solved",
  subtitle:
    "Complete 150-question paper — Original Question Booklet Series B (code 02/FH/CC/PT-2023/144-B) with 5-option (A–E) interactive MCQs, conceptual foundations, structured tables, option-wise analysis, Bihar Special connections, deleted-question alert (Q52), answer-key audits, and probable BPSC questions.",
  examName: "BPSC",
  year: 2023,
  stage: "PRELIMS",
  totalTargetQuestions: 150,
  batchesLoaded: [1, 2, 3, 4, 5, 6],
  lastUpdated: "28 December 2026",
  quickRevFootnotes: [
    "* Q7 (Disputed): Supplied answer key reportedly marks (C) wavelength. Pitch/shrillness is determined by frequency (absent from options A–C), so (E) None of the above is scientifically precise. Verify against the official BPSC final key.",
    "* Q8 (Disputed): Supplied answer key reportedly marks (B) photovoltaic cell. A photodiode (A) is the standard semiconductor photodetector for digital optical applications. Verify against the official BPSC final key.",
    "* Q30: Best available option; chloroplasts are semi-autonomous and still depend on nuclear genes for many proteins.",
    "* Q37: Keyed logical order of major offices — not a constitutional succession sequence.",
    "* Q40: Compressed English wording; follows intended family-tree interpretation.",
    "* Q41: Uses older 'District Forum' terminology; current Consumer Protection Act, 2019 name is 'District Commission'.",
    "* Q43: Distinguish Community Development Programme (2 Oct 1952) from National Extension Service (2 Oct 1953).",
    "* Q52 (Deleted): Ambiguous 'tax industries' wording; marked deleted/withdrawn in supplied key and excluded from scoring.",
    "* Q53: Question says '2020–2022'; official NFHS-5 survey period is 2019–21.",
    "* Q55: Read 2.5% as pandemic-year 2020–21 figure, not a permanent growth rate.",
    "* Q57: Independently assessed as (B) MSP; do not accept conflicting secondary key.",
    "* Q59: Colour-revolution labels vary slightly across sources.",
    "* Q64: NSSO reorganised within NSO/MoSPI in 2019.",
    "* Q83: Corrected vs tick/key A — Sir James David Sifton (B) was first Governor of post-1936 Bihar.",
    "* Q84: Corrected vs tick/key C — Dr. Rajendra Prasad (A) authored Mahatma Gandhi and Bihar: Some Reminiscences.",
    "* Q87: Corrected vs tick/key A (Anarta) — region south of Ganga in Bihar was Magadha → E.",
    "* Q92: Corrected vs tick/key B — Muqaddam/Chaudhari = village headman (A).",
    "* Q93: Corrected vs tick/key A — Nizamuddin Ahmad (B) wrote Tabaqat-i-Akbari.",
    "* Q95: Corrected vs tick/key B — Sisters of the Apostolic Carmel (A) conduct Patna Women's College.",
    "* Q97: Mahalwari was mainly NW Provinces, not Bengal.",
    "* Q98: Corrected vs conflicting badge/tick B — Pavnar, Maharashtra (C).",
    "* Q101: BPSC final key confirms (A) Kadirabad, Darbhanga.",
    "* Q103: BPSC final key confirms (A) 52/100.",
    "* Q105: August 2022 GI tag = Mithila Makhana (A).",
    "* Q106: UNESCO — Nalanda 2016, Bodh Gaya 2002, LS College observatory not inscribed → E.",
    "* Q107: BRAP 2020 rank → E (official final key).",
    "* Q108: Date trap — Rajgir 27 Nov 2022; Bodh Gaya 28 Nov 2022 (A).",
    "* Q110: 15.3% is contemporary estimate, not a new Census result.",
    "* Q125: Target-level fusion ignition, not commercial grid power yet.",
    "* Q131: UP and Jharkhand tie at 8 Bihar districts each in BPSC final key → D.",
    "* Q132: Ammapali Halt comes after Pirpainti before Mirza Cheuki.",
    "* Q133: All three mineral statements are true; combo absent → E (not D).",
    "* Q146: Exact conversion 12 nm = 22.224 km (option prints ~21.9 km).",
    "* Q148: State sugar production rankings vary by crop year.",
    "Scope note: 'Probable BPSC questions' are newly written practice items, not actual PYQs. Q1–Q9 transcribed from scanned English original; Q10–Q150 retain supplied Series-B wording.",
  ],
}

export const BPSC_68TH_QUESTIONS: SolvedQuestion[] = [
  ...BPSC_68TH_Q1_25,
  ...BPSC_68TH_Q26_50,
  ...BPSC_68TH_Q51_75,
  ...BPSC_68TH_Q76_100,
  ...BPSC_68TH_Q101_125,
  ...BPSC_68TH_Q126_150,
]

export const BPSC_68TH_HIGH_PRIORITY_REVISION: {
  group: string
  items: { q: string; a: string }[]
}[] = [
  {
    group: "What to Revise After Phase 1 (Q1–Q25 · General Science)",
    items: [
      { q: "1. Skeletal system & muscles", a: "Cartilage (chondrocytes, flexible connective tissue) · Ligament (bone-to-bone) · Tendon (muscle-to-bone) · Muscles only pull (sarcomere, actin + myosin)." },
      { q: "2. Ecology & vectors", a: "Lichen (alga/cyanobacterium + fungus; air-pollution bioindicator) · Mycorrhiza (fungus + root) · Anopheles (inclined, malaria) · Culex (parallel, filariasis) · Kala-azar (sandfly)." },
      { q: "3. Optics, sound & electronics", a: "Covered convex lens → complete dimmer image · Pitch/shrillness = frequency (Q7 audit*) · Photodiode = digital light detector (Q8 audit*) · Sitar tension adjusts frequency." },
      { q: "4. Mechanics & radioactivity", a: "Ball bearings → rolling friction · Goalkeeper pulls hands → Δp/Δt decreases · Centripetal = mv²/r (inward) · Right turn → lean left (inertia) · Alpha = He²⁺ (+2)." },
      { q: "5. Chemistry essentials", a: "Amphoteric oxides (Al₂O₃, ZnO; CuO basic) · Greenhouse gases (CO₂, CH₄, N₂O) · Acid + carbonate → CO₂ · Oxalic = HOOCCOOH · Dry HCl + dry litmus = no H₃O⁺ · All 3 changes chemical (Q24 = E) · Diamond (sp³) vs Graphite (sp²)." },
    ],
  },
  {
    group: "What to Revise After Phase 2 (Q26–Q50 · Botany, Reasoning & Polity)",
    items: [
      { q: "1. Botany (Q26–Q30)", a: "Stomata = guard-cell water/turgor · Chlorophyll absorbs red & blue · Branching near base = shrub · Ascent of sap = transpiration pull (xylem) · Chloroplast = own DNA/RNA/ribosomes (semi-autonomous*)." },
      { q: "2. Maths & Reasoning (Q31–Q40)", a: "DIARY = 5! = 120 (E) · Grid: (first − third) × 7 = 77 · Series: prime² + odd → 428 · Coding: odd rev+1, even norm+1 → 212219523 · Rectangle (10, 3) · ₹400 −10% +10% GST = ₹396 · Property 1/4 each · All quads true (E) · Family = wife of brother-in-law." },
      { q: "3. Polity & Governance (Q41–Q50)", a: "District Commission (2019 Act, ₹50 lakh*) · Panchayat Samiti = block · NES 1953 (CDP 1952*) · Art. 14 equality before law = Britain · Constitution making = 2y 11m 18d · State Council → Assembly (Art. 164(2)) · 73rd Amdt (1, 2, 4) · Rajya Sabha (nominated + indirect) · SC (collegium + appellate + original) · Panchayat age = 21." },
    ],
  },
  {
    group: "What to Revise After Phase 3 (Q51–Q75 · Economy & Freedom Struggle)",
    items: [
      { q: "1. Bihar Economy & Demographics (Q51–Q55)", a: "Female WPR 2020–22: 4% rural, 6.5% urban · Q52 DELETED ('tax industries') · NFHS-4 → NFHS-5 sex ratio: 1,062 → 1,090 (2019–21*) · GSDP growth 2020–21 = 2.5% · Structure = D." },
      { q: "2. Indian Economy (Q56–Q65)", a: "SEZ Act 2005 (1,2,3) · Agri marketing = MSP (B*) · Competition Act 2002 = Raghavan Committee · Revolutions: Grey–4, Pink–1, Silver–3, Red–2 · HRD Plan = Eighth (E) · FDI Apr–Sep 2022 = Karnataka · LERMS = 1992–93 · Plan goals = 1,2,3 (E) · Poverty survey = NSSO/NSO · Dec 2022 trade balance = −$11.98 bn." },
      { q: "3. Freedom Struggle & Bihar (Q66–Q75)", a: "Salt Satyagraha = Chowkidari tax (E) · Feb 1938 resignation = political prisoners · Batak Mian saved Gandhi · Non-Cooperation cultivators = Swami Vidyanand · Swadeshi/Boycott = Partition of Bengal (1905) · 1906 Calcutta flag = Dadabhai Naoroji · Princely States = Praja Mandal · Q73 = A (arrested 1922) · Al-Hilal = Azad · History & nationalism = D." },
    ],
  },
  {
    group: "What to Revise After Phase 4 (Q76–Q100 · History & Bihar Heritage)",
    items: [
      { q: "1. National & Peasant Movements (Q76–Q80)", a: "NCM towns: 1 & 2 false (A) · Fiji sanyasi = Baba Ram Chandra · Harijan Sangh (1932) = Gandhi · Attlee deadline = June 1948 · Bihar Swaraj Dal = Ramlal Shah." },
      { q: "2. Medieval, Ancient & Bihar Heritage (Q81–Q90)", a: "Offer to Humayun = Sher Khan · Vikramshila = Dharmapala · 1st Bihar Governor (1936) = Sifton (B*) · Mahatma Gandhi & Bihar = Rajendra Prasad (A*) · Oldest church = Padri Ki Haveli · Ashok Kumar = Bhagalpur · South of Ganga = Magadha (E*) · Iron age ~2nd mill. BCE (E) · Sudarshan Lake = Rudradaman I · Deogarh/Garhwa = Gupta art." },
      { q: "3. Battles, Admin & Constitutional (Q91–Q100)", a: "2nd Panipat incorrect pair (C) · Muqaddam = village headman (A*) · Tabaqat-i-Akbari = Nizamuddin Ahmad (B*) · Nagalapuram = Krishnadevaraya · Patna Women's College = Apostolic Carmel (A*) · Boundary Commissions = Radcliffe · Mahalwari = Holt Mackenzie · Individual Satyagraha = Pavnar (C*) · Liberal Federation (1918) = A · Cabinet Mission = 2 only (C)." },
    ],
  },
  {
    group: "What to Revise After Phase 5 (Q101–Q125 · Bihar Current Affairs & Sci-Tech)",
    items: [
      { q: "1. Bihar Schemes & Indicators (Q101–Q110)", a: "Floating solar = Kadirabad, Darbhanga (A*) · Lowest PCI (2019–20) = Sheohar · SDG 2020–21 = 52/100 (A*) · Khelo India Women's = Track Cycling · GI Aug 2022 = Mithila Makhana · UNESCO 2022 = E (Nalanda 2016, Bodh Gaya 2002) · BRAP 2020 = E · Ganga Jal Aapurti (28 Nov) = Bodh Gaya · Equal cricket pay = BCCI · Urbanisation = 11.3% → 15.3%." },
      { q: "2. National Schemes, Sci-Tech & World (Q111–Q125)", a: "YUVA 2.0 = Education Ministry · MTSI = 576 languages · Gas pricing = Kirit Parikh · 5-star GFC = E (all 3) · Donyi Polo Airport = Itanagar · FSSAI food animal = Himalayan yak · Floating literacy camp = Srinagar · PARAM KAMRUPA = IIT Guwahati · 90th IAF Day = Sukhna Lake · Poshan Maah = September · Tiangong final = Mengtian · Mauna Loa = Hawaii · Booker 2022 = Shehan Karunatilaka · Space Week 2022 = Space & Sustainability · Fusion = LLNL." },
    ],
  },
  {
    group: "What to Revise After Phase 6 (Q126–Q150 · Geography, Environment & Global)",
    items: [
      { q: "1. Global Current Affairs & Tech (Q126–Q130)", a: "Collins 2022 = Permacrisis · IDRA (COP27) = Spain + Senegal · Nihonshu GI = Japan · EQUULEUS steam = JAXA · Tesla humanoid = Optimus." },
      { q: "2. Bihar Geography & Minerals (Q131–Q137)", a: "Max borders = UP & Jharkhand (8 each → D) · Last stop to Mirza Cheuki = Ammapali · Minerals: all 3 true, combo missing → E · Phalgu = Mohana + Lilajan · First tea gardens = Thakurganj · Growth: Siwan < Kishanganj < Madhepura · Dominant agro-industry = cereal-based." },
      { q: "3. India & World Geography (Q138–Q150)", a: "Attock = Kabul River · Project Tiger = 1973 (Valmiki TR) · Troposphere = ~13 km · Southern Pangaea = Gondwanaland · Polar = North/South Poles · Myanmar = A-N-M-M · 21 islands = Gulf of Mannar · Köppen Bihar/UP = Cwg · Territorial sea = 12 nm · Coal valleys = D · Sugar = D · Kerala showers = Mango · Atmosphere heated by long-wave terrestrial radiation." },
    ],
  },
]

export const BPSC_68TH_SECTIONS = Array.from(
  BPSC_68TH_QUESTIONS.reduce((map, q) => {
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
