import type { SolvedQuestion } from "./types"

export const BPSC_71ST_Q51_75: SolvedQuestion[] = [
  // ─── SECTION E — WORLD GEOGRAPHY ───
  {
    number: 51,
    title: "MAGINOT LINE",
    section: "World Geography",
    sectionCode: "E",
    questionText: "Maginot Line exists between which countries?",
    options: [
      { letter: "A", text: "France & Germany" },
      { letter: "B", text: "U.S.A. & Canada" },
      { letter: "C", text: "Namibia and Angola" },
      { letter: "D", text: "South Korea & North Korea" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) France & Germany",
    conceptSections: [
      {
        heading: "Concept – Maginot Line क्या है?",
        paragraphs: [
          "Maginot Line फ्रांस द्वारा प्रथम विश्व युद्ध के बाद अपनी पूर्वी सीमा पर जर्मनी के संभावित आक्रमण से बचाव के लिए निर्मित किलेबंदी (Fortification System) थी। इसका नाम फ्रांस के रक्षा मंत्री André Maginot के नाम पर रखा गया।",
        ],
        bullets: [
          "निर्माण की शुरुआत: 1929",
          "मुख्य उद्देश्य: जर्मनी के संभावित आक्रमण को रोकना या धीमा करना।",
          "इसमें भूमिगत बंकर, किले, सुरंगें और तोपों की व्यवस्था थी।",
          "द्वितीय विश्व युद्ध में जर्मन सेना ने मुख्य Maginot Line को सीधे पार करने के बजाय Belgium के रास्ते फ्रांस पर आक्रमण किया।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "France & Germany", verdict: "correct", text: "Maginot Line फ्रांस द्वारा जर्मनी के संभावित आक्रमण से बचाव हेतु पूर्वी सीमा पर निर्मित किलेबंदी थी।" },
      { letter: "B", label: "U.S.A. & Canada", verdict: "incorrect", text: "दोनों देशों के बीच कोई Maginot Line नहीं थी। इनके बीच दुनिया की सबसे लंबी undefended international border मानी जाती है।" },
      { letter: "C", label: "Namibia and Angola", verdict: "incorrect", text: "दोनों अफ्रीकी देश हैं। इनके बीच Maginot Line जैसी ऐतिहासिक किलेबंदी नहीं थी।" },
      { letter: "D", label: "South Korea & North Korea", verdict: "incorrect", text: "इनके बीच Demilitarized Zone (DMZ) है, Maginot Line नहीं।" },
    ],
    relatedFactsSections: [
      {
        heading: "BPSC Extra Facts",
        tables: [
          {
            headers: ["Border / Line", "संबंधित देश / क्षेत्र"],
            rows: [
              ["Maginot Line", "France–Germany"],
              ["Siegfried Line", "Germany की पश्चिमी सीमा पर रक्षा व्यवस्था"],
              ["Durand Line", "Pakistan–Afghanistan"],
              ["McMahon Line", "India–China (Eastern Sector)"],
              ["Radcliffe Line", "India–Pakistan और India–Bangladesh की विभाजन सीमा का ऐतिहासिक आधार"],
              ["38th Parallel", "North Korea–South Korea का विभाजन संदर्भ"],
              ["Oder-Neisse Line", "Germany–Poland"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Maginot Line का निर्माण मुख्यतः किस युद्ध के बाद किया गया था?",
      options: [
        { letter: "A", text: "प्रथम विश्व युद्ध (First World War)" },
        { letter: "B", text: "द्वितीय विश्व युद्ध (Second World War)" },
        { letter: "C", text: "शीत युद्ध (Cold War)" },
        { letter: "D", text: "क्रिमियन युद्ध (Crimean War)" },
      ],
      correctLetter: "A",
      explanation: "प्रथम विश्व युद्ध के बाद 1929 में Maginot Line का निर्माण शुरू हुआ।",
    },
    quickRevTopic: "Maginot Line",
  },
  {
    number: 52,
    title: "STRAIT OF HORMUZ",
    section: "World Geography",
    sectionCode: "E",
    questionText: "Strait of Hormuz connects",
    options: [
      { letter: "A", text: "Red sea to Gulf of Aden" },
      { letter: "B", text: "The Persian Gulf to Gulf of Oman" },
      { letter: "C", text: "Red sea to Indian Ocean" },
      { letter: "D", text: "Mediterranean sea to Red sea" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) The Persian Gulf to Gulf of Oman",
    diagram: {
      type: "hormuz-flow",
      title: "Strait of Hormuz — Maritime Oil Transit Flow",
      caption: "Persian Gulf → Strait of Hormuz → Gulf of Oman → Arabian Sea → Indian Ocean (Not to scale).",
    },
    conceptSections: [
      {
        heading: "Concept – Strait क्या होता है?",
        paragraphs: [
          "Strait (जलडमरूमध्य) समुद्र या महासागर का एक संकरा प्राकृतिक जलमार्ग होता है, जो दो बड़े जल निकायों को जोड़ता है और सामान्यतः दो भूभागों को अलग करता है।",
          "Strait of Hormuz, Persian Gulf को Gulf of Oman से जोड़ता है। इसके आगे Gulf of Oman, Arabian Sea से जुड़ता है।",
        ],
        flowSteps: ["Persian Gulf", "Strait of Hormuz", "Gulf of Oman", "Arabian Sea", "Indian Ocean"],
      },
      {
        heading: "Strategic Importance",
        bullets: [
          "यह विश्व के सबसे महत्वपूर्ण oil transit chokepoints में से एक है।",
          "Persian Gulf के तेल उत्पादक देशों के लिए वैश्विक बाजार तक पहुँच का प्रमुख समुद्री मार्ग है।",
          "Iran इसके उत्तर में और Oman तथा UAE इसके दक्षिणी क्षेत्र के आसपास स्थित हैं।",
          "इसकी रणनीतिक स्थिति के कारण वैश्विक ऊर्जा सुरक्षा में इसका विशेष महत्व है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Red Sea to Gulf of Aden", verdict: "incorrect", text: "इन्हें Bab-el-Mandeb Strait जोड़ता है।" },
      { letter: "B", label: "Persian Gulf to Gulf of Oman", verdict: "correct", text: "Strait of Hormuz इन्हीं दो जल निकायों को जोड़ता है।" },
      { letter: "C", label: "Red Sea to Indian Ocean", verdict: "incorrect", text: "Red Sea से Gulf of Aden और आगे Indian Ocean की ओर जाने का मार्ग Bab-el-Mandeb से होकर जाता है।" },
      { letter: "D", label: "Mediterranean Sea to Red Sea", verdict: "incorrect", text: "इन्हें Suez Canal जोड़ती है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important World Straits",
        tables: [
          {
            headers: ["Strait", "किन जल निकायों को जोड़ता है"],
            rows: [
              ["Hormuz", "Persian Gulf – Gulf of Oman"],
              ["Malacca", "Andaman Sea – South China Sea"],
              ["Bab-el-Mandeb", "Red Sea – Gulf of Aden"],
              ["Gibraltar", "Atlantic Ocean – Mediterranean Sea"],
              ["Bering", "Pacific Ocean – Arctic Ocean"],
              ["Palk", "Bay of Bengal – Gulf of Mannar"],
              ["Bosporus", "Black Sea – Sea of Marmara"],
              ["Dardanelles", "Sea of Marmara – Aegean Sea"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Suez Canal किन दो समुद्रों को जोड़ती है?",
      options: [
        { letter: "A", text: "Persian Gulf और Gulf of Oman" },
        { letter: "B", text: "Mediterranean Sea और Red Sea" },
        { letter: "C", text: "Black Sea और Sea of Marmara" },
        { letter: "D", text: "Andaman Sea और South China Sea" },
      ],
      correctLetter: "B",
      explanation: "Suez Canal Mediterranean Sea और Red Sea को जोड़ती है।",
    },
    quickRevTopic: "Strait of Hormuz",
  },
  {
    number: 53,
    title: "GROUND ZERO",
    section: "World Geography",
    sectionCode: "E",
    questionText: 'Where is "Ground Zero"?',
    options: [
      { letter: "A", text: "New York" },
      { letter: "B", text: "Greenwich" },
      { letter: "C", text: "Indira Point" },
      { letter: "D", text: "Sriharikota" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) New York",
    conceptSections: [
      {
        heading: "Concept – Ground Zero",
        paragraphs: [
          "Ground Zero एक सामान्य शब्द है। इसका अर्थ किसी विनाशकारी विस्फोट या घटना का केंद्रीय स्थान अथवा उसका प्रभावित केंद्र होता है।",
          "इस प्रश्न में इसका संदर्भ New York City के World Trade Center परिसर से है, जहाँ 11 September 2001 के आतंकवादी हमलों के बाद Twin Towers नष्ट हो गए थे।",
          "वर्तमान में इस स्थान पर 9/11 Memorial और Museum स्थित हैं।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "New York", verdict: "correct", text: "Ground Zero का प्रसिद्ध संदर्भ New York के World Trade Center परिसर से है।" },
      { letter: "B", label: "Greenwich", verdict: "incorrect", text: "London के पास स्थित स्थान, जहाँ Prime Meridian (0° Longitude) गुजरती है।" },
      { letter: "C", label: "Indira Point", verdict: "incorrect", text: "भारत का सबसे दक्षिणी बिंदु, Great Nicobar Island पर स्थित।" },
      { letter: "D", label: "Sriharikota", verdict: "incorrect", text: "Andhra Pradesh में स्थित ISRO का प्रमुख satellite launch centre।" },
    ],
    relatedFactsSections: [
      {
        heading: "BPSC Extra Facts",
        tables: [
          {
            headers: ["Place", "महत्व"],
            rows: [
              ["Greenwich", "Prime Meridian – 0° Longitude"],
              ["Indira Point", "भारत का सबसे दक्षिणी बिंदु"],
              ["Kanyakumari", "भारत की मुख्य भूमि का सबसे दक्षिणी बिंदु"],
              ["Sriharikota", "Satish Dhawan Space Centre"],
              ["New York", "Ground Zero का प्रसिद्ध ऐतिहासिक संदर्भ"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "भारत का सबसे दक्षिणी बिंदु कौन-सा है?",
      options: [
        { letter: "A", text: "Kanyakumari" },
        { letter: "B", text: "Indira Point" },
        { letter: "C", text: "Rameshwaram" },
        { letter: "D", text: "Minicoy" },
      ],
      correctLetter: "B",
      explanation: "Indira Point (Great Nicobar Island) भारत का सबसे दक्षिणी बिंदु है।",
    },
    quickRevTopic: "Ground Zero",
  },
  {
    number: 54,
    title: "DEVIL'S NECK — KRA ISTHMUS",
    section: "World Geography",
    sectionCode: "E",
    questionText: "Which of the following Isthmuses has been known as the 'Devil's Neck'?",
    options: [
      { letter: "A", text: "Kra Isthmuses" },
      { letter: "B", text: "Isthmuses of Panama" },
      { letter: "C", text: "Karelian Isthmuses" },
      { letter: "D", text: "Isthmuses of Corinth" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Kra Isthmus",
    diagram: {
      type: "strait-vs-isthmus",
      title: "Strait (जलडमरूमध्य) vs Isthmus (स्थलडमरूमध्य)",
      caption: "Conceptual comparison to avoid exam confusion.",
    },
    conceptSections: [
      {
        heading: "Concept – Isthmus क्या है?",
        paragraphs: [
          "Isthmus (स्थलडमरूमध्य) भूमि की एक संकरी पट्टी होती है जो दो बड़े भूभागों को जोड़ती है और दोनों ओर जल निकाय होते हैं।",
          "Kra Isthmus, Malay Peninsula के उत्तरी हिस्से में Thailand के क्षेत्र में स्थित है। इसे 'Devil's Neck' कहा जाता है।",
          "इस क्षेत्र का महत्व इसलिए भी है क्योंकि यह Andaman Sea और Gulf of Thailand के बीच स्थित संकरे भूभाग से जुड़ा है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Kra Isthmus", verdict: "correct", text: "Malay Peninsula (Thailand) में स्थित Kra Isthmus को 'Devil's Neck' कहा जाता है।" },
      { letter: "B", label: "Isthmus of Panama", verdict: "incorrect", text: "North America और South America को जोड़ता है। Panama Canal इसी क्षेत्र में स्थित है।" },
      { letter: "C", label: "Karelian Isthmus", verdict: "incorrect", text: "Finland और Russia के बीच स्थित क्षेत्र।" },
      { letter: "D", label: "Isthmus of Corinth", verdict: "incorrect", text: "Greece में स्थित है। यह Peloponnese को मुख्य यूनानी भूभाग से जोड़ता है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Isthmuses",
        tables: [
          {
            headers: ["Isthmus", "Location / Importance"],
            rows: [
              ["Panama", "North America–South America"],
              ["Kra", "Thailand, Malay Peninsula"],
              ["Suez", "Africa–Asia के बीच ऐतिहासिक स्थलडमरूमध्य क्षेत्र; Suez Canal इसी क्षेत्र में"],
              ["Corinth", "Greece"],
              ["Karelian", "Finland–Russia क्षेत्र"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Panama Canal किस स्थलडमरूमध्य क्षेत्र में स्थित है?",
      options: [
        { letter: "A", text: "Kra Isthmus" },
        { letter: "B", text: "Isthmus of Panama" },
        { letter: "C", text: "Isthmus of Corinth" },
        { letter: "D", text: "Karelian Isthmus" },
      ],
      correctLetter: "B",
      explanation: "Panama Canal, Isthmus of Panama क्षेत्र में स्थित है।",
    },
    quickRevTopic: "Kra Isthmus",
  },
  {
    number: 55,
    title: "LADANG (SHIFTING AGRICULTURE)",
    section: "World Geography",
    sectionCode: "E",
    questionText: "Ladang refers to -",
    options: [
      { letter: "A", text: "Plantation Agriculture" },
      { letter: "B", text: "Shifting Agriculture" },
      { letter: "C", text: "Subsistence type of Agriculture" },
      { letter: "D", text: "Dry farming" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Shifting Agriculture",
    conceptSections: [
      {
        heading: "Concept – Shifting Cultivation",
        paragraphs: [
          "Shifting Cultivation (स्थानांतरित कृषि) में किसान किसी वन क्षेत्र की वनस्पति को साफ करके और प्रायः जलाकर खेती करते हैं। कुछ वर्षों बाद मिट्टी की उर्वरता कम होने पर वे दूसरे क्षेत्र में चले जाते हैं।",
          "Ladang Malaysia और Indonesia में shifting cultivation के लिए प्रयुक्त शब्द है।",
          "इस कृषि पद्धति को slash-and-burn cultivation भी कहा जाता है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Plantation Agriculture", verdict: "incorrect", text: "बड़े कृषि फार्मों पर एक प्रमुख नकदी फसल उगाई जाती है; उदाहरण – चाय, कॉफी, रबर।" },
      { letter: "B", label: "Shifting Agriculture", verdict: "correct", text: "Ladang Malaysia और Indonesia में प्रचलित shifting cultivation का स्थानीय नाम है।" },
      { letter: "C", label: "Subsistence Agriculture", verdict: "incorrect", text: "मुख्य उद्देश्य किसान और उसके परिवार की जरूरतों को पूरा करना होता है।" },
      { letter: "D", label: "Dry Farming", verdict: "incorrect", text: "कम वर्षा वाले क्षेत्रों में नमी संरक्षण के आधार पर खेती की जाती है।" },
    ],
    relatedFactsSections: [
      {
        heading: "World और India में Shifting Cultivation के नाम",
        tables: [
          {
            headers: ["क्षेत्र", "स्थानीय नाम"],
            rows: [
              ["India – North-East", "Jhum"],
              ["Indonesia / Malaysia", "Ladang"],
              ["Central America / Mexico", "Milpa"],
              ["Central Africa", "Chitemene"],
              ["Sri Lanka", "Chena"],
              ["Thailand के कुछ क्षेत्र", "Rai"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "IMPORTANT FOR BPSC",
        text: "Bihar Connection: बिहार में Jhum खेती पूर्वोत्तर भारत जैसी व्यापक पारंपरिक कृषि पद्धति नहीं है। बिहार में सिंचित कृषि, वर्षा आधारित कृषि और बाढ़ प्रभावित कृषि क्षेत्रों का अध्ययन अधिक महत्वपूर्ण है।",
      },
    ],
    probableMcq: {
      question: "Jhum cultivation मुख्यतः भारत के किस क्षेत्र में प्रचलित है?",
      options: [
        { letter: "A", text: "उत्तर-पूर्वी भारत (North-Eastern India)" },
        { letter: "B", text: "थार मरुस्थल (Thar Desert)" },
        { letter: "C", text: "पंजाब का मैदान" },
        { letter: "D", text: "केरल का तट" },
      ],
      correctLetter: "A",
      explanation: "Jhum cultivation मुख्यतः North-Eastern India में प्रचलित है।",
    },
    quickRevTopic: "Ladang",
  },
  {
    number: 56,
    title: "MAJULI — LARGEST RIVER ISLAND",
    section: "World Geography",
    sectionCode: "E",
    questionText: "Which is the largest river Island in the world?",
    options: [
      { letter: "A", text: "Majuli Island" },
      { letter: "B", text: "Srirangam Island" },
      { letter: "C", text: "Bhavani Island" },
      { letter: "D", text: "Agatti Island" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Majuli Island",
    conceptSections: [
      {
        heading: "Concept – River Island",
        paragraphs: [
          "नदी के प्रवाह के बीच या नदी की शाखाओं के बीच निर्मित भूमि को River Island कहते हैं।",
          "Majuli Island Assam में Brahmaputra River पर स्थित है। इसे पारंपरिक रूप से दुनिया का सबसे बड़ा inhabited river island कहा जाता है।",
        ],
        bullets: [
          "State: Assam",
          "River: Brahmaputra",
          "Cultural importance: Neo-Vaishnavite monasteries जिन्हें Satras कहा जाता है।",
          "Major issue: Riverbank erosion और बाढ़।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Majuli Island", verdict: "correct", text: "Assam में Brahmaputra नदी पर स्थित सबसे बड़ा inhabited river island है।" },
      { letter: "B", label: "Srirangam Island", verdict: "incorrect", text: "Tamil Nadu में Kaveri और Kollidam नदियों के बीच स्थित है; यह एक प्रसिद्ध धार्मिक और सांस्कृतिक केंद्र है।" },
      { letter: "C", label: "Bhavani Island", verdict: "incorrect", text: "Andhra Pradesh में Krishna River पर स्थित है।" },
      { letter: "D", label: "Agatti Island", verdict: "incorrect", text: "Lakshadweep का coral island है, river island नहीं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar Geography Connection",
        paragraphs: ["बिहार में नदियों के कारण अनेक दियारा और नदीय द्वीप जैसे भू-आकृतिक क्षेत्र बनते हैं।"],
        bullets: [
          "दियारा क्षेत्र: नदियों द्वारा जमा की गई नई जलोढ़ भूमि।",
          "यह क्षेत्र बाढ़ और नदी के मार्ग में परिवर्तन से प्रभावित होता है।",
          "गंगा, कोसी, गंडक और घाघरा नदी प्रणालियों के आसपास ऐसे क्षेत्र मिलते हैं।",
        ],
      },
    ],
    probableMcq: {
      question: "Majuli Island किस नदी पर स्थित है?",
      options: [
        { letter: "A", text: "Ganga" },
        { letter: "B", text: "Brahmaputra" },
        { letter: "C", text: "Kaveri" },
        { letter: "D", text: "Krishna" },
      ],
      correctLetter: "B",
      explanation: "Majuli Island, Assam में Brahmaputra नदी पर स्थित है।",
    },
    quickRevTopic: "Majuli",
  },
  {
    number: 57,
    title: "GODAVARI RIVER BASIN",
    section: "World Geography",
    sectionCode: "E",
    questionText: "The second largest river basin of India is -",
    options: [
      { letter: "A", text: "Narmada river basin" },
      { letter: "B", text: "Mahanadi river basin" },
      { letter: "C", text: "Godavari river basin" },
      { letter: "D", text: "Kaveri river basin" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Godavari river basin",
    conceptSections: [
      {
        heading: "Concept – River Basin",
        paragraphs: [
          "किसी नदी और उसकी सहायक नदियों द्वारा जिस पूरे क्षेत्र का जल एकत्रित किया जाता है, उसे River Basin या नदी बेसिन कहते हैं।",
          "Godavari भारत का सबसे बड़ा Peninsular River Basin है और कुल नदी बेसिन क्षेत्रफल के आधार पर सामान्यतः Ganga के बाद दूसरा सबसे बड़ा नदी बेसिन माना जाता है।",
        ],
        bullets: [
          "उद्गम: Trimbakeshwar, Nashik, Maharashtra",
          "लंबाई: लगभग 1,465 km",
          "मुहाना: Bay of Bengal",
          "उपनाम: Dakshin Ganga",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Narmada", verdict: "incorrect", text: "पश्चिम की ओर बहने वाली प्रमुख नदी है, जो Arabian Sea में गिरती है।" },
      { letter: "B", label: "Mahanadi", verdict: "incorrect", text: "Chhattisgarh और Odisha की प्रमुख नदी है।" },
      { letter: "C", label: "Godavari", verdict: "correct", text: "Ganga के बाद भारत का दूसरा सबसे बड़ा नदी बेसिन और सबसे बड़ा प्रायद्वीपीय बेसिन है।" },
      { letter: "D", label: "Kaveri", verdict: "incorrect", text: "Karnataka और Tamil Nadu की प्रमुख नदी है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important River Basin Facts",
        tables: [
          {
            headers: ["River", "Important Fact"],
            rows: [
              ["Ganga", "भारत का सबसे बड़ा नदी बेसिन"],
              ["Godavari", "दूसरा सबसे बड़ा नदी बेसिन; सबसे बड़ा प्रायद्वीपीय बेसिन"],
              ["Krishna", "प्रायद्वीपीय भारत की प्रमुख पूर्ववाहिनी नदी"],
              ["Narmada", "पश्चिमवाहिनी नदी"],
              ["Tapi", "पश्चिमवाहिनी नदी"],
              ["Mahanadi", "Chhattisgarh–Odisha नदी प्रणाली"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "IMPORTANT FOR BPSC",
        text: "Bihar Connection: बिहार का बड़ा भाग Ganga Basin में आता है। गंगा की सहायक नदियों में Gandak, Ghaghara, Kosi, Son और Punpun प्रमुख हैं।",
      },
    ],
    probableMcq: {
      question: "Godavari नदी किस सागर में गिरती है?",
      options: [
        { letter: "A", text: "Arabian Sea" },
        { letter: "B", text: "Bay of Bengal" },
        { letter: "C", text: "Gulf of Khambhat" },
        { letter: "D", text: "Red Sea" },
      ],
      correctLetter: "B",
      explanation: "Godavari नदी Bay of Bengal में गिरती है।",
    },
    quickRevTopic: "Godavari Basin",
  },
  {
    number: 58,
    title: "DEVPRAYAG — CONFLUENCE OF ALAKNANDA & BHAGIRATHI",
    section: "World Geography",
    sectionCode: "E",
    questionText: "Which of the following is the place of confluence of the Alaknanda and Bhagirathi?",
    options: [
      { letter: "A", text: "Karnaprayag" },
      { letter: "B", text: "Vishnuprayag" },
      { letter: "C", text: "Rudraprayag" },
      { letter: "D", text: "Devprayag" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Devprayag",
    diagram: {
      type: "panch-prayag",
      title: "Panch Prayag — Alaknanda Confluence Sequence",
      caption: "From upstream Vishnuprayag to Devprayag where Alaknanda + Bhagirathi form the Ganga (Not to scale).",
    },
    conceptSections: [
      {
        heading: "Concept – Panch Prayag",
        paragraphs: [
          "Uttarakhand में Alaknanda River और उसकी सहायक नदियों के पाँच प्रमुख संगमों को Panch Prayag कहा जाता है।",
          "इनमें अंतिम प्रमुख संगम Devprayag है, जहाँ Alaknanda और Bhagirathi मिलकर Ganga कहलाती हैं।",
        ],
        tables: [
          {
            caption: "Panch Prayag Table",
            headers: ["Prayag", "मिलने वाली नदियाँ"],
            rows: [
              ["Vishnuprayag", "Alaknanda + Dhauliganga"],
              ["Nandprayag", "Alaknanda + Nandakini"],
              ["Karnaprayag", "Alaknanda + Pindar"],
              ["Rudraprayag", "Alaknanda + Mandakini"],
              ["Devprayag", "Alaknanda + Bhagirathi"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Karnaprayag", verdict: "incorrect", text: "Alaknanda और Pindar का संगम।" },
      { letter: "B", label: "Vishnuprayag", verdict: "incorrect", text: "Alaknanda और Dhauliganga का संगम।" },
      { letter: "C", label: "Rudraprayag", verdict: "incorrect", text: "Alaknanda और Mandakini का संगम।" },
      { letter: "D", label: "Devprayag", verdict: "correct", text: "Alaknanda और Bhagirathi का संगम, जिसके बाद नदी Ganga कहलाती है।" },
    ],
    relatedFactsSections: [
      {
        heading: "BPSC Extra Facts",
        bullets: [
          "Bhagirathi का उद्गम Gaumukh के पास Gangotri Glacier से माना जाता है।",
          "Alaknanda का उद्गम Satopanth Glacier क्षेत्र से जुड़ा है।",
          "Devprayag के बाद नदी को Ganga कहा जाता है।",
        ],
      },
    ],
    probableMcq: {
      question: "Rudraprayag में किन नदियों का संगम होता है?",
      options: [
        { letter: "A", text: "Alaknanda और Pindar" },
        { letter: "B", text: "Alaknanda और Dhauliganga" },
        { letter: "C", text: "Alaknanda और Mandakini" },
        { letter: "D", text: "Alaknanda और Bhagirathi" },
      ],
      correctLetter: "C",
      explanation: "Rudraprayag में Alaknanda और Mandakini का संगम होता है।",
    },
    quickRevTopic: "Devprayag",
  },
  {
    number: 59,
    title: "VOLCANIC ISLANDS OF INDIA",
    section: "World Geography",
    sectionCode: "E",
    questionText: "The two volcanic Islands in the Indian Territory are -",
    options: [
      { letter: "A", text: "Bitra and Kavaratti" },
      { letter: "B", text: "Kavaratti and New Moore" },
      { letter: "C", text: "Pamban and Barren" },
      { letter: "D", text: "Narcondam and Barren" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Narcondam and Barren",
    conceptSections: [
      {
        heading: "Concept – Volcanic Islands",
        paragraphs: [
          "ज्वालामुखीय गतिविधियों से निर्मित द्वीपों को Volcanic Islands कहा जाता है।",
          "भारत के Andaman and Nicobar Islands क्षेत्र में दो प्रसिद्ध volcanic islands हैं: 1. Barren Island, 2. Narcondam Island।",
        ],
        bullets: [
          "Barren Island: Andaman Sea में स्थित। भारत का एकमात्र सक्रिय ज्वालामुखी (confirmed active volcano) इसी द्वीप पर है।",
          "Narcondam Island: Andaman Sea में स्थित। यह एक volcanic island है, लेकिन इसका ज्वालामुखी वर्तमान में सक्रिय नहीं माना जाता।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Bitra and Kavaratti", verdict: "incorrect", text: "Lakshadweep के coral islands हैं।" },
      { letter: "B", label: "Kavaratti and New Moore", verdict: "incorrect", text: "Kavaratti coral island है; New Moore एक विवादित समुद्री द्वीप था।" },
      { letter: "C", label: "Pamban and Barren", verdict: "incorrect", text: "Pamban Island मुख्यतः समुद्री भू-आकृतिक द्वीप है, volcanic island नहीं।" },
      { letter: "D", label: "Narcondam and Barren", verdict: "correct", text: "दोनों Andaman Sea में स्थित भारत के प्रसिद्ध volcanic islands हैं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Island Facts",
        tables: [
          {
            headers: ["Island", "Location / Type"],
            rows: [
              ["Barren Island", "Andaman Sea; active volcano"],
              ["Narcondam", "Andaman Sea; volcanic island"],
              ["Kavaratti", "Lakshadweep; coral island"],
              ["Minicoy", "Lakshadweep"],
              ["Agatti", "Lakshadweep; coral island"],
              ["Pamban", "Tamil Nadu; Gulf of Mannar region"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "भारत का एकमात्र सक्रिय ज्वालामुखी कहाँ स्थित है?",
      options: [
        { letter: "A", text: "Narcondam Island" },
        { letter: "B", text: "Barren Island, Andaman and Nicobar Islands" },
        { letter: "C", text: "Minicoy" },
        { letter: "D", text: "Pamban Island" },
      ],
      correctLetter: "B",
      explanation: "Barren Island (Andaman and Nicobar Islands) भारत का एकमात्र सक्रिय ज्वालामुखी है।",
    },
    quickRevTopic: "Volcanic Islands",
  },
  {
    number: 60,
    title: "GI TAG — MEERUT SCISSORS",
    section: "World Geography",
    sectionCode: "E",
    questionText: "The art of crafting which item in Meerut has received a GI tag?",
    options: [
      { letter: "A", text: "Musical Instruments" },
      { letter: "B", text: "Sports Goods" },
      { letter: "C", text: "Laddoo" },
      { letter: "D", text: "Scissors" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Scissors",
    conceptSections: [
      {
        heading: "Concept – GI Tag",
        paragraphs: [
          "GI का पूरा नाम Geographical Indication है।",
          "GI Tag किसी ऐसे उत्पाद को दिया जाता है जिसकी विशेष गुणवत्ता, प्रतिष्ठा या अन्य विशेषताएँ किसी विशेष भौगोलिक क्षेत्र से जुड़ी हों।",
          "भारत में GI Registration, Geographical Indications of Goods (Registration and Protection) Act, 1999 के अंतर्गत होता है।",
          "Meerut Scissors अपनी पारंपरिक निर्माण तकनीक और कारीगरी के लिए प्रसिद्ध हैं।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Musical Instruments", verdict: "incorrect", text: "Meerut की प्रसिद्ध GI पहचान scissors है, musical instruments नहीं।" },
      { letter: "B", label: "Sports Goods", verdict: "incorrect", text: "Meerut sports goods के लिए प्रसिद्ध है, लेकिन इस प्रश्न में पूछा गया GI-tagged craft Meerut Scissors है।" },
      { letter: "C", label: "Laddoo", verdict: "incorrect", text: "यह Meerut Scissors का उत्पाद नहीं है।" },
      { letter: "D", label: "Scissors", verdict: "correct", text: "Meerut Scissors को पारंपरिक निर्माण तकनीक के कारण GI Tag मिला है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar के GI-tagged Products – Important Revision",
        tables: [
          {
            headers: ["Product", "क्षेत्र"],
            rows: [
              ["Madhubani Painting", "Mithila, Bihar"],
              ["Shahi Litchi", "Muzaffarpur"],
              ["Katarni Rice", "Bhagalpur और आसपास"],
              ["Magahi Paan", "Bihar"],
              ["Jardalu Mango", "Bhagalpur"],
              ["Silao Khaja", "Nalanda"],
              ["Manjusha Art", "Bhagalpur"],
              ["Bhagalpur Silk", "Bhagalpur"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "GI Tag भारत में किस अधिनियम के तहत पंजीकृत किया जाता है?",
      options: [
        { letter: "A", text: "Copyright Act, 1957" },
        { letter: "B", text: "Patents Act, 1970" },
        { letter: "C", text: "Geographical Indications of Goods (Registration and Protection) Act, 1999" },
        { letter: "D", text: "Trade Marks Act, 1999" },
      ],
      correctLetter: "C",
      explanation: "GI Tag, Geographical Indications of Goods (Registration and Protection) Act, 1999 के तहत पंजीकृत किया जाता है।",
    },
    quickRevTopic: "Meerut Scissors",
  },

  // ─── SECTION F — INDIAN GEOGRAPHY & ENVIRONMENT ───
  {
    number: 61,
    title: "TEMPERATE FOREST RESEARCH CENTRE",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "In India the Temperate Forest Research center is in which city?",
    options: [
      { letter: "A", text: "Ranchi" },
      { letter: "B", text: "Shimla" },
      { letter: "C", text: "Srinagar" },
      { letter: "D", text: "Dehradun" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Shimla",
    conceptSections: [
      {
        heading: "Concept",
        paragraphs: [
          "Temperate Forest Research Centre (TFRC) Shimla, Himachal Pradesh में स्थित है।",
          "इसका कार्य Himalayan temperate forests, forest regeneration, ecological restoration और cold desert afforestation से संबंधित research करना है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Ranchi", verdict: "incorrect", text: "Jharkhand की राजधानी; यह Temperate Forest Research Centre का स्थान नहीं है।" },
      { letter: "B", label: "Shimla", verdict: "correct", text: "Temperate Forest Research Centre, Shimla में स्थित है।" },
      { letter: "C", label: "Srinagar", verdict: "incorrect", text: "Kashmir Valley का प्रमुख शहर, लेकिन इस प्रश्न का उत्तर नहीं।" },
      { letter: "D", label: "Dehradun", verdict: "incorrect", text: "यहाँ Forest Research Institute (FRI) स्थित है, जो एक प्रमुख राष्ट्रीय वन अनुसंधान संस्थान है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Institutions",
        tables: [
          {
            headers: ["Institution", "Location"],
            rows: [
              ["Forest Research Institute (FRI)", "Dehradun"],
              ["Temperate Forest Research Centre", "Shimla"],
              ["Indian Council of Forestry Research and Education", "Dehradun"],
              ["Wildlife Institute of India", "Dehradun"],
              ["Botanical Survey of India Headquarters", "Kolkata"],
              ["Zoological Survey of India Headquarters", "Kolkata"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Forest Research Institute कहाँ स्थित है?",
      options: [
        { letter: "A", text: "Shimla" },
        { letter: "B", text: "Dehradun" },
        { letter: "C", text: "Kolkata" },
        { letter: "D", text: "Ranchi" },
      ],
      correctLetter: "B",
      explanation: "Forest Research Institute (FRI) Dehradun में स्थित है।",
    },
    quickRevTopic: "Temperate Forest Research Centre",
  },
  {
    number: 62,
    title: "KANHA NATIONAL PARK",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Kanha National Park is established in -",
    options: [
      { letter: "A", text: "Assam" },
      { letter: "B", text: "Uttarakhand" },
      { letter: "C", text: "Madhya Pradesh" },
      { letter: "D", text: "Maharashtra" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Madhya Pradesh",
    conceptSections: [
      {
        heading: "Concept",
        paragraphs: ["Kanha National Park मध्य प्रदेश के Mandla और Balaghat जिलों में स्थित है।"],
        bullets: [
          "स्थापना: 1955",
          "Tiger Reserve: 1973 में Project Tiger के अंतर्गत शामिल।",
          "प्रमुख वन्यजीव: Bengal Tiger, Barasingha, Leopard, Wild Dog।",
          "विशेष पहचान: Hard-ground Barasingha के संरक्षण के लिए प्रसिद्ध।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Assam", verdict: "incorrect", text: "Kaziranga, Manas, Nameri जैसे राष्ट्रीय उद्यान यहाँ हैं।" },
      { letter: "B", label: "Uttarakhand", verdict: "incorrect", text: "Jim Corbett, Rajaji और Valley of Flowers यहाँ स्थित हैं।" },
      { letter: "C", label: "Madhya Pradesh", verdict: "correct", text: "Kanha National Park मध्य प्रदेश में स्थित है।" },
      { letter: "D", label: "Maharashtra", verdict: "incorrect", text: "Tadoba-Andhari, Pench और Sanjay Gandhi National Park यहाँ के प्रमुख संरक्षित क्षेत्र हैं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important National Parks",
        tables: [
          {
            headers: ["National Park", "State"],
            rows: [
              ["Kanha", "Madhya Pradesh"],
              ["Kaziranga", "Assam"],
              ["Jim Corbett", "Uttarakhand"],
              ["Gir", "Gujarat"],
              ["Ranthambore", "Rajasthan"],
              ["Sundarbans", "West Bengal"],
              ["Periyar", "Kerala"],
              ["Valmiki", "Bihar"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Hard-ground Barasingha के संरक्षण के लिए कौन-सा National Park प्रसिद्ध है?",
      options: [
        { letter: "A", text: "Gir National Park" },
        { letter: "B", text: "Kanha National Park" },
        { letter: "C", text: "Kaziranga National Park" },
        { letter: "D", text: "Sundarbans" },
      ],
      correctLetter: "B",
      explanation: "Kanha National Park Hard-ground Barasingha संरक्षण के लिए प्रसिद्ध है।",
    },
    quickRevTopic: "Kanha National Park",
  },
  {
    number: 63,
    title: "LOKTAK LAKE",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "'Loktak' is a",
    options: [
      { letter: "A", text: "Lake" },
      { letter: "B", text: "Valley" },
      { letter: "C", text: "River" },
      { letter: "D", text: "Mountain series" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Lake",
    conceptSections: [
      {
        heading: "Concept",
        paragraphs: [
          "Loktak Lake Manipur में स्थित है और उत्तर-पूर्व भारत की सबसे बड़ी freshwater lakes में से एक है। इसकी सबसे विशिष्ट विशेषता Phumdis हैं।",
          "Phumdis क्या हैं? Phumdis तैरते हुए vegetation, मिट्टी और जैविक पदार्थों के मिश्रण से बनी floating masses हैं।",
          "Loktak Lake में Keibul Lamjao National Park स्थित है, जिसे दुनिया का एकमात्र floating national park कहा जाता है। यह Sangai deer (Brow-antlered deer) का प्राकृतिक आवास है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Lake", verdict: "correct", text: "Loktak Manipur में स्थित एक प्रसिद्ध freshwater झील है।" },
      { letter: "B", label: "Valley", verdict: "incorrect", text: "Loktak कोई घाटी नहीं है।" },
      { letter: "C", label: "River", verdict: "incorrect", text: "यह नदी नहीं, झील है।" },
      { letter: "D", label: "Mountain series", verdict: "incorrect", text: "यह पर्वत श्रृंखला नहीं है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Extra Facts",
        tables: [
          {
            headers: ["Lake", "State", "Importance"],
            rows: [
              ["Loktak", "Manipur", "Phumdis, Sangai"],
              ["Wular", "Jammu & Kashmir", "प्रमुख freshwater lake"],
              ["Chilika", "Odisha", "Brackish water lagoon"],
              ["Sambhar", "Rajasthan", "Salt lake"],
              ["Vembanad", "Kerala", "प्रमुख backwater lake"],
              ["Pulicat", "Andhra Pradesh–Tamil Nadu", "Brackish water lagoon"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Keibul Lamjao National Park किस झील में स्थित है?",
      options: [
        { letter: "A", text: "Chilika Lake" },
        { letter: "B", text: "Loktak Lake" },
        { letter: "C", text: "Wular Lake" },
        { letter: "D", text: "Pulicat Lake" },
      ],
      correctLetter: "B",
      explanation: "Keibul Lamjao National Park (दुनिया का एकमात्र floating park) Loktak Lake में स्थित है।",
    },
    quickRevTopic: "Loktak Lake",
  },
  {
    number: 64,
    title: "VALMIKI TIGER RESERVE (BIHAR)",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Which of the following parks/sanctuaries come under the project tiger in Bihar?",
    options: [
      { letter: "A", text: "Valmiki National Park" },
      { letter: "B", text: "Udaypur Wildlife Sanctuary" },
      { letter: "C", text: "Bhimbandh Wildlife Sanctuary" },
      { letter: "D", text: "None of these" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Valmiki National Park",
    conceptSections: [
      {
        heading: "Concept – Project Tiger",
        paragraphs: [
          "Project Tiger की शुरुआत 1973 में भारत में बाघों के संरक्षण के लिए की गई थी।",
          "Bihar का Valmiki Tiger Reserve, West Champaran जिले में स्थित है। यह Bihar का एकमात्र Tiger Reserve है।",
        ],
        bullets: [
          "Location: West Champaran",
          "Biogeographical region: Terai Arc Landscape",
          "सीमा: Nepal के Chitwan National Park क्षेत्र से जुड़ाव",
          "प्रमुख प्रजाति: Bengal Tiger",
          "Ecosystem: Terai forest ecosystem",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Valmiki National Park", verdict: "correct", text: "यह Bihar का एकमात्र Project Tiger Reserve है।" },
      { letter: "B", label: "Udaypur Wildlife Sanctuary", verdict: "incorrect", text: "West Champaran में स्थित है, लेकिन यह Bihar का Tiger Reserve नहीं है।" },
      { letter: "C", label: "Bhimbandh Wildlife Sanctuary", verdict: "incorrect", text: "Munger जिले में स्थित है; यह Tiger Reserve नहीं है।" },
      { letter: "D", label: "None of these", verdict: "incorrect", text: "गलत, क्योंकि Valmiki Tiger Reserve Bihar में है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar Protected Areas – Quick Revision",
        tables: [
          {
            headers: ["Protected Area", "District / Region"],
            rows: [
              ["Valmiki Tiger Reserve", "West Champaran"],
              ["Bhimbandh Wildlife Sanctuary", "Munger"],
              ["Udaypur Wildlife Sanctuary", "West Champaran"],
              ["Kaimur Wildlife Sanctuary", "Kaimur"],
              ["Gautam Buddha Wildlife Sanctuary", "Gaya क्षेत्र"],
              ["Vikramshila Gangetic Dolphin Sanctuary", "Bhagalpur"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Bihar का एकमात्र Tiger Reserve कौन-सा है?",
      options: [
        { letter: "A", text: "Bhimbandh" },
        { letter: "B", text: "Valmiki Tiger Reserve" },
        { letter: "C", text: "Kaimur Sanctuary" },
        { letter: "D", text: "Udaypur Sanctuary" },
      ],
      correctLetter: "B",
      explanation: "Valmiki Tiger Reserve (West Champaran) बिहार का एकमात्र Tiger Reserve है।",
    },
    quickRevTopic: "Valmiki Tiger Reserve",
  },
  {
    number: 65,
    title: "STATE ANIMAL OF BIHAR",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Which of the following is the state animal of Bihar?",
    options: [
      { letter: "A", text: "Bull" },
      { letter: "B", text: "Cow" },
      { letter: "C", text: "Buffalo" },
      { letter: "D", text: "Horse" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Bull (Intended: Gaur / Indian Bison)*",
    hasCaution: true,
    cautionNote:
      "The precise Bihar state animal name is Gaur (Indian Bison); “Bull” in the option is imprecise terminology.",
    conceptSections: [
      {
        heading: "Concept",
        paragraphs: [
          "Bihar का राज्य पशु गौर (Gaur/Indian Bison) है। दिए गए विकल्पों में (A) Bull को intended answer के रूप में दिया गया है, लेकिन यह terminology सटीक नहीं है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Bull", verdict: "caution", text: "Intended answer, परंतु सटीक नाम Gaur (Indian Bison) है।" },
      { letter: "B", label: "Cow", verdict: "incorrect", text: "बिहार का राज्य पशु नहीं।" },
      { letter: "C", label: "Buffalo", verdict: "incorrect", text: "बिहार का राज्य पशु नहीं।" },
      { letter: "D", label: "Horse", verdict: "incorrect", text: "बिहार का राज्य पशु नहीं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar State Symbols – Revision",
        tables: [
          {
            headers: ["Symbol", "पहचान"],
            rows: [
              ["State Animal", "Gaur"],
              ["State Bird", "House Sparrow"],
              ["State Tree", "Peepal"],
              ["State Flower", "Marigold"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Important Correction: Gaur एक जंगली bovine species है। इसे सामान्य घरेलू बैल (Bull) समझना सही नहीं है। परीक्षा में राज्य पशु के रूप में गौर याद रखें।",
      },
    ],
    probableMcq: {
      question: "बिहार का राज्य पक्षी कौन-सा है?",
      options: [
        { letter: "A", text: "मोर (Peacock)" },
        { letter: "B", text: "गौरैया (House Sparrow)" },
        { letter: "C", text: "तोता (Parrot)" },
        { letter: "D", text: "कोयल (Cuckoo)" },
      ],
      correctLetter: "B",
      explanation: "बिहार का राज्य पक्षी गौरैया (House Sparrow) है।",
    },
    quickRevTopic: "Bihar State Animal",
    quickRevNote: "*",
  },
  {
    number: 66,
    title: "NALANDA UNIVERSITY RE-ESTABLISHMENT",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "In which year, Nalanda University was re-established in Bihar?",
    options: [
      { letter: "A", text: "2007" },
      { letter: "B", text: "2005" },
      { letter: "C", text: "2008" },
      { letter: "D", text: "2014" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 2014",
    conceptSections: [
      {
        heading: "Concept – Ancient Nalanda to Modern Nalanda",
        paragraphs: [
          "प्राचीन Nalanda Mahavihara प्राचीन भारत का प्रसिद्ध शिक्षा केंद्र था। इसका उत्कर्ष Gupta और बाद के शासकों के समय हुआ।",
          "इसके पुनरुद्धार का विचार 2006 में तत्कालीन राष्ट्रपति Dr. A.P.J. Abdul Kalam द्वारा बिहार विधानसभा के संयुक्त सत्र में प्रस्तुत किया गया था।",
        ],
        bullets: [
          "2006: Dr. A.P.J. Abdul Kalam ने पुनरुद्धार का विचार प्रस्तुत किया।",
          "2007: East Asia Summit में प्रस्ताव को समर्थन मिला।",
          "2009: Fourth East Asia Summit में पहल को आगे बढ़ाया गया।",
          "2010: Nalanda University Act पारित हुआ।",
          "2014: विश्वविद्यालय में प्रथम शैक्षणिक सत्र शुरू हुआ।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "2007", verdict: "incorrect", text: "प्रस्ताव को क्षेत्रीय स्तर पर समर्थन मिला, लेकिन विश्वविद्यालय का पहला शैक्षणिक सत्र नहीं।" },
      { letter: "B", label: "2005", verdict: "incorrect", text: "यह सही स्थापना वर्ष नहीं है।" },
      { letter: "C", label: "2008", verdict: "incorrect", text: "यह भी प्रथम शैक्षणिक सत्र का वर्ष नहीं है।" },
      { letter: "D", label: "2014", verdict: "correct", text: "2014 में पुनर्जीवित Nalanda University में प्रथम शैक्षणिक सत्र शुरू हुआ।" },
    ],
    relatedFactsSections: [
      {
        heading: "BPSC Extra Facts",
        bullets: [
          "Ancient Nalanda: वर्तमान Nalanda district, Bihar।",
          "Chinese travellers: Xuanzang और Yijing ने Nalanda का वर्णन किया।",
          "Nalanda University Act: 2010।",
          "Modern Nalanda University: Rajgir, Bihar के पास।",
        ],
      },
    ],
    probableMcq: {
      question: "Nalanda University Act किस वर्ष पारित हुआ?",
      options: [
        { letter: "A", text: "2006" },
        { letter: "B", text: "2007" },
        { letter: "C", text: "2010" },
        { letter: "D", text: "2014" },
      ],
      correctLetter: "C",
      explanation: "Nalanda University Act वर्ष 2010 में पारित हुआ।",
    },
    quickRevTopic: "Nalanda University",
  },
  {
    number: 67,
    title: "KARMANASA RIVER ORIGIN",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Karmanasa river originates in -",
    options: [
      { letter: "A", text: "Vaishali District" },
      { letter: "B", text: "Kaimur District" },
      { letter: "C", text: "Patna District" },
      { letter: "D", text: "Bikram District" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Kaimur District",
    conceptSections: [
      {
        heading: "Concept",
        paragraphs: [
          "Karmanasa River का उद्गम Kaimur Hills क्षेत्र से माना जाता है। यह Ganga की सहायक नदी है और Bihar तथा Uttar Pradesh के क्षेत्रों से होकर बहती है।",
        ],
        flowSteps: ["Kaimur Hills", "Bihar–Uttar Pradesh border region", "Chausa क्षेत्र", "Ganga"],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Vaishali", verdict: "incorrect", text: "Karmanasa का उद्गम स्थल नहीं।" },
      { letter: "B", label: "Kaimur", verdict: "correct", text: "Karmanasa का उद्गम Kaimur Hills क्षेत्र से माना जाता है।" },
      { letter: "C", label: "Patna", verdict: "incorrect", text: "यह नदी का उद्गम स्थल नहीं है।" },
      { letter: "D", label: "Bikram", verdict: "incorrect", text: "Patna district का क्षेत्र है, उद्गम स्थान नहीं।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar Rivers – Revision",
        tables: [
          {
            headers: ["River", "Important Fact"],
            rows: [
              ["Karmanasa", "Kaimur Hills से उद्गम"],
              ["Son", "Amarkantak region"],
              ["Gandak", "Nepal Himalaya"],
              ["Kosi", "Himalayan river system"],
              ["Punpun", "Palamu region, Jharkhand"],
              ["Falgu", "Gaya की प्रमुख नदी"],
              ["Bagmati", "Nepal से Bihar में प्रवेश"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Karmanasa किसकी सहायक नदी है?",
      options: [
        { letter: "A", text: "Son" },
        { letter: "B", text: "Ganga" },
        { letter: "C", text: "Gandak" },
        { letter: "D", text: "Kosi" },
      ],
      correctLetter: "B",
      explanation: "Karmanasa, Ganga की सहायक नदी है।",
    },
    quickRevTopic: "Karmanasa",
  },
  {
    number: 68,
    title: "PYRITE IN BIHAR",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Bihar produces _____ % of pyrite of whole India?",
    options: [
      { letter: "A", text: "85" },
      { letter: "B", text: "75" },
      { letter: "C", text: "95" },
      { letter: "D", text: "100" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 95*",
    hasCaution: true,
    cautionNote:
      "95% should be understood as the reported resource-share claim, not automatically as current production.",
    conceptSections: [
      {
        heading: "Concept – Pyrite",
        paragraphs: [
          "Pyrite एक iron sulphide mineral है। इसका रासायनिक सूत्र FeS₂ है। इसे Fool's Gold भी कहा जाता है क्योंकि इसका रंग सुनहरा दिखाई देता है।",
        ],
        bullets: [
          "Pyrite के प्रमुख भंडार Rohtas district में पाए जाते हैं।",
          "इसका उपयोग sulphur और sulphuric acid के उत्पादन से जुड़ी औद्योगिक प्रक्रियाओं में किया जा सकता है।",
          "दिए गए प्रश्न में 95% का संबंध भारत के pyrite resources से बताया गया है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "85", verdict: "incorrect", text: "प्रश्न में दिया गया intended figure नहीं।" },
      { letter: "B", label: "75", verdict: "incorrect", text: "intended figure नहीं।" },
      { letter: "C", label: "95", verdict: "caution", text: "Resource-share के संदर्भ में 95% intended answer है।" },
      { letter: "D", label: "100", verdict: "incorrect", text: "पूरे भारत के सभी pyrite resources को Bihar में मानना गलत होगा।" },
    ],
    relatedFactsSections: [
      {
        heading: "Mineral Facts",
        tables: [
          {
            headers: ["Mineral", "Chemical / Use"],
            rows: [
              ["Pyrite", "FeS₂; sulphur source"],
              ["Hematite", "Iron ore"],
              ["Bauxite", "Aluminium ore"],
              ["Mica", "Electrical insulation"],
              ["Limestone", "Cement industry"],
              ["Copper ore", "Copper production"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Important Correction: Mineral resources और actual mineral production दो अलग-अलग concepts हैं। 95% को बिना स्रोत जाँचे वर्तमान उत्पादन का प्रतिशत न मानें। परीक्षा में प्रश्न की भाषा के अनुसार इसे resource share के संदर्भ में याद रखें।",
      },
    ],
    probableMcq: {
      question: "Pyrite का रासायनिक सूत्र क्या है?",
      options: [
        { letter: "A", text: "Fe₂O₃" },
        { letter: "B", text: "FeS₂" },
        { letter: "C", text: "CaCO₃" },
        { letter: "D", text: "Al₂O₃" },
      ],
      correctLetter: "B",
      explanation: "Pyrite (iron sulphide / Fool's Gold) का रासायनिक सूत्र FeS₂ है।",
    },
    quickRevTopic: "Pyrite",
    quickRevNote: "*",
  },
  {
    number: 69,
    title: "GOLD DEPOSITS IN BIHAR",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Gold is found in which district of Bihar?",
    options: [
      { letter: "A", text: "Jamui District" },
      { letter: "B", text: "Gaya District" },
      { letter: "C", text: "Nalanda District" },
      { letter: "D", text: "Bhagalpur District" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Jamui District",
    conceptSections: [
      {
        heading: "Concept",
        paragraphs: [
          "Bihar में gold deposits की चर्चा मुख्यतः Jamui district के Sono क्षेत्र के संदर्भ में होती है। यह क्षेत्र geological surveys में gold-bearing mineral potential के कारण चर्चा में रहा है।",
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Jamui District", verdict: "correct", text: "Jamui के Sono क्षेत्र में gold deposits की चर्चा है।" },
      { letter: "B", label: "Gaya", verdict: "incorrect", text: "यह Bihar का ऐतिहासिक और धार्मिक रूप से महत्वपूर्ण जिला है; इस प्रश्न में gold occurrence का intended answer नहीं।" },
      { letter: "C", label: "Nalanda", verdict: "incorrect", text: "प्राचीन शिक्षा और पुरातात्विक महत्व के लिए प्रसिद्ध।" },
      { letter: "D", label: "Bhagalpur", verdict: "incorrect", text: "Silk और Ganga क्षेत्र के लिए प्रसिद्ध।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar Mineral Map – Revision",
        tables: [
          {
            headers: ["Mineral", "प्रमुख क्षेत्र"],
            rows: [
              ["Gold potential", "Sono, Jamui"],
              ["Pyrite", "Rohtas"],
              ["Limestone", "Rohtas, Kaimur क्षेत्र"],
              ["Quartz", "विभिन्न दक्षिण-पश्चिमी क्षेत्र"],
              ["Mica", "ऐतिहासिक रूप से दक्षिणी बिहार के क्षेत्रों से जुड़ा"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Bihar में gold deposits किस क्षेत्र से संबंधित हैं?",
      options: [
        { letter: "A", text: "Sono, Jamui" },
        { letter: "B", text: "Bodh Gaya" },
        { letter: "C", text: "Rajgir" },
        { letter: "D", text: "Sultanganj" },
      ],
      correctLetter: "A",
      explanation: "Bihar में gold deposits मुख्यतः Sono, Jamui से संबंधित हैं।",
    },
    quickRevTopic: "Gold – Jamui",
  },
  {
    number: 70,
    title: "CLIMATE TYPE OF BIHAR",
    section: "Indian Geography & Environment",
    sectionCode: "F",
    questionText: "Most of Bihar comes under which of the following climate types?",
    options: [
      { letter: "A", text: "Tropical savannah" },
      { letter: "B", text: "Subtropical Monsoon" },
      { letter: "C", text: "Hot and dry" },
      { letter: "D", text: "Hot and Semi Arid" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Subtropical Monsoon",
    conceptSections: [
      {
        heading: "Concept – Bihar Climate",
        paragraphs: [
          "Bihar की जलवायु मुख्यतः humid subtropical monsoon type की है। इसका अर्थ है कि यहाँ:",
        ],
        bullets: [
          "गर्मी का मौसम गर्म रहता है।",
          "वर्षा का मुख्य स्रोत Southwest Monsoon है।",
          "सर्दियों में तापमान गिरता है।",
          "वर्षा का वितरण समय और क्षेत्र के अनुसार असमान रहता है।",
        ],
        tables: [
          {
            caption: "Seasons in Bihar",
            headers: ["Season", "सामान्य अवधि", "विशेषता"],
            rows: [
              ["Summer", "March–June", "गर्म और शुष्क"],
              ["Southwest Monsoon", "June–September", "अधिकांश वर्षा"],
              ["Retreating / Post-monsoon", "October–November", "मानसून की वापसी"],
              ["Winter", "December–February", "ठंड और कोहरा"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Tropical Savannah", verdict: "incorrect", text: "यह जलवायु प्रकार मुख्यतः स्पष्ट wet और dry seasons वाले tropical क्षेत्रों से जुड़ा है।" },
      { letter: "B", label: "Subtropical Monsoon", verdict: "correct", text: "बिहार का अधिकांश क्षेत्र humid subtropical monsoon जलवायु के अंतर्गत आता है।" },
      { letter: "C", label: "Hot and Dry", verdict: "incorrect", text: "बिहार की अधिकांश जलवायु को केवल hot and dry नहीं कहा जा सकता।" },
      { letter: "D", label: "Hot and Semi Arid", verdict: "incorrect", text: "बिहार का अधिकांश क्षेत्र semi-arid नहीं है; यहाँ मानसूनी वर्षा पर्याप्त होती है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Bihar Geography Extra Facts",
        bullets: [
          "उत्तर बिहार में बाढ़ की समस्या अधिक दिखाई देती है।",
          "दक्षिण बिहार में अपेक्षाकृत कम वर्षा और सिंचाई की चुनौतियाँ महत्वपूर्ण हैं।",
          "Kosi, Gandak, Bagmati और Ganga बाढ़ प्रबंधन के लिए महत्वपूर्ण नदियाँ हैं।",
        ],
      },
    ],
    probableMcq: {
      question: "बिहार में अधिकतम वर्षा सामान्यतः किस मानसून से होती है?",
      options: [
        { letter: "A", text: "Northeast Monsoon" },
        { letter: "B", text: "Southwest Monsoon" },
        { letter: "C", text: "Western Disturbance" },
        { letter: "D", text: "Retreating Monsoon" },
      ],
      correctLetter: "B",
      explanation: "बिहार में अधिकतम वर्षा सामान्यतः Southwest Monsoon (June–September) से होती है।",
    },
    quickRevTopic: "Bihar Climate",
  },

  // ─── SECTION G — PHYSICS (Q71–Q75) ───
  {
    number: 71,
    title: "MARGINAL FRICTION AT CONSTANT VELOCITY",
    section: "Physics",
    sectionCode: "G",
    questionText:
      "We apply a force of 200 Newtons on a wooden Box and push it on the floor at constant velocity. The marginal friction force will be:",
    options: [
      { letter: "A", text: "200 Newtons" },
      { letter: "B", text: "100 Newtons" },
      { letter: "C", text: "300 Newtons" },
      { letter: "D", text: "400 Newtons" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 200 Newtons",
    conceptSections: [
      {
        heading: "Concept – Newton's First Law",
        paragraphs: [
          "Newton's First Law के अनुसार यदि किसी वस्तु पर net external force zero है, तो वह अपनी अवस्था में बनी रहती है: स्थिर रहती है या समान वेग से चलती रहती है।",
          "Question में: Applied force = 200 N, Velocity = Constant, Acceleration = 0।",
        ],
        formula: "Fnet = ma = 0  ⇒  Applied Force − Friction Force = 0  ⇒  Friction = 200 N",
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "200 N", verdict: "correct", text: "समान वेग पर net force zero होता है, इसलिए घर्षण बल 200 N है।" },
      { letter: "B", label: "100 N", verdict: "incorrect", text: "इससे net force 100 N होगा, इसलिए velocity constant नहीं रह सकती।" },
      { letter: "C", label: "300 N", verdict: "incorrect", text: "इससे net force विपरीत दिशा में होगा और वस्तु धीमी होगी।" },
      { letter: "D", label: "400 N", verdict: "incorrect", text: "इससे भी net force zero नहीं होगा।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Formulae",
        tables: [
          {
            headers: ["Concept", "Formula"],
            rows: [
              ["Newton's Second Law", "F = ma"],
              ["Momentum", "p = mv"],
              ["Friction", "f = μN"],
              ["Weight", "W = mg"],
              ["Net force at constant velocity", "0"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "यदि किसी वस्तु पर net force zero है, तो उसका acceleration कितना होगा?",
      options: [
        { letter: "A", text: "9.8 m/s²" },
        { letter: "B", text: "Zero" },
        { letter: "C", text: "Infinite" },
        { letter: "D", text: "1 m/s²" },
      ],
      correctLetter: "B",
      explanation: "F = ma के अनुसार यदि F = 0 है तो acceleration (a) भी zero होगा।",
    },
    quickRevTopic: "Friction",
  },
  {
    number: 72,
    title: "FORCE ON ACCELERATING TRUCK",
    section: "Physics",
    sectionCode: "G",
    questionText:
      "A truck starts from rest down a hill with a constant acceleration. It achieves 400 meters in 20 seconds. If the weight of the truck is 7 tons then what will be the force acting on it?",
    options: [
      { letter: "A", text: "12000 Newtons" },
      { letter: "B", text: "11000 Newtons" },
      { letter: "C", text: "13000 Newtons" },
      { letter: "D", text: "14000 Newtons" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 14000 Newtons",
    conceptSections: [
      {
        heading: "Concept – Equations of Motion",
        bullets: [
          "Initial velocity, u = 0",
          "Distance, s = 400 m",
          "Time, t = 20 s",
          "Mass, m = 7 tonnes = 7000 kg",
        ],
        formula: "s = ut + ½at²  ⇒  400 = ½ × a × 20² = 200a  ⇒  a = 2 m/s²  ⇒  F = ma = 7000 × 2 = 14,000 N",
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "12,000 N", verdict: "incorrect", text: "दिए गए mass और calculated acceleration से मेल नहीं खाता।" },
      { letter: "B", label: "11,000 N", verdict: "incorrect", text: "गलत calculation।" },
      { letter: "C", label: "13,000 N", verdict: "incorrect", text: "गलत calculation।" },
      { letter: "D", label: "14,000 N", verdict: "correct", text: "F = 7000 kg × 2 m/s² = 14,000 N।" },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "प्रश्न में “weight” शब्द दिया गया है, लेकिन calculation में 7 tonnes को mass के रूप में इस्तेमाल किया गया है। Physics में weight एक force है, जबकि tonne mass की इकाई है।",
      },
    ],
    probableMcq: {
      question: "1 tonne में कितने kilogram होते हैं?",
      options: [
        { letter: "A", text: "100 kg" },
        { letter: "B", text: "500 kg" },
        { letter: "C", text: "1000 kg" },
        { letter: "D", text: "10,000 kg" },
      ],
      correctLetter: "C",
      explanation: "1 metric tonne = 1000 kg होता है।",
    },
    quickRevTopic: "Force",
  },
  {
    number: 73,
    title: "ELECTRICAL ENERGY IN JOULES",
    section: "Physics",
    sectionCode: "G",
    questionText: "Energy consumed in a home is 250 units then the total energy in Joule will be:",
    options: [
      { letter: "A", text: "8 × 10⁶" },
      { letter: "B", text: "9 × 10⁵" },
      { letter: "C", text: "9 × 10⁸ joules" },
      { letter: "D", text: "10⁵" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 9 × 10⁸ joules",
    conceptSections: [
      {
        heading: "Concept – Electrical Energy",
        paragraphs: ["Electricity bill में एक unit का अर्थ होता है 1 kWh।"],
        formula: "1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J  ⇒  250 units = 250 × 3.6 × 10⁶ J = 9 × 10⁸ J",
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "8 × 10⁶", verdict: "incorrect", text: "बहुत कम energy दर्शाता है।" },
      { letter: "B", label: "9 × 10⁵", verdict: "incorrect", text: "सही conversion से प्राप्त value नहीं।" },
      { letter: "C", label: "9 × 10⁸ J", verdict: "correct", text: "250 × 3.6 × 10⁶ J = 9 × 10⁸ J।" },
      { letter: "D", label: "10⁵", verdict: "incorrect", text: "सही calculation से मेल नहीं खाता।" },
    ],
    relatedFactsSections: [
      {
        heading: "Important Units",
        tables: [
          {
            headers: ["Quantity", "SI Unit"],
            rows: [
              ["Energy", "Joule"],
              ["Power", "Watt"],
              ["Electrical energy in billing", "kWh"],
              ["Charge", "Coulomb"],
              ["Potential difference", "Volt"],
              ["Current", "Ampere"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "1 kWh कितने Joules के बराबर है?",
      options: [
        { letter: "A", text: "3.6 × 10⁵ J" },
        { letter: "B", text: "3.6 × 10⁶ J" },
        { letter: "C", text: "3.6 × 10⁸ J" },
        { letter: "D", text: "10⁶ J" },
      ],
      correctLetter: "B",
      explanation: "1 kWh = 1000 × 3600 = 3.6 × 10⁶ Joules।",
    },
    quickRevTopic: "Electrical Energy",
  },
  {
    number: 74,
    title: "SPEED OF SOUND",
    section: "Physics",
    sectionCode: "G",
    questionText: "In which medium, the speed of sound is maximum?",
    options: [
      { letter: "A", text: "Water" },
      { letter: "B", text: "Steel" },
      { letter: "C", text: "Air" },
      { letter: "D", text: "Hydrogen" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Steel",
    conceptSections: [
      {
        heading: "Concept – Speed of Sound",
        paragraphs: [
          "Sound एक mechanical wave है। इसे propagation के लिए material medium की आवश्यकता होती है।",
          "क्यों? क्योंकि sound की speed medium की elasticity और density पर निर्भर करती है। Solids में particles के बीच restoring forces अधिक प्रभावी होती हैं।",
        ],
        bullets: [
          "Solids में sound की speed सबसे अधिक।",
          "Liquids में उससे कम।",
          "Gases में सबसे कम।",
        ],
        tables: [
          {
            caption: "Approximate Values",
            headers: ["Medium", "Speed of Sound"],
            rows: [
              ["Air", "343 m/s"],
              ["Water", "1480 m/s"],
              ["Steel", "लगभग 5000–6000 m/s"],
              ["Hydrogen", "लगभग 1270 m/s"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", label: "Water", verdict: "incorrect", text: "Liquid है; steel में sound अधिक तेज चलता है।" },
      { letter: "B", label: "Steel", verdict: "correct", text: "Solid होने के कारण Steel में ध्वनि की गति सर्वाधिक होती है।" },
      { letter: "C", label: "Air", verdict: "incorrect", text: "Gas है; इसकी speed steel से कम है।" },
      { letter: "D", label: "Hydrogen", verdict: "incorrect", text: "Gas है; इसकी speed steel से कम है।" },
    ],
    probableMcq: {
      question: "Sound vacuum में क्यों नहीं चल सकता?",
      options: [
        { letter: "A", text: "क्योंकि वह transverse wave है" },
        { letter: "B", text: "क्योंकि sound को propagation के लिए material medium चाहिए" },
        { letter: "C", text: "क्योंकि vacuum में तापमान कम होता है" },
        { letter: "D", text: "क्योंकि sound केवल solids में चलता है" },
      ],
      correctLetter: "B",
      explanation: "Sound एक mechanical wave है, जिसे संचरण हेतु भौतिक माध्यम चाहिए।",
    },
    quickRevTopic: "Sound",
  },
  {
    number: 75,
    title: "CONSERVATION OF ENERGY — FREELY FALLING BODY",
    section: "Physics",
    sectionCode: "G",
    questionText:
      "The potential energy of a freely falling body continuously decreases. This is due to which of the following principles?",
    options: [
      { letter: "A", text: "The principle of conservation of energy is not violated" },
      { letter: "B", text: "The principle of conservation of energy is violated" },
      { letter: "C", text: "Gravitational force is violated" },
      { letter: "D", text: "Gravitational force is not violated" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) The principle of conservation of energy is not violated",
    diagram: {
      type: "energy-conservation",
      title: "Energy Conversion in a Freely Falling Body",
      caption: "Total Mechanical Energy (PE + KE) remains constant when air resistance is neglected.",
    },
    conceptSections: [
      {
        heading: "Concept – Conservation of Energy",
        paragraphs: [
          "ऊपर से गिरती हुई वस्तु की height कम होती जाती है, इसलिए उसकी gravitational potential energy घटती है। लेकिन गिरने के दौरान velocity बढ़ती है, इसलिए kinetic energy बढ़ती है।",
        ],
        formula: "PE = mgh  |  KE = ½mv²  |  Total Mechanical Energy = PE + KE = Constant",
      },
      {
        paragraphs: ["अर्थात potential energy, kinetic energy में convert हो रही है।"],
      },
    ],
    optionAnalysisHeading: "Other options क्यों गलत हैं?",
    optionAnalysis: [
      { letter: "A", verdict: "correct", text: "स्थितिज ऊर्जा (PE) गतिज ऊर्जा (KE) में बदलती है, अतः कुल ऊर्जा संरक्षित रहती है।" },
      { letter: "B", verdict: "incorrect", text: "गलत, क्योंकि कुल ऊर्जा संरक्षित रहती है।" },
      { letter: "C", verdict: "incorrect", text: "Gravitational force का violation नहीं हो रहा।" },
      { letter: "D", verdict: "incorrect", text: "यह conservation of energy के प्रश्न का उचित उत्तर नहीं है; सही explanation option A है।" },
    ],
    relatedFactsSections: [
      {
        heading: "Energy Conversion Examples",
        tables: [
          {
            headers: ["Example", "Energy Conversion"],
            rows: [
              ["Falling body", "Potential → Kinetic"],
              ["Electric bulb", "Electrical → Light + Heat"],
              ["Fan", "Electrical → Mechanical"],
              ["Photosynthesis", "Solar → Chemical"],
              ["Battery", "Chemical → Electrical"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Freely falling body की kinetic energy किस कारण बढ़ती है?",
      options: [
        { letter: "A", text: "Gravitational potential energy के kinetic energy में conversion के कारण" },
        { letter: "B", text: "वायु के दाब के कारण" },
        { letter: "C", text: "द्रव्यमान बढ़ने के कारण" },
        { letter: "D", text: "ऊर्जा संरक्षण के उल्लंघन के कारण" },
      ],
      correctLetter: "A",
      explanation: "गिरती हुई वस्तु में PE घटती है और KE उतनी ही मात्रा में बढ़ती है।",
    },
    quickRevTopic: "Conservation of Energy",
  },
]
