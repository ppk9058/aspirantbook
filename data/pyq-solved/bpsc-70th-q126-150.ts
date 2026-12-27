import type { SolvedQuestion } from "./types"

export const BPSC_70TH_Q126_150: SolvedQuestion[] = [
  {
    number: 126,
    title: "DISQUALIFICATION OF MLA (OTHER THAN TENTH SCHEDULE)",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Who decides the disqualification of members of State Legislative Assembly, for matters other than those in the tenth schedule of the Constitution?",
    options: [
      { letter: "A", text: "State Election Commission" },
      { letter: "B", text: "High Court" },
      { letter: "C", text: "Governor" },
      { letter: "D", text: "Speaker Legislative Assembly" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Governor",
    conceptSections: [
      {
        heading: "1. Articles 173, 191, 192 & Tenth Schedule",
        paragraphs: [
          "Article 191 के तहत disqualification के प्रश्न पर निर्णय Governor (Article 192) करता है — लेकिन Election Commission of India की राय लेकर और उसी के अनुसार। Tenth Schedule (Anti-Defection, 52nd Amendment 1985) पर निर्णय Speaker/Chairman करता है (Kihoto Hollohan v. Zachillhu, 1992: judicial review के अधीन)।",
        ],
        tables: [
          {
            headers: ["Disqualification", "Decision-making Authority"],
            rows: [
              ["Article 191 — सामान्य disqualification (MLA)", "Governor under Article 192 (ECI opinion)"],
              ["Tenth Schedule — Anti-defection (MLA/MLC)", "Speaker / Chairman"],
              ["Article 102 — सामान्य disqualification (MP)", "President under Article 103 (ECI opinion)"],
              ["Tenth Schedule — Anti-defection (MP)", "Lok Sabha Speaker / Rajya Sabha Chairman"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "State Election Commission", verdict: "incorrect", text: "Handles local body elections, not MLA disqualification." },
      { letter: "B", label: "High Court", verdict: "incorrect", text: "Not the primary authority under Article 192." },
      { letter: "C", label: "Governor", verdict: "correct", text: "Decides under Article 192 on Election Commission of India's opinion." },
      { letter: "D", label: "Speaker Legislative Assembly", verdict: "incorrect", text: "Decides Tenth Schedule (anti-defection) cases, not Article 191." },
    ],
    probableMcq: {
      question: "Under which Article does the President decide on disqualification of an MP (other than Tenth Schedule)?",
      options: [
        { letter: "A", text: "Article 102" },
        { letter: "B", text: "Article 103" },
        { letter: "C", text: "Article 191" },
        { letter: "D", text: "Article 192" },
      ],
      correctLetter: "B",
      explanation: "Article 103 (President decides on Article 102 grounds). For MLAs: Article 192 (Governor decides on Article 191 grounds).",
    },
    quickRevTopic: "MLA disqualification (Governor)",
  },
  {
    number: 127,
    title: "BIHAR BUDGET 2024–25 — HIGHEST ALLOCATION",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which sector received the highest allocation in the Bihar Budget 2024-25?",
    options: [
      { letter: "A", text: "Infrastructure" },
      { letter: "B", text: "Education" },
      { letter: "C", text: "Agriculture" },
      { letter: "D", text: "Health" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Education",
    conceptSections: [
      {
        heading: "1. Bihar Budget 2024–25 Sector-wise Allocation",
        paragraphs: [
          "Finance Minister Samrat Chaudhary ने 13 February 2024 को Bihar Budget 2024–25 प्रस्तुत किया। Education sector को सर्वाधिक ~21.4% आवंटित किया गया (fiscal deficit target: ~3% of GSDP)।",
        ],
        tables: [
          {
            headers: ["Sector", "Share of Expenditure"],
            rows: [
              ["Education", "21.4%"],
              ["Rural Development", "10.6%"],
              ["Health", "5.7%"],
              ["Police", "5.3%"],
              ["Agriculture", "3.1%"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Infrastructure", verdict: "incorrect", text: "Lower than Education's 21.4% share." },
      { letter: "B", label: "Education", verdict: "correct", text: "Highest allocation at ~21.4% of expenditure." },
      { letter: "C", label: "Agriculture", verdict: "incorrect", text: "3.1% share." },
      { letter: "D", label: "Health", verdict: "incorrect", text: "5.7% share." },
    ],
    probableMcq: {
      question: "Approximately what percentage of expenditure was allocated to Education in the Bihar Budget 2024–25?",
      options: [
        { letter: "A", text: "10.6%" },
        { letter: "B", text: "15.2%" },
        { letter: "C", text: "21.4%" },
        { letter: "D", text: "25.0%" },
      ],
      correctLetter: "C",
      explanation: "Education received ~21.4% of total expenditure.",
    },
    quickRevTopic: "Bihar Budget 2024–25 (Education)",
  },
  {
    number: 128,
    title: "FIRST UNESCO CITY OF LITERATURE IN INDIA — KOZHIKODE",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      'In June 2024, which city was named India\'s "First UNESCO City of Literature"?',
    options: [
      { letter: "A", text: "Varanasi" },
      { letter: "B", text: "Hyderabad" },
      { letter: "C", text: "Delhi" },
      { letter: "D", text: "Kozhikode" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Kozhikode",
    conceptSections: [
      {
        heading: "1. UNESCO Creative Cities Network (since 2004)",
        paragraphs: [
          "UNESCO Creative Cities की 7 categories हैं: Crafts & Folk Art, Design, Film, Gastronomy, Literature, Music, और Media Arts। June 2024 में Kozhikode (Kerala) को India का पहला UNESCO City of Literature घोषित किया गया।",
        ],
        tables: [
          {
            caption: "Indian Cities in UNESCO Creative Cities Network",
            headers: ["City", "Category"],
            rows: [
              ["Kozhikode", "Literature"],
              ["Hyderabad", "Gastronomy"],
              ["Mumbai", "Film"],
              ["Jaipur", "Crafts and Folk Art"],
              ["Varanasi", "Music"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Varanasi", verdict: "incorrect", text: "City of Music." },
      { letter: "B", label: "Hyderabad", verdict: "incorrect", text: "City of Gastronomy." },
      { letter: "C", label: "Delhi", verdict: "incorrect", text: "Not India's first UNESCO City of Literature." },
      { letter: "D", label: "Kozhikode", verdict: "correct", text: "Named India's first UNESCO City of Literature in June 2024." },
    ],
    probableMcq: {
      question: "Hyderabad is part of the UNESCO Creative Cities Network under which category?",
      options: [
        { letter: "A", text: "Literature" },
        { letter: "B", text: "Music" },
        { letter: "C", text: "Gastronomy" },
        { letter: "D", text: "Film" },
      ],
      correctLetter: "C",
      explanation: "Hyderabad is Gastronomy; Varanasi is Music; Mumbai is Film; Jaipur is Crafts & Folk Art.",
    },
    quickRevTopic: "UNESCO City of Literature",
  },
  {
    number: 129,
    title: "MANVI MADHU KASHYAP — BIHAR'S FIRST TRANSGENDER SI",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Manvi Madhu Kashyap recently became Bihar's first transgender",
    options: [
      { letter: "A", text: "Traffic Police Inspector" },
      { letter: "B", text: "Sub-Inspector of Police" },
      { letter: "C", text: "Havildar in Bihar Regiment" },
      { letter: "D", text: "Bus Driver in state transport" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Sub-Inspector of Police",
    conceptSections: [
      {
        heading: "1. Manvi Madhu Kashyap & Constitutional Rights",
        paragraphs: [
          "July 2024 में Manvi Madhu Kashyap बिहार की पहली transgender police Sub-Inspector बनीं। NALSA Judgment (2014) और Transgender Persons (Protection of Rights) Act, 2019 उनके अधिकारों व समान अवसरों को मान्यता देते हैं।",
        ],
        tables: [
          {
            headers: ["Article", "Provision"],
            rows: [
              ["Article 14", "Equality before law"],
              ["Article 15", "Prohibition of discrimination"],
              ["Article 16", "Equality of opportunity in public employment"],
              ["Article 21", "Right to life and personal liberty"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Traffic Police Inspector", verdict: "incorrect", text: "Incorrect rank." },
      { letter: "B", label: "Sub-Inspector of Police", verdict: "correct", text: "Bihar's first transgender police Sub-Inspector (July 2024)." },
      { letter: "C", label: "Havildar in Bihar Regiment", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", label: "Bus Driver in state transport", verdict: "incorrect", text: "Incorrect." },
    ],
    probableMcq: {
      question: "In which year did the Supreme Court deliver the landmark NALSA judgment recognising transgender rights?",
      options: [
        { letter: "A", text: "2012" },
        { letter: "B", text: "2014" },
        { letter: "C", text: "2017" },
        { letter: "D", text: "2019" },
      ],
      correctLetter: "B",
      explanation: "NALSA judgment: 2014. Transgender Persons (Protection of Rights) Act: 2019.",
    },
    quickRevTopic: "Manvi Madhu Kashyap",
  },
  {
    number: 130,
    title: "HISTORICAL RACIAL CLASSIFICATION — EAST ASIA",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which of the following human races inhabitates in China, Mangolia and Japan?",
    options: [
      { letter: "A", text: "Mongoloid" },
      { letter: "B", text: "Nordic" },
      { letter: "C", text: "Australoid" },
      { letter: "D", text: "Negro" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Mongoloid (पुरानी terminology)*",
    hasCaution: true,
    cautionNote:
      "Scientific clarification: modern genetics and anthropology reject rigid biological racial classifications. 'Mongoloid' is only the expected answer under the older textbook terminology used by the question.",
    conceptSections: [
      {
        heading: "1. Historical Terminology vs Modern Genetics",
        paragraphs: [
          "आज modern genetics और anthropology मानव जाति को कठोर biological races में नहीं बाँटते। मानव genetic variation जटिल और निरंतर है। यह तालिका केवल पुराने प्रश्नपत्र की terminology समझने के लिए है:",
        ],
        tables: [
          {
            headers: ["Historical Term", "Traditional Geographical Association"],
            rows: [
              ["Mongoloid", "East Asia (China, Mongolia, Japan)"],
              ["Nordic", "Northern Europe"],
              ["Australoid", "Aboriginal populations of Australia in older classifications"],
              ["Negro", "Sub-Saharan African populations in older classifications"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Mongoloid", verdict: "caution", text: "Expected answer in old classification framework (not modern biology)." },
      { letter: "B", label: "Nordic", verdict: "incorrect", text: "Traditionally linked to Northern Europe." },
      { letter: "C", label: "Australoid", verdict: "incorrect", text: "Traditionally linked to Australia." },
      { letter: "D", label: "Negro", verdict: "incorrect", text: "Traditionally linked to Sub-Saharan Africa." },
    ],
    quickRevTopic: "Old racial classification",
    quickRevNote: "*",
  },
  {
    number: 131,
    title: "RUCHIRA KAMBOJ — UNESCO & UN",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which one of the following is true about Ruchira Kamboj, who was the first woman to become the Indian Ambassador to the United Nations who retired recently?",
    options: [
      { letter: "A", text: "She held the position of Permanent Representative of India to UNESCO- Paris" },
      { letter: "B", text: "She was the first woman Indian Ambassador to USA" },
      { letter: "C", text: "She was a member of the NITI Ayog" },
      { letter: "D", text: "She was a member of Indian Council of World Affairs" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Permanent Representative of India to UNESCO, Paris*",
    hasCaution: true,
    cautionNote:
      "Answer key correction: the supplied explanation mistakenly states option C at the end; the correct option is A.",
    conceptSections: [
      {
        heading: "1. Ruchira Kamboj — Diplomatic Positions",
        bullets: [
          "Permanent Representative of India to UNESCO, Paris: 2014–2016",
          "Ambassador of India to Bhutan: 2017–2019",
          "Permanent Representative of India to the United Nations, New York: 2022–2024 (first woman in this post)",
        ],
        tables: [
          {
            caption: "International Organisations & HQs",
            headers: ["Organisation", "Headquarters"],
            rows: [
              ["UNESCO", "Paris"],
              ["United Nations", "New York"],
              ["WHO / WTO", "Geneva"],
              ["IMF / World Bank", "Washington, D.C."],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "PR to UNESCO, Paris", verdict: "correct", text: "Served as India's Permanent Representative to UNESCO (2014–2016)." },
      { letter: "B", label: "First woman Ambassador to USA", verdict: "incorrect", text: "That was Vijaya Lakshmi Pandit." },
      { letter: "C", label: "Member of NITI Aayog", verdict: "incorrect", text: "Incorrect (coaching note typo)." },
      { letter: "D", label: "Member of ICWA", verdict: "incorrect", text: "Not the correct fact asked." },
    ],
    probableMcq: {
      question: "Who was the first woman Indian Ambassador to the United States?",
      options: [
        { letter: "A", text: "Ruchira Kamboj" },
        { letter: "B", text: "Vijaya Lakshmi Pandit" },
        { letter: "C", text: "Nirupama Rao" },
        { letter: "D", text: "Meera Shankar" },
      ],
      correctLetter: "B",
      explanation: "Vijaya Lakshmi Pandit. Ruchira Kamboj was India's first woman Permanent Representative to the UN.",
    },
    quickRevTopic: "Ruchira Kamboj (UNESCO)",
    quickRevNote: "*",
  },
  {
    number: 132,
    title: "DALTON'S ATOMIC THEORY",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText: "Dalton's atomic theory successfully explained",
    statements: [
      "i. Law of conservation of mass",
      "ii. Law of constant composition.",
      "iii. Law of radioactivity.",
      "iv. Law of multiple proportion",
    ],
    options: [
      { letter: "A", text: "i, ii and iv" },
      { letter: "B", text: "i, iii and iv" },
      { letter: "C", text: "ii, iii and iv" },
      { letter: "D", text: "i, ii and iii" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) i, ii and iv",
    conceptSections: [
      {
        heading: "1. Dalton's Atomic Theory (~1803) & Laws of Chemical Combination",
        paragraphs: [
          "Dalton की theory ने Conservation of Mass (reactants mass = products mass; Lavoisier), Constant Composition (e.g. H:O = 1:8 in water), और Multiple Proportions (e.g. CO vs CO₂, 1:2) को explain किया।",
          "Radioactivity की खोज Henri Becquerel ने 1896 में की थी; Dalton की theory radioactive decay या nucleus परिवर्तन को explain नहीं करती थी।",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "i, ii and iv", verdict: "correct", text: "Excludes radioactivity (iii)." },
      { letter: "B", label: "i, iii and iv", verdict: "incorrect", text: "Wrongly includes radioactivity." },
      { letter: "C", label: "ii, iii and iv", verdict: "incorrect", text: "Wrongly includes radioactivity." },
      { letter: "D", label: "i, ii and iii", verdict: "incorrect", text: "Wrongly includes radioactivity." },
    ],
    probableMcq: {
      question: "Who discovered radioactivity in 1896?",
      options: [
        { letter: "A", text: "John Dalton" },
        { letter: "B", text: "Antoine Lavoisier" },
        { letter: "C", text: "Henri Becquerel" },
        { letter: "D", text: "J. J. Thomson" },
      ],
      correctLetter: "C",
      explanation: "Henri Becquerel discovered radioactivity in 1896.",
    },
    quickRevTopic: "Dalton's Atomic Theory",
  },
  {
    number: 133,
    title: "BIHAR DISTRICTS — INDUSTRIES & RESOURCES",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText: "Match List – I with List – II :",
    listMatch: {
      list1Title: "List-I (District)",
      list1Items: ["(a) Vaishali", "(b) Bhagalpur", "(c) Jamui", "(d) Madhepura"],
      list2Title: "List-II (Activity / Resource)",
      list2Items: [
        "1. Silk Textile",
        "2. Gold",
        "3. Rail coach factory",
        "4. Floriculture",
      ],
      promptAfter: "Select the correct answer using the codes given below (a b c d):",
    },
    options: [
      { letter: "A", text: "4  1  2  3" },
      { letter: "B", text: "1  2  3  4" },
      { letter: "C", text: "2  3  4  1" },
      { letter: "D", text: "3  4  1  2" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 4 1 2 3*",
    hasCaution: true,
    cautionNote:
      "The question calls Madhepura a 'Rail coach factory', but its famous industrial project is an electric locomotive manufacturing facility.",
    conceptSections: [
      {
        heading: "1. District-wise Industries & Resources",
        tables: [
          {
            headers: ["District", "Associated Activity / Industry", "Code"],
            rows: [
              ["Vaishali", "Floriculture", "4"],
              ["Bhagalpur", "Silk Textile (Silk City — tussar silk & handloom)", "1"],
              ["Jamui", "Gold resources (Sono area)", "2"],
              ["Madhepura", "Electric locomotive manufacturing facility", "3"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "4 1 2 3", verdict: "correct", text: "Vaishali–4, Bhagalpur–1, Jamui–2, Madhepura–3." },
      { letter: "B", label: "1 2 3 4", verdict: "incorrect", text: "Incorrect matching." },
      { letter: "C", label: "2 3 4 1", verdict: "incorrect", text: "Incorrect matching." },
      { letter: "D", label: "3 4 1 2", verdict: "incorrect", text: "Incorrect matching." },
    ],
    probableMcq: {
      question: "Which city of Bihar is known as the 'Silk City'?",
      options: [
        { letter: "A", text: "Vaishali" },
        { letter: "B", text: "Bhagalpur" },
        { letter: "C", text: "Madhepura" },
        { letter: "D", text: "Jamui" },
      ],
      correctLetter: "B",
      explanation: "Bhagalpur is famous as Bihar's Silk City (tussar silk).",
    },
    quickRevTopic: "Bihar districts match",
    quickRevNote: "*",
  },
  {
    number: 134,
    title: "POLITICAL ORGANISATIONS AND FOUNDERS",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText: "Match the following and choose the correct answer.",
    listMatch: {
      list1Title: "Political Organisation",
      list1Items: [
        "I. Khaksars",
        "II. Socialist Party",
        "III. Independent Labour Party",
        "IV. Forward Bloc",
      ],
      list2Title: "Founder",
      list2Items: [
        "a. Subhash Chandra Bose",
        "b. Inayatullah Mashriqui",
        "c. Jayaprakash Narayan",
        "d. B. R. Ambedkar",
      ],
    },
    options: [
      { letter: "A", text: "I-c, II-d, III–a, IV–b" },
      { letter: "B", text: "I-d, II-c, III–b, IV–a" },
      { letter: "C", text: "I-b, II-d, III–a, IV–c" },
      { letter: "D", text: "I-b, II-c, III–d, IV–a" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) I-b, II-c, III-d, IV-a*",
    hasCaution: true,
    cautionNote:
      "Congress Socialist Party (1934) had multiple leading founders including Jayaprakash Narayan, Acharya Narendra Dev, and others — attributing it solely to one person is simplified.",
    conceptSections: [
      {
        heading: "1. Organisations, Founders & Years",
        tables: [
          {
            headers: ["Organisation", "Founder / Associated Leader", "Year"],
            rows: [
              ["Khaksar Movement", "Inayatullah Khan Mashriqi", "1931"],
              ["Congress Socialist Party", "Jayaprakash Narayan, Acharya Narendra Dev & others", "1934"],
              ["Independent Labour Party", "Dr. B. R. Ambedkar", "1936"],
              ["Forward Bloc", "Subhash Chandra Bose", "1939"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "I-c, II-d, III-a, IV-b", verdict: "incorrect", text: "Wrong matching." },
      { letter: "B", label: "I-d, II-c, III-b, IV-a", verdict: "incorrect", text: "Wrong matching." },
      { letter: "C", label: "I-b, II-d, III-a, IV-c", verdict: "incorrect", text: "Wrong matching." },
      { letter: "D", label: "I-b, II-c, III-d, IV-a", verdict: "correct", text: "Matches all four accurately." },
    ],
    probableMcq: {
      question: "Who founded the Independent Labour Party in 1936?",
      options: [
        { letter: "A", text: "Jayaprakash Narayan" },
        { letter: "B", text: "Dr. B. R. Ambedkar" },
        { letter: "C", text: "Subhash Chandra Bose" },
        { letter: "D", text: "Inayatullah Mashriqi" },
      ],
      correctLetter: "B",
      explanation: "Dr. B. R. Ambedkar founded the Independent Labour Party in 1936.",
    },
    quickRevTopic: "Political organisations match",
    quickRevNote: "*",
  },
  {
    number: 135,
    title: "BIHAR'S FIRST GREEN BUDGET (FY 2020–21)",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "When did Bihar State introduce the Green Budget for the first time?",
    options: [
      { letter: "A", text: "Financial Year 2021-22" },
      { letter: "B", text: "Financial Year 2019-20" },
      { letter: "C", text: "Financial Year 2020-21" },
      { letter: "D", text: "Financial Year 2018-19" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Financial Year 2020-21",
    conceptSections: [
      {
        heading: "1. Green Budget Approach",
        paragraphs: [
          "बिहार ने पहली बार FY 2020–21 में Green Budget प्रस्तुत किया, ताकि सरकारी खर्च और योजनाओं के environmental impact (forest conservation, renewable energy, water conservation, pollution control, climate adaptation, biodiversity, waste management) को बजट प्रक्रिया में शामिल किया जा सके।",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "FY 2021–22", verdict: "incorrect", text: "Introduced one year earlier." },
      { letter: "B", label: "FY 2019–20", verdict: "incorrect", text: "Too early." },
      { letter: "C", label: "FY 2020–21", verdict: "correct", text: "Bihar's first Green Budget year." },
      { letter: "D", label: "FY 2018–19", verdict: "incorrect", text: "Too early." },
    ],
    probableMcq: {
      question: "In which year was India's Biological Diversity Act enacted?",
      options: [
        { letter: "A", text: "1986" },
        { letter: "B", text: "1992" },
        { letter: "C", text: "2002" },
        { letter: "D", text: "2010" },
      ],
      correctLetter: "C",
      explanation: "Biological Diversity Act was enacted in 2002.",
    },
    quickRevTopic: "Bihar Green Budget (2020–21)",
  },
  {
    number: 136,
    title: "BIHAR PER CAPITA NSDP 2022–23",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "What was the Per Capita Net State Domestic Product at Current Prices for Bihar for the fiscal year 2022-23, based on the base year 2011-12?",
    options: [
      { letter: "A", text: "61,434" },
      { letter: "B", text: "47,498" },
      { letter: "C", text: "54,111" },
      { letter: "D", text: "42,083" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) ₹54,111*",
    hasCaution: true,
    cautionNote:
      "Correction: the supplied explanation refers to option A for ₹54,111, but ₹54,111 is option C.",
    conceptSections: [
      {
        heading: "1. Per Capita NSDP (Current Prices, Base Year 2011–12)",
        formula: "Per Capita NSDP = NSDP ÷ State Population",
        tables: [
          {
            headers: ["Financial Year", "Per Capita NSDP (Current Prices)"],
            rows: [
              ["2020–21", "₹42,083"],
              ["2021–22", "₹47,498"],
              ["2022–23", "₹54,111"],
            ],
          },
          {
            caption: "Current vs Constant Prices",
            headers: ["Current Prices", "Constant Prices"],
            rows: [
              ["Prevailing prices of that year (nominal)", "Fixed base-year prices (real)"],
              ["Includes inflation effect", "Strips out inflation to measure real growth"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "61,434", verdict: "incorrect", text: "Not the FY 2022–23 figure (typo in supplied note)." },
      { letter: "B", label: "47,498", verdict: "incorrect", text: "This was FY 2021–22." },
      { letter: "C", label: "54,111", verdict: "correct", text: "FY 2022–23 Per Capita NSDP at current prices." },
      { letter: "D", label: "42,083", verdict: "incorrect", text: "This was FY 2020–21." },
    ],
    probableMcq: {
      question: "What was Bihar's Per Capita NSDP at current prices in FY 2021–22?",
      options: [
        { letter: "A", text: "₹42,083" },
        { letter: "B", text: "₹47,498" },
        { letter: "C", text: "₹54,111" },
        { letter: "D", text: "₹61,434" },
      ],
      correctLetter: "B",
      explanation: "FY 2020–21: ₹42,083; FY 2021–22: ₹47,498; FY 2022–23: ₹54,111.",
    },
    quickRevTopic: "Bihar Per Capita NSDP",
    quickRevNote: "*",
  },
  {
    number: 137,
    title: "ODD RIVER OUT — NARMADA (WEST-FLOWING)",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText: "Which one of the following rivers is different from the others?",
    options: [
      { letter: "A", text: "Penganga" },
      { letter: "B", text: "Mahanadi" },
      { letter: "C", text: "Tungabhadra" },
      { letter: "D", text: "Narmada" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Narmada",
    conceptSections: [
      {
        heading: "1. East-flowing vs West-flowing Rivers",
        paragraphs: [
          "बाकी तीन नदियाँ east-flowing हैं (Bay of Bengal drainage)। Narmada एक rift valley (Vindhya और Satpura ranges के बीच) से होकर पश्चिम की ओर Arabian Sea में गिरती है।",
        ],
        flowSteps: ["Amarkantak Plateau", "Madhya Pradesh", "Gujarat", "Arabian Sea"],
        tables: [
          {
            headers: ["River", "Origin", "Direction", "Basin / Sea"],
            rows: [
              ["Penganga", "Ajanta Range region, Maharashtra", "Eastward", "Godavari"],
              ["Mahanadi", "Sihawa Hills, Chhattisgarh", "Eastward", "Bay of Bengal"],
              ["Tungabhadra", "Western Ghats region", "Eastward", "Krishna"],
              ["Narmada", "Amarkantak Plateau", "Westward", "Arabian Sea"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Penganga", verdict: "incorrect", text: "East-flowing tributary of Godavari." },
      { letter: "B", label: "Mahanadi", verdict: "incorrect", text: "East-flowing into Bay of Bengal." },
      { letter: "C", label: "Tungabhadra", verdict: "incorrect", text: "East-flowing tributary of Krishna." },
      { letter: "D", label: "Narmada", verdict: "correct", text: "West-flowing rift-valley river emptying into Arabian Sea." },
    ],
    probableMcq: {
      question: "The Narmada River flows between which two mountain ranges?",
      options: [
        { letter: "A", text: "Aravalli and Vindhya" },
        { letter: "B", text: "Vindhya and Satpura" },
        { letter: "C", text: "Satpura and Sahyadri" },
        { letter: "D", text: "Eastern and Western Ghats" },
      ],
      correctLetter: "B",
      explanation: "Narmada flows in a rift valley between the Vindhya and Satpura ranges.",
    },
    quickRevTopic: "Different river (Narmada)",
  },
  {
    number: 138,
    title: "JUSTICE N. KOTISWAR SINGH",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Before his appointment as a judge of the Supreme Court of India in July 2024, Justice N. Kotiswar Singh was the Chief Justice of which High Court?",
    options: [
      { letter: "A", text: "Bombay High Court" },
      { letter: "B", text: "Gauhati High Court" },
      { letter: "C", text: "Jammu and Kashmir and Ladakh High Court" },
      { letter: "D", text: "Madras High Court" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Jammu and Kashmir and Ladakh High Court",
    conceptSections: [
      {
        heading: "1. Timeline & Constitutional Provisions",
        bullets: [
          "15 February 2023: Sworn in as Chief Justice, Jammu & Kashmir and Ladakh High Court.",
          "16 July 2024: Notification of appointment as Supreme Court Judge.",
          "Article 124: Establishment of Supreme Court & appointment of judges by the President (Article 214: High Courts).",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Bombay High Court", verdict: "incorrect", text: "Incorrect." },
      { letter: "B", label: "Gauhati High Court", verdict: "incorrect", text: "Earlier Acting CJ there, not immediately before SC elevation." },
      { letter: "C", label: "J&K and Ladakh High Court", verdict: "correct", text: "Served as CJ immediately prior to July 2024 SC appointment." },
      { letter: "D", label: "Madras High Court", verdict: "incorrect", text: "Incorrect." },
    ],
    probableMcq: {
      question: "Which Article of the Constitution deals with the establishment of the Supreme Court of India?",
      options: [
        { letter: "A", text: "Article 124" },
        { letter: "B", text: "Article 148" },
        { letter: "C", text: "Article 214" },
        { letter: "D", text: "Article 324" },
      ],
      correctLetter: "A",
      explanation: "Article 124: Supreme Court; Article 214: High Courts.",
    },
    quickRevTopic: "Justice N. Kotiswar Singh",
  },
  {
    number: 139,
    title: "ADOPTION OF INDIAN NATIONAL FLAG",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Indian National Flag was adopted by the Constituent Assembly on which date?",
    options: [
      { letter: "A", text: "26 January 1950" },
      { letter: "B", text: "22 July 1947" },
      { letter: "C", text: "26 November 1950" },
      { letter: "D", text: "24 January 1950" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 22 July 1947",
    conceptSections: [
      {
        heading: "1. National Flag Facts & Constituent Assembly Dates",
        bullets: [
          "Width : Length ratio = 2 : 3; Designer associated: Pingali Venkayya.",
          "Saffron (courage & sacrifice), White (peace & truth), Green (growth & prosperity).",
          "Navy blue Ashoka Chakra with 24 spokes (inspired by Dharma Chakra).",
        ],
        tables: [
          {
            headers: ["Date", "Event"],
            rows: [
              ["22 July 1947", "National Flag adopted"],
              ["15 August 1947", "Independence"],
              ["26 November 1949", "Constitution adopted"],
              ["24 January 1950", "National Anthem adopted"],
              ["26 January 1950", "Constitution came into force"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "26 January 1950", verdict: "incorrect", text: "Constitution came into force." },
      { letter: "B", label: "22 July 1947", verdict: "correct", text: "Constituent Assembly adopted the National Flag." },
      { letter: "C", label: "26 November 1950", verdict: "incorrect", text: "Incorrect (Constitution adopted 26 Nov 1949)." },
      { letter: "D", label: "24 January 1950", verdict: "incorrect", text: "National Anthem adopted." },
    ],
    probableMcq: {
      question: "What is the official Width : Length ratio of the Indian National Flag?",
      options: [
        { letter: "A", text: "1 : 2" },
        { letter: "B", text: "2 : 3" },
        { letter: "C", text: "3 : 4" },
        { letter: "D", text: "3 : 5" },
      ],
      correctLetter: "B",
      explanation: "Width : Length = 2 : 3, with a 24-spoke navy blue Ashoka Chakra.",
    },
    quickRevTopic: "National Flag adopted",
  },
  {
    number: 140,
    title: "TANTI-TANTWA CASE — ARTICLE 341 (SC LIST)",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which community was categorized as Scheduled Caste (SC) by a 2015 Bihar government notification which was quashed in July 2024 by the Supreme Court, ruling that states cannot make changes to the SC list published under Article 341 of the Constitution?",
    options: [
      { letter: "A", text: "Pano" },
      { letter: "B", text: "Dabgar" },
      { letter: "C", text: "Lal Begi" },
      { letter: "D", text: "Tanti-Tantwa" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Tanti-Tantwa",
    conceptSections: [
      {
        heading: "1. Supreme Court Ruling (15 July 2024) & Articles 341–342",
        paragraphs: [
          "2015 में Bihar सरकार ने Tanti-Tantwa समुदाय को EBC सूची से हटाकर Pan/Sawasi के साथ SC में शामिल किया था। 15 July 2024 को Supreme Court ने इसे अवैध ठहराया — राज्य सरकार Article 341 की SC सूची को संशोधित नहीं कर सकती; केवल Parliament कानून द्वारा बदलाव कर सकती है।",
        ],
        tables: [
          {
            headers: ["Article", "Subject"],
            rows: [
              ["Article 341", "Scheduled Castes list (President notifies; Parliament modifies)"],
              ["Article 342", "Scheduled Tribes list"],
              ["Article 338 / 338A / 338B", "National Commissions for SCs / STs / Backward Classes"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Pano", verdict: "incorrect", text: "Not the community in the quashed 2015 notification." },
      { letter: "B", label: "Dabgar", verdict: "incorrect", text: "Incorrect." },
      { letter: "C", label: "Lal Begi", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", label: "Tanti-Tantwa", verdict: "correct", text: "Quashed by SC on 15 July 2024 under Article 341." },
    ],
    probableMcq: {
      question: "Who has the constitutional authority to include or exclude a community from the Scheduled Castes list under Article 341?",
      options: [
        { letter: "A", text: "State Government" },
        { letter: "B", text: "Governor" },
        { letter: "C", text: "Parliament by law" },
        { letter: "D", text: "NCSC" },
      ],
      correctLetter: "C",
      explanation: "Only Parliament by law can amend the Presidential SC list notified under Article 341.",
    },
    quickRevTopic: "SC list case (Tanti-Tantwa)",
  },
  {
    number: 141,
    title: "ARTIFICIAL PORT — CHENNAI",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText: "Which of the following ports is an artificial port?",
    options: [
      { letter: "A", text: "Kochi" },
      { letter: "B", text: "Chennai" },
      { letter: "C", text: "Marmugao" },
      { letter: "D", text: "Mumbai" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Chennai",
    conceptSections: [
      {
        heading: "1. Natural vs Artificial Ports",
        tables: [
          {
            headers: ["Natural Port", "Artificial Port"],
            rows: [
              ["प्राकृतिक भौगोलिक संरचना से सुरक्षा", "Breakwaters / sea walls जैसे मानव निर्मित structures"],
              ["Examples: Mumbai, Kochi (Kerala), Marmugao (Goa)", "Example: Chennai (Coromandel Coast, Bay of Bengal)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Kochi", verdict: "incorrect", text: "Natural port in Kerala." },
      { letter: "B", label: "Chennai", verdict: "correct", text: "Major artificial harbour on the Coromandel Coast." },
      { letter: "C", label: "Marmugao", verdict: "incorrect", text: "Natural port in Goa." },
      { letter: "D", label: "Mumbai", verdict: "incorrect", text: "Natural port on the Arabian Sea." },
    ],
    probableMcq: {
      question: "Chennai Port is located on which coast of India?",
      options: [
        { letter: "A", text: "Malabar Coast" },
        { letter: "B", text: "Konkan Coast" },
        { letter: "C", text: "Coromandel Coast" },
        { letter: "D", text: "Kathiawar Coast" },
      ],
      correctLetter: "C",
      explanation: "Chennai Port is on the Coromandel Coast (Bay of Bengal). Paradip is in Odisha.",
    },
    quickRevTopic: "Artificial port (Chennai)",
  },
  {
    number: 142,
    title: "CONDITIONS FOR LIQUEFACTION OF GASES",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which of the following represent the suitable condition for the liquefaction of gases?",
    options: [
      { letter: "A", text: "High temperature, high pressure" },
      { letter: "B", text: "High temperature, low pressure" },
      { letter: "C", text: "Low temperature, high pressure" },
      { letter: "D", text: "Low temperature, low pressure" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Low temperature, high pressure",
    conceptSections: [
      {
        heading: "1. Low Temperature, High Pressure & Critical Temperature",
        paragraphs: [
          "Low temperature से molecules की kinetic energy कम होती है और High pressure से वे करीब आते हैं, जिससे intermolecular attraction बढ़ता है और liquefaction (gas → liquid) होता है।",
          "Critical Temperature वह अधिकतम तापमान है जिसके नीचे केवल pressure बढ़ाकर gas को liquefy किया जा सकता है। LPG liquid रूप में stored होती है; CNG compressed gas है (liquid नहीं)।",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "High temp, high pressure", verdict: "incorrect", text: "High temperature opposes liquefaction." },
      { letter: "B", label: "High temp, low pressure", verdict: "incorrect", text: "Favours gaseous state." },
      { letter: "C", label: "Low temp, high pressure", verdict: "correct", text: "Slows and brings molecules closer together." },
      { letter: "D", label: "Low temp, low pressure", verdict: "incorrect", text: "Low pressure keeps molecules apart." },
    ],
    probableMcq: {
      question: "What is the conversion of a gas directly into a liquid called?",
      options: [
        { letter: "A", text: "Evaporation" },
        { letter: "B", text: "Sublimation" },
        { letter: "C", text: "Condensation" },
        { letter: "D", text: "Freezing" },
      ],
      correctLetter: "C",
      explanation: "Condensation is gas → liquid; evaporation is liquid → vapour.",
    },
    quickRevTopic: "Gas liquefaction",
  },
  {
    number: 143,
    title: "PRESENTER OF BIHAR BUDGET 2024–25",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Who presented the Bihar Budget 2024-25 in the State Assembly?",
    options: [
      { letter: "A", text: "Shri Vijay Kumar Choudhary" },
      { letter: "B", text: "Shri Samrat Choudhary" },
      { letter: "C", text: "Shri Vijay Sinha" },
      { letter: "D", text: "Shri Nitish Kumar" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Shri Samrat Choudhary",
    conceptSections: [
      {
        heading: "1. Bihar Budget 2024–25 Highlights (13 February 2024)",
        tables: [
          {
            headers: ["Indicator", "Amount / Target"],
            rows: [
              ["Projected GSDP", "₹9.76 lakh crore"],
              ["Expenditure (excl. debt repayment)", "₹2,56,333 crore"],
              ["Fiscal Deficit Target", "3% of GSDP"],
              ["Revenue Surplus", "₹1,121 crore"],
              ["Education Allocation", "21.4%"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Vijay Kumar Choudhary", verdict: "incorrect", text: "Presented earlier budget (2023–24), not 2024–25." },
      { letter: "B", label: "Samrat Choudhary", verdict: "correct", text: "Presented Bihar Budget 2024–25 on 13 February 2024." },
      { letter: "C", label: "Vijay Sinha", verdict: "incorrect", text: "Did not present the budget." },
      { letter: "D", label: "Nitish Kumar", verdict: "incorrect", text: "Chief Minister; did not present the budget." },
    ],
    probableMcq: {
      question: "What was Bihar's projected GSDP in the Bihar Budget 2024–25?",
      options: [
        { letter: "A", text: "₹7.50 lakh crore" },
        { letter: "B", text: "₹8.25 lakh crore" },
        { letter: "C", text: "₹9.76 lakh crore" },
        { letter: "D", text: "₹11.20 lakh crore" },
      ],
      correctLetter: "C",
      explanation: "Projected GSDP was ₹9.76 lakh crore, with a 3% fiscal deficit target.",
    },
    quickRevTopic: "Bihar Budget presenter",
  },
  {
    number: 144,
    title: "AMAN SEHRAWAT — 57 KG FREESTYLE WRESTLING",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "In which one of the following Freestyle weight categories, Aman Sehrawat became the first Indian male wrestler to qualify for the 2024 Paris Olympics at the World Wrestling Olympic Qualifiers, Turkiye in May 2024?",
    options: [
      { letter: "A", text: "74 kg" },
      { letter: "B", text: "57 kg" },
      { letter: "C", text: "86 kg" },
      { letter: "D", text: "65 kg" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 57 kg",
    conceptSections: [
      {
        heading: "1. Aman Sehrawat — Paris Olympics 2024",
        bullets: [
          "Qualified in Men's 57 kg Freestyle at Istanbul, Türkiye (May 2024).",
          "Won Bronze Medal at Paris Olympics 2024 in Men's 57 kg Freestyle.",
          "Became India's youngest Olympic medallist (21 years, 24 days).",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "74 kg", verdict: "incorrect", text: "Wrong weight category." },
      { letter: "B", label: "57 kg", verdict: "correct", text: "Aman Sehrawat's freestyle category." },
      { letter: "C", label: "86 kg", verdict: "incorrect", text: "Wrong weight category." },
      { letter: "D", label: "65 kg", verdict: "incorrect", text: "Wrong weight category." },
    ],
    probableMcq: {
      question: "Which medal did Aman Sehrawat win at the Paris Olympics 2024?",
      options: [
        { letter: "A", text: "Gold" },
        { letter: "B", text: "Silver" },
        { letter: "C", text: "Bronze" },
        { letter: "D", text: "None" },
      ],
      correctLetter: "C",
      explanation: "He won Bronze in Men's 57 kg Freestyle wrestling.",
    },
    quickRevTopic: "Aman Sehrawat (57 kg)",
  },
  {
    number: 145,
    title: "ROYAL COMMISSION ON INDIAN CURRENCY (1913)",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Who headed the Royal Commission on Indian currency appointed in 1913?",
    options: [
      { letter: "A", text: "Sir Austin Chamberlain" },
      { letter: "B", text: "Sir W. R. Mansfield" },
      { letter: "C", text: "James Wilson" },
      { letter: "D", text: "J. M. Keynes" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Sir Austin Chamberlain",
    conceptSections: [
      {
        heading: "1. Colonial Currency Commissions & RBI Timeline",
        paragraphs: [
          "1913 में नियुक्त Royal Commission on Indian Currency and Finance को Chamberlain Commission भी कहते हैं (अध्यक्ष: Sir Austin Chamberlain)। 1926 के Hilton Young Commission की सिफारिशों ने RBI की स्थापना का मार्ग प्रशस्त किया।",
        ],
        tables: [
          {
            headers: ["Year", "Event"],
            rows: [
              ["1898", "Fowler Committee"],
              ["1913", "Chamberlain Commission (Sir Austin Chamberlain)"],
              ["1926", "Hilton Young Commission"],
              ["1934", "RBI Act passed"],
              ["1 April 1935", "RBI began operations"],
              ["1949", "RBI nationalised"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Sir Austin Chamberlain", verdict: "correct", text: "Headed the 1913 Royal Commission." },
      { letter: "B", label: "Sir W. R. Mansfield", verdict: "incorrect", text: "Incorrect." },
      { letter: "C", label: "James Wilson", verdict: "incorrect", text: "Introduced India's first modern budget (1860)." },
      { letter: "D", label: "J. M. Keynes", verdict: "incorrect", text: "Served as a member, not chairman." },
    ],
    probableMcq: {
      question: "Which Commission (1926) paved the way for the establishment of the Reserve Bank of India?",
      options: [
        { letter: "A", text: "Fowler Committee" },
        { letter: "B", text: "Chamberlain Commission" },
        { letter: "C", text: "Hilton Young Commission" },
        { letter: "D", text: "Simon Commission" },
      ],
      correctLetter: "C",
      explanation: "Hilton Young Commission (1926) recommended setting up a central bank (RBI Act 1934; established 1935).",
    },
    quickRevTopic: "Royal Commission 1913",
  },
  {
    number: 146,
    title: "CITY ON THE RIVER SEINE — PARIS",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which of the following cities is located along the side of river Seine?",
    options: [
      { letter: "A", text: "Lisbon" },
      { letter: "B", text: "Budapest" },
      { letter: "C", text: "Paris" },
      { letter: "D", text: "Belgrade" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Paris",
    conceptSections: [
      {
        heading: "1. Important European Rivers and Cities",
        paragraphs: [
          "Seine River फ्रांस के Paris शहर से होकर बहती है और English Channel में गिरती है।",
        ],
        tables: [
          {
            headers: ["River", "City / Country"],
            rows: [
              ["Seine", "Paris, France"],
              ["Thames", "London, UK"],
              ["Danube", "Budapest, Hungary (also Belgrade region)"],
              ["Tagus", "Lisbon, Portugal"],
              ["Tiber", "Rome, Italy"],
              ["Spree", "Berlin, Germany"],
              ["Vistula", "Warsaw, Poland"],
              ["Sava", "Belgrade region, Serbia"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Lisbon", verdict: "incorrect", text: "Located on the Tagus River." },
      { letter: "B", label: "Budapest", verdict: "incorrect", text: "Located on the Danube River." },
      { letter: "C", label: "Paris", verdict: "correct", text: "Located on the Seine River." },
      { letter: "D", label: "Belgrade", verdict: "incorrect", text: "Confluence of Danube and Sava rivers." },
    ],
    probableMcq: {
      question: "Rome (Italy) is located on the banks of which river?",
      options: [
        { letter: "A", text: "Seine" },
        { letter: "B", text: "Tiber" },
        { letter: "C", text: "Tagus" },
        { letter: "D", text: "Spree" },
      ],
      correctLetter: "B",
      explanation: "Rome sits on the Tiber. Volga is Russia's major river.",
    },
    quickRevTopic: "River Seine (Paris)",
  },
  {
    number: 147,
    title: "GOVERNOR RETURNING ORDINARY BILL — ARTICLE 200",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "By which time the Governor has to return an ordinary bill to the concerned State Legislature for reconsideration?",
    options: [
      { letter: "A", text: "No time limit" },
      { letter: "B", text: "Two months" },
      { letter: "C", text: "Three months" },
      { letter: "D", text: "One month" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) No time limit*",
    hasCaution: true,
    cautionNote:
      "Article 200 contains NO fixed constitutional time limit for returning an ordinary bill. However, in 2025 Supreme Court developments (Tamil Nadu Governor case & Constitution Bench reference), limited judicial review exists for prolonged unexplained inaction.",
    conceptSections: [
      {
        heading: "1. Article 200 & Ordinary vs Money Bill",
        paragraphs: [
          "Article 200 के अंतर्गत Governor तीन कदम उठा सकता है: (1) Assent देना, (2) Non-Money Bill को reconsideration हेतु लौटाना (पुनः पारित होने पर assent रोक नहीं सकता), (3) President के विचारार्थ reserve करना।",
          "संविधान के Article 200 के text में कोई fixed number of days/months नहीं है। 2025 के Constitution Bench ने स्पष्ट किया कि Court सामान्य नियम के रूप में fixed timelines तय नहीं कर सकता, पर prolonged unexplained inaction पर सीमित judicial review संभव है।",
        ],
        tables: [
          {
            headers: ["Ordinary Bill", "Money Bill"],
            rows: [
              ["Governor reconsideration हेतु लौटा सकता है", "Governor लौटा नहीं सकता"],
              ["Article 200 लागू", "विशेष संवैधानिक प्रक्रिया लागू"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "No time limit", verdict: "correct", text: "No fixed deadline appears in the text of Article 200." },
      { letter: "B", label: "Two months", verdict: "incorrect", text: "Not prescribed in the Constitution." },
      { letter: "C", label: "Three months", verdict: "incorrect", text: "Not prescribed in the Constitution." },
      { letter: "D", label: "One month", verdict: "incorrect", text: "Not prescribed in the Constitution." },
    ],
    probableMcq: {
      question: "Which Article governs the President's assent powers over Bills reserved by a Governor?",
      options: [
        { letter: "A", text: "Article 199" },
        { letter: "B", text: "Article 200" },
        { letter: "C", text: "Article 201" },
        { letter: "D", text: "Article 202" },
      ],
      correctLetter: "C",
      explanation: "Article 201 covers the President's options on reserved bills; Article 200 covers the Governor.",
    },
    quickRevTopic: "Governor ordinary bill (Art. 200)",
    quickRevNote: "*",
  },
  {
    number: 148,
    title: "PARALLEL GOVERNMENTS — QUIT INDIA MOVEMENT",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "During the Quit India Movement a parallel 'National Government' was established at many places. Which of the following is not correctly matched?",
    options: [
      { letter: "A", text: "Praja Mandal – Talchar (Orissa)" },
      { letter: "B", text: "Jatiy Sarkar – Tamluk (Bengal)" },
      { letter: "C", text: "Raiyati Sarkar – Kheda (Gujarat)" },
      { letter: "D", text: "Prati Sarkar – Satara (Maharashtra)" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Raiyati Sarkar – Kheda (Gujarat)",
    conceptSections: [
      {
        heading: "1. Major Parallel Governments (1942)",
        tables: [
          {
            headers: ["Government / Movement", "Location", "Key Leader"],
            rows: [
              ["Ballia National Government", "Ballia, Uttar Pradesh", "Chittu Pandey"],
              ["Tamralipta Jatiya Sarkar", "Tamluk, Midnapore (Bengal)", "Local leadership (relief & admin)"],
              ["Prati Sarkar", "Satara, Maharashtra", "Nana Patil"],
              ["Praja Mandal", "Talcher, Odisha", "Anti-princely-state agitation"],
              ["Raiyati Sarkar – Kheda", "Gujarat", "Incorrect match in this question"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Praja Mandal – Talchar", verdict: "incorrect", text: "Correctly matched (Odisha)." },
      { letter: "B", label: "Jatiy Sarkar – Tamluk", verdict: "incorrect", text: "Correctly matched (Bengal)." },
      { letter: "C", label: "Raiyati Sarkar – Kheda", verdict: "correct", text: "NOT correctly matched." },
      { letter: "D", label: "Prati Sarkar – Satara", verdict: "incorrect", text: "Correctly matched (Maharashtra, Nana Patil)." },
    ],
    probableMcq: {
      question: "Who led the 'Prati Sarkar' in Satara during the Quit India Movement?",
      options: [
        { letter: "A", text: "Chittu Pandey" },
        { letter: "B", text: "Nana Patil" },
        { letter: "C", text: "Jayaprakash Narayan" },
        { letter: "D", text: "Surya Sen" },
      ],
      correctLetter: "B",
      explanation: "Nana Patil led Prati Sarkar (Satara). Chittu Pandey led Ballia.",
    },
    quickRevTopic: "Parallel govts (1942)",
  },
  {
    number: 149,
    title: "TECHNOPOLIS — SILICON VALLEY",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText: "Which of the following is a technopolis?",
    options: [
      { letter: "A", text: "Paris" },
      { letter: "B", text: "Moscow" },
      { letter: "C", text: "Silicon Valley" },
      { letter: "D", text: "London" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Silicon Valley",
    conceptSections: [
      {
        heading: "1. Technopolis vs Industrial City",
        paragraphs: [
          "Technopolis ऐसा क्षेत्र है जहाँ technology industries, research institutions, innovation centres और high-tech companies का concentration होता है। Silicon Valley (California, USA) Stanford University, semiconductor chips, software, AI व venture capital ecosystem के कारण विश्व का सबसे प्रसिद्ध technopolis है।",
        ],
        tables: [
          {
            headers: ["Technopolis / Tech Hub", "Country"],
            rows: [
              ["Silicon Valley", "USA (California)"],
              ["Bengaluru", "India"],
              ["Shenzhen", "China"],
              ["Tsukuba Science City", "Japan"],
              ["Sophia Antipolis", "France"],
            ],
          },
          {
            caption: "Technopolis vs Traditional Industrial City",
            headers: ["Technopolis", "Industrial City"],
            rows: [
              ["Technology, R&D, startups, innovation", "Manufacturing, factories, large-scale production"],
              ["Example: Silicon Valley", "Example: Detroit (traditional auto hub)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Paris", verdict: "incorrect", text: "Major global metropolis, not the classic technopolis example." },
      { letter: "B", label: "Moscow", verdict: "incorrect", text: "Not the classic technopolis." },
      { letter: "C", label: "Silicon Valley", verdict: "correct", text: "Iconic technopolis in California, USA." },
      { letter: "D", label: "London", verdict: "incorrect", text: "Major financial/global city." },
    ],
    probableMcq: {
      question: "Which city is regarded as India's premier IT hub / technopolis?",
      options: [
        { letter: "A", text: "Kolkata" },
        { letter: "B", text: "Bengaluru" },
        { letter: "C", text: "Surat" },
        { letter: "D", text: "Jamshedpur" },
      ],
      correctLetter: "B",
      explanation: "Bengaluru is India's leading IT and innovation hub.",
    },
    quickRevTopic: "Technopolis (Silicon Valley)",
  },
  {
    number: 150,
    title: "RADIATION FOR BODY ACHES — INFRARED",
    section: "70th BPSC Prelims — Batch 6 (Q126–Q150)",
    sectionCode: "B6",
    questionText:
      "Which of the following radiation is used to get relief from body aches?",
    options: [
      { letter: "A", text: "Visible radiation" },
      { letter: "B", text: "Infra-red radiation" },
      { letter: "C", text: "UV radiation" },
      { letter: "D", text: "None of these" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Infra-red radiation",
    conceptSections: [
      {
        heading: "1. Electromagnetic Spectrum & Infrared Therapy",
        paragraphs: [
          "Infrared radiation (visible red से अधिक wavelength) वस्तुओं को गर्म करती है — physiotherapy heat therapy में local blood circulation बढ़ता है और muscles relax होती हैं। अन्य उपयोग: thermal imaging, remote controls, night vision, temperature sensing।",
        ],
        flowSteps: ["Visible Light", "Infrared", "Microwave", "Radio Waves (increasing wavelength →)"],
        tables: [
          {
            headers: ["Radiation", "Wavelength", "Common Use"],
            rows: [
              ["Infrared", "Visible red से अधिक", "Heat therapy, thermal imaging, remotes"],
              ["Visible", "लगभग 400–700 nm", "Human vision"],
              ["Ultraviolet (UV)", "Visible violet से कम", "Sterilisation, fluorescence"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Visible radiation", verdict: "incorrect", text: "Enables human vision (400–700 nm)." },
      { letter: "B", label: "Infra-red radiation", verdict: "correct", text: "Used for heat therapy to relieve muscle stiffness and body aches." },
      { letter: "C", label: "UV radiation", verdict: "incorrect", text: "Used for sterilisation/fluorescence; harmful to skin in excess." },
      { letter: "D", label: "None of these", verdict: "incorrect", text: "Option B is correct." },
    ],
    probableMcq: {
      question: "Which radiation is commonly used in TV remote controls and thermal imaging?",
      options: [
        { letter: "A", text: "UV" },
        { letter: "B", text: "Infrared" },
        { letter: "C", text: "X-rays" },
        { letter: "D", text: "Gamma rays" },
      ],
      correctLetter: "B",
      explanation: "Infrared radiation is used in remotes, thermal imaging, and physiotherapy heat therapy.",
    },
    quickRevTopic: "Heat therapy (Infrared)",
  },
]
