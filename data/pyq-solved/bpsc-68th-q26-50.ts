import type { SolvedQuestion } from "./types"

export const BPSC_68TH_Q26_50: SolvedQuestion[] = [
  {
    number: 26,
    title: "OPENING AND CLOSING OF STOMATA",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText: "The stomata open or close due to change in the",
    options: [
      { letter: "A", text: "Position of nucleus in cells" },
      { letter: "B", text: "Protein composition of cells" },
      { letter: "C", text: "Amount of water in cells" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Amount of water in cells",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Plant physiology — gas exchange and transpiration.",
          "Osmosis and turgor pressure in guard cells.",
          "Water-stress response in crops.",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Stomata are microscopic pores in the epidermis of leaves and young green stems. Each stoma is surrounded by two specialised guard cells whose turgor pressure controls opening and closing.",
          "Stomatal behaviour is influenced by light, internal CO₂, humidity, water availability and abscisic acid (ABA), which promotes closure during water stress.",
        ],
        flowSteps: [
          "Guard cells accumulate solutes (esp. K⁺ ions) in response to light",
          "Water potential inside guard cells decreases",
          "Water enters by osmosis → guard cells become turgid and bow apart",
          "Stomatal pore opens (reverse causes flaccid cells → closure)",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Position of nucleus in cells", verdict: "incorrect", text: "Nucleus position is not the primary mechanism controlling the aperture." },
      { letter: "B", label: "Protein composition of cells", verdict: "incorrect", text: "Proteins and ion channels participate in signalling, but the immediate mechanism is change in guard-cell water content/turgor." },
      { letter: "C", label: "Amount of water in cells", verdict: "correct", text: "Water movement by osmosis changes guard-cell turgidity and hence pore size." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "C is the intended direct explanation." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "C is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: [
          "Water entering guard cells by osmosis makes them turgid and unevenly thickened walls cause them to bow apart, opening the pore. When water leaves, guard cells become flaccid and the pore closes.",
        ],
      },
      {
        heading: "5. Related facts",
        tables: [
          {
            headers: ["Structure", "Location", "Function"],
            rows: [
              ["Stoma", "Leaf/stem epidermis", "Gas exchange and transpiration"],
              ["Lenticel", "Woody stems/periderm", "Gas exchange"],
              ["Hydathode", "Leaf tip or margin", "Guttation (liquid water exudation)"],
            ],
          },
        ],
        bullets: [
          "Transpiration is the loss of water vapour from aerial parts, mainly through stomata.",
          "Many terrestrial dicot leaves have more stomata on the lower surface, though this varies.",
          "CAM plants commonly open stomata at night to reduce daytime water loss.",
          "Bihar connection: Stomatal regulation affects crop water-use efficiency in rice, wheat, maize and horticultural crops during heat and irregular rainfall.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: [
          "Which hormone promotes stomatal closure under water stress? → Abscisic acid (ABA).",
          "Water movement across a selectively permeable membrane down a water-potential gradient is called? → Osmosis.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Turgid guard cells → open; flaccid guard cells → close. Water moves by osmosis."],
      },
    ],
    probableMcq: {
      question: "Which cells regulate the opening and closing of stomata?",
      options: [
        { letter: "A", text: "Xylem vessels" },
        { letter: "B", text: "Guard cells" },
        { letter: "C", text: "Sieve tubes" },
        { letter: "D", text: "Root hairs" },
      ],
      correctLetter: "B",
      explanation: "Two guard cells surround each stoma and regulate aperture via turgor pressure.",
    },
    quickRevTopic: "Stomata open/close due to guard-cell water (turgor)",
  },
  {
    number: 27,
    title: "ABSORPTION SPECTRUM OF CHLOROPHYLL",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText: "Chlorophyll absorbs _____ wavelengths of the sunlight.",
    options: [
      { letter: "A", text: "Red and blue" },
      { letter: "B", text: "Green and blue" },
      { letter: "C", text: "Green and red" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Red and blue",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Photosynthesis and light-absorbing pigments.",
          "Distinguishing absorbed wavelengths from reflected leaf colour.",
          "Photosynthetically active radiation (PAR).",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Chlorophyll is the principal photosynthetic pigment in green plants. It absorbs strongly in the blue-violet and red regions of visible light; green light is absorbed less strongly and is largely reflected or transmitted, which is why leaves appear green.",
          "Photosynthetically active radiation (PAR) is conventionally the 400–700 nm range.",
        ],
        tables: [
          {
            headers: ["Region", "Approximate wavelength", "Chlorophyll response"],
            rows: [
              ["Blue", "400–500 nm", "Strong absorption"],
              ["Green", "500–570 nm", "Relatively weak absorption"],
              ["Red", "620–700 nm", "Strong absorption"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Red and blue", verdict: "correct", text: "Chlorophyll absorbs strongly in blue and red regions." },
      { letter: "B", label: "Green and blue", verdict: "incorrect", text: "Green is comparatively weakly absorbed." },
      { letter: "C", label: "Green and red", verdict: "incorrect", text: "Red is strongly absorbed, but green is not the other principal absorption region." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "A is the intended pair." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: [
          "Chlorophyll a and b have absorption peaks in the blue-violet and red bands of the visible spectrum, driving light-dependent reactions in thylakoid membranes.",
        ],
      },
      {
        heading: "5. Related facts",
        tables: [
          {
            headers: ["Pigment", "Role"],
            rows: [
              ["Chlorophyll a", "Primary photosynthetic pigment"],
              ["Chlorophyll b", "Accessory light-harvesting pigment"],
              ["Carotenoids", "Accessory absorption and photoprotection"],
              ["Phycobilins", "Important in cyanobacteria and red algae"],
            ],
          },
        ],
        bullets: [
          "Light-dependent reactions occur in thylakoid membranes; Calvin cycle occurs in the stroma.",
          "Bihar connection: Photosynthesis drives productivity of rice, wheat, maize and pulses.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: [
          "Main reaction-centre pigment in higher plants? → Chlorophyll a.",
          "PAR range? → Approximately 400–700 nm.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Chlorophyll absorbs mainly blue and red; green is comparatively less absorbed."],
      },
    ],
    probableMcq: {
      question: "Why do green leaves appear green?",
      options: [
        { letter: "A", text: "They absorb only green light" },
        { letter: "B", text: "Green wavelengths are reflected/transmitted more than absorbed" },
        { letter: "C", text: "They emit green light at night" },
        { letter: "D", text: "Chlorophyll is absent in green leaves" },
      ],
      correctLetter: "B",
      explanation: "Chlorophyll absorbs red and blue strongly and reflects/transmits more green light.",
    },
    quickRevTopic: "Chlorophyll absorbs red and blue wavelengths",
  },
  {
    number: 28,
    title: "PLANT HABIT: TREE, SHRUB, CLIMBER AND CREEPER",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText: "Which of the following is not a correct match?",
    options: [
      { letter: "A", text: "Petiole : Attaches leaf to stem" },
      { letter: "B", text: "Thick, hard stem with branching near base : Tree" },
      { letter: "C", text: "Weak stem which cannot stand upright : Creeper" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Thick, hard stem with branching near base : Tree",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Basic plant morphology and growth-habit vocabulary.",
          "Key clue: 'branching near the base' defines a shrub, not a tree.",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "A tree usually has a prominent woody trunk with branches arising higher above ground. A shrub is a woody plant with branches arising near the base. Creepers spread horizontally along the ground with weak stems.",
        ],
        tables: [
          {
            headers: ["Plant type", "Stem", "Growth habit", "Example"],
            rows: [
              ["Herb", "Soft, green", "Small plant", "Coriander"],
              ["Shrub", "Woody, branches near base", "Bushy", "Hibiscus"],
              ["Tree", "Woody trunk", "Usually tall", "Mango"],
              ["Climber", "Weak, needs support", "Upward", "Pea, grapevine"],
              ["Creeper", "Weak", "Spreads on ground", "Pumpkin, watermelon"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Petiole : Attaches leaf to stem", verdict: "incorrect", text: "Correct match. Petiole is the stalk connecting the leaf blade (lamina) to the stem." },
      { letter: "B", label: "Thick, hard stem with branching near base : Tree", verdict: "correct", text: "Incorrect match (correct answer). Branching near the base is characteristic of a shrub in school-level classification." },
      { letter: "C", label: "Weak stem which cannot stand upright : Creeper", verdict: "incorrect", text: "Correct match. Creepers have weak stems and spread along the ground." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only B is the intended incorrect match." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "B is incorrect." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: [
          "In standard NCERT plant classification, a thick, hard stem with branching near the base describes a shrub (like hibiscus), whereas a tree has branches arising higher up on a main trunk (like mango).",
        ],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "Some leaves are sessile and lack a distinct petiole.",
          "Bihar connection: Mango and neem are trees; hibiscus is a shrub; pea is a climber; pumpkin is a creeper.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: [
          "A weak-stemmed plant that grows upward with support? → Climber.",
          "Pumpkin is commonly classified as? → Creeper.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Tree = trunk; shrub = branches near base; climber = support; creeper = ground-spreading."],
      },
    ],
    probableMcq: {
      question: "The stalk that attaches a leaf blade to the stem is called:",
      options: [
        { letter: "A", text: "Petiole" },
        { letter: "B", text: "Lamina" },
        { letter: "C", text: "Stoma" },
        { letter: "D", text: "Tendril" },
      ],
      correctLetter: "A",
      explanation: "The petiole connects the lamina (leaf blade) to the stem.",
    },
    quickRevTopic: "Branching near base = Shrub (not Tree)",
  },
  {
    number: 29,
    title: "TRANSPIRATION PULL AND ASCENT OF SAP",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText: "Water reaches great heights in trees because of suction pull caused by",
    options: [
      { letter: "A", text: "Evaporation" },
      { letter: "B", text: "Absorption" },
      { letter: "C", text: "Transpiration" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Transpiration",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Cohesion–tension theory and ascent of sap.",
          "Distinguishing root absorption from the driving pull for long-distance upward transport.",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Roots absorb water, but tall trees need transpiration pull to lift water from roots to leaves over long distances. Cohesion (water–water attraction) and adhesion (water–xylem wall attraction) maintain a continuous column under tension.",
        ],
        flowSteps: [
          "Water evaporates inside leaves and diffuses out through stomata",
          "Water loss lowers water potential in leaf tissues",
          "Water is drawn from leaf xylem to replace the loss",
          "Cohesion & adhesion maintain a continuous water column",
          "Tension pulls water upward from roots to canopy",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Evaporation", verdict: "incorrect", text: "Incomplete. Evaporation from leaves underlies transpiration, but the biological mechanism is called transpiration pull." },
      { letter: "B", label: "Absorption", verdict: "incorrect", text: "Root absorption supplies water but does not by itself explain ascent in very tall trees." },
      { letter: "C", label: "Transpiration", verdict: "correct", text: "Transpiration generates the tension (suction pull) that lifts the xylem water column." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "The named biological mechanism is transpiration pull." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "C is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: [
          "Loss of water vapour through leaf stomata creates negative pressure (tension) in xylem vessels, pulling water continuously upward from the roots.",
        ],
      },
      {
        heading: "5. Related facts",
        tables: [
          {
            headers: ["Feature", "Xylem", "Phloem"],
            rows: [
              ["Main material", "Water and minerals", "Sugars and organic solutes"],
              ["General movement", "Mostly root to shoot", "Source to sink (bidirectional)"],
              ["Conducting elements", "Vessels/tracheids", "Sieve tubes and companion cells"],
            ],
          },
        ],
        bullets: [
          "Root pressure may contribute slightly under some conditions, not enough for very tall trees.",
          "Transpiration also helps cool leaves.",
          "Bihar connection: Important for crop water management and irrigation scheduling.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: [
          "Loss of water vapour from aerial plant parts? → Transpiration.",
          "Attraction between water molecules? → Cohesion.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Transpiration creates pull; xylem carries water upward; cohesion maintains the column."],
      },
    ],
    probableMcq: {
      question: "Which tissue is primarily responsible for conducting water upward in plants?",
      options: [
        { letter: "A", text: "Phloem" },
        { letter: "B", text: "Xylem" },
        { letter: "C", text: "Parenchyma" },
        { letter: "D", text: "Collenchyma" },
      ],
      correctLetter: "B",
      explanation: "Xylem vessels and tracheids transport water and minerals from roots to shoots.",
    },
    quickRevTopic: "Ascent of sap = transpiration pull via xylem",
  },
  {
    number: 30,
    title: "CHLOROPLAST SELF-REPLICATION",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Which among the following is a character of chloroplast which makes them qualified to self-replication?",
    options: [
      { letter: "A", text: "Presence of both DNA and RNA" },
      { letter: "B", text: "Presence of DNA only" },
      { letter: "C", text: "Absence of RNA" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Presence of both DNA and RNA*",
    hasCaution: true,
    cautionNote:
      "Best available option: chloroplasts are semi-autonomous (own DNA, RNA and ribosomes) but still depend on nuclear genes for many proteins.",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Cell organelles and semi-autonomy.",
          "Endosymbiotic theory of chloroplast and mitochondrion origin.",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Chloroplasts are semi-autonomous organelles containing their own usually circular DNA, RNA (rRNA, mRNA), ribosomes and a double membrane. They divide broadly like bacterial binary fission, though many of their proteins are still encoded by nuclear DNA.",
        ],
        tables: [
          {
            headers: ["Feature", "Chloroplast", "Mitochondrion"],
            rows: [
              ["Main role", "Photosynthesis", "Cellular respiration"],
              ["Own DNA & ribosomes", "Yes", "Yes"],
              ["Double membrane", "Yes", "Yes"],
              ["Endosymbiotic origin", "Cyanobacteria-like ancestor", "Bacteria-like ancestor"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Presence of both DNA and RNA", verdict: "correct", text: "Best available option. Chloroplasts contain DNA and RNA and can express some genes." },
      { letter: "B", label: "Presence of DNA only", verdict: "incorrect", text: "Chloroplasts also contain RNA and ribosomes." },
      { letter: "C", label: "Absence of RNA", verdict: "incorrect", text: "RNA is required for gene expression and protein synthesis." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "A is the intended combination." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A is the best answer." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: [
          "DNA carries genetic information while RNA and ribosomes allow protein synthesis, enabling semi-autonomous replication inside the cell.",
        ],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "Grana = stacks of thylakoids; Stroma = fluid matrix.",
          "Light reactions occur in thylakoid membranes; Calvin cycle occurs in stroma.",
          "Bihar connection: Underpins photosynthesis and agricultural productivity.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: [
          "Which organelles have their own DNA? → Mitochondria and chloroplasts.",
          "Endosymbiotic theory explains the origin of? → Mitochondria and chloroplasts.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Chloroplast = photosynthesis; own DNA/RNA/ribosomes; semi-autonomous, not fully independent."],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Option A is the best available choice, but chloroplasts are semi-autonomous rather than fully independent cells because many chloroplast proteins are encoded by nuclear genes.",
      },
    ],
    probableMcq: {
      question: "The fluid matrix inside a chloroplast is called:",
      options: [
        { letter: "A", text: "Stroma" },
        { letter: "B", text: "Cristae" },
        { letter: "C", text: "Nucleoplasm" },
        { letter: "D", text: "Vacuole" },
      ],
      correctLetter: "A",
      explanation: "The Calvin cycle takes place in the stroma.",
    },
    quickRevTopic: "Chloroplast: own DNA + RNA (semi-autonomous)*",
    quickRevNote: "* Best available option; still depends on nuclear DNA for many proteins.",
  },
  {
    number: 31,
    title: "PERMUTATIONS OF DIARY",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "How many words, no matter if they are meaningless, can be formed by the letters of the word ‘DIARY’?",
    options: [
      { letter: "A", text: "24" },
      { letter: "B", text: "5" },
      { letter: "C", text: "10" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "E",
    correctAnswerDisplay: "(E) None of the above (actual answer: 120)",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "General Mental Ability — counting and permutations.",
          "The word 'meaningless' means dictionary validity does not matter.",
        ],
      },
      {
        heading: "2. Understand the concept",
        formula: "5! = 5 × 4 × 3 × 2 × 1 = 120",
        paragraphs: [
          "DIARY has 5 distinct letters (D, I, A, R, Y). Number of permutations is 5! = 120, which is not listed in options A–C.",
        ],
        tables: [
          {
            headers: ["Situation", "Formula"],
            rows: [
              ["Arrange n distinct objects", "n!"],
              ["Arrange r selected from n", "ⁿPᵣ = n! / (n − r)!"],
              ["Select r from n", "ⁿCᵣ = n! / (r!(n − r)!)"],
              ["Repeated objects", "n! / (p! q! ...)"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "24", verdict: "incorrect", text: "Equals 4!, but DIARY has five letters." },
      { letter: "B", label: "5", verdict: "incorrect", text: "Number of letters, not arrangements." },
      { letter: "C", label: "10", verdict: "incorrect", text: "Not the permutation count." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "None of A–C equals 120." },
      { letter: "E", label: "None of the above", verdict: "correct", text: "Actual answer 120 is absent from A–C." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Choices per position: 5 × 4 × 3 × 2 × 1 = 120. Since 120 is not among A, B or C, E is correct."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Example with repetition: LEVEL has 5 letters (L×2, E×2) → 5!/(2!2!) = 30 distinct arrangements."],
      },
      {
        heading: "6. More Probable Questions",
        bullets: [
          "Distinct arrangements of LEVEL? → 30.",
          "Selecting 2 students from 5? → ⁵C₂ = 10.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["DIARY = 5 distinct letters = 120 arrangements = option E."],
      },
    ],
    probableMcq: {
      question: "How many arrangements can be made from 4 distinct letters?",
      options: [
        { letter: "A", text: "12" },
        { letter: "B", text: "16" },
        { letter: "C", text: "24" },
        { letter: "D", text: "4" },
      ],
      correctLetter: "C",
      explanation: "4! = 4 × 3 × 2 × 1 = 24.",
    },
    quickRevTopic: "DIARY permutations: 5! = 120 → E",
  },
  {
    number: 32,
    title: "MISSING NUMBER IN A 3×3 GRID",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Find the missing number in the 3×3 grid: Row 1: 44, 49, 37 | Row 2: 52, ?, 41 | Row 3: 58, 35, 53",
    options: [
      { letter: "A", text: "66" },
      { letter: "B", text: "56" },
      { letter: "C", text: "77" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 77",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Number-pattern reasoning and systematic row/column testing."],
      },
      {
        heading: "2. Understand the concept",
        formula: "Middle = (First − Third) × 7",
        tables: [
          {
            headers: ["Row", "First", "Middle", "Third", "Check"],
            rows: [
              ["Row 1", "44", "49", "37", "(44 − 37) × 7 = 7 × 7 = 49"],
              ["Row 2", "52", "?", "41", "(52 − 41) × 7 = 11 × 7 = 77"],
              ["Row 3", "58", "35", "53", "(58 − 53) × 7 = 5 × 7 = 35"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "66", verdict: "incorrect", text: "Does not satisfy the row rule." },
      { letter: "B", label: "56", verdict: "incorrect", text: "Does not satisfy the row rule." },
      { letter: "C", label: "77", verdict: "correct", text: "(52 − 41) × 7 = 11 × 7 = 77." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only one listed value fits." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "77 is listed." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Both complete rows obey Middle = (First − Third) × 7. Applying it to Row 2 yields (52 − 41) × 7 = 77."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Strategy: test rows first, then columns/diagonals, checking arithmetic, squares, cubes and primes across every complete row."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Row rule = (first − third) × 7; missing value = 77."],
      },
    ],
    probableMcq: {
      question: "If Middle = 5 × (First − Third), what is the middle value for 31, ?, 25?",
      options: [
        { letter: "A", text: "25" },
        { letter: "B", text: "30" },
        { letter: "C", text: "35" },
        { letter: "D", text: "20" },
      ],
      correctLetter: "B",
      explanation: "(31 − 25) × 5 = 6 × 5 = 30.",
    },
    quickRevTopic: "3×3 grid: (first − third) × 7 = 77",
  },
  {
    number: 33,
    title: "MISSING TERM IN A NUMBER SERIES",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Find the missing number in the given series following the same pattern: 15, 20, 32, 62, 118, 248, ?",
    options: [
      { letter: "A", text: "428" },
      { letter: "B", text: "322" },
      { letter: "C", text: "368" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 428",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Multi-step series reasoning combining differences and prime numbers."],
      },
      {
        heading: "2. Understand the concept",
        formula: "Difference = Prime² + consecutive odd number   |   13² + 11 = 180",
        tables: [
          {
            headers: ["Transition", "Difference", "Pattern"],
            rows: [
              ["20 − 15", "5", "2² + 1"],
              ["32 − 20", "12", "3² + 3"],
              ["62 − 32", "30", "5² + 5"],
              ["118 − 62", "56", "7² + 7"],
              ["248 − 118", "130", "11² + 9"],
              ["? − 248", "180", "13² + 11 = 169 + 11"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "428", verdict: "correct", text: "248 + 180 = 428." },
      { letter: "B", label: "322", verdict: "incorrect", text: "Implies a difference of 74, not in the pattern." },
      { letter: "C", label: "368", verdict: "incorrect", text: "Implies a difference of 120, not in the pattern." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only A fits the intended pattern." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "428 is listed." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Next prime after 11 is 13; next odd add-on after 9 is 11. So 13² + 11 = 180 and 248 + 180 = 428."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Reasoning caution: Prefer the simplest consistent rule explaining all transitions and matching the options."],
      },
      {
        heading: "6. More Probable Questions",
        bullets: ["Next term in 3, 8, 15, 24, 35, ? → 48 (differences 5, 7, 9, 11, 13)."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Differences = prime² + odd number; next difference 180; next term 428."],
      },
    ],
    probableMcq: {
      question: "What is the next prime number after 19?",
      options: [
        { letter: "A", text: "21" },
        { letter: "B", text: "22" },
        { letter: "C", text: "23" },
        { letter: "D", text: "25" },
      ],
      correctLetter: "C",
      explanation: "21 = 3×7, 22 = 2×11, 25 = 5×5; 23 is prime.",
    },
    quickRevTopic: "Series: prime² + odd → 248 + 180 = 428",
  },
  {
    number: 34,
    title: "CODING-DECODING: FASTER, MONK AND GUIDE",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "In a code language, if FASTER is written as 2229212319 and MONK is written as 15161412, then how will GUIDE be written in the same language?",
    options: [
      { letter: "A", text: "192019423" },
      { letter: "B", text: "212219523" },
      { letter: "C", text: "222119522" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 212219523",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Coding-decoding tests pattern recognition, alphabet positions and alternating operations."],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Odd positions (1st, 3rd, 5th): reverse alphabet position (A=26..Z=1) + 1. Even positions (2nd, 4th, 6th): normal alphabet position (A=1..Z=26) + 1.",
        ],
        tables: [
          {
            headers: ["Letter", "Position", "Rule", "Value"],
            rows: [
              ["G", "1st (odd)", "Reverse (20) + 1", "21"],
              ["U", "2nd (even)", "Normal (21) + 1", "22"],
              ["I", "3rd (odd)", "Reverse (18) + 1", "19"],
              ["D", "4th (even)", "Normal (4) + 1", "5"],
              ["E", "5th (odd)", "Reverse (22) + 1", "23"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "192019423", verdict: "incorrect", text: "Does not match the alternating rule." },
      { letter: "B", label: "212219523", verdict: "correct", text: "Matches 21, 22, 19, 5, 23." },
      { letter: "C", label: "222119522", verdict: "incorrect", text: "Values do not match GUIDE under the rule." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only B fits." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "B is available." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: [
          "Verified on FASTER (22-2-9-21-23-19) and MONK (15-16-14-12). Applying to GUIDE yields 212219523.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Odd = reverse + 1; even = normal + 1; GUIDE = 212219523."],
      },
    ],
    probableMcq: {
      question: "If each letter is replaced by the next letter in the alphabet, CAT becomes:",
      options: [
        { letter: "A", text: "DBU" },
        { letter: "B", text: "BZS" },
        { letter: "C", text: "DCV" },
        { letter: "D", text: "EBT" },
      ],
      correctLetter: "A",
      explanation: "C→D, A→B, T→U gives DBU.",
    },
    quickRevTopic: "Coding: odd rev+1, even norm+1 → 212219523",
  },
  {
    number: 35,
    title: "RECTANGLE: AREA AND PERIMETER",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "A rectangle has an area 30 cm² and perimeter 26 cm. Its sides (in cm) are",
    options: [
      { letter: "A", text: "10, 3" },
      { letter: "B", text: "5, 6" },
      { letter: "C", text: "2, 15" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 10, 3",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Mensuration — must satisfy both area and perimeter simultaneously."],
      },
      {
        heading: "2. Understand the concept",
        formula: "Area = l × b = 30   |   Perimeter = 2(l + b) = 26  ⇒  l + b = 13",
        tables: [
          {
            headers: ["Option", "Area (cm²)", "Perimeter (cm)", "Verdict"],
            rows: [
              ["A: 10, 3", "30", "26", "Correct"],
              ["B: 5, 6", "30", "22", "Incorrect"],
              ["C: 2, 15", "30", "34", "Incorrect"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "10, 3", verdict: "correct", text: "10 × 3 = 30 and 2(10 + 3) = 26." },
      { letter: "B", label: "5, 6", verdict: "incorrect", text: "Area is 30, but perimeter is 22 cm." },
      { letter: "C", label: "2, 15", verdict: "incorrect", text: "Area is 30, but perimeter is 34 cm." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only A satisfies both conditions." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A is listed." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Only 10 and 3 give product 30 and sum 13."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "For a fixed perimeter, a square has the maximum area among rectangles.",
          "Area uses square units; perimeter uses linear units.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: ["Rectangle 8 cm × 5 cm; perimeter? → 26 cm."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["l + b = 13, lb = 30 → sides 10 cm and 3 cm."],
      },
    ],
    probableMcq: {
      question: "A square has perimeter 40 cm. Its area is:",
      options: [
        { letter: "A", text: "80 cm²" },
        { letter: "B", text: "100 cm²" },
        { letter: "C", text: "160 cm²" },
        { letter: "D", text: "400 cm²" },
      ],
      correctLetter: "B",
      explanation: "Side = 40/4 = 10 cm; Area = 10² = 100 cm².",
    },
    quickRevTopic: "Rectangle area 30, perimeter 26 → 10, 3",
  },
  {
    number: 36,
    title: "DISCOUNT FOLLOWED BY GST",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "A shopkeeper offers 10% discount on an item with marked price ₹400. If he charges 10% GST, then the final price of the item is",
    options: [
      { letter: "A", text: "₹380" },
      { letter: "B", text: "₹400" },
      { letter: "C", text: "₹396" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) ₹396",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Percentage, discount and taxation.",
          "Trap: applying GST to the marked price instead of the discounted taxable value.",
        ],
      },
      {
        heading: "2. Understand the concept",
        formula: "₹400 − 10% (₹40) = ₹360   |   ₹360 + 10% GST (₹36) = ₹396",
        paragraphs: [
          "Discount reduces the marked price first. GST is calculated on the taxable value after the discount.",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "₹380", verdict: "incorrect", text: "Not the result of applying GST to the discounted price." },
      { letter: "B", label: "₹400", verdict: "incorrect", text: "Original marked price, not final amount (−10% and +10% do not cancel on the new base)." },
      { letter: "C", label: "₹396", verdict: "correct", text: "₹360 + ₹36 GST = ₹396." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only C is correct." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "C is listed." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Discounted price is ₹360; 10% GST on ₹360 is ₹36; total payable = ₹396."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "Intra-State supply generally attracts CGST + SGST; inter-State supply generally attracts IGST.",
          "Bihar connection: Within Bihar, CGST + Bihar SGST generally apply for intra-State taxable supplies.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: ["GST 5% on ₹800 is? → ₹40."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["₹400 → ₹360 after discount → ₹396 after GST."],
      },
    ],
    probableMcq: {
      question: "₹1,000 discounted by 20% gives:",
      options: [
        { letter: "A", text: "₹750" },
        { letter: "B", text: "₹800" },
        { letter: "C", text: "₹820" },
        { letter: "D", text: "₹900" },
      ],
      correctLetter: "B",
      explanation: "20% of ₹1,000 is ₹200; ₹1,000 − ₹200 = ₹800.",
    },
    quickRevTopic: "₹400 −10% +10% GST = ₹396",
  },
  {
    number: 37,
    title: "LOGICAL ORDER OF CONSTITUTIONAL OFFICES",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Arrange the following words in logical and meaningful order:",
    statements: [
      "1. Vice President",
      "2. President",
      "3. Speaker",
      "4. Prime Minister",
      "5. Members of the Parliament",
    ],
    options: [
      { letter: "A", text: "5, 1, 2, 3, 4" },
      { letter: "B", text: "4, 2, 1, 3, 5" },
      { letter: "C", text: "2, 1, 4, 3, 5" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 2, 1, 4, 3, 5*",
    hasCaution: true,
    cautionNote:
      "Keyed logical order of major offices — NOT a constitutional succession sequence or single chain of command.",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Recognition of constitutional offices and parliamentary institutions."],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "The intended sequence is President → Vice President → Prime Minister → Speaker → Members of Parliament. Note that this is a keyed order, not the presidential succession list.",
        ],
        tables: [
          {
            headers: ["Office", "Constitutional role"],
            rows: [
              ["President", "Constitutional head of the Union"],
              ["Vice President", "Ex-officio Chairperson of Rajya Sabha"],
              ["Prime Minister", "Head of the Union Council of Ministers"],
              ["Speaker", "Presiding officer of Lok Sabha"],
              ["MPs", "Members of the two Houses of Parliament"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "5, 1, 2, 3, 4", verdict: "incorrect", text: "Begins with MPs and does not match the keyed order." },
      { letter: "B", label: "4, 2, 1, 3, 5", verdict: "incorrect", text: "Places the Prime Minister before the President and Vice President." },
      { letter: "C", label: "2, 1, 4, 3, 5", verdict: "correct", text: "Correct as keyed: President → Vice President → PM → Speaker → MPs." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only C is keyed." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "C is available." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Follows the standard descending seniority perception of the five listed Union/Parliamentary positions."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "Bihar connection: Bihar elects representatives to both Houses of Parliament; the Bihar Legislative Assembly has its own Speaker.",
        ],
      },
      {
        heading: "6. More Probable Questions",
        bullets: ["Union Council of Ministers is collectively responsible to? → Lok Sabha."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["President, Vice President, Prime Minister, Speaker, MPs — keyed sequence C."],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "The word 'logical' is not a precise constitutional category. Do not treat 2, 1, 4, 3, 5 as the order of presidential succession or the official Table of Precedence.",
      },
    ],
    probableMcq: {
      question: "The Vice President of India is the ex-officio Chairperson of:",
      options: [
        { letter: "A", text: "Lok Sabha" },
        { letter: "B", text: "Rajya Sabha" },
        { letter: "C", text: "NITI Aayog" },
        { letter: "D", text: "Finance Commission" },
      ],
      correctLetter: "B",
      explanation: "Under the Constitution, the Vice President serves as ex-officio Chairperson of the Rajya Sabha.",
    },
    quickRevTopic: "Logical order: 2, 1, 4, 3, 5 (keyed*)",
    quickRevNote: "* Not a constitutional succession sequence.",
  },
  {
    number: 38,
    title: "FRACTION OF PROPERTY RECEIVED BY EACH CHILD",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Reshma donates one-fourth of her property to a charity organization and divides the remaining property equally among her three children. The part of property each child gets is",
    options: [
      { letter: "A", text: "Half" },
      { letter: "B", text: "One-fourth" },
      { letter: "C", text: "Two-thirds" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) One-fourth",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Fractions and sequential distribution. Trap: dividing before subtracting the donation."],
      },
      {
        heading: "2. Understand the concept",
        formula: "Remaining = 1 − 1/4 = 3/4   |   Each child = (3/4) ÷ 3 = 1/4",
        paragraphs: [
          "Numerical check: If total property is ₹12 lakh, ₹3 lakh is donated; ₹9 lakh remains; each child gets ₹3 lakh (= 1/4 of ₹12 lakh).",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Half", verdict: "incorrect", text: "Each child gets one-third of the remainder, not half of the original." },
      { letter: "B", label: "One-fourth", verdict: "correct", text: "(3/4) ÷ 3 = 1/4." },
      { letter: "C", label: "Two-thirds", verdict: "incorrect", text: "Too large." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only B is correct." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "B is listed." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Three-fourths divided equally among three children gives one-fourth of the original property each."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Remaining = 3/4; divide by 3 = 1/4 each."],
      },
    ],
    probableMcq: {
      question: "If one-fifth is donated and the rest is divided equally among four children, each gets:",
      options: [
        { letter: "A", text: "One-fifth of original" },
        { letter: "B", text: "One-fourth of original" },
        { letter: "C", text: "One-third of original" },
        { letter: "D", text: "Half of original" },
      ],
      correctLetter: "A",
      explanation: "Remaining = 4/5; (4/5) ÷ 4 = 1/5.",
    },
    quickRevTopic: "Property fraction: (3/4) ÷ 3 = 1/4 each",
  },
  {
    number: 39,
    title: "PROPERTIES OF SQUARES AND RHOMBUSES",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText: "Which of the following statements is false?",
    options: [
      { letter: "A", text: "Every square is a rhombus." },
      { letter: "B", text: "Every square is a rectangle." },
      { letter: "C", text: "Every rhombus is a parallelogram." },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "E",
    correctAnswerDisplay: "(E) None of the above",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Geometry and hierarchy of quadrilaterals. Trap: reversing 'every square is a rectangle'."],
      },
      {
        heading: "2. Understand the concept",
        tables: [
          {
            headers: ["Shape", "Equal sides", "Four right angles", "Opposite sides parallel"],
            rows: [
              ["Parallelogram", "Opposite equal", "Not necessary", "Yes"],
              ["Rectangle", "Opposite equal", "Yes", "Yes"],
              ["Rhombus", "All four equal", "Not necessary", "Yes"],
              ["Square", "All four equal", "Yes", "Yes"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Every square is a rhombus", verdict: "incorrect", text: "True statement. A square has four equal sides." },
      { letter: "B", label: "Every square is a rectangle", verdict: "incorrect", text: "True statement. A square has four right angles." },
      { letter: "C", label: "Every rhombus is a parallelogram", verdict: "incorrect", text: "True statement. Opposite sides are parallel." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "No statement A–C is false." },
      { letter: "E", label: "None of the above", verdict: "correct", text: "All three statements A–C are true." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["A square satisfies both rectangle and rhombus definitions, and every rhombus is a special parallelogram."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["All A–C are true → answer E."],
      },
    ],
    probableMcq: {
      question: "Every rhombus always has:",
      options: [
        { letter: "A", text: "Four right angles" },
        { letter: "B", text: "All four sides equal" },
        { letter: "C", text: "Unequal diagonals only" },
        { letter: "D", text: "One pair of parallel sides only" },
      ],
      correctLetter: "B",
      explanation: "A rhombus is a parallelogram with all four sides equal.",
    },
    quickRevTopic: "All quadrilateral statements true → E",
  },
  {
    number: 40,
    title: "FAMILY RELATIONSHIP REASONING",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "In a family of some persons, B says that R is the daughter of my sister A, who is the only daughter of T. X is the child of T and Z, who is the grandmother of H. K is the mother of M, who is the only sister of H. X is unmarried. If S is the spouse of A, how is K related to S?",
    options: [
      { letter: "A", text: "Brother-in-law" },
      { letter: "B", text: "Sister-in-law" },
      { letter: "C", text: "Wife of brother-in-law" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Wife of brother-in-law*",
    hasCaution: true,
    cautionNote:
      "Compressed English wording does not spell out every parent-child link; follows the intended family-tree interpretation.",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Multi-generation blood relations and relations by marriage."],
      },
      {
        heading: "2. Understand the concept",
        flowSteps: [
          "T & Z are parents of A (only daughter), B (brother), and X (unmarried)",
          "S is spouse of A ⇒ B is S's brother-in-law",
          "Since X is unmarried, parent line for H & M goes through B",
          "K is mother of M & H ⇒ K is B's wife",
          "Therefore K = wife of S's brother-in-law",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Brother-in-law", verdict: "incorrect", text: "K is described as a mother; not a male in-law." },
      { letter: "B", label: "Sister-in-law", verdict: "incorrect", text: "Not the most precise keyed relation; specifically wife of S's brother-in-law." },
      { letter: "C", label: "Wife of brother-in-law", verdict: "correct", text: "K is B's wife; B is S's brother-in-law." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "C is the intended precise answer." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "C matches the intended family tree." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Converting each clue to a family tree places K as B's spouse, and B as S's brother-in-law."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["B is S's brother-in-law; K is B's wife → answer C."],
      },
    ],
    probableMcq: {
      question: "A is brother of B; B is mother of C. How is A related to C?",
      options: [
        { letter: "A", text: "Father" },
        { letter: "B", text: "Maternal uncle" },
        { letter: "C", text: "Paternal uncle" },
        { letter: "D", text: "Brother" },
      ],
      correctLetter: "B",
      explanation: "Mother's brother is the maternal uncle.",
    },
    quickRevTopic: "Blood relation: K = wife of brother-in-law*",
    quickRevNote: "* Compressed wording; follows intended family tree.",
  },
  {
    number: 41,
    title: "DISTRICT-LEVEL CONSUMER DISPUTE REDRESSAL",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "With reference to the Consumer Disputes Redressal at the district level in India, which one of the following statements is not correct?",
    options: [
      { letter: "A", text: "The District Forum entertains the complaints where the value of goods or services does not exceed rupees fifty lakhs." },
      { letter: "B", text: "The State Government can establish more than one District Forum in a district if it deems fit." },
      { letter: "C", text: "One of the members of the District Forum shall be a woman." },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "E",
    correctAnswerDisplay: "(E) None of the above* (terminology update)",
    hasCaution: true,
    cautionNote:
      "Question uses old name 'District Forum' (1986 Act); current body under Consumer Protection Act, 2019 is 'District Commission'.",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: [
          "Statutory consumer-protection bodies and grievance redressal.",
          "Shift from the 1986 Act to the Consumer Protection Act, 2019.",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Under the Consumer Protection Act, 2019 and 2021 Jurisdiction Rules, the district-level body is the District Consumer Disputes Redressal Commission (up to ₹50 lakh consideration paid).",
        ],
        tables: [
          {
            headers: ["Tier", "Jurisdiction under 2021 rules"],
            rows: [
              ["District Commission", "Consideration paid up to ₹50 lakh"],
              ["State Commission", "Above ₹50 lakh and up to ₹2 crore"],
              ["National Commission", "Above ₹2 crore"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Up to ₹50 lakh", verdict: "caution", text: "Correct in intended meaning (outdated name 'District Forum'). Current District Commission limit is ₹50 lakh." },
      { letter: "B", label: "More than one in a district", verdict: "incorrect", text: "Correct in intended framework." },
      { letter: "C", label: "One member shall be a woman", verdict: "incorrect", text: "Correct in intended examination framing." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Intended reading does not flag multiple incorrect statements." },
      { letter: "E", label: "None of the above", verdict: "correct", text: "None of A–C is treated as incorrect in the intended key." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["All three statements reflect the intended statutory features; hence E (none is incorrect)."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "2019 Act introduced CCPA, product liability, mediation, misleading-ad rules and e-commerce rules.",
          "Bihar connection: Bihar has a State Commission and district-level commissions.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Current name = District Commission; Act = 2019; district limit = up to ₹50 lakh."],
      },
    ],
    callouts: [
      {
        type: "CURRENT AFFAIRS UPDATE",
        text: "The 2019 Act replaced 'District Forum' with 'District Consumer Disputes Redressal Commission'.",
      },
    ],
    probableMcq: {
      question: "The current Consumer Protection Act in India was enacted in:",
      options: [
        { letter: "A", text: "1986" },
        { letter: "B", text: "2005" },
        { letter: "C", text: "2019" },
        { letter: "D", text: "2023" },
      ],
      correctLetter: "C",
      explanation: "The Consumer Protection Act, 2019 replaced the 1986 Act.",
    },
    quickRevTopic: "Consumer District Commission (2019 Act, ₹50 lakh)*",
    quickRevNote: "* Uses older 'District Forum' wording.",
  },
  {
    number: 42,
    title: "LEVEL OF PANCHAYAT SAMITI",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "At what level does a Panchayat Samiti operate a Panchayati Raj structure?",
    options: [
      { letter: "A", text: "Block-level body" },
      { letter: "B", text: "District level" },
      { letter: "C", text: "Gram Panchayat level" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Block-level body",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Panchayati Raj three-tier structure; central to Bihar rural administration."],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "The 73rd Constitutional Amendment Act, 1992 inserted Part IX (Articles 243–243O) and the Eleventh Schedule. Three tiers: Gram Panchayat (village), Panchayat Samiti (intermediate/block), and Zila Parishad (district). States with population ≤ 20 lakh may omit the intermediate tier (Art. 243B).",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Block-level body", verdict: "correct", text: "Panchayat Samiti is the intermediate/block-level body." },
      { letter: "B", label: "District level", verdict: "incorrect", text: "Zila Parishad is the district-level body." },
      { letter: "C", label: "Gram Panchayat level", verdict: "incorrect", text: "Gram Panchayat is the village-level body." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only block/intermediate level applies." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Panchayat Samiti bridges Gram Panchayats and the Zila Parishad at the block level."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "73rd Amendment effective: 24 April 1993. Eleventh Schedule: 29 subjects.",
          "Art. 243D (reservation), 243E (duration), 243G (powers), 243I (State Finance Commission), 243K (State Election Commission).",
          "Bihar connection: Three tiers are Gram Panchayat, Panchayat Samiti (block) and Zila Parishad (district).",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Gram = village; Samiti = block; Zila Parishad = district."],
      },
    ],
    probableMcq: {
      question: "How many subjects are listed in the Eleventh Schedule?",
      options: [
        { letter: "A", text: "18" },
        { letter: "B", text: "22" },
        { letter: "C", text: "29" },
        { letter: "D", text: "32" },
      ],
      correctLetter: "C",
      explanation: "The Eleventh Schedule lists 29 functional items for Panchayats.",
    },
    quickRevTopic: "Panchayat Samiti = block/intermediate level",
  },
  {
    number: 43,
    title: "NATIONAL EXTENSION SERVICE",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Which one of the following was established as the first programme of community development?",
    options: [
      { letter: "A", text: "Cooperation Movement" },
      { letter: "B", text: "National Extension Service" },
      { letter: "C", text: "Integrated Rural Development Programme" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) National Extension Service*",
    hasCaution: true,
    cautionNote:
      "Historical nuance: Community Development Programme (CDP) started 2 Oct 1952; National Extension Service (NES) followed 2 Oct 1953 to widen reach.",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Post-Independence rural development chronology and local governance."],
      },
      {
        heading: "2. Understand the concept",
        tables: [
          {
            headers: ["Year", "Programme/event", "Significance"],
            rows: [
              ["1952", "Community Development Programme (CDP)", "Launched 2 October 1952; integrated rural development"],
              ["1953", "National Extension Service (NES)", "Launched 2 October 1953; widened reach"],
              ["1957", "Balwantrai Mehta Committee", "Recommended 3-tier Panchayati Raj"],
              ["1959", "Panchayati Raj in Rajasthan", "Early three-tier implementation"],
              ["1980", "IRDP national implementation", "Anti-poverty programme"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Cooperation Movement", verdict: "incorrect", text: "Not the specific community-development programme asked for." },
      { letter: "B", label: "National Extension Service", verdict: "correct", text: "Correct as keyed (1953); extended community-development work across India." },
      { letter: "C", label: "IRDP", verdict: "incorrect", text: "Later anti-poverty programme implemented nationally from 1980." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "B is the intended answer." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "B is available." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Among the listed choices, NES (1953) is the keyed community-development programme."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Remember both dates: CDP (2 Oct 1952) and NES (2 Oct 1953)."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["CDP 1952; NES 1953; Balwantrai Mehta Committee 1957; IRDP 1980."],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "CDP itself began on 2 October 1952; NES followed on 2 October 1953 to extend community-development work more widely.",
      },
    ],
    probableMcq: {
      question: "The Community Development Programme (CDP) was launched on:",
      options: [
        { letter: "A", text: "2 October 1952" },
        { letter: "B", text: "15 August 1947" },
        { letter: "C", text: "26 January 1950" },
        { letter: "D", text: "2 October 1980" },
      ],
      correctLetter: "A",
      explanation: "CDP was launched on Gandhi Jayanti, 2 October 1952.",
    },
    quickRevTopic: "NES 1953 (CDP 1952)*",
    quickRevNote: "* Distinguish CDP 1952 from NES 1953.",
  },
  {
    number: 44,
    title: "“EQUALITY BEFORE LAW” AND ITS SOURCE",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "The phrase ‘equality before law’ used in Article 14 of the Indian Constitution has been borrowed from the Constitution of",
    options: [
      { letter: "A", text: "France" },
      { letter: "B", text: "Britain" },
      { letter: "C", text: "USA" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Britain",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Constitutional borrowing and distinguishing the two phrases inside Article 14."],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Article 14 guarantees (1) Equality before law (British Rule of Law tradition — negative concept: no one is above law) and (2) Equal protection of laws (US Fourteenth Amendment — positive concept: likes treated alike; reasonable classification allowed).",
        ],
        tables: [
          {
            headers: ["Feature", "Source association"],
            rows: [
              ["Parliamentary system / Rule of Law / equality before law", "Britain"],
              ["Fundamental Rights / equal protection / judicial review", "USA"],
              ["Directive Principles", "Ireland"],
              ["Concurrent List", "Australia"],
              ["Procedure established by law", "Japan"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "France", verdict: "incorrect", text: "Not the source association for this phrase." },
      { letter: "B", label: "Britain", verdict: "correct", text: "'Equality before law' derives from British Rule of Law tradition." },
      { letter: "C", label: "USA", verdict: "incorrect", text: "'Equal protection of laws' is associated with the US Constitution." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Question asks specifically about 'equality before law'." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "Britain is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Article 14's 'equality before law' reflects Dicey's British Rule of Law principle."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Article 14 applies to all persons (not only citizens). Reasonable classification requires intelligible differentia + rational nexus."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Equality before law = Britain; equal protection = USA; Article 14 = all persons."],
      },
    ],
    probableMcq: {
      question: "The phrase 'equal protection of the laws' in Article 14 is borrowed from:",
      options: [
        { letter: "A", text: "Britain" },
        { letter: "B", text: "USA" },
        { letter: "C", text: "Ireland" },
        { letter: "D", text: "Australia" },
      ],
      correctLetter: "B",
      explanation: "It is associated with the Fourteenth Amendment of the US Constitution.",
    },
    quickRevTopic: "Equality before law (Art. 14) → Britain",
  },
  {
    number: 45,
    title: "DURATION OF MAKING THE INDIAN CONSTITUTION",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "What was the duration in the making of the Indian Constitution?",
    options: [
      { letter: "A", text: "2 years 11 months and 18 days" },
      { letter: "B", text: "1 year 10 months and 12 days" },
      { letter: "C", text: "2 years 10 months and 5 days" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 2 years 11 months and 18 days",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Core Constituent Assembly milestone and timeline."],
      },
      {
        heading: "2. Understand the concept",
        tables: [
          {
            headers: ["Date", "Event"],
            rows: [
              ["9 Dec 1946", "First meeting (Dr Sachchidananda Sinha temporary Chairman)"],
              ["11 Dec 1946", "Dr Rajendra Prasad elected permanent President"],
              ["13 Dec 1946", "Objectives Resolution moved by Jawaharlal Nehru"],
              ["29 Aug 1947", "Drafting Committee appointed (Dr B. R. Ambedkar Chairman)"],
              ["26 Nov 1949", "Constitution adopted"],
              ["26 Jan 1950", "Constitution came into force"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "2 years 11 months and 18 days", verdict: "correct", text: "Accepted duration of constitution-making." },
      { letter: "B", label: "1 year 10 months and 12 days", verdict: "incorrect", text: "Shorter than the actual duration." },
      { letter: "C", label: "2 years 10 months and 5 days", verdict: "incorrect", text: "Does not match the accepted duration." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only A is correct." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A is available." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Accepted duration from first sitting (9 Dec 1946) to adoption (26 Nov 1949) is 2 years, 11 months and 18 days."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "Constitutional Adviser: B. N. Rau. Original Constitution: 395 Articles, 22 Parts, 8 Schedules.",
          "Bihar special: Dr Sachchidananda Sinha (Bihar) presided over the first meeting; Dr Rajendra Prasad was permanent President.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["2y 11m 18d; adopted 26 Nov 1949; effective 26 Jan 1950."],
      },
    ],
    probableMcq: {
      question: "Who chaired the Drafting Committee of the Indian Constitution?",
      options: [
        { letter: "A", text: "Dr B. R. Ambedkar" },
        { letter: "B", text: "Dr Rajendra Prasad" },
        { letter: "C", text: "B. N. Rau" },
        { letter: "D", text: "Jawaharlal Nehru" },
      ],
      correctLetter: "A",
      explanation: "Dr B. R. Ambedkar was Chairman of the Drafting Committee.",
    },
    quickRevTopic: "Constitution making: 2 yrs 11 months 18 days",
  },
  {
    number: 46,
    title: "COLLECTIVE RESPONSIBILITY OF STATE COUNCIL OF MINISTERS",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "The Council of Ministers in a State is collectively responsible to",
    options: [
      { letter: "A", text: "The Legislative Assembly" },
      { letter: "B", text: "The Chief Minister" },
      { letter: "C", text: "The Governor" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) The Legislative Assembly",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Distinguishing Governor, Chief Minister and Legislative Assembly accountability."],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Article 164(2) states that the State Council of Ministers is collectively responsible to the Legislative Assembly of the State. Ministers function as a team and must resign if a no-confidence motion passes.",
        ],
        tables: [
          {
            headers: ["Union", "State"],
            rows: [
              ["Article 75(3)", "Article 164(2)"],
              ["Responsible to Lok Sabha", "Responsible to Legislative Assembly"],
              ["President appoints PM", "Governor appoints CM"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "The Legislative Assembly", verdict: "correct", text: "Article 164(2) expressly states this." },
      { letter: "B", label: "The Chief Minister", verdict: "incorrect", text: "CM leads the Council but is not the House to which it is collectively responsible." },
      { letter: "C", label: "The Governor", verdict: "incorrect", text: "Constitutional head; political accountability is to the Assembly." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only A is the constitutional answer." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["In parliamentary democracy, collective executive responsibility is to the directly elected lower House."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Bihar connection: Bihar's Council of Ministers is collectively responsible to the Bihar Legislative Assembly."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["State = Legislative Assembly (Art. 164(2)); Union = Lok Sabha (Art. 75(3))."],
      },
    ],
    probableMcq: {
      question: "The Union Council of Ministers is collectively responsible to:",
      options: [
        { letter: "A", text: "Rajya Sabha" },
        { letter: "B", text: "Lok Sabha" },
        { letter: "C", text: "President" },
        { letter: "D", text: "Supreme Court" },
      ],
      correctLetter: "B",
      explanation: "Article 75(3) states collective responsibility to the Lok Sabha.",
    },
    quickRevTopic: "State Council → Legislative Assembly (Art. 164(2))",
  },
  {
    number: 47,
    title: "DECENTRALISATION AFTER THE 73RD AMENDMENT",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Consider the following statements. In the post-73rd Amendment era, there has to be decentralization of:",
    statements: [
      "1. Decision-making powers",
      "2. System as a whole",
      "3. Judicial powers",
      "4. Administrative powers",
      "Which of the above statements are correct?",
    ],
    options: [
      { letter: "A", text: "2, 3 and 4 only" },
      { letter: "B", text: "1, 2 and 3 only" },
      { letter: "C", text: "1, 2 and 4 only" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 1, 2 and 4 only",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Democratic decentralisation and scope of the 73rd Amendment."],
      },
      {
        heading: "2. Understand the concept",
        bullets: [
          "1. Decision-making powers — Correct (local development participation).",
          "2. System as a whole — Correct (institutional, political, administrative and fiscal dimensions).",
          "3. Judicial powers — Incorrect (73rd Amendment does not mandate general judicial devolution to Panchayats).",
          "4. Administrative powers — Correct (local planning and implementation via Art. 243G).",
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "2, 3 and 4 only", verdict: "incorrect", text: "Includes judicial powers; excludes decision-making powers." },
      { letter: "B", label: "1, 2 and 3 only", verdict: "incorrect", text: "Includes judicial powers; excludes administrative powers." },
      { letter: "C", label: "1, 2 and 4 only", verdict: "correct", text: "Matches the intended decentralisation dimensions." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only C is correct." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "C is available." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["The 73rd Amendment covers decision-making, systemic and administrative decentralisation, not general judicial devolution."],
      },
      {
        heading: "5. Related facts",
        bullets: [
          "Art. 243G enables State Legislatures to endow Panchayats with Eleventh Schedule powers (29 subjects).",
          "Bihar connection: Funds, functions and functionaries are central to effective devolution.",
        ],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Decision-making + system-level + administrative; not judicial → C."],
      },
    ],
    probableMcq: {
      question: "Which Article deals with powers, authority and responsibilities of Panchayats?",
      options: [
        { letter: "A", text: "Article 243G" },
        { letter: "B", text: "Article 243K" },
        { letter: "C", text: "Article 131" },
        { letter: "D", text: "Article 368" },
      ],
      correctLetter: "A",
      explanation: "Article 243G covers powers, authority and responsibilities of Panchayats.",
    },
    quickRevTopic: "73rd Amendment: 1, 2, 4 (not judicial) → C",
  },
  {
    number: 48,
    title: "REPRESENTATION IN THE RAJYA SABHA",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText: "The representation in the Rajya Sabha includes",
    options: [
      { letter: "A", text: "Members nominated by the President of India" },
      { letter: "B", text: "Members directly elected by citizens" },
      { letter: "C", text: "Members indirectly elected by citizens through their representatives" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Federal representation, direct vs indirect election, and nominated members."],
      },
      {
        heading: "2. Understand the concept",
        tables: [
          {
            headers: ["Feature", "Lok Sabha", "Rajya Sabha"],
            rows: [
              ["Nature", "Lower House", "Upper House (permanent)"],
              ["Election", "Direct popular election", "Indirect (elected MLAs) + 12 nominated"],
              ["Minimum age", "25 years", "30 years"],
              ["Presiding officer", "Speaker", "Vice President (ex-officio Chairperson)"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Nominated by President", verdict: "correct", text: "Correct statement. President nominates 12 members (Art. 80)." },
      { letter: "B", label: "Directly elected by citizens", verdict: "incorrect", text: "Rajya Sabha members are not directly elected by citizens." },
      { letter: "C", label: "Indirectly elected", verdict: "correct", text: "Correct statement. Elected by elected MLAs via STV." },
      { letter: "D", label: "More than one of the above", verdict: "correct", text: "A and C are both correct." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "A and C are valid." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Rajya Sabha consists of up to 238 indirectly elected State/UT representatives plus 12 President-nominated members (max 250)."],
      },
      {
        heading: "5. Related facts",
        bullets: ["One-third of members retire every two years; each member's term is six years."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["12 nominated + indirectly elected State representatives; answer D."],
      },
    ],
    probableMcq: {
      question: "How many members are nominated by the President to the Rajya Sabha?",
      options: [
        { letter: "A", text: "2" },
        { letter: "B", text: "10" },
        { letter: "C", text: "12" },
        { letter: "D", text: "14" },
      ],
      correctLetter: "C",
      explanation: "Article 80 provides for 12 nominated members in literature, science, art and social service.",
    },
    quickRevTopic: "Rajya Sabha: nominated + indirectly elected → D",
  },
  {
    number: 49,
    title: "MATTERS CONCERNING THE SUPREME COURT",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "Which of the following is concerned with the Supreme Court of India?",
    options: [
      { letter: "A", text: "Collegium system" },
      { letter: "B", text: "Appellate jurisdiction" },
      { letter: "C", text: "Original jurisdiction" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Multiple constitutional dimensions of the Supreme Court."],
      },
      {
        heading: "2. Understand the concept",
        tables: [
          {
            headers: ["Article", "Subject"],
            rows: [
              ["124", "Establishment & constitution; judges"],
              ["129", "Court of Record"],
              ["131", "Original jurisdiction (federal disputes)"],
              ["132–134", "Appellate jurisdiction"],
              ["136", "Special Leave Petition"],
              ["141", "Binding nature of SC law"],
              ["143", "Advisory jurisdiction"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Collegium system", verdict: "correct", text: "Judicially evolved process for recommending appointments/transfers of SC and HC judges." },
      { letter: "B", label: "Appellate jurisdiction", verdict: "correct", text: "Final appellate court (Articles 132–134)." },
      { letter: "C", label: "Original jurisdiction", verdict: "correct", text: "Article 131 federal disputes." },
      { letter: "D", label: "More than one of the above", verdict: "correct", text: "A, B and C all concern the Supreme Court." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "All three are relevant." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Collegium (Second/Third Judges Cases; 2015 NJAC struck down), appellate and original jurisdiction all pertain to the SC."],
      },
      {
        heading: "5. Related facts",
        bullets: ["Bihar connection: SC hears appeals from Patna High Court where constitutional conditions are met."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Collegium + appellate + original jurisdiction all concern SC → D."],
      },
    ],
    probableMcq: {
      question: "Original jurisdiction of the Supreme Court in federal disputes is under:",
      options: [
        { letter: "A", text: "Article 124" },
        { letter: "B", text: "Article 131" },
        { letter: "C", text: "Article 141" },
        { letter: "D", text: "Article 143" },
      ],
      correctLetter: "B",
      explanation: "Article 131 provides original jurisdiction for specified Union-State and inter-State disputes.",
    },
    quickRevTopic: "SC: collegium + appellate + original → D",
  },
  {
    number: 50,
    title: "MINIMUM AGE FOR PANCHAYAT ELECTIONS",
    section: "68th BPSC Prelims — Phase 2 (Q26–Q50)",
    sectionCode: "P2",
    questionText:
      "The minimum age for contesting elections to the Panchayati Raj Institutions should be how many years according to the 73rd Constitutional Amendment Act?",
    options: [
      { letter: "A", text: "18 years" },
      { letter: "B", text: "21 years" },
      { letter: "C", text: "25 years" },
      { letter: "D", text: "More than one of the above" },
      { letter: "E", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 21 years",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        bullets: ["Distinguishing voting age from candidate eligibility across tiers."],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Article 243F states that a person shall not be disqualified for Panchayat membership on the ground of being less than 25 years old if they have attained 21 years.",
        ],
        tables: [
          {
            headers: ["Activity", "Minimum age"],
            rows: [
              ["Voting in elections", "18 years"],
              ["Contesting Panchayat elections", "21 years"],
              ["Lok Sabha / State Assembly", "25 years"],
              ["Rajya Sabha / State Legislative Council", "30 years"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "18 years", verdict: "incorrect", text: "18 is the voting age, not Panchayat candidate age." },
      { letter: "B", label: "21 years", verdict: "correct", text: "Article 243F recognises 21 years." },
      { letter: "C", label: "25 years", verdict: "incorrect", text: "Applies to Lok Sabha and State Legislative Assembly." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only B is correct." },
      { letter: "E", label: "None of the above", verdict: "incorrect", text: "B is available." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Why the correct option is right",
        paragraphs: ["Article 243F sets the minimum contesting age for Panchayati Raj Institutions at 21 years."],
      },
      {
        heading: "5. Related facts",
        bullets: ["National Panchayati Raj Day is observed on 24 April (73rd Amendment effective 24 April 1993)."],
      },
      {
        heading: "7. Quick revision note",
        bullets: ["Panchayat 21; voter 18; Lok Sabha/Assembly 25; Rajya Sabha/Council 30."],
      },
    ],
    probableMcq: {
      question: "Which Article deals with disqualifications for Panchayat membership?",
      options: [
        { letter: "A", text: "Article 243D" },
        { letter: "B", text: "Article 243E" },
        { letter: "C", text: "Article 243F" },
        { letter: "D", text: "Article 243K" },
      ],
      correctLetter: "C",
      explanation: "Article 243F covers disqualifications for membership of Panchayats.",
    },
    quickRevTopic: "Panchayat election minimum age = 21 years",
  },
]
