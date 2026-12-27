import type { SolvedQuestion } from "./types"

export const BPSC_71ST_Q76_100: SolvedQuestion[] = [
  // ─── SECTION G — PHYSICS (Q76–Q80) ───
  {
    number: 76,
    title: "WORK DONE BY A PAIR OF OXEN",
    section: "Physics",
    sectionCode: "G",
    questionText:
      "A pair of Oxen exerting a force of 140 newton while ploughing the field. The field ploughed is 15 meter long. The work done in ploughing the length of the field is:",
    options: [
      { letter: "A", text: "2000 Joules" },
      { letter: "B", text: "1900 Joules" },
      { letter: "C", text: "2100 Joules" },
      { letter: "D", text: "2200 Joules" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 2100 Joules",
    conceptSections: [
      {
        heading: "Concept – Work Done",
        paragraphs: ["Physics में Work Done तभी होता है जब force के कारण displacement हो।"],
        formula: "W = F × s × cos θ  ⇒  W = 140 × 15 × cos 0° = 2100 Joules",
      },
      {
        heading: "Important Facts",
        bullets: [
          "SI unit of work = Joule",
          "1 Joule = 1 Newton × 1 metre",
          "यदि force और displacement परस्पर perpendicular हों, तो work done zero होगा।",
          "यदि displacement zero है, तो work done zero होगा।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "2000 J", verdict: "incorrect", text: "Multiplication का सही परिणाम नहीं।" },
      { letter: "B", label: "1900 J", verdict: "incorrect", text: "गलत calculation।" },
      { letter: "C", label: "2100 J", verdict: "correct", text: "140 N × 15 m = 2100 Joules।" },
      { letter: "D", label: "2200 J", verdict: "incorrect", text: "गलत calculation।" },
    ],
    probableMcq: {
      question: "जब force और displacement के बीच 90° का कोण हो तो work done कितना होगा?",
      options: [
        { letter: "A", text: "Maximum" },
        { letter: "B", text: "Zero" },
        { letter: "C", text: "Negative" },
        { letter: "D", text: "Infinite" },
      ],
      correctLetter: "B",
      explanation: "cos 90° = 0 होने के कारण work done zero होता है।",
    },
    quickRevTopic: "Work",
  },
  {
    number: 77,
    title: "FOCAL LENGTH OF A PLANE MIRROR",
    section: "Physics",
    sectionCode: "G",
    questionText: "The focal distance of a plane mirror is:",
    options: [
      { letter: "A", text: "-1 cm" },
      { letter: "B", text: "+1 cm" },
      { letter: "C", text: "2 cm" },
      { letter: "D", text: "Infinity" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Infinity",
    conceptSections: [
      {
        heading: "Concept – Plane Mirror",
        paragraphs: [
          "Plane mirror की reflecting surface सपाट होती है। इसकी curvature radius infinite मानी जाती है।",
          "इसका अर्थ है कि plane mirror का focal point अनंत दूरी पर माना जाता है।",
        ],
        formula: "f = R / 2  ⇒  R = ∞  ⇒  f = ∞",
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "-1 cm", verdict: "incorrect", text: "Plane mirror का focal length नहीं।" },
      { letter: "B", label: "+1 cm", verdict: "incorrect", text: "Plane mirror का focal length नहीं।" },
      { letter: "C", label: "2 cm", verdict: "incorrect", text: "Plane mirror का focal length नहीं।" },
      { letter: "D", label: "Infinity", verdict: "correct", text: "वक्रता त्रिज्या अनंत होने के कारण फोकस दूरी अनंत होती है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Mirror Types",
        tables: [
          {
            headers: ["Mirror", "Nature"],
            rows: [
              ["Plane Mirror", "Flat reflecting surface"],
              ["Concave Mirror", "Converging mirror"],
              ["Convex Mirror", "Diverging mirror"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Rear-view mirror में कौन-सा mirror प्रयोग होता है?",
      options: [
        { letter: "A", text: "Concave mirror" },
        { letter: "B", text: "Convex mirror" },
        { letter: "C", text: "Plane mirror" },
        { letter: "D", text: "Parabolic mirror" },
      ],
      correctLetter: "B",
      explanation: "Convex mirror व्यापक दृष्टि क्षेत्र (wide field of view) प्रदान करता है।",
    },
    quickRevTopic: "Plane Mirror",
  },
  {
    number: 78,
    title: "ELECTRIC POWER FORMULA",
    section: "Physics",
    sectionCode: "G",
    questionText:
      "Which term in the following does not denote the electric power in electric circuit?",
    options: [
      { letter: "A", text: "IR²" },
      { letter: "B", text: "I²R" },
      { letter: "C", text: "VI" },
      { letter: "D", text: "V²/R" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) IR²",
    conceptSections: [
      {
        heading: "Concept – Electric Power",
        paragraphs: [
          "Electric power किसी electric circuit में electrical energy के उपयोग या transfer की दर है।",
          "इस प्रकार तीन सही power expressions हैं: VI, I²R, और V²/R। IR² standard electric power formula नहीं है।",
        ],
        formula: "P = VI  |  V = IR  ⇒  P = I²R = V² / R",
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "IR²", verdict: "correct", text: "यह electric power का सही सूत्र नहीं है।" },
      { letter: "B", label: "I²R", verdict: "incorrect", text: "सही formula।" },
      { letter: "C", label: "VI", verdict: "incorrect", text: "सही formula।" },
      { letter: "D", label: "V²/R", verdict: "incorrect", text: "सही formula।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Units",
        tables: [
          {
            headers: ["Quantity", "Unit"],
            rows: [
              ["Power", "Watt"],
              ["Voltage", "Volt"],
              ["Current", "Ampere"],
              ["Resistance", "Ohm"],
              ["Energy", "Joule"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Electrical power का SI unit क्या है?",
      options: [
        { letter: "A", text: "Joule" },
        { letter: "B", text: "Watt" },
        { letter: "C", text: "Ohm" },
        { letter: "D", text: "Volt" },
      ],
      correctLetter: "B",
      explanation: "विद्युत शक्ति (Electrical power) का SI मात्रक Watt है।",
    },
    quickRevTopic: "Electric Power",
  },
  {
    number: 79,
    title: "SHORT CIRCUIT AND ELECTRIC CURRENT",
    section: "Physics",
    sectionCode: "G",
    questionText: "In short circuit, the value of electric current in a time circuit:",
    options: [
      { letter: "A", text: "Do not change" },
      { letter: "B", text: "Very low" },
      { letter: "C", text: "Increases very high" },
      { letter: "D", text: "Continuously changing" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Increases very high",
    conceptSections: [
      {
        heading: "Concept – Short Circuit",
        paragraphs: [
          "Short circuit तब होता है जब circuit में current के लिए बहुत कम resistance वाला अनचाहा रास्ता बन जाता है।",
        ],
        formula: "I = V / R  (जब R बहुत कम हो, तो I बहुत अधिक बढ़ जाता है)",
        bullets: [
          "Wire गर्म हो सकती है।",
          "Insulation पिघल सकता है।",
          "Fire hazard उत्पन्न हो सकता है।",
          "Electrical equipment खराब हो सकता है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Do not change", verdict: "incorrect", text: "Short circuit में current सामान्यतः अचानक बढ़ता है।" },
      { letter: "B", label: "Very low", verdict: "incorrect", text: "Resistance कम होने से current अधिक होता है।" },
      { letter: "C", label: "Increases very high", verdict: "correct", text: "कम प्रतिरोध के कारण विद्युत धारा अचानक अत्यधिक बढ़ जाती है।" },
      { letter: "D", label: "Continuously changing", verdict: "incorrect", text: "यह short circuit की परिभाषा नहीं है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Protection Devices",
        tables: [
          {
            headers: ["Device", "Function"],
            rows: [
              ["Fuse", "Excess current पर circuit तोड़ता है"],
              ["MCB", "Overcurrent/short circuit protection"],
              ["RCCB", "Leakage current से protection"],
              ["Earthing", "Fault current के लिए सुरक्षित रास्ता"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Fuse किस प्रभाव के आधार पर काम करता है?",
      options: [
        { letter: "A", text: "Magnetic effect" },
        { letter: "B", text: "Heating effect of electric current" },
        { letter: "C", text: "Chemical effect" },
        { letter: "D", text: "Optical effect" },
      ],
      correctLetter: "B",
      explanation: "Fuse विद्युत धारा के ऊष्मीय प्रभाव (heating effect) पर काम करता है।",
    },
    quickRevTopic: "Short Circuit",
  },
  {
    number: 80,
    title: "PROTECTIVE DEVICE — FUSE",
    section: "Physics",
    sectionCode: "G",
    questionText: "What is the device to protect equipment from the electric shock?",
    options: [
      { letter: "A", text: "Generator" },
      { letter: "B", text: "Fuse" },
      { letter: "C", text: "Motor" },
      { letter: "D", text: "Current controller" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Fuse*",
    hasCaution: true,
    cautionNote:
      "A fuse protects equipment from excessive current; RCCB and earthing are more directly relevant to electric-shock protection.",
    conceptSections: [
      {
        heading: "Concept – Fuse",
        paragraphs: [
          "Fuse एक electrical safety device है। इसमें low melting point वाला धातु तार होता है।",
          "जब current निर्धारित सीमा से अधिक हो जाता है, तो fuse wire गर्म होकर पिघल जाती है और circuit टूट जाता है। इससे उपकरणों को overcurrent और short circuit से सुरक्षा मिलती है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Generator", verdict: "incorrect", text: "Electrical energy उत्पन्न करता है।" },
      { letter: "B", label: "Fuse", verdict: "caution", text: "अधिक धारा (overcurrent) से उपकरणों की सुरक्षा करता है।" },
      { letter: "C", label: "Motor", verdict: "incorrect", text: "Electrical energy को mechanical energy में बदलता है।" },
      { letter: "D", label: "Current controller", verdict: "incorrect", text: "यह fuse का मानक protective device नहीं है।" },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Important Correction: Fuse मुख्यतः excessive current से उपकरणों की सुरक्षा करता है। व्यक्ति को electric shock से बचाने के लिए proper earthing और RCCB जैसे protective devices महत्वपूर्ण हैं। प्रश्न की भाषा में उपकरणों की सुरक्षा का आशय है।",
      },
    ],
    probableMcq: {
      question: "MCB का full form क्या है?",
      options: [
        { letter: "A", text: "Main Current Breaker" },
        { letter: "B", text: "Miniature Circuit Breaker" },
        { letter: "C", text: "Manual Circuit Box" },
        { letter: "D", text: "Magnetic Current Breaker" },
      ],
      correctLetter: "B",
      explanation: "MCB का पूर्ण रूप Miniature Circuit Breaker है।",
    },
    quickRevTopic: "Fuse",
    quickRevNote: "*",
  },

  // ─── SECTION H — CHEMISTRY ───
  {
    number: 81,
    title: "pH VALUE OF 0.1 N HCl",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "pH value of 0.1 N HCl solution is approximately:",
    options: [
      { letter: "A", text: "11.0" },
      { letter: "B", text: "1.0" },
      { letter: "C", text: "10" },
      { letter: "D", text: "2.0" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 1.0",
    conceptSections: [
      {
        heading: "Concept – pH Scale",
        paragraphs: [
          "pH किसी aqueous solution की acidity या basicity बताता है।",
          "HCl एक strong acid है और पानी में लगभग पूर्ण रूप से ionize करता है। 0.1 N HCl (monoprotic) के लिए [H⁺] = 0.1 = 10⁻¹।",
        ],
        formula: "pH = −log[H⁺] = −log(10⁻¹) = 1.0",
        tables: [
          {
            caption: "pH Scale",
            headers: ["pH", "Nature"],
            rows: [
              ["Less than 7", "Acidic"],
              ["Equal to 7", "Neutral at 25°C"],
              ["Greater than 7", "Basic"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "11", verdict: "incorrect", text: "Basic solution दर्शाता है।" },
      { letter: "B", label: "1.0", verdict: "correct", text: "−log(10⁻¹) = 1.0।" },
      { letter: "C", label: "10", verdict: "incorrect", text: "Basic solution दर्शाता है।" },
      { letter: "D", label: "2.0", verdict: "incorrect", text: "0.1 M strong HCl के लिए सही value नहीं।" },
    ],
    probableMcq: {
      question: "Pure water का pH 25°C पर कितना होता है?",
      options: [
        { letter: "A", text: "5" },
        { letter: "B", text: "6" },
        { letter: "C", text: "7" },
        { letter: "D", text: "8" },
      ],
      correctLetter: "C",
      explanation: "शुद्ध जल 25°C पर उदासीन (neutral) होता है, इसका pH = 7।",
    },
    quickRevTopic: "pH",
  },
  {
    number: 82,
    title: "NIGHT GLOWING PIGMENT — PHOSPHORESCENCE",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Which Compound is known as night glowing pigment from below?",
    options: [
      { letter: "A", text: "Copper Sulphide doped zinc oxide" },
      { letter: "B", text: "Europium doped strontium aluminate" },
      { letter: "C", text: "Barium sulphate doped copper carbonate" },
      { letter: "D", text: "Boron oxide doped copper sulphate" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Europium doped strontium aluminate",
    conceptSections: [
      {
        heading: "Concept – Phosphorescence",
        paragraphs: [
          "Europium-doped strontium aluminate एक प्रसिद्ध long-lasting phosphorescent material है। यह प्रकाश ऊर्जा absorb करता है और बाद में धीरे-धीरे प्रकाश उत्सर्जित करता है। इसलिए इसे glow-in-the-dark products में इस्तेमाल किया जाता है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "यह दिए गए सामान्य long-afterglow pigment का standard composition नहीं है।" },
      { letter: "B", verdict: "correct", text: "यह प्रसिद्ध long-lasting phosphorescent (glow-in-the-dark) पदार्थ है।" },
      { letter: "C", verdict: "incorrect", text: "यह इस प्रश्न का मानक phosphorescent pigment नहीं है।" },
      { letter: "D", verdict: "incorrect", text: "यह भी सही compound नहीं है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Difference",
        tables: [
          {
            headers: ["Phenomenon", "Meaning"],
            rows: [
              ["Fluorescence", "Excitation source हटने पर emission लगभग तुरंत रुक जाता है"],
              ["Phosphorescence", "Excitation source हटने के बाद भी कुछ समय तक glow जारी रहता है"],
              ["Luminescence", "Heat के अलावा अन्य कारणों से light emission"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Glow-in-the-dark material किस phenomenon का उदाहरण है?",
      options: [
        { letter: "A", text: "Refraction" },
        { letter: "B", text: "Phosphorescence" },
        { letter: "C", text: "Sublimation" },
        { letter: "D", text: "Dispersion" },
      ],
      correctLetter: "B",
      explanation: "Glow-in-the-dark पदार्थ phosphorescence (स्फुरदीप्ति) प्रदर्शित करते हैं।",
    },
    quickRevTopic: "Phosphorescence",
  },
  {
    number: 83,
    title: "SMART FILM MATERIAL — ITO",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Which Material is used for smart film?",
    options: [
      { letter: "A", text: "Calcium carbonate" },
      { letter: "B", text: "Indium tin oxide" },
      { letter: "C", text: "Zinc chloride" },
      { letter: "D", text: "Silica" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Indium tin oxide",
    conceptSections: [
      {
        heading: "Concept – Smart Film",
        paragraphs: [
          "Smart film या switchable film ऐसी material technology है जिसमें electric field या अन्य mechanism के माध्यम से transparency नियंत्रित की जा सकती है।",
          "Indium Tin Oxide (ITO) एक transparent conducting oxide है। इसका उपयोग display technology, touch screens और कुछ smart-window technologies में conductive layer के रूप में होता है।",
        ],
        bullets: [
          "Optical transparency",
          "Electrical conductivity",
          "Thin-film applications में उपयोग",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Calcium carbonate", verdict: "incorrect", text: "मुख्यतः limestone, chalk और cement से संबंधित।" },
      { letter: "B", label: "Indium tin oxide", verdict: "correct", text: "ITO एक transparent conducting oxide है जो smart films में उपयोग होता है।" },
      { letter: "C", label: "Zinc chloride", verdict: "incorrect", text: "एक chemical compound है, लेकिन इस प्रश्न का intended transparent conductor नहीं।" },
      { letter: "D", label: "Silica", verdict: "incorrect", text: "Glass और semiconductor manufacturing में उपयोगी, लेकिन यहाँ intended answer नहीं।" },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "सभी smart films में ITO ही उपयोग नहीं होता। PDLC smart films में liquid-crystal technology और transparent electrodes भी शामिल होते हैं।",
      },
    ],
    probableMcq: {
      question: "ITO का full form क्या है?",
      options: [
        { letter: "A", text: "Iron Titanium Oxide" },
        { letter: "B", text: "Indium Tin Oxide" },
        { letter: "C", text: "Iodine Thermal Oxide" },
        { letter: "D", text: "Ionic Tin Oxide" },
      ],
      correctLetter: "B",
      explanation: "ITO का पूर्ण रूप Indium Tin Oxide है।",
    },
    quickRevTopic: "ITO",
  },
  {
    number: 84,
    title: "PLATINUM COMPOUNDS IN CANCER TREATMENT",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Which metal compound is used for treatment of carcinoma?",
    options: [
      { letter: "A", text: "Chromium" },
      { letter: "B", text: "Platinum" },
      { letter: "C", text: "Iron" },
      { letter: "D", text: "Chlorine" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Platinum",
    conceptSections: [
      {
        heading: "Concept – Platinum-based Anticancer Drugs",
        paragraphs: [
          "Platinum-based compounds का उपयोग cancer chemotherapy में किया जाता है। सबसे प्रसिद्ध उदाहरण Cisplatin है।",
        ],
        bullets: [
          "यह DNA के साथ interact करके cancer cells के replication को बाधित करता है।",
          "इसका उपयोग कई प्रकार के cancers के उपचार में किया जाता है।",
          "अन्य platinum-based drugs में Carboplatin और Oxaliplatin शामिल हैं।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Chromium", verdict: "incorrect", text: "Cisplatin जैसे standard platinum-based chemotherapy drug का आधार नहीं।" },
      { letter: "B", label: "Platinum", verdict: "correct", text: "Cisplatin जैसे platinum यौगिकों का उपयोग कैंसर (carcinoma) उपचार में होता है।" },
      { letter: "C", label: "Iron", verdict: "incorrect", text: "शरीर में haemoglobin आदि के लिए आवश्यक, लेकिन इस प्रश्न का उत्तर नहीं।" },
      { letter: "D", label: "Chlorine", verdict: "incorrect", text: "सामान्यतः disinfectant और industrial chemical के रूप में जाना जाता है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Extra Facts",
        tables: [
          {
            headers: ["Drug", "Metal"],
            rows: [
              ["Cisplatin", "Platinum"],
              ["Carboplatin", "Platinum"],
              ["Oxaliplatin", "Platinum"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Cisplatin किस प्रकार की drug है?",
      options: [
        { letter: "A", text: "Antibiotic" },
        { letter: "B", text: "Platinum-based anticancer drug" },
        { letter: "C", text: "Antihistamine" },
        { letter: "D", text: "Analgesic" },
      ],
      correctLetter: "B",
      explanation: "Cisplatin एक platinum-based anticancer (chemotherapy) दवा है।",
    },
    quickRevTopic: "Platinum",
  },
  {
    number: 85,
    title: "CONTRACEPTIVE PILLS — LEVONORGESTREL",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Which compound is used in contraceptive pills?",
    options: [
      { letter: "A", text: "Levonorgestrel" },
      { letter: "B", text: "Cholecalciferol" },
      { letter: "C", text: "Vanaflexine" },
      { letter: "D", text: "Cetirizine" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Levonorgestrel",
    conceptSections: [
      {
        heading: "Concept – Levonorgestrel",
        paragraphs: [
          "Levonorgestrel एक synthetic progestin है, जिसका उपयोग hormonal contraception में किया जाता है।",
          "यह मुख्यतः ovulation को रोकने या delay करने और cervical mucus को गाढ़ा करने जैसे mechanisms से काम करता है।",
        ],
        bullets: [
          "Emergency contraceptive pills",
          "कुछ regular hormonal contraceptive formulations",
          "अन्य progestin-based contraceptive methods",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Levonorgestrel", verdict: "correct", text: "एक synthetic progestin जो गर्भनिरोधक गोलियों में प्रयुक्त होता है।" },
      { letter: "B", label: "Cholecalciferol", verdict: "incorrect", text: "Vitamin D3 है।" },
      { letter: "C", label: "Vanaflexine", verdict: "incorrect", text: "दिए गए संदर्भ में contraceptive drug नहीं; संभवतः spelling error भी हो सकता है।" },
      { letter: "D", label: "Cetirizine", verdict: "incorrect", text: "Allergy की दवा है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Medical Terms",
        tables: [
          {
            headers: ["Term", "Meaning"],
            rows: [
              ["Progestin", "Progesterone जैसा synthetic hormone"],
              ["Ovulation", "Ovary से egg release"],
              ["Contraception", "Pregnancy रोकने की विधि"],
              ["Emergency contraception", "Unprotected intercourse के बाद pregnancy risk कम करने की विधि"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Cholecalciferol किस vitamin का नाम है?",
      options: [
        { letter: "A", text: "Vitamin A" },
        { letter: "B", text: "Vitamin B12" },
        { letter: "C", text: "Vitamin C" },
        { letter: "D", text: "Vitamin D3" },
      ],
      correctLetter: "D",
      explanation: "Cholecalciferol, Vitamin D3 का रासायनिक नाम है।",
    },
    quickRevTopic: "Levonorgestrel",
  },
  {
    number: 86,
    title: "GALVANIZED IRON AND OIL STORAGE",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Why is oil not stored in a galvanized iron pot?",
    options: [
      { letter: "A", text: "It produce toxic compound" },
      { letter: "B", text: "It reduced quality of oil" },
      { letter: "C", text: "Corrosion observed" },
      { letter: "D", text: "All of above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) All of above (As per supplied key)*",
    hasCaution: true,
    cautionNote:
      "The supplied explanation about toxic compounds from ordinary oil and zinc is not sufficiently established as a universal rule.",
    conceptSections: [
      {
        heading: "Concept – Galvanization",
        paragraphs: [
          "Galvanization वह प्रक्रिया है जिसमें iron या steel की सतह पर zinc की protective coating की जाती है ताकि corrosion कम हो।",
          "कुछ खाद्य पदार्थों, विशेषकर acidic या chemically reactive substances के संपर्क में zinc की coating प्रभावित हो सकती है। इसलिए food storage के लिए उपयुक्त food-grade containers का उपयोग आवश्यक है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options का विश्लेषण",
    optionAnalysis: [
      { letter: "A", label: "Toxic compound", verdict: "caution", text: "सामान्य edible oil के लिए यह दावा बिना विशिष्ट reaction evidence के निश्चित नहीं कहा जा सकता।" },
      { letter: "B", label: "Reduced quality", verdict: "caution", text: "अनुचित storage material से contamination या quality degradation की आशंका हो सकती है।" },
      { letter: "C", label: "Corrosion", verdict: "caution", text: "कुछ conditions में zinc coating प्रभावित हो सकती है, लेकिन सामान्य तेल के लिए corrosion को automatic नहीं मानना चाहिए।" },
      { letter: "D", label: "All of above", verdict: "caution", text: "यह supplied answer key है, लेकिन वैज्ञानिक रूप से प्रश्न की wording और explanation कमजोर है।" },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "तेल और galvanized metal की compatibility तेल की composition, additives, temperature और storage conditions पर निर्भर करती है। Answer key के अनुसार D याद रखें, लेकिन इसे सार्वभौमिक रासायनिक नियम न मानें।",
      },
    ],
    probableMcq: {
      question: "Galvanization में किस धातु की coating की जाती है?",
      options: [
        { letter: "A", text: "Copper" },
        { letter: "B", text: "Zinc" },
        { letter: "C", text: "Tin" },
        { letter: "D", text: "Aluminium" },
      ],
      correctLetter: "B",
      explanation: "Galvanization में जंग रोकने के लिए लोहे पर Zinc की परत चढ़ाई जाती है।",
    },
    quickRevTopic: "Galvanized Iron",
    quickRevNote: "*",
  },
  {
    number: 87,
    title: "OCTANE RATING — TETRAETHYL LEAD",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Which compound is used for an increase of octane rating?",
    options: [
      { letter: "A", text: "Tetramethyl Oxide" },
      { letter: "B", text: "Trimethyl hexane" },
      { letter: "C", text: "Tetraethyl lead" },
      { letter: "D", text: "Triethyl toluene" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Tetraethyl lead",
    conceptSections: [
      {
        heading: "Concept – Octane Number",
        paragraphs: [
          "Octane rating petrol की anti-knocking quality को दर्शाती है। Engine में knocking तब हो सकती है जब fuel-air mixture का combustion अनियंत्रित या समय से पहले हो।",
          "Tetraethyl Lead (TEL) historically petrol में anti-knock additive के रूप में उपयोग किया जाता था।",
        ],
      },
      {
        heading: "Important Environmental Fact",
        paragraphs: [
          "Lead अत्यंत toxic heavy metal है। TEL के कारण वायु और पर्यावरण में lead pollution बढ़ता था। इसलिए भारत सहित अनेक देशों ने leaded petrol को चरणबद्ध तरीके से समाप्त किया।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Tetramethyl Oxide", verdict: "incorrect", text: "इस संदर्भ में standard anti-knock additive नहीं।" },
      { letter: "B", label: "Trimethyl hexane", verdict: "incorrect", text: "यह octane chemistry से संबंधित हो सकता है, लेकिन TEL के ऐतिहासिक additive वाले प्रश्न का उत्तर नहीं।" },
      { letter: "C", label: "Tetraethyl lead", verdict: "correct", text: "ऐतिहासिक रूप से petrol का octane rating बढ़ाने हेतु प्रयुक्त anti-knock additive।" },
      { letter: "D", label: "Triethyl toluene", verdict: "incorrect", text: "मानक उत्तर नहीं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Extra Facts",
        tables: [
          {
            headers: ["Term", "Meaning"],
            rows: [
              ["Octane Number", "Petrol की knocking resistance"],
              ["Cetane Number", "Diesel की ignition quality"],
              ["TEL", "Tetraethyl lead"],
              ["Knocking", "Abnormal combustion phenomenon"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Diesel की ignition quality किस संख्या से व्यक्त की जाती है?",
      options: [
        { letter: "A", text: "Octane Number" },
        { letter: "B", text: "Cetane Number" },
        { letter: "C", text: "Mach Number" },
        { letter: "D", text: "Reynolds Number" },
      ],
      correctLetter: "B",
      explanation: "Diesel की ignition quality Cetane Number से व्यक्त होती है।",
    },
    quickRevTopic: "Tetraethyl Lead",
  },
  {
    number: 88,
    title: "FULL FORM OF PHBV",
    section: "Chemistry",
    sectionCode: "H",
    questionText: "Full form of PHBV biodegradable polymer is:",
    options: [
      { letter: "A", text: "Poly hydroxy butane veratric acid" },
      { letter: "B", text: "Polyhydroxy butyl vaniline" },
      { letter: "C", text: "Poly (3-hydroxy butyrate-co-3-hydroxy valerate)" },
      { letter: "D", text: "Poly hydroxy butyric acid veratric acid" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Poly(3-hydroxybutyrate-co-3-hydroxyvalerate)",
    conceptSections: [
      {
        heading: "Concept – PHBV",
        paragraphs: [
          "PHBV एक biodegradable polymer है जो Polyhydroxyalkanoates (PHAs) के समूह से संबंधित है। इसे microorganisms द्वारा उपयुक्त परिस्थितियों में produce किया जा सकता है।",
        ],
        bullets: [
          "Biodegradable packaging",
          "Biomedical applications",
          "Environment-friendly materials",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "PHBV का सही chemical expansion नहीं।" },
      { letter: "B", verdict: "incorrect", text: "गलत expansion।" },
      { letter: "C", verdict: "correct", text: "सही रासायनिक नाम Poly(3-hydroxybutyrate-co-3-hydroxyvalerate)।" },
      { letter: "D", verdict: "incorrect", text: "गलत expansion।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Polymer Facts",
        tables: [
          {
            headers: ["Polymer", "Important Fact"],
            rows: [
              ["PHBV", "Biodegradable polymer"],
              ["PVC", "Polyvinyl Chloride"],
              ["Teflon", "PTFE"],
              ["Nylon-6,6", "Synthetic polyamide"],
              ["Bakelite", "Thermosetting polymer"],
              ["PET", "Polyester"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "PHBV किस प्रकार का polymer है?",
      options: [
        { letter: "A", text: "Thermosetting plastic" },
        { letter: "B", text: "Biodegradable polymer" },
        { letter: "C", text: "Elastomer" },
        { letter: "D", text: "Non-degradable resin" },
      ],
      correctLetter: "B",
      explanation: "PHBV एक पर्यावरण-अनुकूल biodegradable polymer है।",
    },
    quickRevTopic: "PHBV",
  },

  // ─── SECTION I — BIOLOGY ───
  {
    number: 89,
    title: "ENDOCRINE GLANDS AND HORMONES",
    section: "Biology",
    sectionCode: "I",
    questionText: "Hormones are secreted by:",
    options: [
      { letter: "A", text: "Reproductive glands" },
      { letter: "B", text: "Sebaceous glands" },
      { letter: "C", text: "Exocrine glands" },
      { letter: "D", text: "Endocrine glands" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Endocrine glands",
    conceptSections: [
      {
        heading: "Concept – Endocrine System",
        paragraphs: [
          "Endocrine glands ऐसी ductless glands होती हैं जो hormones को सीधे blood में release करती हैं।",
          "Hormones chemical messengers होते हैं। ये शरीर की growth, metabolism, reproduction और internal balance को regulate करते हैं।",
        ],
        tables: [
          {
            caption: "Major Endocrine Glands",
            headers: ["Gland", "Hormone", "Main Function"],
            rows: [
              ["Pituitary", "Growth Hormone", "Growth"],
              ["Thyroid", "Thyroxine", "Metabolism"],
              ["Pancreas", "Insulin", "Blood glucose regulation"],
              ["Adrenal", "Adrenaline", "Fight-or-flight response"],
              ["Pineal", "Melatonin", "Sleep-wake cycle"],
              ["Parathyroid", "PTH", "Calcium regulation"],
              ["Testes", "Testosterone", "Male reproductive functions"],
              ["Ovary", "Estrogen, Progesterone", "Female reproductive functions"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Reproductive glands", verdict: "incorrect", text: "Testes और ovaries hormones secrete करते हैं, लेकिन ये सभी hormone-secreting glands का पूरा वर्ग नहीं हैं।" },
      { letter: "B", label: "Sebaceous glands", verdict: "incorrect", text: "Sebum नामक oily substance secrete करती हैं।" },
      { letter: "C", label: "Exocrine glands", verdict: "incorrect", text: "Duct के माध्यम से secretion करती हैं; उदाहरण salivary glands और sweat glands।" },
      { letter: "D", label: "Endocrine glands", verdict: "correct", text: "यही सही व्यापक उत्तर है — ductless glands जो सीधे रक्त में हार्मोन छोड़ती हैं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Endocrine vs Exocrine",
        tables: [
          {
            headers: ["Endocrine", "Exocrine"],
            rows: [
              ["Ductless", "Duct present"],
              ["Hormones blood में release", "Secretions ducts से release"],
              ["Thyroid", "Salivary gland"],
              ["Pituitary", "Sweat gland"],
              ["Adrenal", "Sebaceous gland"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Insulin किस gland से secret होता है?",
      options: [
        { letter: "A", text: "Thyroid" },
        { letter: "B", text: "Pancreas के Islets of Langerhans की beta cells" },
        { letter: "C", text: "Adrenal" },
        { letter: "D", text: "Pituitary" },
      ],
      correctLetter: "B",
      explanation: "Insulin, Pancreas के Islets of Langerhans की beta कोशिकाओं से स्रावित होता है।",
    },
    quickRevTopic: "Endocrine Glands",
  },
  {
    number: 90,
    title: "HERPES SIMPLEX VIRUS — PARASITISM",
    section: "Biology",
    sectionCode: "I",
    questionText:
      "Which one of the following terms characterizes the interaction between herpes simplex virus and a human?",
    options: [
      { letter: "A", text: "Symbiosis" },
      { letter: "B", text: "Parasitism" },
      { letter: "C", text: "Endosymbiosis" },
      { letter: "D", text: "Endoparasitism" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Parasitism",
    conceptSections: [
      {
        heading: "Concept – Parasitism",
        paragraphs: [
          "Parasitism एक ecological interaction है जिसमें एक organism (parasite) को लाभ होता है और दूसरे organism (host) को नुकसान होता है।",
          "Herpes simplex virus मानव शरीर में infection पैदा करता है। इसलिए यह parasitic interaction का उदाहरण है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Symbiosis", verdict: "incorrect", text: "व्यापक शब्द है, जिसमें अलग-अलग प्रकार के close biological relationships शामिल हो सकते हैं।" },
      { letter: "B", label: "Parasitism", verdict: "correct", text: "इसमें परजीवी को लाभ और पोषक (human) को हानि होती है।" },
      { letter: "C", label: "Endosymbiosis", verdict: "incorrect", text: "एक organism दूसरे organism की कोशिकाओं या शरीर के भीतर रहकर विशेष संबंध बनाता है; यह इस प्रश्न का intended ecological term नहीं।" },
      { letter: "D", label: "Endoparasitism", verdict: "incorrect", text: "शरीर के अंदर रहने वाले parasite के लिए प्रयुक्त शब्द; लेकिन virus-host interaction के इस सामान्य प्रश्न में intended answer parasitism है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Ecological Relationships",
        tables: [
          {
            headers: ["Relationship", "Effect", "Example"],
            rows: [
              ["Mutualism", "Both benefit", "Lichen association"],
              ["Commensalism", "One benefits, other unaffected", "Remora and shark"],
              ["Parasitism", "One benefits, host harmed", "Tapeworm and human"],
              ["Predation", "One kills and eats another", "Tiger and deer"],
              ["Competition", "Both experience resource pressure", "Plants competing for light"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Lichen में algae और fungi के बीच किस प्रकार का संबंध होता है?",
      options: [
        { letter: "A", text: "Parasitism" },
        { letter: "B", text: "Mutualism" },
        { letter: "C", text: "Predation" },
        { letter: "D", text: "Competition" },
      ],
      correctLetter: "B",
      explanation: "Lichen में algae और fungi दोनों एक-दूसरे को लाभ पहुँचाते हैं (Mutualism)।",
    },
    quickRevTopic: "Parasitism",
  },
  {
    number: 91,
    title: "FIRST IMMUNOGLOBULIN — IgM",
    section: "Biology",
    sectionCode: "I",
    questionText:
      "Which class of immunoglobulin is the first to be produced in response to an infection?",
    options: [
      { letter: "A", text: "IgA" },
      { letter: "B", text: "IgG" },
      { letter: "C", text: "IgM" },
      { letter: "D", text: "IgE" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) IgM",
    conceptSections: [
      {
        heading: "Concept – Immunoglobulins",
        paragraphs: [
          "Immunoglobulins को antibodies भी कहा जाता है। ये immune system द्वारा pathogens के विरुद्ध बनाए जाने वाले proteins हैं। Primary immune response में IgM सामान्यतः सबसे पहले बनने वाली antibody होती है।",
        ],
        tables: [
          {
            caption: "Five Major Classes",
            headers: ["Antibody", "Important Function"],
            rows: [
              ["IgG", "सबसे अधिक मात्रा में पाए जाने वाली antibody in serum; long-term immunity"],
              ["IgM", "Primary immune response में सबसे पहले"],
              ["IgA", "Mucosal secretions, saliva, tears, breast milk"],
              ["IgE", "Allergy और parasite defence"],
              ["IgD", "B-cell receptor के रूप में भूमिका"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "IgA", verdict: "incorrect", text: "Mucosal immunity में महत्वपूर्ण।" },
      { letter: "B", label: "IgG", verdict: "incorrect", text: "Secondary immune response और long-term protection में प्रमुख।" },
      { letter: "C", label: "IgM", verdict: "correct", text: "संक्रमण के विरुद्ध प्राथमिक प्रतिरक्षा प्रतिक्रिया में सर्वप्रथम बनने वाली antibody।" },
      { letter: "D", label: "IgE", verdict: "incorrect", text: "Allergic reactions और parasite defence से जुड़ी।" },
    ],
    probableMcq: {
      question: "Allergy में कौन-सी immunoglobulin प्रमुख भूमिका निभाती है?",
      options: [
        { letter: "A", text: "IgA" },
        { letter: "B", text: "IgG" },
        { letter: "C", text: "IgM" },
        { letter: "D", text: "IgE" },
      ],
      correctLetter: "D",
      explanation: "IgE एलर्जी प्रतिक्रियाओं और परजीवी रक्षा से जुड़ी होती है।",
    },
    quickRevTopic: "IgM",
  },
  {
    number: 92,
    title: "COMPOSITION OF BIOLOGICAL MEMBRANES",
    section: "Biology",
    sectionCode: "I",
    questionText: "The biological membranes are composed of:",
    options: [
      {
        letter: "A",
        text: "Lipids and proteins in varying combinations which are specific to each species, cell type and organelle",
      },
      { letter: "B", text: "Lipids only" },
      { letter: "C", text: "Proteins only" },
      { letter: "D", text: "None of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Lipids and proteins in varying combinations",
    diagram: {
      type: "cell-membrane",
      title: "Fluid Mosaic Model of Biological Membrane",
      caption: "Proposed by Singer and Nicolson (1972).",
    },
    conceptSections: [
      {
        heading: "Concept – Cell Membrane",
        paragraphs: [
          "Biological membranes मुख्यतः lipids और proteins से बनी होती हैं। Cell membrane की मूल संरचना Phospholipid Bilayer है।",
          "1972 में Singer और Nicolson ने Fluid Mosaic Model प्रस्तुत किया।",
        ],
        bullets: [
          "Integral proteins, peripheral proteins, cholesterol और carbohydrate chains भी पाए जा सकते हैं।",
          "Lipid bilayer fluid nature की होती है।",
          "Proteins इसमें embedded या attached रहते हैं।",
          "Membrane selectively permeable होती है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", verdict: "correct", text: "जैविक झिल्लियाँ lipids और proteins के विशिष्ट संयोजनों से बनी होती हैं।" },
      { letter: "B", label: "Lipids only", verdict: "incorrect", text: "गलत, क्योंकि proteins भी membrane के आवश्यक घटक हैं।" },
      { letter: "C", label: "Proteins only", verdict: "incorrect", text: "गलत, क्योंकि lipid bilayer मूल संरचना बनाती है।" },
      { letter: "D", label: "None", verdict: "incorrect", text: "गलत, क्योंकि option A सही है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Cell Membrane Functions",
        bullets: [
          "Cell को बाहरी वातावरण से अलग करना।",
          "Selective transport।",
          "Cell signalling।",
          "Cell recognition।",
          "Homeostasis बनाए रखना।",
        ],
      },
    ],
    probableMcq: {
      question: "Fluid Mosaic Model किसने दिया?",
      options: [
        { letter: "A", text: "Watson and Crick" },
        { letter: "B", text: "Singer and Nicolson (1972)" },
        { letter: "C", text: "Robert Hooke" },
        { letter: "D", text: "Schleiden and Schwann" },
      ],
      correctLetter: "B",
      explanation: "Singer और Nicolson ने 1972 में Fluid Mosaic Model प्रस्तुत किया।",
    },
    quickRevTopic: "Cell Membrane",
  },
  {
    number: 93,
    title: "NON-SENSE (STOP) CODON — UAA",
    section: "Biology",
    sectionCode: "I",
    questionText: "Which of the following is a non-sense codon?",
    options: [
      { letter: "A", text: "AUG" },
      { letter: "B", text: "UAA" },
      { letter: "C", text: "UUU" },
      { letter: "D", text: "UGC" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) UAA",
    conceptSections: [
      {
        heading: "Concept – Genetic Code",
        paragraphs: [
          "mRNA में तीन nucleotide का समूह Codon कहलाता है। हर codon किसी amino acid को specify कर सकता है या translation को रोकने का signal दे सकता है।",
          "तीन Stop Codons: UAA, UAG, UGA — इन्हें nonsense codons भी कहा जाता है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "AUG", verdict: "incorrect", text: "Start codon; Methionine को code करता है।" },
      { letter: "B", label: "UAA", verdict: "correct", text: "एक stop (nonsense) codon जो प्रोटीन संश्लेषण रोकता है।" },
      { letter: "C", label: "UUU", verdict: "incorrect", text: "Phenylalanine को code करता है।" },
      { letter: "D", label: "UGC", verdict: "incorrect", text: "Cysteine को code करता है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Codons",
        tables: [
          {
            headers: ["Codon", "Function"],
            rows: [
              ["AUG", "Start codon; Methionine"],
              ["UAA", "Stop codon"],
              ["UAG", "Stop codon"],
              ["UGA", "Stop codon"],
              ["UUU", "Phenylalanine"],
              ["UGC", "Cysteine"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Protein synthesis में start codon कौन-सा है?",
      options: [
        { letter: "A", text: "UAA" },
        { letter: "B", text: "UAG" },
        { letter: "C", text: "AUG" },
        { letter: "D", text: "UGA" },
      ],
      correctLetter: "C",
      explanation: "AUG start codon है जो Methionine को code करता है।",
    },
    quickRevTopic: "UAA",
  },
  {
    number: 94,
    title: "ENDANGERED SPECIES — IUCN RED LIST",
    section: "Biology",
    sectionCode: "I",
    questionText: "The species which are in danger of extinction are known as?",
    options: [
      { letter: "A", text: "Rare" },
      { letter: "B", text: "Vulnerable" },
      { letter: "C", text: "Endangered" },
      { letter: "D", text: "Extinct" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Endangered",
    conceptSections: [
      {
        heading: "Concept – IUCN Red List",
        paragraphs: [
          "IUCN species के extinction risk का assessment करता है। Endangered species वे हैं जो wild में extinction के बहुत अधिक खतरे का सामना कर रही हैं।",
        ],
        tables: [
          {
            caption: "IUCN Categories",
            headers: ["Category", "Meaning"],
            rows: [
              ["EX", "Extinct"],
              ["EW", "Extinct in the Wild"],
              ["CR", "Critically Endangered"],
              ["EN", "Endangered"],
              ["VU", "Vulnerable"],
              ["NT", "Near Threatened"],
              ["LC", "Least Concern"],
              ["DD", "Data Deficient"],
              ["NE", "Not Evaluated"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Rare", verdict: "incorrect", text: "सामान्य वर्णनात्मक शब्द; IUCN की प्रमुख formal threat categories में नहीं।" },
      { letter: "B", label: "Vulnerable", verdict: "incorrect", text: "खतरे की श्रेणी है, लेकिन Endangered से कम गंभीर।" },
      { letter: "C", label: "Endangered", verdict: "correct", text: "विलुप्त होने के बहुत अधिक खतरे वाली प्रजातियाँ।" },
      { letter: "D", label: "Extinct", verdict: "incorrect", text: "वह species जिसके सभी ज्ञात individuals समाप्त हो चुके हैं।" },
    ],
    relatedFactsSections: [
      {
        heading: "India/Bihar Connection",
        bullets: [
          "Great Indian Bustard: Critically Endangered।",
          "Gharial: Critically Endangered।",
          "Gangetic River Dolphin: Endangered।",
          "Sangai: Endangered।",
          "Tiger: Endangered।",
        ],
      },
    ],
    probableMcq: {
      question: "IUCN Red List में CR का full form क्या है?",
      options: [
        { letter: "A", text: "Common Risk" },
        { letter: "B", text: "Critically Endangered" },
        { letter: "C", text: "Conservation Reserve" },
        { letter: "D", text: "Critically Rare" },
      ],
      correctLetter: "B",
      explanation: "CR का अर्थ Critically Endangered है।",
    },
    quickRevTopic: "Endangered",
  },
  {
    number: 95,
    title: "KHARIF CROP — SUGARCANE",
    section: "Biology",
    sectionCode: "I",
    questionText: "Which of the following is a Kharif crop?",
    options: [
      { letter: "A", text: "Barley" },
      { letter: "B", text: "Sugarcane" },
      { letter: "C", text: "Gram" },
      { letter: "D", text: "Wheat" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Sugarcane",
    conceptSections: [
      {
        heading: "Concept – Cropping Seasons",
        paragraphs: [
          "भारत में कृषि फसलों को सामान्यतः Kharif, Rabi और Zaid seasons में बाँटा जाता है।",
          "Sugarcane एक लंबी अवधि की crop है। इसे सामान्यतः tropical और subtropical क्षेत्रों में अलग-अलग समय पर बोया जाता है। इस प्रश्न में इसे Kharif category में रखा गया है।",
        ],
        bullets: [
          "Kharif Crops: Monsoon के साथ बोई जाती हैं (June–July sowing, Sept–Oct harvest)। Examples: Rice, Maize, Cotton, Bajra।",
          "Rabi Crops: Winter season में बोई जाती हैं (Oct–Dec sowing, Spring harvest)। Examples: Wheat, Barley, Gram, Mustard।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Barley", verdict: "incorrect", text: "Rabi crop।" },
      { letter: "B", label: "Sugarcane", verdict: "correct", text: "अन्य तीनों विकल्प स्पष्टतः Rabi फसलें हैं।" },
      { letter: "C", label: "Gram", verdict: "incorrect", text: "Rabi crop।" },
      { letter: "D", label: "Wheat", verdict: "incorrect", text: "Rabi crop।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar Agriculture Connection",
        bullets: [
          "Kharif: Paddy, Maize।",
          "Rabi: Wheat, Gram, Mustard, Lentil।",
          "Zaid: कुछ क्षेत्रों में summer vegetables और short-duration crops।",
        ],
      },
    ],
    probableMcq: {
      question: "Wheat किस cropping season की प्रमुख फसल है?",
      options: [
        { letter: "A", text: "Kharif" },
        { letter: "B", text: "Rabi" },
        { letter: "C", text: "Zaid" },
        { letter: "D", text: "None" },
      ],
      correctLetter: "B",
      explanation: "गेहूँ (Wheat) एक प्रमुख Rabi फसल है।",
    },
    quickRevTopic: "Sugarcane",
  },
  {
    number: 96,
    title: "FUNCTION OF XYLEM IN PLANTS",
    section: "Biology",
    sectionCode: "I",
    questionText: "Xylem in plants is responsible for following function:",
    options: [
      { letter: "A", text: "Transport of foods" },
      { letter: "B", text: "Transport of water and dissolved minerals" },
      { letter: "C", text: "Transport of oxygen and other gases" },
      { letter: "D", text: "Transport of essential amino acids" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Transport of water and dissolved minerals",
    diagram: {
      type: "xylem-phloem",
      title: "Xylem vs Phloem — Vascular Tissue Comparison",
      caption: "Key structural and transport differences in plants.",
    },
    conceptSections: [
      {
        heading: "Concept – Vascular Tissues",
        paragraphs: ["Plants में दो मुख्य vascular tissues होते हैं: Xylem और Phloem।"],
        bullets: [
          "Xylem: Roots से water और minerals को plant के अन्य भागों तक पहुँचाता है (मुख्यतः upward transport)। Tracheids और vessels इसके प्रमुख conducting elements हैं।",
          "Phloem: Leaves में बने food को plant के विभिन्न भागों तक पहुँचाता है (translocation)।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Transport of foods", verdict: "incorrect", text: "मुख्य कार्य Phloem का है।" },
      { letter: "B", label: "Transport of water and dissolved minerals", verdict: "correct", text: "यह Xylem का प्रमुख कार्य है।" },
      { letter: "C", label: "Transport of oxygen and gases", verdict: "incorrect", text: "Xylem का प्रमुख कार्य नहीं।" },
      { letter: "D", label: "Transport of essential amino acids", verdict: "incorrect", text: "यह Xylem का मुख्य function नहीं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Xylem vs Phloem",
        tables: [
          {
            headers: ["Feature", "Xylem", "Phloem"],
            rows: [
              ["Main transport", "Water + minerals", "Food"],
              ["Direction", "Generally upward", "Both directions"],
              ["Major elements", "Tracheids, vessels", "Sieve tubes, companion cells"],
              ["Nature", "Mostly dead conducting cells", "Mostly living conducting cells"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Leaves में बने food का transport कौन-सा tissue करता है?",
      options: [
        { letter: "A", text: "Xylem" },
        { letter: "B", text: "Phloem" },
        { letter: "C", text: "Cortex" },
        { letter: "D", text: "Epidermis" },
      ],
      correctLetter: "B",
      explanation: "Phloem पत्तियों में निर्मित भोजन का परिवहन (translocation) करता है।",
    },
    quickRevTopic: "Xylem",
  },
  {
    number: 97,
    title: "VASCULAR TISSUES IN PLANT CLASSIFICATION",
    section: "Biology",
    sectionCode: "I",
    questionText:
      "Who was first to use the characteristics of vascular tissues in the classification of plants?",
    options: [
      { letter: "A", text: "Engler and Prantl" },
      { letter: "B", text: "Bentham and Hooker" },
      { letter: "C", text: "A.P. de Condolle" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) A.P. de Candolle",
    conceptSections: [
      {
        heading: "Concept – Plant Classification",
        paragraphs: [
          "A.P. de Candolle ने plant classification में natural characters और plant structure के आधार पर classification को विकसित करने में महत्वपूर्ण योगदान दिया।",
          "Plant classification में vascular tissues का महत्व इसलिए है क्योंकि इनके आधार पर plants की संरचना और evolutionary relationships को समझने में मदद मिलती है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Engler and Prantl", verdict: "incorrect", text: "इन्होंने plants का एक प्रसिद्ध phylogenetic classification system विकसित किया।" },
      { letter: "B", label: "Bentham and Hooker", verdict: "incorrect", text: "इन्होंने seed plants का महत्वपूर्ण natural classification system प्रस्तुत किया।" },
      { letter: "C", label: "A.P. de Candolle", verdict: "correct", text: "दिए गए answer key के अनुसार A.P. de Candolle सही उत्तर हैं।" },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "दिए गए answer key के अनुसार केवल A.P. de Candolle intended answer है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Botanists",
        tables: [
          {
            headers: ["Scientist", "Contribution"],
            rows: [
              ["Theophrastus", "Father of Botany"],
              ["Linnaeus", "Binomial nomenclature"],
              ["A.P. de Candolle", "Natural classification contributions"],
              ["Bentham and Hooker", "Natural system of classification"],
              ["Engler and Prantl", "Phylogenetic classification"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Father of Botany किसे कहा जाता है?",
      options: [
        { letter: "A", text: "Aristotle" },
        { letter: "B", text: "Theophrastus" },
        { letter: "C", text: "Linnaeus" },
        { letter: "D", text: "Mendel" },
      ],
      correctLetter: "B",
      explanation: "Theophrastus को वनस्पति विज्ञान का जनक (Father of Botany) कहा जाता है।",
    },
    quickRevTopic: "A.P. de Candolle",
  },
  {
    number: 98,
    title: "EDIBLE PART OF MANGO — MESOCARP",
    section: "Biology",
    sectionCode: "I",
    questionText: "The part which we eat in Mango is:",
    options: [
      { letter: "A", text: "Epicarp" },
      { letter: "B", text: "Mesocarp" },
      { letter: "C", text: "Endocarp" },
      { letter: "D", text: "None of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Mesocarp",
    diagram: {
      type: "fruit-structure",
      title: "Fruit Structure (Drupe) — Mango Layers",
      caption: "Pericarp consists of Epicarp, Mesocarp (edible) and Endocarp.",
    },
    conceptSections: [
      {
        heading: "Concept – Fruit Structure",
        paragraphs: [
          "Mango एक drupe type का fruit है। Fruit wall को Pericarp कहते हैं। इसके तीन मुख्य भाग होते हैं:",
        ],
        numbered: [
          "Epicarp – बाहरी skin।",
          "Mesocarp – बीच का fleshy और juicy हिस्सा।",
          "Endocarp – बीज के आसपास की कठोर परत।",
        ],
      },
      {
        paragraphs: ["हम आम का जो गूदेदार हिस्सा खाते हैं, वह Mesocarp है।"],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Epicarp", verdict: "incorrect", text: "बाहरी छिलका।" },
      { letter: "B", label: "Mesocarp", verdict: "correct", text: "आम का गूदेदार और खाने योग्य भाग Mesocarp होता है।" },
      { letter: "C", label: "Endocarp", verdict: "incorrect", text: "कठोर layer जो seed को घेरे रहती है।" },
      { letter: "D", label: "None", verdict: "incorrect", text: "गलत, क्योंकि Mesocarp सही है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Fruit Classification",
        tables: [
          {
            headers: ["Fruit", "Type"],
            rows: [
              ["Mango", "Drupe"],
              ["Coconut", "Drupe"],
              ["Tomato", "Berry"],
              ["Pea", "Legume"],
              ["Wheat", "Caryopsis"],
              ["Apple", "Pome"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Mango किस प्रकार का fruit है?",
      options: [
        { letter: "A", text: "Berry" },
        { letter: "B", text: "Drupe" },
        { letter: "C", text: "Pome" },
        { letter: "D", text: "Legume" },
      ],
      correctLetter: "B",
      explanation: "आम (Mango) एक Drupe प्रकार का फल है।",
    },
    quickRevTopic: "Mesocarp",
  },
  {
    number: 99,
    title: "WORLD OZONE DAY — 16 SEPTEMBER",
    section: "Biology",
    sectionCode: "I",
    questionText: "Ozone day is celebrated on:",
    options: [
      { letter: "A", text: "5th June" },
      { letter: "B", text: "16th September" },
      { letter: "C", text: "21st April" },
      { letter: "D", text: "5th December" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 16th September",
    conceptSections: [
      {
        heading: "Concept – World Ozone Day",
        paragraphs: [
          "International Day for the Preservation of the Ozone Layer प्रत्येक वर्ष 16 September को मनाया जाता है। यह दिन Montreal Protocol पर हस्ताक्षर की याद में मनाया जाता है।",
        ],
        bullets: [
          "1985: Vienna Convention for the Protection of the Ozone Layer।",
          "1987: Montreal Protocol adopted।",
          "1989: Montreal Protocol लागू हुआ।",
          "16 September: World Ozone Day।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "5 June", verdict: "incorrect", text: "World Environment Day।" },
      { letter: "B", label: "16 September", verdict: "correct", text: "Montreal Protocol की स्मृति में प्रतिवर्ष World Ozone Day।" },
      { letter: "C", label: "21 April", verdict: "incorrect", text: "World Ozone Day नहीं।" },
      { letter: "D", label: "5 December", verdict: "incorrect", text: "World Soil Day।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Environment Days",
        tables: [
          {
            headers: ["Date", "Day"],
            rows: [
              ["22 March", "World Water Day"],
              ["22 April", "Earth Day"],
              ["5 June", "World Environment Day"],
              ["16 September", "World Ozone Day"],
              ["2 February", "World Wetlands Day"],
              ["5 December", "World Soil Day"],
              ["21 March", "International Day of Forests"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Montreal Protocol किस वर्ष अपनाया गया था?",
      options: [
        { letter: "A", text: "1985" },
        { letter: "B", text: "1987" },
        { letter: "C", text: "1989" },
        { letter: "D", text: "1992" },
      ],
      correctLetter: "B",
      explanation: "Montreal Protocol वर्ष 1987 में अपनाया गया था (लागू 1989)।",
    },
    quickRevTopic: "16 September",
  },
  {
    number: 100,
    title: "MYCORRHIZAL ASSOCIATION",
    section: "Biology",
    sectionCode: "I",
    questionText: "In mycorrhizal association the advantage of plant is:",
    options: [
      { letter: "A", text: "Protection" },
      { letter: "B", text: "Food" },
      { letter: "C", text: "(A) and (B) both" },
      { letter: "D", text: "Increased mineral absorption and diseases protection" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Increased mineral absorption and diseases protection",
    conceptSections: [
      {
        heading: "Concept – Mycorrhiza",
        paragraphs: [
          "Mycorrhiza एक symbiotic association है जिसमें fungi और plant roots के बीच mutual beneficial relationship होता है।",
        ],
        bullets: [
          "Fungus को मिलता है: Plant से carbohydrates और organic nutrients।",
          "Plant को मिलता है: Water absorption में सहायता, Phosphorus और अन्य minerals का बेहतर absorption, कुछ pathogens से protection और stress tolerance में सहायता।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Protection", verdict: "incorrect", text: "लाभ है, लेकिन पूरा लाभ नहीं बताता।" },
      { letter: "B", label: "Food", verdict: "incorrect", text: "Plant का primary benefit fungi से food प्राप्त करना नहीं है; plant स्वयं photosynthesis करता है।" },
      { letter: "C", label: "Both A and B", verdict: "incorrect", text: "Food को plant का सामान्य मुख्य लाभ बताना गलत है।" },
      { letter: "D", verdict: "correct", text: "Mineral absorption और disease protection दोनों महत्वपूर्ण लाभ हैं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Biological Associations",
        tables: [
          {
            headers: ["Association", "Example"],
            rows: [
              ["Mycorrhiza", "Fungi + Plant roots"],
              ["Lichen", "Algae/Cyanobacteria + Fungi"],
              ["Rhizobium", "Bacteria + Leguminous plant roots"],
              ["Nitrogen fixation", "Rhizobium in root nodules"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Leguminous plants की roots में nitrogen fixation करने वाला bacteria कौन-सा है?",
      options: [
        { letter: "A", text: "Lactobacillus" },
        { letter: "B", text: "Rhizobium" },
        { letter: "C", text: "E. coli" },
        { letter: "D", text: "Azotobacter only" },
      ],
      correctLetter: "B",
      explanation: "Rhizobium दलहनी पौधों की जड़ों की ग्रंथियों में nitrogen fixation करता है।",
    },
    quickRevTopic: "Mycorrhiza",
  },
]
