import type { SolvedQuestion } from "./types"

export const BPSC_70TH_Q26_50: SolvedQuestion[] = [
  {
    number: 26,
    title: "EXOTHERMIC AND ENDOTHERMIC PROCESSES",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Which of the following are exothermic processes?",
    statements: [
      "1. Evaporation of water.",
      "2. Dilution of an acid (H₂SO₄).",
      "3. Reaction of water with quick lime.",
      "4. Sublimation of camphor (crystals).",
    ],
    options: [
      { letter: "A", text: "i and iv" },
      { letter: "B", text: "i and ii" },
      { letter: "C", text: "iii and iv" },
      { letter: "D", text: "ii and iii" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) ii and iii",
    conceptSections: [
      {
        heading: "Concept: Heat exchange in chemical and physical processes",
        paragraphs: [
          "Exothermic: Heat is released into the surroundings. Endothermic: Heat is absorbed from the surroundings.",
        ],
        formula: "CaO + H₂O → Ca(OH)₂ + Heat  (Quicklime + Water → Slaked lime, strongly exothermic)",
        tables: [
          {
            headers: ["Process", "Nature", "Reason"],
            rows: [
              ["Evaporation of water", "Endothermic", "Water absorbs heat to overcome intermolecular attraction."],
              ["Dilution of concentrated H₂SO₄", "Exothermic", "Hydration of acid releases considerable heat."],
              ["Water + quicklime", "Exothermic", "Chemical reaction releases heat."],
              ["Sublimation of camphor", "Endothermic", "Camphor absorbs heat to change directly from solid to gas."],
            ],
          },
        ],
      },
      {
        heading: "Why BPSC asked this & PYQ trend",
        paragraphs: [
          "Tests basic chemistry through everyday phenomena — distinguishing heat absorption from heat release. BPSC frequently asks about physical and chemical changes, heat, acids, bases, metals and everyday chemical reactions.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "i and iv", verdict: "incorrect", text: "Both evaporation and sublimation are endothermic processes." },
      { letter: "B", label: "i and ii", verdict: "incorrect", text: "Evaporation (i) is endothermic." },
      { letter: "C", label: "iii and iv", verdict: "incorrect", text: "Sublimation (iv) is endothermic." },
      { letter: "D", label: "ii and iii", verdict: "correct", text: "Both dilution of H₂SO₄ and water + quicklime release heat." },
    ],
    probableMcq: {
      question: "Is freezing of water exothermic or endothermic?",
      options: [
        { letter: "A", text: "Exothermic" },
        { letter: "B", text: "Endothermic" },
        { letter: "C", text: "Neither" },
        { letter: "D", text: "Depends only on container" },
      ],
      correctLetter: "A",
      explanation: "Freezing releases heat to the surroundings (exothermic); melting of ice absorbs heat (endothermic).",
    },
    quickRevTopic: "Exothermic processes",
  },
  {
    number: 27,
    title: "CAPITAL OF THE CHERA DYNASTY",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Which of the following was the capital of the Chera dynasty?",
    options: [
      { letter: "A", text: "Madurai" },
      { letter: "B", text: "Kuravur/Karur" },
      { letter: "C", text: "Kanchipuram" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Kuravur/Karur (with historical qualification)*",
    hasCaution: true,
    cautionNote:
      "The Chera capital is traditionally called Vanji; its modern identification with Karur (vs Kerala locations) is debated among historians.",
    conceptSections: [
      {
        heading: "Concept: Three ancient Tamil kingdoms",
        paragraphs: [
          "The Cheras, Cholas and Pandyas were the three major powers of ancient southern India. The Chera capital is traditionally called Vanji; Karur is one important identification while other interpretations associate Vanji with locations in Kerala.",
        ],
        tables: [
          {
            headers: ["Dynasty", "Important capital/centre", "Region"],
            rows: [
              ["Chera", "Vanji (identified by some historians with Karur; location debated)", "Kerala and western Tamil region"],
              ["Chola", "Uraiyur; later Thanjavur and Gangaikonda Cholapuram", "Tamil Nadu"],
              ["Pandya", "Madurai", "Southern Tamil Nadu"],
            ],
          },
        ],
      },
      {
        heading: "Why BPSC asked this & PYQ trend",
        paragraphs: [
          "Tests ancient South Indian political geography, especially Sangam-age kingdoms. Trend: dynasty–capital, ruler–title, literary source–period, and region–kingdom matching.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Madurai", verdict: "incorrect", text: "Capital of the Pandya dynasty." },
      { letter: "B", label: "Kuravur/Karur", verdict: "caution", text: "Widely accepted exam answer; traditionally called Vanji (modern location debated)." },
      { letter: "C", label: "Kanchipuram", verdict: "incorrect", text: "Famous capital of the Pallavas." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only B matches the Chera capital." },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "Do not confuse the traditional capital name Vanji with the debated modern geographical identification.",
      },
    ],
    probableMcq: {
      question: "Which ancient Tamil dynasty was associated with Madurai?",
      options: [
        { letter: "A", text: "Cheras" },
        { letter: "B", text: "Early Cholas" },
        { letter: "C", text: "Pandyas" },
        { letter: "D", text: "Pallavas" },
      ],
      correctLetter: "C",
      explanation: "Madurai was the capital of the Pandya dynasty; Uraiyur was associated with early Cholas.",
    },
    quickRevTopic: "Chera dynasty",
    quickRevNote: "*",
  },
  {
    number: 28,
    title: "MATHEMATICAL OPERATOR SUBSTITUTION",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "If means +, – means, x means and + means x, then the value of (36×4)-8×4 4+8×2+16+1 is",
    options: [
      { letter: "A", text: "12" },
      { letter: "B", text: "8" },
      { letter: "C", text: "10" },
      { letter: "D", text: "0" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 0 (Supplied key — unverified due to missing symbols)*",
    hasCaution: true,
    cautionNote:
      "Original operator definitions and spacing were lost during copying ('If means +, – means, x means and + means x' and '4 4+8'). Cannot be independently verified without the original printed question.",
    conceptSections: [
      {
        heading: "Concept: Mathematical operator substitution",
        paragraphs: [
          "In symbol-substitution problems, arithmetic operators are reassigned new meanings. The expression must be rewritten using those assigned meanings before applying BODMAS.",
        ],
      },
      {
        heading: "Why BPSC asked this & PYQ trend",
        paragraphs: [
          "Tests logical substitution, arithmetic operations and BODMAS. Trend: symbol substitution, coded operations, simplification and number series.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "12", verdict: "caution", text: "Cannot be verified without the original printed symbols." },
      { letter: "B", label: "8", verdict: "caution", text: "Cannot be verified without the original printed symbols." },
      { letter: "C", label: "10", verdict: "caution", text: "Cannot be verified without the original printed symbols." },
      { letter: "D", label: "0", verdict: "caution", text: "Supplied answer key; requires original printed question to confirm." },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Correction required: Recover the original printed question or a clear image before treating option D as confirmed.",
      },
    ],
    quickRevTopic: "Operator substitution",
    quickRevNote: "*",
  },
  {
    number: 29,
    title: "SAHAJANAND SARASWATI AND LOK SANGRAHA",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "To highlight the hardships faced by the peasants, Sahajanand Saraswati published which newspaper?",
    options: [
      { letter: "A", text: "Indian Nation" },
      { letter: "B", text: "Nirbal Sevak" },
      { letter: "C", text: "Lok Sangraha" },
      { letter: "D", text: "The Broken Wing" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Lok Sangraha",
    conceptSections: [
      {
        heading: "Concept: Peasant movement in Bihar",
        paragraphs: [
          "Swami Sahajanand Saraswati was a major leader of the Indian peasant movement who organised peasants against exploitative zamindari practices.",
        ],
        bullets: [
          "Founded Bihar Provincial Kisan Sabha in 1929.",
          "All India Kisan Sabha established in 1936; Sahajanand Saraswati became its first president.",
          "Lok Sangraha was associated with his effort to highlight peasant hardships.",
        ],
        tables: [
          {
            caption: "Probable follow-up revision",
            headers: ["Topic", "Important fact"],
            rows: [
              ["Bihar Provincial Kisan Sabha", "1929"],
              ["All India Kisan Sabha", "1936"],
              ["First president of AIKS", "Swami Sahajanand Saraswati"],
              ["Important peasant movement in Bihar", "Champaran & anti-zamindari mobilisation"],
              ["Champaran Satyagraha", "1917"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Indian Nation", verdict: "incorrect", text: "Not the newspaper published by Sahajanand Saraswati." },
      { letter: "B", label: "Nirbal Sevak", verdict: "incorrect", text: "Not the answer." },
      { letter: "C", label: "Lok Sangraha", verdict: "correct", text: "Published by Swami Sahajanand Saraswati to highlight peasant hardships." },
      { letter: "D", label: "The Broken Wing", verdict: "incorrect", text: "Poetry collection by Sarojini Naidu, not a peasant newspaper." },
    ],
    quickRevTopic: "Sahajanand Saraswati",
  },
  {
    number: 30,
    title: "DECOMPOSITION",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "The process of breaking down organic matter by micro organisms is called",
    options: [
      { letter: "A", text: "Decomposition" },
      { letter: "B", text: "Fermentation" },
      { letter: "C", text: "Respiration" },
      { letter: "D", text: "Photosynthesis" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Decomposition",
    conceptSections: [
      {
        heading: "Concept: Decomposition in an ecosystem",
        paragraphs: [
          "Decomposition is the biological breakdown of dead plants, animals and organic wastes into simpler substances by decomposers (mainly bacteria and fungi).",
        ],
        numbered: [
          "Fragmentation — breaking organic matter into smaller pieces.",
          "Leaching — soluble nutrients move into the soil.",
          "Catabolism — enzymes break complex substances into simpler compounds.",
          "Humification — formation of dark-coloured humus.",
          "Mineralisation — release of inorganic nutrients.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Decomposition", verdict: "correct", text: "Breakdown of organic matter by microorganisms." },
      { letter: "B", label: "Fermentation", verdict: "incorrect", text: "Anaerobic breakdown of sugars." },
      { letter: "C", label: "Respiration", verdict: "incorrect", text: "Cellular release of energy from food." },
      { letter: "D", label: "Photosynthesis", verdict: "incorrect", text: "Synthesis of organic food using sunlight." },
    ],
    quickRevTopic: "Decomposition",
  },
  {
    number: 31,
    title: "POSTAL BALLOT FACILITY FOR SENIOR CITIZENS",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "What is the eligibility age, after the changes made in March 2024, for senior citizens to vote by postal ballot?",
    options: [
      { letter: "A", text: "82 years" },
      { letter: "B", text: "90 years" },
      { letter: "C", text: "85 years" },
      { letter: "D", text: "80 years" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 85 years",
    hasCaution: true,
    cautionNote: "85 is the postal ballot eligibility age for senior citizens, NOT the voting age (still 18).",
    conceptSections: [
      {
        heading: "Concept: Postal ballot and senior citizens",
        paragraphs: [
          "The Conduct of Elections Rules, 1961 were amended in 2024 to raise the age threshold for senior citizens eligible for postal ballot voting from 80 years to 85 years.",
          "Postal ballots are also available to notified categories including eligible persons with disabilities and essential-service voters.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "82 years", verdict: "incorrect", text: "Not the notified threshold." },
      { letter: "B", label: "90 years", verdict: "incorrect", text: "Too high." },
      { letter: "C", label: "85 years", verdict: "correct", text: "Revised threshold under the March 2024 amendment." },
      { letter: "D", label: "80 years", verdict: "incorrect", text: "This was the earlier threshold before March 2024." },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "The 85-year threshold is only for the optional postal-ballot facility. The minimum voting age in India remains 18 years (61st Amendment).",
      },
    ],
    probableMcq: {
      question: "Which Article of the Constitution provides for the Election Commission of India?",
      options: [
        { letter: "A", text: "Article 280" },
        { letter: "B", text: "Article 324" },
        { letter: "C", text: "Article 352" },
        { letter: "D", text: "Article 243K" },
      ],
      correctLetter: "B",
      explanation: "Article 324 establishes the Election Commission of India; Article 243K covers the State Election Commission.",
    },
    quickRevTopic: "Postal ballot age",
    quickRevNote: "*",
  },
  {
    number: 32,
    title: "REVOLUTIONARY ORGANISATIONS AND THEIR HEADQUARTERS",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Match the List – I with List – II choose the correct answer:",
    listMatch: {
      list1Title: "List-I (Organization)",
      list1Items: [
        "1. Swadeshi Sevak Home",
        "2. United India House",
        "3. Yugantar Ashram",
        "4. INA or Azad Hind Fauj",
      ],
      list2Title: "List-II (Headquarter)",
      list2Items: ["a. Vancouver", "b. Seattle", "c. San Francisco", "d. Rangoon"],
    },
    options: [
      { letter: "A", text: "I-c, II-d, III – a, IV – b" },
      { letter: "B", text: "I-a, II-b, III – c, IV – d" },
      { letter: "C", text: "I-d, II-c, III – a, IV –" },
      { letter: "D", text: "I-d, II – c, III – b, IV-a" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) I-a, II-b, III-c, IV-d",
    conceptSections: [
      {
        heading: "Concept: Indian revolutionary activities abroad",
        tables: [
          {
            headers: ["Organisation", "Location", "Significance"],
            rows: [
              ["Swadeshi Sevak Home", "Vancouver, Canada", "Indian immigrant mobilisation"],
              ["United India House", "Seattle, USA", "Centre for Indian nationalist activity"],
              ["Yugantar Ashram", "San Francisco, USA", "Associated with the Ghadar movement (1913)"],
              ["INA / Azad Hind Fauj", "Rangoon (operational centre)", "Important base during Burma campaign"],
            ],
          },
        ],
        bullets: [
          "Ghadar Party was established in 1913 in San Francisco (newspaper: Ghadar).",
          "Lala Hardayal was a prominent organiser; Yugantar Ashram became an important centre.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Mismatched locations." },
      { letter: "B", verdict: "correct", text: "All four organisation–headquarter pairs match." },
      { letter: "C", verdict: "incorrect", text: "Incorrect matching." },
      { letter: "D", verdict: "incorrect", text: "Incorrect matching." },
    ],
    quickRevTopic: "Revolutionary organisations",
  },
  {
    number: 33,
    title: "ARTICLE 243J — PANCHAYAT ACCOUNTS",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      'Under Article “243J” which of the following can make provisions to the maintenance of accounts by Panchayats?',
    options: [
      { letter: "A", text: "District Collector" },
      { letter: "B", text: "State Finance Commission" },
      { letter: "C", text: "Parliament" },
      { letter: "D", text: "State Legislature" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) State Legislature",
    conceptSections: [
      {
        heading: "Concept: Article 243J of the Constitution",
        paragraphs: [
          "Article 243J empowers the State Legislature to make provisions regarding maintenance of accounts by Panchayats and the auditing of such accounts.",
        ],
        tables: [
          {
            caption: "Related Panchayati Raj Articles (Part IX, 73rd Amendment 1992)",
            headers: ["Article", "Subject"],
            rows: [
              ["243A", "Gram Sabha"],
              ["243B", "Constitution of Panchayats"],
              ["243C", "Composition of Panchayats"],
              ["243D", "Reservation of seats"],
              ["243E", "Duration of Panchayats (5 years)"],
              ["243G", "Powers and responsibilities"],
              ["243H", "Taxes and funds"],
              ["243I", "State Finance Commission"],
              ["243J", "Audit of Panchayat accounts"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "District Collector", verdict: "incorrect", text: "Executive officer, not the legislative authority under Art. 243J." },
      { letter: "B", label: "State Finance Commission", verdict: "incorrect", text: "Covered under Article 243I." },
      { letter: "C", label: "Parliament", verdict: "incorrect", text: "Local government is a State subject." },
      { letter: "D", label: "State Legislature", verdict: "correct", text: "Empowered under Article 243J." },
    ],
    quickRevTopic: "Article 243J",
  },
  {
    number: 34,
    title: "13TH WTO MINISTERIAL CONFERENCE",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "Where was the 13th Ministerial Conference of the World Trade Organization (WTO) held in February 2024?",
    options: [
      { letter: "A", text: "Indonesia" },
      { letter: "B", text: "Switzerland" },
      { letter: "C", text: "Argentina" },
      { letter: "D", text: "Abu Dhabi" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Abu Dhabi",
    conceptSections: [
      {
        heading: "Concept: WTO Ministerial Conference",
        paragraphs: [
          "MC13 was held in Abu Dhabi, UAE, from 26–29 February 2024. The Ministerial Conference is WTO's highest decision-making body (meets at least once every two years).",
        ],
        bullets: [
          "WTO established: 1 January 1995 (replaced GATT).",
          "Headquarters: Geneva, Switzerland.",
          "Key principles: Most-Favoured-Nation (MFN), National Treatment, Trade facilitation.",
        ],
        tables: [
          {
            headers: ["Agreement", "Area"],
            rows: [
              ["TRIPS", "Intellectual property"],
              ["GATS", "Trade in services"],
              ["GATT", "Trade in goods (predecessor framework)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Indonesia", verdict: "incorrect", text: "Did not host MC13." },
      { letter: "B", label: "Switzerland", verdict: "incorrect", text: "Hosts WTO HQ (Geneva), not MC13." },
      { letter: "C", label: "Argentina", verdict: "incorrect", text: "Hosted an earlier conference (MC11)." },
      { letter: "D", label: "Abu Dhabi", verdict: "correct", text: "Hosted MC13 (26–29 February 2024)." },
    ],
    quickRevTopic: "WTO MC13",
  },
  {
    number: 35,
    title: "COAL RESERVES IN INDIA",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "In which of the following states of India has major reserves of coal?",
    options: [
      { letter: "A", text: "Odisha" },
      { letter: "B", text: "Jharkhand" },
      { letter: "C", text: "Chhattisgarh" },
      { letter: "D", text: "All the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) All the above",
    hasCaution: true,
    cautionNote: "Reserve estimates and state-wise production rankings change with official reporting years.",
    conceptSections: [
      {
        heading: "Concept: Coal distribution in India",
        paragraphs: ["Most of India’s major coal deposits are associated with Gondwana formations."],
        tables: [
          {
            headers: ["State", "Important coalfields"],
            rows: [
              ["Jharkhand", "Jharia, Bokaro, Giridih, North Karanpura"],
              ["Odisha", "Talcher, Ib Valley"],
              ["Chhattisgarh", "Korba, Mand-Raigarh, Hasdeo-Arand"],
            ],
          },
        ],
        bullets: [
          "Anthracite — highest carbon content and highest grade.",
          "Bituminous — widely used in Indian industries and power generation.",
          "Lignite — lower-grade brown coal.",
          "Peat — lowest degree of coalification.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Odisha", verdict: "correct", text: "Contains Talcher and Ib Valley coalfields." },
      { letter: "B", label: "Jharkhand", verdict: "correct", text: "Contains Jharia (coking coal), Bokaro, Giridih." },
      { letter: "C", label: "Chhattisgarh", verdict: "correct", text: "Contains Korba, Mand-Raigarh, Hasdeo-Arand." },
      { letter: "D", label: "All the above", verdict: "correct", text: "All three states hold major Gondwana coal reserves." },
    ],
    quickRevTopic: "Coal reserves",
    quickRevNote: "*",
  },
  {
    number: 36,
    title: "COUNTING TRIANGLES",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "How many triangles are there in the following figure PQRS?",
    options: [
      { letter: "A", text: "18" },
      { letter: "B", text: "12" },
      { letter: "C", text: "16" },
      { letter: "D", text: "10" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 12 (Figure PQRS missing — unverified)*",
    hasCaution: true,
    cautionNote:
      "The original figure PQRS is missing from the pasted text. The answer 12 cannot be independently checked without the diagram.",
    conceptSections: [
      {
        heading: "Concept: Figure-based reasoning",
        numbered: [
          "Count smallest individual triangles.",
          "Count triangles formed by combining two or more smaller triangles.",
          "Count larger triangles formed by combining multiple sections.",
          "Check triangles in all orientations.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "18", verdict: "caution", text: "Cannot verify without figure PQRS." },
      { letter: "B", label: "12", verdict: "caution", text: "Supplied answer key; figure PQRS required for verification." },
      { letter: "C", label: "16", verdict: "caution", text: "Cannot verify without figure PQRS." },
      { letter: "D", label: "10", verdict: "caution", text: "Cannot verify without figure PQRS." },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "The actual figure PQRS is missing from the pasted question. Do not treat option B (12) as independently verified until the original diagram is available.",
      },
    ],
    quickRevTopic: "Triangle counting",
    quickRevNote: "*",
  },
  {
    number: 37,
    title: "STRUCTURAL AND FUNCTIONAL UNIT OF LIFE",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "What is the structural and functional unit of life?",
    options: [
      { letter: "A", text: "Tissue" },
      { letter: "B", text: "Organism" },
      { letter: "C", text: "Cell" },
      { letter: "D", text: "Organ" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Cell",
    conceptSections: [
      {
        heading: "Concept: Cell — the basic unit of life",
        bullets: [
          "Matthias Schleiden (1838): Plants are composed of cells.",
          "Theodor Schwann (1839): Animals are composed of cells.",
          "Rudolf Virchow (1855): New cells arise from pre-existing cells.",
        ],
        tables: [
          {
            caption: "Important cell organelles",
            headers: ["Organelle", "Main function"],
            rows: [
              ["Nucleus", "Controls cellular activities; contains genetic material"],
              ["Mitochondria", "ATP production (powerhouse of the cell)"],
              ["Ribosome", "Protein synthesis"],
              ["Endoplasmic reticulum", "Protein/lipid synthesis and transport"],
              ["Golgi apparatus", "Modification and packaging"],
              ["Lysosome", "Intracellular digestion (suicidal bag)"],
              ["Chloroplast", "Photosynthesis in plants"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Tissue", verdict: "incorrect", text: "Group of similar cells working together." },
      { letter: "B", label: "Organism", verdict: "incorrect", text: "Complete living individual." },
      { letter: "C", label: "Cell", verdict: "correct", text: "Smallest structural and functional unit of life." },
      { letter: "D", label: "Organ", verdict: "incorrect", text: "Structure composed of multiple tissues." },
    ],
    quickRevTopic: "Cell",
  },
  {
    number: 38,
    title: "NEWSPAPERS AND THEIR EDITORS",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Match the following and choose the correct answer.",
    listMatch: {
      list1Title: "Newspaper",
      list1Items: ["1. Free Hindustan", "2. Indian Opinion", "3. Voice of India", "4. Bengalee"],
      list2Title: "Editor",
      list2Items: [
        "a. Mahatma Gandhi",
        "b. Dadabhai Nauroji",
        "c. Surendranath Banerjee",
        "d. Taraknath Das",
      ],
    },
    options: [
      { letter: "A", text: "I-c, II-a, III-d, IV-b" },
      { letter: "B", text: "I-d, II-c, III-b, IV-a" },
      { letter: "C", text: "I-c, II-d, III-a, IV-b" },
      { letter: "D", text: "I-d, II-a, III-b, IV-c" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) I-d, II-a, III-b, IV-c",
    conceptSections: [
      {
        heading: "Concept: Press and the Indian national movement",
        tables: [
          {
            headers: ["Newspaper", "Associated editor/person"],
            rows: [
              ["Free Hindustan", "Taraknath Das"],
              ["Indian Opinion", "Mahatma Gandhi"],
              ["Voice of India", "Dadabhai Naoroji"],
              ["The Bengalee", "Surendranath Banerjee"],
              ["Kesari / Mahratta", "Bal Gangadhar Tilak"],
              ["New India", "Annie Besant"],
              ["Bande Mataram", "Aurobindo Ghosh"],
              ["The Hindu", "G. Subramania Iyer"],
              ["Amrita Bazar Patrika", "Sisir Kumar Ghosh and Motilal Ghosh"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Mismatched editors." },
      { letter: "B", verdict: "incorrect", text: "II and IV reversed." },
      { letter: "C", verdict: "incorrect", text: "Mismatched editors." },
      { letter: "D", verdict: "correct", text: "All four newspaper–editor pairs match." },
    ],
    quickRevTopic: "Newspapers and editors",
  },
  {
    number: 39,
    title: "INDEX OF INDUSTRIAL PRODUCTION (IIP)",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "According to the Index of Industrial Production (IIP) data from the Ministry of Statistics and Programme Implementation, which indices experienced significant growth in Financial Year 2023?",
    options: [
      { letter: "A", text: "Manufacturing and consumer goods" },
      { letter: "B", text: "Capital goods and infrastructure/ construction goods" },
      { letter: "C", text: "Consumer goods and infrastructure/ construction goods" },
      { letter: "D", text: "Consumer goods and capital goods" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Capital goods and infrastructure/construction goods",
    conceptSections: [
      {
        heading: "Concept: Index of Industrial Production (IIP)",
        paragraphs: [
          "Published by the National Statistical Office (NSO) under MoSPI, IIP measures changes in the volume of industrial production over time.",
          "FY 2022–23 figures quoted in the question: capital goods ~10.95% growth and infrastructure/construction goods ~8.1% growth.",
        ],
        tables: [
          {
            headers: ["Broad Sector", "Weight in IIP"],
            rows: [
              ["Manufacturing", "77.63%"],
              ["Mining", "14.37%"],
              ["Electricity", "7.99%"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Consumer goods did not lead growth like capital/infra goods." },
      { letter: "B", verdict: "correct", text: "Capital goods (~10.95%) and infrastructure/construction goods (~8.1%) led FY23 growth." },
      { letter: "C", verdict: "incorrect", text: "Consumer goods lagged." },
      { letter: "D", verdict: "incorrect", text: "Consumer goods lagged." },
    ],
    quickRevTopic: "IIP",
  },
  {
    number: 40,
    title: "INDIA–CHINA–ENGLAND TRIANGULAR TRADE",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "What was the chief economic foundation of the triangular commerce between India, China and England?",
    options: [
      { letter: "A", text: "Black pepper" },
      { letter: "B", text: "Silk" },
      { letter: "C", text: "Opium" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Opium",
    conceptSections: [
      {
        heading: "Concept: Colonial triangular trade",
        flowSteps: [
          "India → Opium (Bihar & Gangetic belt) → China",
          "China → Tea and other goods → Britain",
          "Britain → Manufactured goods & commercial control → India",
        ],
        tables: [
          {
            headers: ["Event", "Year"],
            rows: [
              ["First Opium War", "1839–1842"],
              ["Treaty of Nanking", "1842"],
              ["Second Opium War", "1856–1860"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Black pepper", verdict: "incorrect", text: "Major spice trade item, not the foundation of the 19th-century triangular trade." },
      { letter: "B", label: "Silk", verdict: "incorrect", text: "Important commodity, not the chief colonial financing engine here." },
      { letter: "C", label: "Opium", verdict: "correct", text: "Financed British purchases of Chinese tea." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only opium is correct." },
    ],
    quickRevTopic: "Triangular trade",
  },
  {
    number: 41,
    title: "MALIK KAFUR — HAZAR DINARI",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: 'Malik Kafur also known as “Hazar Dinari” was bought by whom?',
    options: [
      { letter: "A", text: "Nusrat Khan" },
      { letter: "B", text: "Alauddin Khilji" },
      { letter: "C", text: "Ghiyasuddin Tughlaq" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Nusrat Khan",
    conceptSections: [
      {
        heading: "Concept: Alauddin Khilji’s military expansion",
        paragraphs: [
          "Malik Kafur was acquired by Alauddin Khilji’s general Nusrat Khan during the Gujarat campaign of 1299. He later led Delhi Sultanate campaigns deep into the Deccan and southern India.",
        ],
        tables: [
          {
            headers: ["Region/kingdom", "Important target"],
            rows: [
              ["Gujarat", "Gujarat campaign, 1299"],
              ["Devagiri", "Yadava kingdom"],
              ["Warangal", "Kakatiya kingdom"],
              ["Dwarasamudra", "Hoysala kingdom"],
              ["Madurai region", "Pandya kingdom"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Nusrat Khan", verdict: "correct", text: "General of Alauddin Khilji who bought Malik Kafur in Gujarat (1299)." },
      { letter: "B", label: "Alauddin Khilji", verdict: "incorrect", text: "Sultan whom Malik Kafur served; Nusrat Khan actually purchased him." },
      { letter: "C", label: "Ghiyasuddin Tughlaq", verdict: "incorrect", text: "Founder of the Tughlaq dynasty, later period." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only A is correct." },
    ],
    quickRevTopic: "Malik Kafur",
  },
  {
    number: 42,
    title: "42ND CONSTITUTIONAL AMENDMENT",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "Which two words have been incorporated in the Preamble by the 42nd Amendment?",
    options: [
      { letter: "A", text: "Socialist and sovereign" },
      { letter: "B", text: "Secular and socialist" },
      { letter: "C", text: "Democratic and socialist" },
      { letter: "D", text: "Republic and secular" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Secular and socialist",
    conceptSections: [
      {
        heading: "Concept: 42nd Constitutional Amendment Act, 1976 (Mini Constitution)",
        paragraphs: [
          "Added three words to the Preamble: Socialist, Secular, and Integrity. Also added Fundamental Duties (Part IVA / Art. 51A), Art. 39A (free legal aid) and Art. 48A (environment protection).",
        ],
        tables: [
          {
            headers: ["Original wording", "Changed wording"],
            rows: [
              ["Sovereign Democratic Republic", "Sovereign Socialist Secular Democratic Republic"],
              ["Unity of the Nation", "Unity and Integrity of the Nation"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Sovereign was already in the original Preamble." },
      { letter: "B", verdict: "correct", text: "Secular and Socialist (along with Integrity) were added in 1976." },
      { letter: "C", verdict: "incorrect", text: "Democratic was already in the original Preamble." },
      { letter: "D", verdict: "incorrect", text: "Republic was already in the original Preamble." },
    ],
    quickRevTopic: "42nd Amendment",
  },
  {
    number: 43,
    title: "PCRA",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Which of the following is the full form of PCRA?",
    options: [
      { letter: "A", text: "Petroleum Conservation Research Association" },
      { letter: "B", text: "Public Council of Research Association" },
      { letter: "C", text: "Partial Counting of Remaining Amendment" },
      { letter: "D", text: "Public Conservations Research Association" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Petroleum Conservation Research Association",
    conceptSections: [
      {
        heading: "Concept: Petroleum Conservation Research Association",
        paragraphs: [
          "PCRA operates under the Ministry of Petroleum and Natural Gas to promote conservation of petroleum products, fuel efficiency and energy awareness.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "correct", text: "Official full form of PCRA." },
      { letter: "B", verdict: "incorrect", text: "Incorrect expansion." },
      { letter: "C", verdict: "incorrect", text: "Incorrect expansion." },
      { letter: "D", verdict: "incorrect", text: "Incorrect expansion." },
    ],
    quickRevTopic: "PCRA",
  },
  {
    number: 44,
    title: "SHOMPEN TRIBE AND 2024 LOK SABHA ELECTION",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "In which Lok Sabha seat, one of India’s Particularly Vulnerable Tribal Groups (PVTGs), Shompen tribe, for the first time exercised their democratic right to vote in April 2024?",
    options: [
      { letter: "A", text: "Tura" },
      { letter: "B", text: "Andaman and Nicobar" },
      { letter: "C", text: "Tripura East" },
      { letter: "D", text: "Vizianagram, Andhra Pradesh" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Andaman and Nicobar",
    conceptSections: [
      {
        heading: "Concept: Shompen tribe & PVTGs",
        paragraphs: [
          "The Shompen are an indigenous PVTG community of Great Nicobar Island (Andaman and Nicobar Islands). They voted for the first time in the 2024 Lok Sabha election.",
          "India identifies 75 PVTGs (category started as PTGs in 1975, renamed PVTGs in 2006). Note: Shompen and Sentinelese (North Sentinel Island) are two distinct communities.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Tura", verdict: "incorrect", text: "Meghalaya constituency." },
      { letter: "B", label: "Andaman and Nicobar", verdict: "correct", text: "Great Nicobar is part of the Andaman and Nicobar constituency." },
      { letter: "C", label: "Tripura East", verdict: "incorrect", text: "Tripura constituency." },
      { letter: "D", label: "Vizianagram", verdict: "incorrect", text: "Andhra Pradesh constituency." },
    ],
    quickRevTopic: "Shompen tribe",
  },
  {
    number: 45,
    title: "CHENNAI–ANDAMAN AND NICOBAR UNDERSEA CABLE",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "When was the undersea cable-based Chennai-Andaman and Nicobar (CANI) Project inaugurated and dedicated to the nation by Prime Minister Shri Narendra Modi?",
    options: [
      { letter: "A", text: "January 26, 2023" },
      { letter: "B", text: "August 10, 2020" },
      { letter: "C", text: "August 15, 2022" },
      { letter: "D", text: "August 10, 2019" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) August 10, 2020",
    conceptSections: [
      {
        heading: "Concept: Submarine optical fibre cable connectivity",
        paragraphs: [
          "Inaugurated on 10 August 2020, CANI connected mainland India (Chennai) with the Andaman and Nicobar Islands via undersea optical fibre — transforming broadband speed, telemedicine, education, e-governance and strategic communications.",
        ],
        bullets: [
          "Capital of Andaman & Nicobar: Sri Vijaya Puram (formerly Port Blair).",
          "Channel separating Andaman and Nicobar: Ten Degree Channel.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "January 26, 2023", verdict: "incorrect", text: "Not the inauguration date." },
      { letter: "B", label: "August 10, 2020", verdict: "correct", text: "Official inauguration date of CANI." },
      { letter: "C", label: "August 15, 2022", verdict: "incorrect", text: "Not the inauguration date." },
      { letter: "D", label: "August 10, 2019", verdict: "incorrect", text: "One year too early." },
    ],
    quickRevTopic: "CANI project",
  },
  {
    number: 46,
    title: "BIHULA FESTIVAL",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "Bihula Festival is celebrated especially in which one of the following districts in Bihar usually in August each year?",
    options: [
      { letter: "A", text: "Sitamarhi" },
      { letter: "B", text: "Darbhanga" },
      { letter: "C", text: "Bhagalpur" },
      { letter: "D", text: "Patna" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Bhagalpur",
    conceptSections: [
      {
        heading: "Concept: Bihula Festival and Anga region",
        paragraphs: [
          "Bihula festival is especially associated with Bhagalpur and the Anga region of Bihar, connected with the folk tradition of Bihula–Bishahari and worship of Manasa Devi (serpent goddess).",
        ],
        tables: [
          {
            headers: ["Festival", "Associated place/region"],
            rows: [
              ["Bihula festival", "Bhagalpur"],
              ["Sonepur Mela", "Sonepur, Saran"],
              ["Pitrapaksha Mela", "Gaya"],
              ["Shravani Mela", "Sultanganj–Deoghar route"],
              ["Chhath Puja", "Across Bihar"],
              ["Rajgir Mahotsav", "Rajgir, Nalanda"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Sitamarhi", verdict: "incorrect", text: "Not the centre of Bihula festival." },
      { letter: "B", label: "Darbhanga", verdict: "incorrect", text: "Mithila cultural centre." },
      { letter: "C", label: "Bhagalpur", verdict: "correct", text: "Primary centre of Bihula festival (Anga region)." },
      { letter: "D", label: "Patna", verdict: "incorrect", text: "Not the primary centre." },
    ],
    quickRevTopic: "Bihula festival",
  },
  {
    number: 47,
    title: "FLUID PART OF BLOOD",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Which of the following is the fluid part of the blood?",
    options: [
      { letter: "A", text: "Blood platelets" },
      { letter: "B", text: "RBC" },
      { letter: "C", text: "WBC" },
      { letter: "D", text: "Plasma" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Plasma",
    conceptSections: [
      {
        heading: "Concept: Composition of blood",
        paragraphs: [
          "Plasma forms ~55% of blood volume (formed elements ~45%). Key plasma proteins: Albumin (osmotic pressure), Globulins (antibodies/transport) and Fibrinogen (blood clotting).",
        ],
        tables: [
          {
            headers: ["Component", "Main function"],
            rows: [
              ["Plasma", "Liquid medium transporting nutrients, hormones, proteins and waste"],
              ["RBC", "Transport oxygen using haemoglobin"],
              ["WBC", "Defence against infection"],
              ["Platelets", "Blood clotting"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Platelets", verdict: "incorrect", text: "Solid cellular fragments for clotting." },
      { letter: "B", label: "RBC", verdict: "incorrect", text: "Oxygen-carrying cells." },
      { letter: "C", label: "WBC", verdict: "incorrect", text: "Immune defence cells." },
      { letter: "D", label: "Plasma", verdict: "correct", text: "Fluid matrix of blood (~55% volume)." },
    ],
    quickRevTopic: "Plasma",
  },
  {
    number: 48,
    title: "OFFICE OF PROFIT",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText:
      "Which Article of the Constitution restricts a Member of Parliament to hold the office of profit?",
    options: [
      { letter: "A", text: "Article 102 (1) (d)" },
      { letter: "B", text: "Article 102 (1) (a)" },
      { letter: "C", text: "Article 102 (1) (c)" },
      { letter: "D", text: "Article 102 (1) (b)" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Article 102(1)(a)",
    conceptSections: [
      {
        heading: "Concept: Office of Profit",
        paragraphs: [
          "Article 102(1)(a) disqualifies an MP who holds an office of profit under the Union or any State Government (except offices exempted by Parliament by law), protecting legislative independence from executive influence.",
        ],
        tables: [
          {
            headers: ["Provision", "Subject"],
            rows: [
              ["Article 102(1)(a)", "Office of profit — MPs"],
              ["Article 191(1)(a)", "Office of profit — MLAs/MLCs"],
              ["Article 103", "Decision on disqualification of MPs (President + EC opinion)"],
              ["Article 192", "Decision on disqualification of State legislators"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "102(1)(d)", verdict: "incorrect", text: "Deals with citizenship/foreign allegiance." },
      { letter: "B", label: "102(1)(a)", verdict: "correct", text: "Deals specifically with office of profit." },
      { letter: "C", label: "102(1)(c)", verdict: "incorrect", text: "Deals with undischarged insolvent." },
      { letter: "D", label: "102(1)(b)", verdict: "incorrect", text: "Deals with unsound mind." },
    ],
    quickRevTopic: "Office of profit",
  },
  {
    number: 49,
    title: "CHACH NAMA",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "“Chach Nama” was translated Persian by",
    options: [
      { letter: "A", text: "Muhammad Ali Bin Abu Bakr Kufi" },
      { letter: "B", text: "Nurrudin Muhammad Aufi" },
      { letter: "C", text: "Shams-i-Siraj" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Muhammad Ali Bin Abu Bakr Kufi",
    conceptSections: [
      {
        heading: "Concept: Chach Nama and Arab conquest of Sindh",
        paragraphs: [
          "Chach Nama is an important chronicle of Sindh and the Arab conquest led by Muhammad bin Qasim (712 CE). It was translated into Persian by Muhammad Ali bin Hamid bin Abu Bakr Kufi in 1216 CE.",
        ],
        tables: [
          {
            headers: ["Event", "Approximate year"],
            rows: [
              ["Arab conquest of Sindh under Muhammad bin Qasim", "712 CE"],
              ["Chach Nama Persian translation", "1216 CE"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Muhammad Ali Bin Abu Bakr Kufi", verdict: "correct", text: "Translated Chach Nama into Persian in 1216 CE." },
      { letter: "B", label: "Nurrudin Muhammad Aufi", verdict: "incorrect", text: "Different medieval author." },
      { letter: "C", label: "Shams-i-Siraj", verdict: "incorrect", text: "Author of Tarikh-i-Firoz Shahi." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only A is correct." },
    ],
    quickRevTopic: "Chach Nama",
  },
  {
    number: 50,
    title: "TESLA — SI UNIT OF MAGNETIC FLUX DENSITY",
    section: "70th BPSC Prelims — Batch 2 (Q26–Q50)",
    sectionCode: "B2",
    questionText: "Which of the following is equivalent to Tesla?",
    options: [
      { letter: "A", text: "Newton per ampere-second" },
      { letter: "B", text: "Newton per ampere meter" },
      { letter: "C", text: "Ampere per Newton" },
      { letter: "D", text: "Newton per Coulomb" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Newton per ampere meter",
    conceptSections: [
      {
        heading: "Concept: Magnetic flux density",
        formula: "F = BIL sin θ   ⇒   B = F / (I × L)   ⇒   1 Tesla = 1 N / (A · m)",
        tables: [
          {
            headers: ["Quantity", "SI unit"],
            rows: [
              ["Magnetic flux", "Weber (Wb)"],
              ["Magnetic flux density", "Tesla (T)"],
              ["Electric current", "Ampere (A)"],
              ["Electric charge", "Coulomb (C)"],
              ["Electric potential", "Volt (V)"],
              ["Resistance", "Ohm (Ω)"],
              ["Force", "Newton (N)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Incorrect dimension." },
      { letter: "B", verdict: "correct", text: "1 T = 1 N/(A·m)." },
      { letter: "C", verdict: "incorrect", text: "Incorrect dimension." },
      { letter: "D", verdict: "incorrect", text: "Unit of electric field strength, not magnetic flux density." },
    ],
    quickRevTopic: "Tesla",
  },
]
