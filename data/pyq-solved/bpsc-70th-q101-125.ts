import type { SolvedQuestion } from "./types"

export const BPSC_70TH_Q101_125: SolvedQuestion[] = [
  {
    number: 101,
    title: "BRICS CHAIRMANSHIP 2024",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Which country took over the chairmanship of BRICS on January 1, 2024?",
    options: [
      { letter: "A", text: "South Africa" },
      { letter: "B", text: "Brazil" },
      { letter: "C", text: "India" },
      { letter: "D", text: "Russia" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Russia",
    conceptSections: [
      {
        heading: "1. BRICS & New Development Bank (NDB)",
        paragraphs: [
          "BRICS emerging economies (Brazil, Russia, India, China, South Africa) का एक international grouping है। 1 January 2024 से Russia ने BRICS की chairmanship संभाली, जिसके दौरान BRICS विस्तार और global cooperation प्रमुख विषय रहे।",
        ],
        bullets: [
          "2001: Economist Jim O'Neill ने BRIC शब्द का प्रयोग किया।",
          "2006: Diplomatic cooperation शुरू हुआ।",
          "2009: पहला BRIC Summit रूस में हुआ।",
          "2010: South Africa शामिल हुआ → BRICS बना।",
          "2014/2015: New Development Bank (NDB) की स्थापना का निर्णय / operations शुरू। HQ: Shanghai, China; First President: K. V. Kamath (India).",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "South Africa", verdict: "incorrect", text: "Held chairmanship in 2023 (prior to Russia)." },
      { letter: "B", label: "Brazil", verdict: "incorrect", text: "Did not take over on Jan 1, 2024." },
      { letter: "C", label: "India", verdict: "incorrect", text: "Did not take over on Jan 1, 2024." },
      { letter: "D", label: "Russia", verdict: "correct", text: "Assumed BRICS chairmanship on 1 January 2024." },
    ],
    probableMcq: {
      question: "Where is the headquarters of the New Development Bank (NDB)?",
      options: [
        { letter: "A", text: "Beijing" },
        { letter: "B", text: "Shanghai" },
        { letter: "C", text: "New Delhi" },
        { letter: "D", text: "Moscow" },
      ],
      correctLetter: "B",
      explanation: "NDB HQ is in Shanghai, China; first President was K. V. Kamath (India). South Africa joined BRICS in 2010.",
    },
    quickRevTopic: "BRICS Chairmanship 2024",
  },
  {
    number: 102,
    title: "FEMALE LABOUR FORCE PARTICIPATION RATE (PLFS)",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "By how much did the Female Labour Force Participation Rate increase from 2017-18 to 2022-23, according to the National Sample Survey Office (NSSO)?",
    options: [
      { letter: "A", text: "From 23.3% to 33%" },
      { letter: "B", text: "From 20.3% to 30%" },
      { letter: "C", text: "From 25.3% to 35%" },
      { letter: "D", text: "From 23.3% to 37%" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) From 23.3% to 37%*",
    hasCaution: true,
    cautionNote:
      "LFPR rose by 13.7 percentage points (37.0 − 23.3 = 13.7), NOT a 13.7% relative increase.",
    conceptSections: [
      {
        heading: "1. LFPR, WPR & Unemployment Rate",
        paragraphs: [
          "Labour force में employed persons और काम खोज रहे / उपलब्ध unemployed persons दोनों शामिल होते हैं। PLFS की शुरुआत 2017–18 में हुई (MoSPI द्वारा संचालित)।",
        ],
        formula: "LFPR = (Labour Force ÷ Population) × 100   |   Increase: 37.0 − 23.3 = 13.7 percentage points",
        tables: [
          {
            caption: "Female LFPR Trend (PLFS)",
            headers: ["Year", "Female LFPR"],
            rows: [
              ["2017–18", "23.3%"],
              ["2018–19", "24.5%"],
              ["2019–20", "30.0%"],
              ["2020–21", "32.5%"],
              ["2021–22", "32.8%"],
              ["2022–23", "37.0%"],
            ],
          },
          {
            caption: "Rural vs Urban Female LFPR",
            headers: ["Area", "2017–18", "2022–23"],
            rows: [
              ["Rural Female LFPR", "24.6%", "41.5%"],
              ["Urban Female LFPR", "20.4%", "25.4%"],
            ],
          },
          {
            caption: "Key Labour Indicators",
            headers: ["Indicator", "Meaning"],
            rows: [
              ["LFPR", "Labour force में शामिल population का प्रतिशत"],
              ["WPR", "Employed population का कुल population में प्रतिशत"],
              ["Unemployment Rate", "Labour force में unemployed लोगों का प्रतिशत"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "23.3% to 33%", verdict: "incorrect", text: "2022–23 figure is 37%, not 33%." },
      { letter: "B", label: "20.3% to 30%", verdict: "incorrect", text: "Does not match PLFS data." },
      { letter: "C", label: "25.3% to 35%", verdict: "incorrect", text: "Does not match PLFS data." },
      { letter: "D", label: "23.3% to 37%", verdict: "correct", text: "Exact PLFS increase (+13.7 percentage points)." },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "LFPR rose by 13.7 percentage points (23.3% → 37.0%), not a 13.7% relative increase.",
      },
    ],
    probableMcq: {
      question: "Which ministry conducts the Periodic Labour Force Survey (PLFS)?",
      options: [
        { letter: "A", text: "Ministry of Finance" },
        { letter: "B", text: "MoSPI" },
        { letter: "C", text: "Ministry of Labour" },
        { letter: "D", text: "NITI Aayog" },
      ],
      correctLetter: "B",
      explanation: "PLFS is conducted by MoSPI (started 2017–18). WPR = Worker Population Ratio.",
    },
    quickRevTopic: "Female LFPR 2022–23",
    quickRevNote: "*",
  },
  {
    number: 103,
    title: "NON-CONTACT FORCE — MAGNETIC FORCE",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: "Which of the following is a non-contact force?",
    options: [
      { letter: "A", text: "Impact force" },
      { letter: "B", text: "Magnetic force" },
      { letter: "C", text: "Frictional force" },
      { letter: "D", text: "None of these" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Magnetic force",
    conceptSections: [
      {
        heading: "1. Contact vs Non-contact Force",
        paragraphs: [
          "Force एक push या pull है (SI Unit: Newton, N)। जब दो magnets को पास लाते हैं, वे बिना physical contact के attract (N–S) या repel (N–N) कर सकते हैं।",
        ],
        tables: [
          {
            headers: ["Contact Forces", "Non-contact Forces"],
            rows: [
              ["Frictional force", "Gravitational force"],
              ["Normal reaction force", "Magnetic force"],
              ["Muscular force, Impact force", "Electrostatic force"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Impact force", verdict: "incorrect", text: "Requires physical contact." },
      { letter: "B", label: "Magnetic force", verdict: "correct", text: "Acts at a distance without physical contact." },
      { letter: "C", label: "Frictional force", verdict: "incorrect", text: "Contact force between surfaces." },
      { letter: "D", label: "None of these", verdict: "incorrect", text: "Option B is correct." },
    ],
    probableMcq: {
      question: "What happens when two like magnetic poles (N–N) are brought close together?",
      options: [
        { letter: "A", text: "Attraction" },
        { letter: "B", text: "Repulsion" },
        { letter: "C", text: "No interaction" },
        { letter: "D", text: "Loss of magnetism" },
      ],
      correctLetter: "B",
      explanation: "Like poles repel; unlike poles attract. Gravity and electrostatic force are also non-contact forces.",
    },
    quickRevTopic: "Non-contact Force",
  },
  {
    number: 104,
    title: 'AUTOBIOGRAPHY "I HAVE THE STREETS"',
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      'Who is the author of the autobiography "I Have the Streets: A Kutti Cricket Story"?',
    options: [
      { letter: "A", text: "Rahul Dravid" },
      { letter: "B", text: "R. Ashwin and S. Monga" },
      { letter: "C", text: "S. Sreesanth" },
      { letter: "D", text: "Suresh Raina" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) R. Ashwin and S. Monga",
    conceptSections: [
      {
        heading: "1. Book की पहचान & Autobiography vs Biography",
        paragraphs: [
          "'I Have the Streets: A Kutti Cricket Story' भारतीय क्रिकेटर Ravichandran Ashwin की autobiography है, जिसे journalist S. Monga के साथ co-author किया गया।",
        ],
        tables: [
          {
            headers: ["Autobiography", "Biography"],
            rows: [
              ["व्यक्ति स्वयं अपने जीवन के बारे में लिखता है", "किसी दूसरे लेखक द्वारा जीवन लिखा जाता है"],
              ["First-person account (आत्मकथा)", "Third-person account (जीवन-चरित्र)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Rahul Dravid", verdict: "incorrect", text: "Not the author." },
      { letter: "B", label: "R. Ashwin and S. Monga", verdict: "correct", text: "R. Ashwin's autobiography, co-authored with S. Monga." },
      { letter: "C", label: "S. Sreesanth", verdict: "incorrect", text: "Not the author." },
      { letter: "D", label: "Suresh Raina", verdict: "incorrect", text: "Not the author." },
    ],
    probableMcq: {
      question: "'A Century Is Not Enough' is the autobiography of which cricketer?",
      options: [
        { letter: "A", text: "Sachin Tendulkar" },
        { letter: "B", text: "Sourav Ganguly" },
        { letter: "C", text: "Yuvraj Singh" },
        { letter: "D", text: "R. Ashwin" },
      ],
      correctLetter: "B",
      explanation: "Sourav Ganguly. (Playing It My Way: Sachin Tendulkar; The Test of My Life: Yuvraj Singh; Unbreakable: Mary Kom.)",
    },
    quickRevTopic: "I Have the Streets",
  },
  {
    number: 105,
    title: "INDIA'S POSITION IN MOBILE PHONE MANUFACTURING (2023)",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "What is the position of India in manufacturing of mobile phones in 2023?",
    options: [
      { letter: "A", text: "15th" },
      { letter: "B", text: "4th" },
      { letter: "C", text: "10th" },
      { letter: "D", text: "2nd" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 2nd",
    conceptSections: [
      {
        heading: "1. Domestic Electronics Manufacturing & Policy",
        paragraphs: [
          "2023 के संदर्भ में भारत को China के बाद विश्व का दूसरा सबसे बड़ा mobile phone manufacturing country बताया गया।",
        ],
        bullets: [
          "Make in India (2014): भारत को manufacturing hub बनाने की पहल।",
          "Phased Manufacturing Programme (PMP): domestic assembly और components को बढ़ावा।",
          "Production Linked Incentive (PLI) Scheme (2020): incremental production और sales पर incentives।",
        ],
        tables: [
          {
            caption: "Manufacturing vs Export",
            headers: ["Manufacturing", "Export"],
            rows: [
              ["देश में वस्तु का उत्पादन (domestic factories)", "उत्पाद को दूसरे देश में बेचना (foreign markets)"],
              ["Domestic production दर्शाता है", "International trade दर्शाता है"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "15th", verdict: "incorrect", text: "Incorrect rank." },
      { letter: "B", label: "4th", verdict: "incorrect", text: "Incorrect rank." },
      { letter: "C", label: "10th", verdict: "incorrect", text: "Incorrect rank." },
      { letter: "D", label: "2nd", verdict: "correct", text: "2nd largest mobile phone manufacturer globally (after China)." },
    ],
    probableMcq: {
      question: "In which year was the Production Linked Incentive (PLI) Scheme launched?",
      options: [
        { letter: "A", text: "2014" },
        { letter: "B", text: "2017" },
        { letter: "C", text: "2020" },
        { letter: "D", text: "2022" },
      ],
      correctLetter: "C",
      explanation: "PLI Scheme started in 2020; Make in India started in 2014.",
    },
    quickRevTopic: "Mobile Phone Manufacturing",
  },
  {
    number: 106,
    title: "ROYAL TITLES ACT — QUEEN VICTORIA AS EMPRESS OF INDIA",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Under the Royal Titles Act, Queen Victoria became the empress of India in",
    options: [
      { letter: "A", text: "1877" },
      { letter: "B", text: "1876" },
      { letter: "C", text: "1875" },
      { letter: "D", text: "1874" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 1877",
    conceptSections: [
      {
        heading: "1. Crown Rule, Royal Titles Act (1876) & Delhi Durbar (1877)",
        paragraphs: [
          "1857 के Revolt के बाद Government of India Act, 1858 के तहत शासन British Crown के अधीन आया। British Parliament ने Royal Titles Act, 1876 पारित किया और 1877 के Delhi Durbar में Queen Victoria को औपचारिक रूप से Empress of India घोषित किया गया।",
        ],
        tables: [
          {
            caption: "Key Colonial Timeline",
            headers: ["Year", "Event"],
            rows: [
              ["1757", "Battle of Plassey"],
              ["1764", "Battle of Buxar"],
              ["1857", "Revolt of 1857"],
              ["1858", "Crown rule शुरू"],
              ["1876", "Royal Titles Act passed"],
              ["1877", "Queen Victoria declared Empress of India (Delhi Durbar)"],
              ["1905", "Partition of Bengal"],
              ["1911", "Capital shift की घोषणा और Bengal Partition रद्द"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "1877", verdict: "correct", text: "Formal proclamation at the 1877 Delhi Durbar." },
      { letter: "B", label: "1876", verdict: "caution", text: "Year the Royal Titles Act was passed (proclamation was 1877)." },
      { letter: "C", label: "1875", verdict: "incorrect", text: "Incorrect year." },
      { letter: "D", label: "1874", verdict: "incorrect", text: "Incorrect year." },
    ],
    probableMcq: {
      question: "Which Act transferred British India's administration from the East India Company to the British Crown?",
      options: [
        { letter: "A", text: "Charter Act, 1853" },
        { letter: "B", text: "Government of India Act, 1858" },
        { letter: "C", text: "Royal Titles Act, 1876" },
        { letter: "D", text: "Indian Councils Act, 1861" },
      ],
      correctLetter: "B",
      explanation: "Government of India Act, 1858 began direct Crown rule.",
    },
    quickRevTopic: "Queen Victoria as Empress",
  },
  {
    number: 107,
    title: "HEAT TRANSFER WITHOUT A MEDIUM — RADIATION",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: "Heat transfer that does not require a medium is called",
    options: [
      { letter: "A", text: "Conduction" },
      { letter: "B", text: "Convection" },
      { letter: "C", text: "Radiation" },
      { letter: "D", text: "Reflection" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Radiation",
    conceptSections: [
      {
        heading: "1. Three Modes of Heat Transfer (SI unit of heat: Joule)",
        tables: [
          {
            headers: ["Property", "Conduction", "Convection", "Radiation"],
            rows: [
              ["Medium required", "Yes", "Yes", "No"],
              ["Main mechanism", "Particle interaction (no bulk flow)", "Bulk fluid motion", "Electromagnetic waves"],
              ["Common example", "Metal spoon in hot tea", "Boiling water currents", "Sun's heat reaching Earth"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Conduction", verdict: "incorrect", text: "Requires a medium (chiefly solids)." },
      { letter: "B", label: "Convection", verdict: "incorrect", text: "Requires a fluid medium (liquids/gases)." },
      { letter: "C", label: "Radiation", verdict: "correct", text: "Travels as electromagnetic waves; no medium required." },
      { letter: "D", label: "Reflection", verdict: "incorrect", text: "Not a mode of heat transfer." },
    ],
    probableMcq: {
      question: "Which mode of heat transfer is possible through a vacuum?",
      options: [
        { letter: "A", text: "Conduction" },
        { letter: "B", text: "Convection" },
        { letter: "C", text: "Radiation" },
        { letter: "D", text: "All of these" },
      ],
      correctLetter: "C",
      explanation: "Only radiation can transfer heat through vacuum via electromagnetic waves.",
    },
    quickRevTopic: "Heat transfer without medium",
  },
  {
    number: 108,
    title: "RBI HEADLINE INFLATION FORECAST FY25",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "According to the Reserve Bank of India (RBI), what is the forecast for headline inflation in Financial Year 2025?",
    options: [
      { letter: "A", text: "5.5%" },
      { letter: "B", text: "4.5%" },
      { letter: "C", text: "5.0%" },
      { letter: "D", text: "4.1%" },
    ],
    correctAnswer: "DELETED",
    correctAnswerDisplay: "DELETED BY BPSC",
    isDeleted: true,
    conceptSections: [
      {
        heading: "1. Inflation, Headline CPI & Monetary Policy Committee (MPC)",
        paragraphs: [
          "Headline inflation में food, fuel और अन्य सभी वस्तुओं व सेवाओं की कीमतें शामिल होती हैं (core inflation में सामान्यतः food व fuel अलग किए जाते हैं)।",
          "Monetary Policy Framework के तहत RBI का CPI inflation target 4% ± 2 percentage points (2% lower limit, 4% target, 6% upper limit) है। 6-सदस्यीय MPC policy repo rate तय करती है।",
        ],
      },
      {
        heading: "2. Why deleted?",
        paragraphs: [
          "FY 2024–25 के लिए RBI के inflation projections अलग-अलग MPC reviews में बदलते रहे। समय-संदर्भ और विकल्पों की अस्पष्टता के कारण BPSC ने इसे delete किया। किसी एक विकल्प को final answer न मानें।",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "5.5%", verdict: "deleted", text: "Question deleted by BPSC." },
      { letter: "B", label: "4.5%", verdict: "deleted", text: "Question deleted by BPSC." },
      { letter: "C", label: "5.0%", verdict: "deleted", text: "Question deleted by BPSC." },
      { letter: "D", label: "4.1%", verdict: "deleted", text: "Question deleted by BPSC." },
    ],
    callouts: [
      {
        type: "DELETED BY BPSC",
        text: "Do not memorise any option as final. Learn the framework: CPI target 4% ± 2%, MPC has 6 members.",
      },
    ],
    probableMcq: {
      question: "How many members are there in the RBI Monetary Policy Committee (MPC)?",
      options: [
        { letter: "A", text: "4" },
        { letter: "B", text: "5" },
        { letter: "C", text: "6" },
        { letter: "D", text: "8" },
      ],
      correctLetter: "C",
      explanation: "MPC has 6 members. Target CPI inflation: 4% ± 2%.",
    },
    quickRevTopic: "RBI Inflation Forecast",
    quickRevNote: "Deleted",
  },
  {
    number: 109,
    title: 'SLOGAN "DO OR DIE" — QUIT INDIA MOVEMENT',
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: 'Who gave the slogan "DO OR DIE" and when?',
    options: [
      { letter: "A", text: "Gandhiji during Quit India Movement" },
      { letter: "B", text: "Subhash Chandra Bose during Quit India Movement" },
      { letter: "C", text: "Jawahar Lal Nehru during Non-cooperation Movement" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Gandhiji during Quit India Movement",
    conceptSections: [
      {
        heading: "1. Quit India Movement (8 August 1942) & Bihar Role",
        paragraphs: [
          "Cripps Mission (March 1942) की विफलता के बाद 8 August 1942 को Gowalia Tank Maidan, Bombay में Quit India Resolution पारित हुआ और महात्मा गांधी ने 'Do or Die' (करो या मरो) का आह्वान किया।",
          "बिहार में Jayaprakash Narayan व अन्य समाजवादी नेताओं की भूमिगत गतिविधियाँ सक्रिय रहीं, और Patna Secretariat पर तिरंगा फहराने के प्रयास में सात विद्यार्थी शहीद हुए।",
        ],
        tables: [
          {
            headers: ["Date / Year", "Event"],
            rows: [
              ["March 1942", "Cripps Mission"],
              ["8 August 1942", "Quit India Resolution"],
              ["9 August 1942", "प्रमुख Congress leaders की गिरफ्तारी"],
              ["1944", "गांधीजी जेल से रिहा"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Gandhiji during Quit India Movement", verdict: "correct", text: "Given on 8 August 1942 at Gowalia Tank Maidan, Bombay." },
      { letter: "B", label: "Subhash Chandra Bose", verdict: "incorrect", text: "Associated with 'Chalo Delhi', not 'Do or Die'." },
      { letter: "C", label: "Jawaharlal Nehru (NCM)", verdict: "incorrect", text: "Incorrect leader and movement." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only option A is correct." },
    ],
    probableMcq: {
      question: "How many students were martyred while attempting to hoist the tricolour at the Patna Secretariat during Quit India Movement?",
      options: [
        { letter: "A", text: "Five" },
        { letter: "B", text: "Six" },
        { letter: "C", text: "Seven" },
        { letter: "D", text: "Nine" },
      ],
      correctLetter: "C",
      explanation: "Seven students were martyred at Patna Secretariat.",
    },
    quickRevTopic: "Do or Die (1942)",
  },
  {
    number: 110,
    title: "AGRICULTURE CONTRIBUTION IN BIHAR GDP",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "What is the contribution of agriculture in the Gross Domestic Product (GDP) of Bihar?",
    options: [
      { letter: "A", text: "33%" },
      { letter: "B", text: "26%" },
      { letter: "C", text: "19%" },
      { letter: "D", text: "17%" },
    ],
    correctAnswer: "DELETED",
    correctAnswerDisplay: "DELETED BY BPSC",
    isDeleted: true,
    conceptSections: [
      {
        heading: "1. Bihar Agriculture & State Income Terms",
        tables: [
          {
            caption: "Bihar Agricultural Regions",
            headers: ["Region", "प्रमुख कृषि विशेषताएँ"],
            rows: [
              ["North Bihar", "धान, मक्का, गन्ना, बाढ़-प्रभावित कृषि"],
              ["South Bihar", "गेहूँ, दलहन, धान"],
              ["Seemanchal", "जूट, मक्का, धान"],
              ["Mithila region", "मखाना, मछली, धान"],
              ["Magadh region", "गेहूँ, दलहन और तिलहन"],
            ],
          },
          {
            caption: "GDP, GSDP, GSVA & NSDP",
            headers: ["Term", "Meaning"],
            rows: [
              ["GDP", "देश के भीतर उत्पादित final goods और services का मूल्य"],
              ["GSDP", "किसी राज्य के भीतर उत्पादित final goods और services का मूल्य"],
              ["GSVA", "राज्य के विभिन्न sectors द्वारा जोड़ा गया Gross Value Added"],
              ["NSDP", "Net State Domestic Product"],
            ],
          },
        ],
      },
      {
        heading: "2. Why deleted?",
        paragraphs: [
          "प्रश्न में स्पष्ट statistical year और accounting basis (GSDP vs GSVA) नहीं दिया गया था, इसलिए BPSC ने इसे delete किया। किसी विकल्प को अंतिम उत्तर न मानें।",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "33%", verdict: "deleted", text: "Question deleted by BPSC." },
      { letter: "B", label: "26%", verdict: "deleted", text: "Question deleted by BPSC." },
      { letter: "C", label: "19%", verdict: "deleted", text: "Question deleted by BPSC." },
      { letter: "D", label: "17%", verdict: "deleted", text: "Question deleted by BPSC." },
    ],
    callouts: [
      {
        type: "DELETED BY BPSC",
        text: "Agriculture's share must be tied to a specific financial year and GSDP/GSVA basis.",
      },
    ],
    probableMcq: {
      question: "Which region of Bihar is especially famous for Makhana production?",
      options: [
        { letter: "A", text: "Magadh" },
        { letter: "B", text: "Mithila" },
        { letter: "C", text: "Shahabad" },
        { letter: "D", text: "Anga" },
      ],
      correctLetter: "B",
      explanation: "Mithila region is famous for Makhana, fish, and paddy.",
    },
    quickRevTopic: "Bihar Agriculture GDP share",
    quickRevNote: "Deleted",
  },
  {
    number: 111,
    title: "FULL FORM OF CGTMSE",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: "What is the full form of CGTMSE?",
    options: [
      { letter: "A", text: "Credit Guarantee Fund Trust for Micro and Medium Enterprises" },
      { letter: "B", text: "Credit Guarantee Fund Trust for Micro and Small Enterprises" },
      { letter: "C", text: "Credit Guarantee Fund Trust for Macro and Small Enterprises" },
      { letter: "D", text: "Credit Guarantee Fund Trust for Medium and Small Enterprises" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Credit Guarantee Fund Trust for Micro and Small Enterprises",
    conceptSections: [
      {
        heading: "1. CGTMSE (2000) — Collateral-free Credit Guarantee",
        paragraphs: [
          "2000 में Ministry of MSME और SIDBI द्वारा स्थापित CGTMSE Micro और Small Enterprises को collateral-free institutional credit के लिए guarantee coverage देता है (यह सीधे loan नहीं देता)।",
        ],
        flowSteps: [
          "Entrepreneur applies for bank loan",
          "Bank evaluates borrower",
          "Eligible loan receives CGTMSE guarantee coverage",
          "Enterprise gets collateral-free credit",
        ],
        tables: [
          {
            headers: ["Institution / Scheme", "Role"],
            rows: [
              ["CGTMSE", "Credit guarantee (Micro & Small Enterprises)"],
              ["MUDRA", "Micro enterprise lending support"],
              ["SIDBI", "MSME finance and development"],
              ["Stand-Up India", "Bank loans for SC/ST and women entrepreneurs"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Micro and Medium", verdict: "incorrect", text: "Covers Micro and Small, not Medium." },
      { letter: "B", label: "Micro and Small", verdict: "correct", text: "Official full form of CGTMSE." },
      { letter: "C", label: "Macro and Small", verdict: "incorrect", text: "Incorrect word 'Macro'." },
      { letter: "D", label: "Medium and Small", verdict: "incorrect", text: "Incorrect." },
    ],
    probableMcq: {
      question: "In which year was CGTMSE established by the Ministry of MSME and SIDBI?",
      options: [
        { letter: "A", text: "1995" },
        { letter: "B", text: "2000" },
        { letter: "C", text: "2006" },
        { letter: "D", text: "2015" },
      ],
      correctLetter: "B",
      explanation: "CGTMSE was established in 2000.",
    },
    quickRevTopic: "CGTMSE full form",
  },
  {
    number: 112,
    title: "SEX RATIO IN BIHAR (CENSUS 2011)",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "What is the sex ratio in Bihar as per the Census 2011 of India?",
    options: [
      { letter: "A", text: "933" },
      { letter: "B", text: "922" },
      { letter: "C", text: "918" },
      { letter: "D", text: "916" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 918",
    conceptSections: [
      {
        heading: "1. Sex Ratio & Bihar vs India Comparison (Census 2011)",
        paragraphs: [
          "Overall Sex Ratio पूरी population में प्रति 1,000 पुरुषों पर महिलाओं की संख्या है; Child Sex Ratio 0–6 वर्ष आयु वर्ग में प्रति 1,000 लड़कों पर लड़कियाँ है।",
        ],
        formula: "Sex Ratio = (Female Population ÷ Male Population) × 1,000",
        tables: [
          {
            headers: ["Indicator (2011)", "Bihar", "India"],
            rows: [
              ["Sex Ratio", "918", "943"],
              ["Literacy Rate", "61.8%", "74.04%"],
              ["Population Density", "1,106 / km²", "382 / km²"],
              ["Decadal Growth Rate", "25.4%", "17.7%"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "933", verdict: "incorrect", text: "Not Bihar's 2011 sex ratio (India's 2001 sex ratio was 933)." },
      { letter: "B", label: "922", verdict: "incorrect", text: "Incorrect." },
      { letter: "C", label: "918", verdict: "correct", text: "Bihar's official sex ratio in Census 2011." },
      { letter: "D", label: "916", verdict: "incorrect", text: "Incorrect." },
    ],
    probableMcq: {
      question: "What was Bihar's population density (per sq. km) as per Census 2011?",
      options: [
        { letter: "A", text: "382" },
        { letter: "B", text: "881" },
        { letter: "C", text: "1,106" },
        { letter: "D", text: "1,028" },
      ],
      correctLetter: "C",
      explanation: "Bihar: 1,106/km²; India: 382/km². Bihar literacy rate: 61.8%.",
    },
    quickRevTopic: "Bihar Sex Ratio 2011",
  },
  {
    number: 113,
    title: "FIRST ATOMIC MODEL — J. J. THOMSON",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Who was the first one to propose a model for the structure of an atom?",
    options: [
      { letter: "A", text: "Neils Bohr" },
      { letter: "B", text: "J. J. Thomson" },
      { letter: "C", text: "E. Goldstein" },
      { letter: "D", text: "Rutherford" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) J. J. Thomson*",
    hasCaution: true,
    cautionNote:
      "J. J. Thomson proposed the Plum Pudding Model (1904); Rutherford proposed the nuclear model (1911) after the gold foil experiment.",
    conceptSections: [
      {
        heading: "1. Atomic Models Timeline",
        paragraphs: [
          "Thomson के Plum Pudding Model में atom एक positively charged sphere है जिसमें negatively charged electrons embedded होते हैं। Rutherford के Gold Foil Experiment ने दिखाया कि atom का अधिकांश भाग खाली है और positive charge केंद्र (nucleus) में है। Bohr ने निश्चित energy shells का विचार दिया।",
        ],
        tables: [
          {
            headers: ["Year", "Scientist", "Contribution"],
            rows: [
              ["1803", "John Dalton", "Atomic Theory"],
              ["1897", "J. J. Thomson", "Electron की खोज"],
              ["1904", "J. J. Thomson", "Plum Pudding Model"],
              ["1911", "Ernest Rutherford", "Nuclear Model (Gold Foil Experiment)"],
              ["1913", "Niels Bohr", "Bohr's Atomic Model (fixed energy levels)"],
              ["1926", "Erwin Schrödinger", "Wave Mechanical Model"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Neils Bohr", verdict: "incorrect", text: "Later model (1913)." },
      { letter: "B", label: "J. J. Thomson", verdict: "correct", text: "First atomic structure model (Plum Pudding, 1904)." },
      { letter: "C", label: "E. Goldstein", verdict: "incorrect", text: "Discovered canal rays." },
      { letter: "D", label: "Rutherford", verdict: "incorrect", text: "Nuclear model (1911), after Thomson." },
    ],
    probableMcq: {
      question: "Who discovered the neutron?",
      options: [
        { letter: "A", text: "J. J. Thomson" },
        { letter: "B", text: "James Chadwick" },
        { letter: "C", text: "Ernest Rutherford" },
        { letter: "D", text: "Niels Bohr" },
      ],
      correctLetter: "B",
      explanation: "James Chadwick discovered the neutron; J. J. Thomson discovered the electron.",
    },
    quickRevTopic: "First Atomic Model",
    quickRevNote: "*",
  },
  {
    number: 114,
    title: "ROCK FORMED FROM COOLING OF LAVA — IGNEOUS",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Which type of rock is formed from cooling and solidification of lava?",
    options: [
      { letter: "A", text: "Crystal" },
      { letter: "B", text: "Metamorphic" },
      { letter: "C", text: "Igneous" },
      { letter: "D", text: "Sedimentary" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Igneous",
    conceptSections: [
      {
        heading: "1. Three Types of Rocks & Rock Cycle",
        flowSteps: [
          "Magma / Lava",
          "Cooling & Solidification → Igneous Rock",
          "Weathering & Erosion → Sediments",
          "Compaction & Cementation → Sedimentary Rock",
          "Heat & Pressure → Metamorphic Rock",
          "Melting → Magma",
        ],
        tables: [
          {
            caption: "Intrusive vs Extrusive Igneous Rocks",
            headers: ["Intrusive", "Extrusive"],
            rows: [
              ["पृथ्वी के अंदर धीरे ठंडी होती है", "सतह पर तेजी से ठंडी होती है"],
              ["बड़े crystals (e.g. Granite)", "छोटे crystals / glassy (e.g. Basalt, Pumice)"],
            ],
          },
          {
            caption: "Examples of Rock Types",
            headers: ["Type", "Examples"],
            rows: [
              ["Igneous", "Granite, Basalt, Pumice"],
              ["Sedimentary", "Sandstone, Limestone, Shale (usually hold fossils)"],
              ["Metamorphic", "Marble (from limestone), Slate (from shale), Gneiss, Quartzite"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Crystal", verdict: "incorrect", text: "Not a primary rock category." },
      { letter: "B", label: "Metamorphic", verdict: "incorrect", text: "Formed from existing rocks under heat and pressure." },
      { letter: "C", label: "Igneous", verdict: "correct", text: "Formed by cooling and solidification of magma or lava." },
      { letter: "D", label: "Sedimentary", verdict: "incorrect", text: "Formed by compaction and cementation of sediments." },
    ],
    probableMcq: {
      question: "Marble is formed by the metamorphism of which rock?",
      options: [
        { letter: "A", text: "Shale" },
        { letter: "B", text: "Limestone" },
        { letter: "C", text: "Granite" },
        { letter: "D", text: "Basalt" },
      ],
      correctLetter: "B",
      explanation: "Marble forms from limestone; slate forms from shale; fossils typically occur in sedimentary rocks.",
    },
    quickRevTopic: "Lava cooling rock (Igneous)",
  },
  {
    number: 115,
    title: "DIRECT ACTION DAY — 16 AUGUST 1946",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: 'When did Muslim League observe "Direct Action Day"?',
    options: [
      { letter: "A", text: "16 August 1946" },
      { letter: "B", text: "14 August 1946" },
      { letter: "C", text: "15 August 1947" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 16 August 1946",
    conceptSections: [
      {
        heading: "1. Direct Action Day & Transfer of Power Timeline",
        paragraphs: [
          "Cabinet Mission (1946) के बाद तनाव बढ़ा और Muslim League ने Pakistan की मांग के समर्थन में 16 August 1946 को Direct Action Day मनाया। इस दिन Calcutta में गंभीर हिंसा (Great Calcutta Killings) हुई।",
        ],
        tables: [
          {
            headers: ["Year / Date", "Event"],
            rows: [
              ["1940", "Lahore Resolution"],
              ["1942", "Cripps Mission"],
              ["March–June 1946", "Cabinet Mission"],
              ["16 August 1946", "Direct Action Day"],
              ["2 September 1946", "Interim Government (led by Jawaharlal Nehru)"],
              ["3 June 1947", "Mountbatten Plan"],
              ["15 August 1947", "Independence"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "16 August 1946", verdict: "correct", text: "Observed by Muslim League; led to Great Calcutta Killings." },
      { letter: "B", label: "14 August 1946", verdict: "incorrect", text: "Incorrect date." },
      { letter: "C", label: "15 August 1947", verdict: "incorrect", text: "India's Independence Day." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only option A is correct." },
    ],
    probableMcq: {
      question: "On which date was the Mountbatten Plan announced?",
      options: [
        { letter: "A", text: "16 August 1946" },
        { letter: "B", text: "2 September 1946" },
        { letter: "C", text: "3 June 1947" },
        { letter: "D", text: "15 August 1947" },
      ],
      correctLetter: "C",
      explanation: "Mountbatten Plan was announced on 3 June 1947.",
    },
    quickRevTopic: "Direct Action Day",
  },
  {
    number: 116,
    title: "DONALD TRUMP RALLY INCIDENT (JULY 2024)",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Name the place where Donald Trump was speaking at an election rally when an alleged Shooter, Thomas Matthew Crooks, shot and injured him.",
    options: [
      { letter: "A", text: "Texas" },
      { letter: "B", text: "Arizona" },
      { letter: "C", text: "Pennsylvania" },
      { letter: "D", text: "Milwaukee" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Pennsylvania",
    conceptSections: [
      {
        heading: "1. Butler County, Pennsylvania (July 2024)",
        paragraphs: [
          "July 2024 में Butler County, Pennsylvania में election campaign rally के दौरान यह घटना हुई। US Presidential Election हर चार वर्ष में होता है (Primaries/Caucuses → Nomination → Campaign → General Election → Electoral College)।",
        ],
        tables: [
          {
            headers: ["Place", "State"],
            rows: [
              ["Butler", "Pennsylvania"],
              ["Phoenix", "Arizona"],
              ["Houston", "Texas"],
              ["Milwaukee", "Wisconsin"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Texas", verdict: "incorrect", text: "Incorrect state." },
      { letter: "B", label: "Arizona", verdict: "incorrect", text: "Incorrect state." },
      { letter: "C", label: "Pennsylvania", verdict: "correct", text: "Occurred in Butler County, Pennsylvania." },
      { letter: "D", label: "Milwaukee", verdict: "incorrect", text: "In Wisconsin (hosted RNC), not the rally shooting site." },
    ],
    probableMcq: {
      question: "What are the two chambers of the United States Congress?",
      options: [
        { letter: "A", text: "Lok Sabha & Rajya Sabha" },
        { letter: "B", text: "Senate & House of Representatives" },
        { letter: "C", text: "House of Lords & Commons" },
        { letter: "D", text: "Duma & Federation Council" },
      ],
      correctLetter: "B",
      explanation: "US Congress consists of the Senate and the House of Representatives.",
    },
    quickRevTopic: "Trump rally incident",
  },
  {
    number: 117,
    title: "SFB TO UNIVERSAL BANK TRANSITION (RBI)",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "According to the Reserve Bank of India, what is one of the eligibility criteria for a Small Finance Bank (SFB) to transition into a Universal Bank?",
    options: [
      { letter: "A", text: "Minimum net worth of ₹2,000 crore" },
      { letter: "B", text: "Minimum net worth of ₹1,000 crore" },
      { letter: "C", text: "Minimum net worth of ₹1,500 crore" },
      { letter: "D", text: "Minimum net worth of ₹500 crore" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Minimum net worth of ₹1,000 crore*",
    hasCaution: true,
    cautionNote:
      "₹1,000 crore minimum net worth is only one of several RBI eligibility criteria — it does not trigger automatic conversion.",
    conceptSections: [
      {
        heading: "1. RBI April 2024 Framework (SFB → Universal Bank)",
        paragraphs: [
          "Small Finance Banks (SFBs) financial inclusion (small farmers, micro industries, unorganised sector) पर केंद्रित हैं, जबकि Universal Banks व्यापक retail व corporate banking सेवाएँ देते हैं।",
        ],
        numbered: [
          "कम-से-कम 5 वर्ष का satisfactory track record।",
          "Minimum net worth ₹1,000 crore।",
          "पिछले 4 quarters में average total assets ≥ ₹50,000 crore।",
          "Shares recognised stock exchange पर listed हों।",
          "निर्धारित capital adequacy और asset quality standards।",
          "पिछले 2 financial years में net profit।",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "₹2,000 crore", verdict: "incorrect", text: "Higher than RBI's criterion." },
      { letter: "B", label: "₹1,000 crore", verdict: "correct", text: "Matches RBI's April 2024 framework." },
      { letter: "C", label: "₹1,500 crore", verdict: "incorrect", text: "Incorrect figure." },
      { letter: "D", label: "₹500 crore", verdict: "incorrect", text: "Lower than RBI's criterion." },
    ],
    probableMcq: {
      question: "In which year was the Reserve Bank of India (RBI) nationalised?",
      options: [
        { letter: "A", text: "1934" },
        { letter: "B", text: "1935" },
        { letter: "C", text: "1949" },
        { letter: "D", text: "1955" },
      ],
      correctLetter: "C",
      explanation: "RBI was established in 1935 and nationalised in 1949 (HQ: Mumbai).",
    },
    quickRevTopic: "SFB to Universal Bank",
    quickRevNote: "*",
  },
  {
    number: 118,
    title: "AZAD HIND GOVERNMENT RECOGNITION (1943)",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "In October 1943, Subhash Chandra Bose set up a provisional government of free India which was recognized by how many countries including Japan?",
    options: [
      { letter: "A", text: "10" },
      { letter: "B", text: "9" },
      { letter: "C", text: "4" },
      { letter: "D", text: "5" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 9",
    conceptSections: [
      {
        heading: "1. Provisional Government of Free India (Azad Hind Government)",
        paragraphs: [
          "Subhash Chandra Bose ने 21 October 1943 को Singapore में Azad Hind Government स्थापित की। इसे Japan सहित 9 देशों ने मान्यता दी। Japan ने Andaman ('Shaheed') और Nicobar ('Swaraj') Islands का प्रशासन इसे सौंपने की घोषणा की।",
        ],
        tables: [
          {
            caption: "Subhash Chandra Bose Timeline",
            headers: ["Year", "Event"],
            rows: [
              ["1939", "Congress President पद से अलग हुए; Forward Bloc की स्थापना"],
              ["1941", "भारत से निकलकर विदेश पहुँचे"],
              ["1943", "Azad Hind Government (21 Oct, Singapore) & Rani Jhansi Regiment"],
              ["1944", "INA ने भारत की सीमा की ओर सैन्य अभियान चलाया"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "10", verdict: "incorrect", text: "Incorrect count." },
      { letter: "B", label: "9", verdict: "correct", text: "Recognised by 9 countries including Japan." },
      { letter: "C", label: "4", verdict: "incorrect", text: "Too low." },
      { letter: "D", label: "5", verdict: "incorrect", text: "Too low." },
    ],
    probableMcq: {
      question: "Where was the Provisional Government of Azad Hind established on 21 October 1943?",
      options: [
        { letter: "A", text: "Rangoon" },
        { letter: "B", text: "Tokyo" },
        { letter: "C", text: "Singapore" },
        { letter: "D", text: "Berlin" },
      ],
      correctLetter: "C",
      explanation: "It was established in Singapore on 21 October 1943.",
    },
    quickRevTopic: "Azad Hind Govt recognition",
  },
  {
    number: 119,
    title: "BIHAR STATE HYDROELECTRIC POWER CORPORATION",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "In which of the following years the Bihar State Hydroelectric power corporation was established?",
    options: [
      { letter: "A", text: "1998" },
      { letter: "B", text: "1990" },
      { letter: "C", text: "1992" },
      { letter: "D", text: "1982" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 1982",
    conceptSections: [
      {
        heading: "1. Hydroelectric Power Generation & BSHPC (31 March 1982)",
        paragraphs: [
          "Bihar State Hydroelectric Power Corporation Limited की स्थापना 31 March 1982 को हुई थी।",
        ],
        flowSteps: [
          "Reservoir / Dam (stored water)",
          "Intake → Penstock",
          "Turbine (flowing water turns turbine)",
          "Generator (mechanical → electrical energy)",
          "Transformer → Transmission lines",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "1998", verdict: "incorrect", text: "Incorrect year." },
      { letter: "B", label: "1990", verdict: "incorrect", text: "Incorrect year." },
      { letter: "C", label: "1992", verdict: "incorrect", text: "Incorrect year." },
      { letter: "D", label: "1982", verdict: "correct", text: "Established on 31 March 1982." },
    ],
    probableMcq: {
      question: "What energy conversion does an electrical generator perform?",
      options: [
        { letter: "A", text: "Electrical to mechanical" },
        { letter: "B", text: "Mechanical to electrical" },
        { letter: "C", text: "Heat to chemical" },
        { letter: "D", text: "Chemical to light" },
      ],
      correctLetter: "B",
      explanation: "A generator converts mechanical energy into electrical energy.",
    },
    quickRevTopic: "Bihar Hydroelectric Corp (1982)",
  },
  {
    number: 120,
    title: "ODOMETER — DISTANCE TRAVELLED BY VEHICLE",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "The meter that is used to measure the distance moved by the vehicle is known as",
    options: [
      { letter: "A", text: "Chronometer" },
      { letter: "B", text: "Odometer" },
      { letter: "C", text: "Ammeter" },
      { letter: "D", text: "Speedometer" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Odometer",
    conceptSections: [
      {
        heading: "1. Instruments Comparison",
        formula: "Speed = Distance ÷ Time",
        tables: [
          {
            headers: ["Instrument", "Measurement"],
            rows: [
              ["Odometer", "Total distance travelled"],
              ["Speedometer", "Speed"],
              ["Ammeter", "Electric current"],
              ["Chronometer", "Accurate time measurement"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Chronometer", verdict: "incorrect", text: "Measures accurate time." },
      { letter: "B", label: "Odometer", verdict: "correct", text: "Measures total distance moved by a vehicle." },
      { letter: "C", label: "Ammeter", verdict: "incorrect", text: "Measures electric current." },
      { letter: "D", label: "Speedometer", verdict: "incorrect", text: "Measures instantaneous speed, not total distance." },
    ],
    probableMcq: {
      question: "Which instrument measures pressure?",
      options: [
        { letter: "A", text: "Voltmeter" },
        { letter: "B", text: "Manometer" },
        { letter: "C", text: "Ammeter" },
        { letter: "D", text: "Chronometer" },
      ],
      correctLetter: "B",
      explanation: "Manometer measures pressure; voltmeter measures voltage.",
    },
    quickRevTopic: "Odometer",
  },
  {
    number: 121,
    title: "RURAL TO URBAN MIGRATION IN INDIA",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Which of the following is a cause of rural to urban migration in India?",
    options: [
      { letter: "A", text: "Few jobs in rural areas" },
      { letter: "B", text: "High labour demand in cities" },
      { letter: "C", text: "Unbalanced rural-urban development" },
      { letter: "D", text: "All the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) All the above",
    conceptSections: [
      {
        heading: "1. Push & Pull Factors of Migration",
        tables: [
          {
            headers: ["Push Factors (गाँव छोड़ने के कारण)", "Pull Factors (शहरों की ओर आकर्षण)"],
            rows: [
              ["ग्रामीण क्षेत्रों में रोजगार की कमी, कम आय", "अधिक रोजगार, बेहतर wages"],
              ["कृषि पर अत्यधिक निर्भरता, कृषि संकट", "बेहतर शिक्षा व स्वास्थ्य सुविधाएँ"],
              ["शिक्षा और स्वास्थ्य सुविधाओं की कमी", "Transport, communication, industry & services"],
            ],
          },
        ],
        bullets: [
          "Positive impacts: रोजगार, remittances, बेहतर आय, urban economic growth.",
          "Negative impacts: urban congestion, slums, housing pressure, pollution, rural workforce shortage.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Few jobs in rural areas", verdict: "incorrect", text: "True push factor — not the only cause." },
      { letter: "B", label: "High labour demand in cities", verdict: "incorrect", text: "True pull factor — not the only cause." },
      { letter: "C", label: "Unbalanced development", verdict: "incorrect", text: "True structural factor — not the only cause." },
      { letter: "D", label: "All the above", verdict: "correct", text: "All three drive rural-to-urban migration in India." },
    ],
    probableMcq: {
      question: "Which of the following is a 'Push Factor' in rural-to-urban migration?",
      options: [
        { letter: "A", text: "Higher urban wages" },
        { letter: "B", text: "Lack of rural employment" },
        { letter: "C", text: "Better urban hospitals" },
        { letter: "D", text: "Modern city transport" },
      ],
      correctLetter: "B",
      explanation: "Lack of rural jobs pushes people out; wages, hospitals, and transport pull them into cities.",
    },
    quickRevTopic: "Rural to Urban Migration",
  },
  {
    number: 122,
    title: "NOT A UNION BUDGET 2024–25 PRIORITY",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Which one is not included in the Budget Priorities in pursuit of 'Vikasit Bharat' in Union Budget 2024-25?",
    options: [
      { letter: "A", text: "Sustainable Development" },
      { letter: "B", text: "Employment and Skilling" },
      { letter: "C", text: "Energy Security" },
      { letter: "D", text: "Productivity and Resilience in Agriculture" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Sustainable Development*",
    hasCaution: true,
    cautionNote:
      "Correct answer is A (Sustainable Development), NOT C (Energy Security). Energy Security is the 6th of the 9 declared priorities.",
    conceptSections: [
      {
        heading: "1. Nine Priorities of Union Budget 2024–25 (23 July 2024)",
        paragraphs: [
          "Finance Minister Nirmala Sitharaman ने 23 July 2024 को Union Budget 2024–25 प्रस्तुत किया। Sustainable Development एक व्यापक नीतिगत उद्देश्य है, लेकिन नौ घोषित priorities के अलग शीर्षक में शामिल नहीं था।",
        ],
        numbered: [
          "Productivity and Resilience in Agriculture",
          "Employment and Skilling",
          "Inclusive Human Resource Development and Social Justice",
          "Manufacturing and Services",
          "Urban Development",
          "Energy Security",
          "Infrastructure",
          "Innovation, Research and Development",
          "Next Generation Reforms",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Sustainable Development", verdict: "correct", text: "Not listed as one of the 9 named priorities." },
      { letter: "B", label: "Employment and Skilling", verdict: "incorrect", text: "Priority #2." },
      { letter: "C", label: "Energy Security", verdict: "incorrect", text: "Priority #6." },
      { letter: "D", label: "Productivity and Resilience in Agriculture", verdict: "incorrect", text: "Priority #1." },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "Correct answer is A, not C. Energy Security is Priority #6 of the 9 Viksit Bharat priorities.",
      },
    ],
    probableMcq: {
      question: "How many priorities were outlined for 'Viksit Bharat' in Union Budget 2024–25?",
      options: [
        { letter: "A", text: "7" },
        { letter: "B", text: "8" },
        { letter: "C", text: "9" },
        { letter: "D", text: "10" },
      ],
      correctLetter: "C",
      explanation: "Nine priorities were announced on 23 July 2024.",
    },
    quickRevTopic: "Not a Budget Priority",
    quickRevNote: "*",
  },
  {
    number: 123,
    title: "EAST TO WEST SEQUENCE OF INDIAN MOUNTAINS",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: "Following are the mountain ranges of India",
    statements: ["1. Garo Hills", "2. Nanda Devi", "3. Kamet", "4. K2"],
    options: [
      { letter: "A", text: "2 1 4 3" },
      { letter: "B", text: "1 2 3 4" },
      { letter: "C", text: "3 4 2 1" },
      { letter: "D", text: "4 3 1 2" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 1 2 3 4",
    conceptSections: [
      {
        heading: "1. East-to-West Location (Decreasing Longitude)",
        flowSteps: [
          "1. Garo Hills (Meghalaya — Easternmost)",
          "2. Nanda Devi (Uttarakhand, ~7,816 m)",
          "3. Kamet (Uttarakhand)",
          "4. K2 (Karakoram Range, Ladakh — Westernmost, 8,611 m)",
        ],
        tables: [
          {
            headers: ["No.", "Mountain / Range", "Location"],
            rows: [
              ["1", "Garo Hills", "Meghalaya"],
              ["2", "Nanda Devi", "Uttarakhand"],
              ["3", "Kamet", "Uttarakhand"],
              ["4", "K2", "Karakoram Range, Ladakh region"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "2 1 4 3", verdict: "incorrect", text: "Garo Hills is east of Nanda Devi." },
      { letter: "B", label: "1 2 3 4", verdict: "correct", text: "Exact east-to-west order (decreasing longitude)." },
      { letter: "C", label: "3 4 2 1", verdict: "incorrect", text: "Out of order." },
      { letter: "D", label: "4 3 1 2", verdict: "incorrect", text: "K2 is the westernmost, not easternmost." },
    ],
    probableMcq: {
      question: "What is the approximate height of K2 (in the Karakoram Range)?",
      options: [
        { letter: "A", text: "7,816 m" },
        { letter: "B", text: "8,586 m" },
        { letter: "C", text: "8,611 m" },
        { letter: "D", text: "8,848 m" },
      ],
      correctLetter: "C",
      explanation: "K2 is 8,611 m; Nanda Devi is ~7,816 m; Kangchenjunga is 8,586 m.",
    },
    quickRevTopic: "East to West sequence",
  },
  {
    number: 124,
    title: 'KING "PRAVARSENA I" — VAKATAKA DYNASTY',
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText: 'Consider the following about the King "Praversena":',
    statements: [
      "a. He was the real founder of the Vakataka dynasty.",
      "b. His empire extended from Bundelkhand in the north to Hyderabad in South.",
      "c. He succeeded his father king Vindhyshakti.",
      "d. He is mentioned in Puranas.",
    ],
    options: [
      { letter: "A", text: "b, c and d" },
      { letter: "B", text: "a and b both" },
      { letter: "C", text: "a and c both" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) b, c and d*",
    hasCaution: true,
    cautionNote:
      "Vindhyashakti founded the Vakataka dynasty; Pravarasena I was his son/successor who expanded its power and took imperial status.",
    conceptSections: [
      {
        heading: "1. Vakataka Dynasty & Statement Analysis",
        paragraphs: [
          "Vakataka dynasty का प्रभाव मुख्यतः Deccan और मध्य भारत में था (Gupta period के समकालीन)। Rudrasena II का विवाह Chandragupta II की पुत्री Prabhavatigupta से हुआ था, जिन्होंने बाद में regent के रूप में शासन किया।",
        ],
        tables: [
          {
            headers: ["Statement", "Verdict", "Explanation"],
            rows: [
              ["a. Real founder of Vakataka dynasty", "Incorrect", "Founder Vindhyashakti थे"],
              ["b. Empire from Bundelkhand to southern Deccan", "Correct", "Pravarasena I ने Vakataka शक्ति का विस्तार किया"],
              ["c. Succeeded his father Vindhyashakti", "Correct", "पुत्र और उत्तराधिकारी थे"],
              ["d. Mentioned in Puranas", "Correct", "Puranic traditions में उल्लेख मिलता है"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "b, c and d", verdict: "correct", text: "Statement (a) is wrong; (b), (c), and (d) are right." },
      { letter: "B", label: "a and b both", verdict: "incorrect", text: "Includes incorrect statement (a)." },
      { letter: "C", label: "a and c both", verdict: "incorrect", text: "Includes incorrect statement (a)." },
      { letter: "D", label: "More than one of the above", verdict: "incorrect", text: "Only option A is correct." },
    ],
    probableMcq: {
      question: "Prabhavatigupta, daughter of Chandragupta II, was married to which Vakataka ruler?",
      options: [
        { letter: "A", text: "Vindhyashakti" },
        { letter: "B", text: "Pravarasena I" },
        { letter: "C", text: "Rudrasena II" },
        { letter: "D", text: "Narendrasena" },
      ],
      correctLetter: "C",
      explanation: "She married Rudrasena II and later ruled as regent.",
    },
    quickRevTopic: "Pravarasena I (Vakataka)",
    quickRevNote: "*",
  },
  {
    number: 125,
    title: "HIGHLY ELONGATED ELLIPTICAL ORBIT — COMET",
    section: "70th BPSC Prelims — Batch 5 (Q101–Q125)",
    sectionCode: "B5",
    questionText:
      "Which of the following has a highly elongated elliptical orbit?",
    options: [
      { letter: "A", text: "Meteorite" },
      { letter: "B", text: "Meteor" },
      { letter: "C", text: "Asteroid" },
      { letter: "D", text: "Comet" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Comet",
    conceptSections: [
      {
        heading: "1. Comets, Asteroids, Meteoroids, Meteors & Meteorites",
        paragraphs: [
          "Comet मुख्यतः ice, dust, frozen gases व rocky material से बना पिंड है, जिसकी orbit अत्यधिक elongated होती है। सूर्य के पास आने पर sublimation से coma बनता है और solar radiation/wind के कारण tail सूर्य से दूर की दिशा में बनती है।",
        ],
        tables: [
          {
            headers: ["Term", "Meaning"],
            rows: [
              ["Meteoroid", "Space में मौजूद छोटा rocky/metallic body"],
              ["Meteor", "Atmosphere में जलती हुई प्रकाश की streak ('Shooting Star')"],
              ["Meteorite", "जो हिस्सा पृथ्वी की सतह तक पहुँचता है"],
              ["Asteroid", "Rocky/metallic पिंड (मुख्यतः Mars–Jupiter के बीच Asteroid Belt में; e.g. Vesta)"],
              ["Comet", "Ice, dust, rock; elongated orbit; coma & tail (e.g. Halley's Comet, ~76 yrs)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Meteorite", verdict: "incorrect", text: "Reaches Earth's surface." },
      { letter: "B", label: "Meteor", verdict: "incorrect", text: "Light streak in Earth's atmosphere." },
      { letter: "C", label: "Asteroid", verdict: "incorrect", text: "Generally orbits in less elongated paths in the Asteroid Belt." },
      { letter: "D", label: "Comet", verdict: "correct", text: "Follows highly elongated elliptical orbits around the Sun." },
    ],
    probableMcq: {
      question: "The Asteroid Belt lies between which two planets?",
      options: [
        { letter: "A", text: "Earth and Mars" },
        { letter: "B", text: "Mars and Jupiter" },
        { letter: "C", text: "Jupiter and Saturn" },
        { letter: "D", text: "Venus and Earth" },
      ],
      correctLetter: "B",
      explanation: "Between Mars and Jupiter. Halley's Comet appears roughly every 76 years; a comet's tail points away from the Sun.",
    },
    quickRevTopic: "Elongated orbit (Comet)",
  },
]
