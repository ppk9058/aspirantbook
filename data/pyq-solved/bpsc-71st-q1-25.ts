import type { SolvedQuestion } from "./types"

export const BPSC_71ST_Q1_25: SolvedQuestion[] = [
  // ─── SECTION A — CURRENT AFFAIRS, INTERNATIONAL EVENTS AND DEFENCE ───
  {
    number: 1,
    title: "HUMAN DEVELOPMENT INDEX 2025",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "According to UNDP Human Development Index Report 2025, life expectancy in India increased from 58.6 years in 1990 to how many years in 2023?",
    options: [
      { letter: "A", text: "72 years" },
      { letter: "B", text: "73 years" },
      { letter: "C", text: "74 years" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 72 years",
    diagram: {
      type: "hdi",
      title: "Human Development Index (HDI) — Three Dimensions",
      caption: "Conceptual schematic of the three composite dimensions introduced by UNDP.",
    },
    conceptSections: [
      {
        heading: "Concept: What is the Human Development Index?",
        paragraphs: [
          "GDP measures the economic output of a country, but it does not tell us whether people are healthy, educated or enjoying a decent standard of living.",
          "To address this limitation, the United Nations Development Programme (UNDP) developed the Human Development Index (HDI).",
          "HDI is a composite index measuring three dimensions:",
        ],
        tables: [
          {
            headers: ["Dimension", "Indicator", "What it measures"],
            rows: [
              ["Health", "Life expectancy at birth", "How long people are expected to live"],
              [
                "Education",
                "Mean years of schooling and expected years of schooling",
                "Educational attainment and opportunity",
              ],
              [
                "Standard of living",
                "GNI per capita (PPP)",
                "Average income adjusted for purchasing power",
              ],
            ],
          },
        ],
      },
      {
        heading: "Historical development",
        bullets: [
          "1990: UNDP published the first Human Development Report.",
          "Mahbub ul Haq led the conceptual development of the HDI.",
          "Amartya Sen's work on capabilities and human development influenced its intellectual foundation.",
          "2010: HDI methodology was revised to use the geometric mean of the three dimension indices.",
        ],
      },
      {
        heading: "Why is the answer 72 years?",
        paragraphs: [
          "The 2025 Human Development Report uses data for 2023. It reports India's life expectancy at birth as approximately 72 years, compared with 58.6 years in 1990.",
          "This reflects long-term improvements in healthcare, nutrition, sanitation, disease control and living conditions.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "72 years",
        verdict: "correct",
        text: "This is the figure reported for India in the 2025 Human Development Report.",
      },
      {
        letter: "B",
        label: "73 years",
        verdict: "incorrect",
        text: "It is higher than the reported 2023 figure.",
      },
      {
        letter: "C",
        label: "74 years",
        verdict: "incorrect",
        text: "This is also higher than the reported figure.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Only option A matches the stated figure.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related BPSC facts",
        tables: [
          {
            headers: ["Index", "Organisation"],
            rows: [
              ["Human Development Index", "UNDP"],
              ["Global Gender Gap Index", "World Economic Forum"],
              ["Global Hunger Index", "Concern Worldwide and Welthungerhilfe"],
              [
                "World Happiness Report",
                "Wellbeing Research Centre, University of Oxford, with partners",
              ],
              ["Multidimensional Poverty Index", "UNDP and OPHI"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "HDI is not calculated using GDP alone. It uses GNI per capita, health and education indicators.",
      },
    ],
    probableMcq: {
      question: "Which of the following is NOT a dimension of the Human Development Index?",
      options: [
        { letter: "A", text: "Health" },
        { letter: "B", text: "Education" },
        { letter: "C", text: "Standard of living" },
        { letter: "D", text: "Political participation" },
      ],
      correctLetter: "D",
      explanation: "Political participation is not one of the three HDI dimensions.",
    },
    quickRevTopic: "HDI 2025",
  },
  {
    number: 2,
    title: "AI ACTION SUMMIT 2025",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText: "In which city was the AI Action Summit held in February 2025?",
    options: [
      { letter: "A", text: "Bengaluru" },
      { letter: "B", text: "Paris" },
      { letter: "C", text: "Rome" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Paris",
    diagram: {
      type: "ai-governance",
      title: "AI Governance Lifecycle",
      caption: "Schematic flow from AI development to accountability.",
    },
    conceptSections: [
      {
        heading: "Concept: Why are international AI summits needed?",
        paragraphs: [
          "Artificial Intelligence has moved from research laboratories into healthcare, education, finance, defence, public administration and everyday consumer applications.",
          "This creates opportunities as well as risks:",
        ],
        bullets: [
          "Productivity and economic growth.",
          "Medical and scientific innovation.",
          "Job displacement and changing skill requirements.",
          "Algorithmic bias and discrimination.",
          "Deepfakes and misinformation.",
          "Data privacy and cybersecurity.",
          "Concentration of AI infrastructure and computing power.",
        ],
      },
      {
        paragraphs: [
          "International AI summits provide a platform for countries, technology companies, researchers and civil society to discuss responsible AI development.",
        ],
      },
      {
        heading: "AI Action Summit 2025",
        tables: [
          {
            headers: ["Particular", "Details"],
            rows: [
              ["Location", "Paris, France"],
              ["Date", "10–11 February 2025"],
              ["Co-chairs", "France and India"],
              ["Key leaders", "Emmanuel Macron and Narendra Modi"],
              ["Main focus", "Inclusive, sustainable and responsible AI"],
            ],
          },
        ],
        paragraphs: [
          "The summit followed earlier international discussions on AI safety and governance, including the Bletchley Park AI Safety Summit in 2023 and the Seoul AI Summit in 2024.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Bengaluru",
        verdict: "incorrect",
        text: "Bengaluru is a major Indian technology hub, but the summit was held in Paris.",
      },
      {
        letter: "B",
        label: "Paris",
        verdict: "correct",
        text: "Paris hosted the February 2025 summit.",
      },
      {
        letter: "C",
        label: "Rome",
        verdict: "incorrect",
        text: "Rome was not the host city.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Only Paris is correct.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related concepts",
        tables: [
          {
            headers: ["Term", "Meaning"],
            rows: [
              [
                "Generative AI",
                "AI that generates text, images, audio, video or other content",
              ],
              [
                "Responsible AI",
                "AI developed and deployed with accountability, fairness, safety and transparency",
              ],
              ["AI governance", "Rules, standards and institutions regulating AI"],
              [
                "Foundation model",
                "A large model trained on broad data and adaptable to multiple tasks",
              ],
              [
                "Deepfake",
                "Synthetic or manipulated media that imitates real people or events",
              ],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "IMPORTANT FOR BPSC",
        text: "The IndiaAI Mission was approved in March 2024 to build domestic AI computing capacity, develop datasets, support startups and promote responsible AI.",
      },
    ],
    probableMcq: {
      question: "The Bletchley Park AI Safety Summit was held in which country in 2023?",
      options: [
        { letter: "A", text: "France" },
        { letter: "B", text: "United Kingdom" },
        { letter: "C", text: "India" },
        { letter: "D", text: "Japan" },
      ],
      correctLetter: "B",
      explanation: "The Bletchley Park AI Safety Summit (2023) was held in the United Kingdom.",
    },
    quickRevTopic: "AI Action Summit",
  },
  {
    number: 3,
    title: "96TH ACADEMY AWARDS",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "At the 96th Academy Awards (2024), Emma Stone won the Oscar for Actress in a Leading Role for her performance in which film?",
    options: [
      { letter: "A", text: "La La Land" },
      { letter: "B", text: "Poor Things" },
      { letter: "C", text: "The Favourite" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Poor Things",
    conceptSections: [
      {
        heading: "Understand the award",
        paragraphs: [
          "The Academy Awards, popularly known as the Oscars, are presented by the Academy of Motion Picture Arts and Sciences (AMPAS).",
          "The 96th Academy Awards ceremony was held in March 2024 and honoured films released in 2023.",
          "Emma Stone won the Best Actress award for her performance as Bella Baxter in Poor Things.",
        ],
        tables: [
          {
            caption: "Emma Stone — award comparison",
            headers: ["Film", "Year", "Important award connection"],
            rows: [
              ["La La Land", "2016", "Emma Stone won Best Actress at the 89th Oscars"],
              ["The Favourite", "2018", "Received multiple Oscar nominations"],
              ["Poor Things", "2023", "Emma Stone won Best Actress at the 96th Oscars"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "La La Land",
        verdict: "incorrect",
        text: "Emma Stone won her earlier Best Actress Oscar for this film at the 89th Academy Awards in 2017.",
      },
      {
        letter: "B",
        label: "Poor Things",
        verdict: "correct",
        text: "This was her winning performance at the 96th Academy Awards.",
      },
      {
        letter: "C",
        label: "The Favourite",
        verdict: "incorrect",
        text: "She received recognition for this film but did not win the 2024 Best Actress Oscar for it.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Only Poor Things is the correct answer.",
      },
    ],
    probableMcq: {
      question: "Who won the Best Actress Oscar at the 89th Academy Awards for La La Land?",
      options: [
        { letter: "A", text: "Natalie Portman" },
        { letter: "B", text: "Emma Stone" },
        { letter: "C", text: "Frances McDormand" },
        { letter: "D", text: "Meryl Streep" },
      ],
      correctLetter: "B",
      explanation: "Emma Stone won Best Actress at the 89th Academy Awards for La La Land.",
    },
    quickRevTopic: "Emma Stone — Poor Things",
  },
  {
    number: 4,
    title: "70TH NATIONAL FILM AWARDS",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "Which Gujarati film won the 70th National Film Award for Best Feature Film promoting national, social and environmental values?",
    options: [
      { letter: "A", text: "Hellaro" },
      { letter: "B", text: "Chhello Show" },
      { letter: "C", text: "Kutch Express" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Kutch Express",
    conceptSections: [
      {
        heading: "Understand National Film Awards",
        paragraphs: [
          "The National Film Awards are among India's major film honours. They recognise excellence in Indian cinema across languages and categories.",
          "The 70th National Film Awards honoured films certified in 2022.",
          "Kutch Express, a Gujarati-language film, received the award for Best Feature Film Promoting National, Social and Environmental Values.",
        ],
        tables: [
          {
            caption: "Do not confuse these Gujarati films",
            headers: ["Film", "Important association"],
            rows: [
              [
                "Hellaro",
                "Won the National Film Award for Best Feature Film at the 66th National Film Awards",
              ],
              [
                "Chhello Show",
                "India's official entry for the 95th Academy Awards in the International Feature Film category",
              ],
              [
                "Kutch Express",
                "Won the 70th National Film Award in the category asked in this question",
              ],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Hellaro",
        verdict: "incorrect",
        text: "It is associated with an earlier National Film Award.",
      },
      {
        letter: "B",
        label: "Chhello Show",
        verdict: "incorrect",
        text: "It was India's Oscar entry, not the answer to this National Film Award category.",
      },
      {
        letter: "C",
        label: "Kutch Express",
        verdict: "correct",
        text: "It won the stated category.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Only Kutch Express matches the question.",
      },
    ],
    probableMcq: {
      question: "Which Gujarati film was India's official entry for the 95th Academy Awards?",
      options: [
        { letter: "A", text: "Hellaro" },
        { letter: "B", text: "Chhello Show" },
        { letter: "C", text: "Kutch Express" },
        { letter: "D", text: "The Disciple" },
      ],
      correctLetter: "B",
      explanation: "Chhello Show was India's official entry for the 95th Academy Awards.",
    },
    quickRevTopic: "Kutch Express",
  },
  {
    number: 5,
    title: "RAMON MAGSAYSAY AWARD 2024",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "Which of the following individuals or organisations was a recipient of the Ramon Magsaysay Award 2024?",
    options: [
      { letter: "A", text: "Phuntsho, Karma" },
      { letter: "B", text: "Rural Doctors Movement" },
      { letter: "C", text: "Miyazaki Hayao" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    conceptSections: [
      {
        heading: "What is the Ramon Magsaysay Award?",
        paragraphs: [
          "The Ramon Magsaysay Award was established in 1957 in memory of Ramon Magsaysay, former President of the Philippines.",
          "It recognises individuals and organisations in Asia for outstanding public service, leadership and contributions to society.",
          "It is often informally called the \"Nobel Prize of Asia\", although it is a separate award.",
        ],
        tables: [
          {
            caption: "2024 recipients relevant to this question",
            headers: ["Name", "Country / association", "Contribution"],
            rows: [
              [
                "Karma Phuntsho",
                "Bhutan",
                "Scholar and social entrepreneur; associated with education and cultural preservation",
              ],
              [
                "Rural Doctors Movement",
                "Thailand",
                "Community-based healthcare and rural medical services",
              ],
              [
                "Hayao Miyazaki",
                "Japan",
                "Animator and filmmaker; recognised for his contribution to cinema and humanistic storytelling",
              ],
            ],
          },
        ],
      },
      {
        paragraphs: [
          "All three listed options A, B and C refer to 2024 award recipients.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Karma Phuntsho",
        verdict: "correct",
        text: "Correct statement. He was among the 2024 recipients.",
      },
      {
        letter: "B",
        label: "Rural Doctors Movement",
        verdict: "correct",
        text: "Correct statement. The Thai organisation received the award.",
      },
      {
        letter: "C",
        label: "Miyazaki Hayao",
        verdict: "correct",
        text: "Correct statement. The Japanese filmmaker was also a recipient.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "correct",
        text: "Correct answer. All three listed recipients make this the appropriate option.",
      },
    ],
    probableMcq: {
      question: "The Ramon Magsaysay Award is associated with which region?",
      options: [
        { letter: "A", text: "Europe" },
        { letter: "B", text: "Asia" },
        { letter: "C", text: "South America" },
        { letter: "D", text: "Africa" },
      ],
      correctLetter: "B",
      explanation: "The Ramon Magsaysay Award recognises outstanding public service in Asia.",
    },
    quickRevTopic: "Ramon Magsaysay Award",
  },
  {
    number: 6,
    title: "AKASHTEER",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText: "Which of the following statements are true about Akashteer?",
    options: [
      {
        letter: "A",
        text: "Akashteer is the core of the Indian Army's Air Defence (AAD) system.",
      },
      { letter: "B", text: "It seamlessly integrates India's larger C4ISR." },
      {
        letter: "C",
        text: "It reflects a strategic shift from passive defence to proactive retaliation.",
      },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    diagram: {
      type: "akashteer",
      title: "How Akashteer Works — Air Defence Information Flow",
      caption: "Schematic flow (not to scale) from sensor detection to coordinated response.",
    },
    conceptSections: [
      {
        heading: "What is Akashteer?",
        paragraphs: [
          "Akashteer is an indigenous automated Air Defence Control and Reporting System developed for the Indian Army.",
          "Its purpose is to integrate information from radars, sensors and air-defence assets so that the military can build a coordinated picture of aerial threats.",
          "It is a control and reporting system, not a missile or fighter aircraft.",
        ],
      },
      {
        heading: "How does an air-defence information system work?",
        flowSteps: [
          "Radar and sensors detect an aerial object",
          "Information enters the air-defence network",
          "The system helps build a common air picture",
          "The object is tracked and assessed",
          "Relevant air-defence units receive coordinated information",
          "Authorised defence assets respond",
        ],
      },
      {
        heading: "Decode C4ISR",
        tables: [
          {
            headers: ["Component", "Full form"],
            rows: [
              ["C1", "Command"],
              ["C2", "Control"],
              ["C3", "Communications"],
              ["C4", "Computers"],
              ["I", "Intelligence"],
              ["S", "Surveillance"],
              ["R", "Reconnaissance"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "correct",
        text: "PIB describes Akashteer as the core of the Indian Army's Air Defence system.",
      },
      {
        letter: "B",
        verdict: "correct",
        text: "Its integration with the larger C4ISR ecosystem is a central feature.",
      },
      {
        letter: "C",
        verdict: "caution",
        text: "Correct with qualification. It reflects a shift towards proactive detection and response. \"Proactive retaliation\" should not be misunderstood as making Akashteer an independent offensive weapon.",
      },
      {
        letter: "D",
        verdict: "correct",
        text: "More than one statement is correct.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related facts",
        tables: [
          {
            headers: ["System", "Function"],
            rows: [
              ["Akashteer", "Air-defence control and reporting"],
              ["Akash Weapon System", "Surface-to-air missile system"],
              ["C4ISR", "Integrated military command, communication and information framework"],
              ["BEL", "Organisation associated with Akashteer"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "Akashteer and the Akash missile system are not the same thing.",
      },
    ],
    probableMcq: {
      question: "Akashteer is primarily associated with:",
      options: [
        { letter: "A", text: "Naval submarine operations" },
        { letter: "B", text: "Automated air-defence control and reporting" },
        { letter: "C", text: "Space exploration" },
        { letter: "D", text: "Military transport aircraft" },
      ],
      correctLetter: "B",
      explanation: "Akashteer is an automated air-defence control and reporting system.",
    },
    quickRevTopic: "Akashteer",
  },
  {
    number: 7,
    title: "INDIGENOUS DEFENCE PLATFORMS",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "Which of the following defence platforms are part of India's growing indigenous military ecosystem supported by the Make in India initiative?",
    options: [
      { letter: "A", text: "F-35 Lightning II" },
      { letter: "B", text: "Main Battle Tank (MBT) Arjun" },
      { letter: "C", text: "Advanced Towed Artillery Gun System (ATAGS)" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    conceptSections: [
      {
        heading: "Why does India promote indigenous defence manufacturing?",
        paragraphs: [
          "Dependence on foreign military equipment can create supply-chain, maintenance, geopolitical and technology-transfer challenges.",
          "India therefore promotes domestic research, design, development and manufacturing through initiatives such as Make in India and Atmanirbhar Bharat.",
        ],
      },
      {
        heading: "Understand each platform",
        bullets: [
          "A. F-35 Lightning II: American-origin fifth-generation stealth multirole combat aircraft. Developed by Lockheed Martin-led industry partners. Not an indigenous Indian platform.",
          "B. Main Battle Tank Arjun: Indigenous Indian tank-development programme developed under DRDO. Combat Vehicles Research and Development Establishment (CVRDE) played a major role. Arjun Mk-1A is an improved variant.",
          "C. Advanced Towed Artillery Gun System (ATAGS): Indigenous 155 mm/52-calibre towed artillery gun system developed through DRDO-led collaboration with Indian industry. Associated private-sector partners include Bharat Forge and Tata Advanced Systems.",
        ],
        tables: [
          {
            caption: "Comparison",
            headers: [
              "Platform",
              "Country of origin",
              "Category",
              "Indigenous Indian platform?",
            ],
            rows: [
              ["F-35 Lightning II", "United States", "Combat aircraft", "No"],
              ["MBT Arjun", "India", "Main battle tank", "Yes"],
              ["ATAGS", "India", "Towed artillery gun", "Yes"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "F-35 is an American-origin aircraft." },
      {
        letter: "B",
        verdict: "correct",
        text: "Arjun is an indigenous Indian development programme.",
      },
      {
        letter: "C",
        verdict: "correct",
        text: "ATAGS is an indigenous artillery system.",
      },
      { letter: "D", verdict: "correct", text: "Both B and C are correct." },
    ],
    relatedFactsSections: [
      {
        heading: "Related organisations",
        tables: [
          {
            headers: ["Organisation", "Role"],
            rows: [
              ["DRDO", "Defence research and development"],
              ["HAL", "Aircraft and aerospace manufacturing"],
              ["BEL", "Defence electronics"],
              ["BEML", "Heavy engineering and defence-related equipment"],
              ["Bharat Forge", "Engineering and defence manufacturing"],
              ["Tata Advanced Systems", "Aerospace and defence manufacturing"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "ATAGS is a:",
      options: [
        { letter: "A", text: "Submarine" },
        { letter: "B", text: "Towed artillery gun" },
        { letter: "C", text: "Fighter aircraft" },
        { letter: "D", text: "Ballistic missile" },
      ],
      correctLetter: "B",
      explanation: "ATAGS is India's indigenous 155 mm/52-calibre towed artillery gun system.",
    },
    quickRevTopic: "Indigenous defence platforms",
  },
  {
    number: 8,
    title: "HOLOCAUST MEMORIAL DAY",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText: "Which day is observed as Holocaust Memorial Day?",
    options: [
      { letter: "A", text: "January 15" },
      { letter: "B", text: "January 27" },
      { letter: "C", text: "February 10" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) January 27",
    conceptSections: [
      {
        heading: "What was the Holocaust?",
        paragraphs: [
          "The Holocaust refers to the systematic persecution and murder of approximately six million European Jews by Nazi Germany and its collaborators during the Second World War.",
          "It is one of the most significant examples of state-sponsored genocide in modern history.",
        ],
      },
      {
        heading: "Why 27 January?",
        paragraphs: [
          "On 27 January 1945, Auschwitz-Birkenau, the largest Nazi German concentration and extermination camp complex, was liberated by Soviet forces.",
          "The United Nations General Assembly adopted Resolution 60/7 in 2005, designating 27 January as the International Day of Commemoration in Memory of the Victims of the Holocaust.",
        ],
        tables: [
          {
            caption: "Historical timeline",
            headers: ["Year", "Event"],
            rows: [
              ["1933", "Hitler became Chancellor of Germany"],
              ["1935", "Nuremberg Laws institutionalised racial discrimination"],
              ["1939", "Germany invaded Poland; World War II began in Europe"],
              ["1945", "Auschwitz-Birkenau liberated on 27 January"],
              ["2005", "UN adopted Resolution 60/7"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "incorrect",
        text: "15 January is not the UN's International Holocaust Remembrance Day.",
      },
      {
        letter: "B",
        verdict: "correct",
        text: "27 January marks the liberation of Auschwitz-Birkenau.",
      },
      {
        letter: "C",
        verdict: "incorrect",
        text: "10 February is not the designated date.",
      },
      { letter: "D", verdict: "incorrect", text: "Only B is correct." },
    ],
    probableMcq: {
      question:
        "Which UN General Assembly resolution designated 27 January as the International Holocaust Remembrance Day?",
      options: [
        { letter: "A", text: "60/7" },
        { letter: "B", text: "47/1" },
        { letter: "C", text: "55/2" },
        { letter: "D", text: "70/1" },
      ],
      correctLetter: "A",
      explanation: "UN General Assembly Resolution 60/7 (2005) designated 27 January.",
    },
    quickRevTopic: "Holocaust Memorial Day",
  },
  {
    number: 9,
    title: "INTERNATIONAL BOOKER PRIZE 2025",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "What is the title of the book by Banu Mushtaq that won the 2025 International Booker Prize?",
    options: [
      { letter: "A", text: "Light of the Heart" },
      { letter: "B", text: "Heart Lamp" },
      { letter: "C", text: "Soul Lantern" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Heart Lamp",
    conceptSections: [
      {
        heading: "Understand the International Booker Prize",
        paragraphs: [
          "The International Booker Prize recognises fiction translated into English and published in the UK or Ireland.",
          "Unlike the regular Booker Prize, the International Booker Prize recognises both the original author and the translator.",
        ],
        tables: [
          {
            caption: "2025 winner",
            headers: ["Particular", "Details"],
            rows: [
              ["Book", "Heart Lamp"],
              ["Author", "Banu Mushtaq"],
              ["Translator", "Deepa Bhasthi"],
              ["Original language", "Kannada"],
              ["Publisher", "And Other Stories"],
              ["Stories", "12"],
              ["Award announced", "20 May 2025"],
            ],
          },
        ],
      },
      {
        heading: "Why was the award historic?",
        paragraphs: [
          "The collection explores the everyday experiences of women and girls in Muslim communities in southern India.",
        ],
        bullets: [
          "First short-story collection to win the International Booker Prize.",
          "First winning book translated from Kannada.",
          "Deepa Bhasthi became the first Indian translator to win the International Booker Prize.",
          "The £50,000 prize was shared equally between author and translator.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Not the title of the winning book." },
      {
        letter: "B",
        verdict: "correct",
        text: "Heart Lamp won the 2025 International Booker Prize.",
      },
      { letter: "C", verdict: "incorrect", text: "Not the title of the winning book." },
      { letter: "D", verdict: "incorrect", text: "Only B is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "Previous Indian winner",
        tables: [
          {
            headers: ["Year", "Book", "Author", "Translator"],
            rows: [
              ["2022", "Tomb of Sand", "Geetanjali Shree", "Daisy Rockwell"],
              ["2025", "Heart Lamp", "Banu Mushtaq", "Deepa Bhasthi"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "Who translated Heart Lamp into English?",
      options: [
        { letter: "A", text: "Daisy Rockwell" },
        { letter: "B", text: "Deepa Bhasthi" },
        { letter: "C", text: "Arundhati Roy" },
        { letter: "D", text: "Geetanjali Shree" },
      ],
      correctLetter: "B",
      explanation: "Deepa Bhasthi translated Banu Mushtaq's Heart Lamp from Kannada into English.",
    },
    quickRevTopic: "Heart Lamp",
  },
  {
    number: 10,
    title: "INDUS WATERS TREATY",
    section: "Current Affairs, International Events and Defence",
    sectionCode: "A",
    questionText:
      "According to the Indus Waters Treaty, the three eastern rivers are allocated to India. Which of the following is not one of them?",
    options: [
      { letter: "A", text: "Jhelum" },
      { letter: "B", text: "Ravi" },
      { letter: "C", text: "Sutlej" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Jhelum",
    diagram: {
      type: "indus",
      title: "Indus Waters Treaty (1960) — Six River Groups",
      caption: "Schematic grouping of rivers (Not to scale).",
    },
    conceptSections: [
      {
        heading: "Understand the Indus river system",
        paragraphs: ["The six principal rivers of the Indus system are:"],
        numbered: ["Indus", "Jhelum", "Chenab", "Ravi", "Beas", "Sutlej"],
      },
      {
        heading: "Why was the Indus Waters Treaty signed?",
        paragraphs: [
          "After Partition in 1947, the river system became shared between India and Pakistan. A formal agreement was needed to regulate water use.",
          "The Indus Waters Treaty was signed on 19 September 1960 after negotiations facilitated by the World Bank.",
        ],
        tables: [
          {
            caption: "Eastern versus Western rivers",
            headers: ["Eastern rivers", "Western rivers"],
            rows: [
              ["Ravi", "Indus"],
              ["Beas", "Jhelum"],
              ["Sutlej", "Chenab"],
              [
                "Allocated for India's unrestricted use under the Treaty",
                "Allocated principally for Pakistan, subject to specified Indian uses",
              ],
            ],
          },
        ],
      },
      {
        heading: "India's permitted uses",
        paragraphs: [
          "India is permitted specified uses of the Western Rivers, including domestic, non-consumptive, agricultural and hydroelectric uses subject to Treaty conditions.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Jhelum",
        verdict: "correct",
        text: "Jhelum is a Western River.",
      },
      {
        letter: "B",
        label: "Ravi",
        verdict: "incorrect",
        text: "Ravi is an Eastern River.",
      },
      {
        letter: "C",
        label: "Sutlej",
        verdict: "incorrect",
        text: "Sutlej is an Eastern River.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Only Jhelum is outside the Eastern Rivers group.",
      },
    ],
    callouts: [
      {
        type: "REMEMBER",
        text: "Eastern: RBS — Ravi, Beas, Sutlej. Western: IJC — Indus, Jhelum, Chenab.",
      },
      {
        type: "CURRENT AFFAIRS UPDATE",
        text: "India announced in April 2025 that it would hold the Treaty in abeyance. The Permanent Court of Arbitration later issued a determination on the Treaty's continuing legal status, which India rejected on jurisdictional grounds. For this static-GK question, remember the original allocation separately from the current legal and diplomatic dispute.",
      },
    ],
    probableMcq: {
      question: "Which of the following is a Western River under the Indus Waters Treaty?",
      options: [
        { letter: "A", text: "Ravi" },
        { letter: "B", text: "Beas" },
        { letter: "C", text: "Sutlej" },
        { letter: "D", text: "Chenab" },
      ],
      correctLetter: "D",
      explanation: "Chenab is one of the three Western Rivers (Indus, Jhelum, Chenab).",
    },
    quickRevTopic: "Indus Waters Treaty",
  },

  // ─── SECTION B — ECONOMY, ENVIRONMENT, GOVERNMENT SCHEMES AND BIHAR ───
  {
    number: 11,
    title: "CAPABILITY POVERTY MEASURE",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which of the following statements is/are correct about the Capability Poverty Measure (CPM) developed by UNDP?",
    statements: [
      "1. It includes child malnutrition as a proxy for lack of health and nourishment.",
      "2. Female illiteracy is included to reflect deprivation in education and knowledge.",
      "3. It considers male illiteracy a key indicator.",
      "4. It includes lack of access to clean drinking water as an important indicator.",
    ],
    options: [
      { letter: "A", text: "1 and 2" },
      { letter: "B", text: "1, 2 and 3" },
      { letter: "C", text: "Only 1" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 1 and 2",
    diagram: {
      type: "cpm",
      title: "Capability Poverty Measure (CPM) — Three Indicators",
      caption: "Conceptual representation of basic capability deprivations.",
    },
    conceptSections: [
      {
        heading: "Concept: What is capability poverty?",
        paragraphs: [
          "Traditional income-based poverty measurement focuses on money. The capability approach, associated with Amartya Sen, asks whether people possess the real freedom and opportunities to live healthy, educated and dignified lives.",
          "UNDP developed the Capability Poverty Measure to capture selected forms of deprivation. Its indicators included:",
        ],
        bullets: [
          "Child malnutrition.",
          "Female illiteracy.",
          "Lack of access to health services, reflected through births unattended by trained health personnel.",
        ],
      },
      {
        heading: "Statement analysis",
        tables: [
          {
            headers: ["Statement", "Correct / Incorrect", "Reason"],
            rows: [
              [
                "1",
                "Correct",
                "Child malnutrition reflects deprivation in health and nourishment.",
              ],
              [
                "2",
                "Correct",
                "Female illiteracy reflects deprivation in education and knowledge.",
              ],
              [
                "3",
                "Incorrect",
                "Male illiteracy is not the specified CPM indicator.",
              ],
              [
                "4",
                "Incorrect",
                "Clean drinking water is not one of the original CPM indicators.",
              ],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "1 and 2", verdict: "correct", text: "Statements 1 and 2 are the valid CPM indicators." },
      { letter: "B", label: "1, 2 and 3", verdict: "incorrect", text: "Statement 3 (male illiteracy) is not a CPM indicator." },
      { letter: "C", label: "Only 1", verdict: "incorrect", text: "Statement 2 is also correct." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only option A is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "Related concepts",
        tables: [
          {
            headers: ["Measure", "Main focus"],
            rows: [
              ["Income poverty", "Income or consumption below a poverty threshold"],
              ["HDI", "Health, education and standard of living"],
              ["CPM", "Selected basic capability deprivations"],
              ["MPI", "Multiple overlapping household deprivations"],
              ["GDI", "Gender differences in human development"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "The Capability Poverty Measure was developed by:",
      options: [
        { letter: "A", text: "World Bank" },
        { letter: "B", text: "UNDP" },
        { letter: "C", text: "IMF" },
        { letter: "D", text: "WTO" },
      ],
      correctLetter: "B",
      explanation: "UNDP developed the Capability Poverty Measure (CPM).",
    },
    quickRevTopic: "Capability Poverty Measure",
  },
  {
    number: 12,
    title: "INDIA'S EXPORT COMMODITIES",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which of the following is not among the top ten principal commodities of India's export during April–September 2024–25?",
    options: [
      { letter: "A", text: "Petroleum Products" },
      { letter: "B", text: "Iron and Steel" },
      { letter: "C", text: "Basmati Rice" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Basmati Rice",
    conceptSections: [
      {
        heading: "Concept: What are principal export commodities?",
        paragraphs: [
          "Exports are goods and services sold by residents of one country to buyers in another country.",
          "India's merchandise exports include:",
        ],
        bullets: [
          "Petroleum products.",
          "Engineering goods.",
          "Pharmaceuticals.",
          "Gems and jewellery.",
          "Chemicals.",
          "Textiles.",
          "Agricultural products.",
        ],
      },
      {
        paragraphs: [
          "Export rankings depend on the reporting period and the commodity classification used.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Petroleum Products",
        verdict: "incorrect",
        text: "Petroleum products are a major component of India's merchandise exports.",
      },
      {
        letter: "B",
        label: "Iron and Steel",
        verdict: "incorrect",
        text: "Iron and steel are important engineering and metal export categories.",
      },
      {
        letter: "C",
        label: "Basmati Rice",
        verdict: "correct",
        text: "Correct answer according to the supplied key. It is an important agricultural export, but the question's top-ten classification for the stated period does not include it.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "The supplied key identifies C alone.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related facts",
        tables: [
          {
            headers: ["Institution", "Role"],
            rows: [
              ["DGCI&S", "Compiles and disseminates trade statistics"],
              ["Ministry of Commerce and Industry", "Trade policy and export promotion"],
              ["RBI", "Balance of payments statistics"],
              ["APEDA", "Promotes exports of agricultural and processed food products"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "The top-ten ranking is period-specific. Do not treat it as a permanent list.",
      },
    ],
    probableMcq: {
      question:
        "Which organisation promotes exports of agricultural and processed food products from India?",
      options: [
        { letter: "A", text: "APEDA" },
        { letter: "B", text: "SEBI" },
        { letter: "C", text: "TRAI" },
        { letter: "D", text: "NABARD" },
      ],
      correctLetter: "A",
      explanation: "APEDA promotes exports of agricultural and processed food products.",
    },
    quickRevTopic: "India's exports",
  },
  {
    number: 13,
    title: "INDIA STATE OF FOREST REPORT 2023",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "According to India State of Forest Report (ISFR) 2023, which statement is true?",
    options: [
      {
        letter: "A",
        text: "The total forest and tree cover of the country is 15% of the geographical area.",
      },
      {
        letter: "B",
        text: "The top three states having largest recorded forest area are Jharkhand, Andaman & Nicobar and Manipur.",
      },
      {
        letter: "C",
        text: "The maximum tree cover has been found in the state of Maharashtra, followed by Rajasthan and Uttar Pradesh.",
      },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Maximum tree cover: Maharashtra, Rajasthan, Uttar Pradesh",
    conceptSections: [
      {
        heading: "What is ISFR?",
        paragraphs: [
          "The India State of Forest Report is published biennially by the Forest Survey of India (FSI), under the Ministry of Environment, Forest and Climate Change.",
          "It assesses forest and tree cover using remote sensing, field verification and inventory data.",
        ],
        tables: [
          {
            caption: "Key findings of ISFR 2023",
            headers: ["Indicator", "Finding"],
            rows: [
              ["Total forest and tree cover", "25.17% of geographical area"],
              ["Forest cover", "7,15,342.61 sq km"],
              ["Tree cover", "1,12,014.34 sq km"],
              ["State with maximum tree cover", "Maharashtra"],
              ["Second", "Rajasthan"],
              ["Third", "Uttar Pradesh"],
            ],
          },
        ],
      },
      {
        heading: "Important distinction",
        bullets: [
          "Forest cover: Land area meeting the prescribed canopy-density criteria, irrespective of ownership or legal status.",
          "Tree cover: Trees outside the recorded forest area, including trees in small patches and scattered locations.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "incorrect",
        text: "The combined forest and tree cover is 25.17%, not 15%.",
      },
      {
        letter: "B",
        verdict: "incorrect",
        text: "The states with the largest recorded forest area are not the listed combination.",
      },
      {
        letter: "C",
        verdict: "correct",
        text: "Maharashtra, Rajasthan and Uttar Pradesh are the top three in tree cover.",
      },
      { letter: "D", verdict: "incorrect", text: "Only C is correct." },
    ],
    probableMcq: {
      question: "Which organisation publishes the India State of Forest Report?",
      options: [
        { letter: "A", text: "Botanical Survey of India" },
        { letter: "B", text: "Forest Survey of India" },
        { letter: "C", text: "Zoological Survey of India" },
        { letter: "D", text: "NITI Aayog" },
      ],
      correctLetter: "B",
      explanation: "The Forest Survey of India (FSI) publishes ISFR biennially.",
    },
    quickRevTopic: "ISFR 2023",
  },
  {
    number: 14,
    title: "GLOBAL SERVICES EXPORT",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which of the following countries had greater share than India in the global services export in 2023?",
    options: [
      { letter: "A", text: "Russia" },
      { letter: "B", text: "Ireland" },
      { letter: "C", text: "Indonesia" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Ireland",
    conceptSections: [
      {
        heading: "Understand services exports",
        paragraphs: [
          "Merchandise exports involve physical goods. Services exports involve the sale of services to foreign customers. Examples:",
        ],
        bullets: [
          "IT and software services.",
          "Financial services.",
          "Consulting.",
          "Telecommunications.",
          "Tourism.",
          "Transport and logistics.",
          "Professional services.",
        ],
      },
      {
        paragraphs: ["India is a major global exporter of IT and business services."],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Russia",
        verdict: "incorrect",
        text: "Its share in global services exports was not greater than India's in the comparison used by the question.",
      },
      {
        letter: "B",
        label: "Ireland",
        verdict: "correct",
        text: "Ireland's share was greater than India's in the specified 2023 comparison.",
      },
      {
        letter: "C",
        label: "Indonesia",
        verdict: "incorrect",
        text: "It did not exceed India's share.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Ireland alone matches the answer key.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related facts",
        paragraphs: ["India's services export strength is supported by:"],
        bullets: [
          "Software and IT-enabled services.",
          "Global Capability Centres.",
          "Business-process management.",
          "Financial and professional services.",
        ],
      },
    ],
    probableMcq: {
      question:
        "Which sector has traditionally been a major contributor to India's services exports?",
      options: [
        { letter: "A", text: "IT and business services" },
        { letter: "B", text: "Coal mining" },
        { letter: "C", text: "Iron ore extraction" },
        { letter: "D", text: "Foodgrain cultivation" },
      ],
      correctLetter: "A",
      explanation: "IT and business services are a major contributor to India's services exports.",
    },
    quickRevTopic: "Global services exports",
  },
  {
    number: 15,
    title: "U-WIN PORTAL",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which of the following statements is/are NOT correct about the U-WIN portal of the Ministry of Health and Family Welfare?",
    options: [
      { letter: "A", text: "It provides QR-based e-vaccination certificates." },
      {
        letter: "B",
        text: "It facilitates the creation of Ayushman Bharat Health Accounts (ABHA) for parents and children.",
      },
      { letter: "C", text: "The portal is accessible in 11 regional languages." },
      { letter: "D", text: "None of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) None of the above",
    conceptSections: [
      {
        heading: "What is U-WIN?",
        paragraphs: [
          "U-WIN is India's digital platform for managing vaccination services for pregnant women and children under the Universal Immunisation Programme.",
          "It digitises vaccination records and supports beneficiary registration, appointment management and vaccination tracking.",
        ],
      },
      {
        heading: "Why was U-WIN needed?",
        paragraphs: [
          "Earlier, vaccination records were often maintained through paper-based registers and local records. Digital tracking helps:",
        ],
        bullets: [
          "Maintain beneficiary records.",
          "Track due and completed doses.",
          "Reduce missed vaccinations.",
          "Provide digital certificates.",
          "Improve continuity of immunisation services.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "incorrect",
        text: "Correct statement. The platform supports digital vaccination records and QR-based certificates.",
      },
      {
        letter: "B",
        verdict: "incorrect",
        text: "Correct statement as framed in the supplied question. The platform supports ABHA-related digital health integration.",
      },
      {
        letter: "C",
        verdict: "incorrect",
        text: "Correct statement according to the supplied key. The portal supports access in 11 regional languages.",
      },
      {
        letter: "D",
        verdict: "correct",
        text: "Correct answer. None of the three statements is incorrect.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related facts",
        tables: [
          {
            headers: ["Programme / platform", "Purpose"],
            rows: [
              ["U-WIN", "Vaccination records for pregnant women and children"],
              ["CoWIN", "COVID-19 vaccination management"],
              ["ABHA", "Ayushman Bharat Health Account"],
              ["Ayushman Bharat PM-JAY", "Financial protection for eligible hospitalisation"],
              ["Ayushman Arogya Mandir", "Comprehensive primary healthcare"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "U-WIN is primarily associated with:",
      options: [
        { letter: "A", text: "Digital land records" },
        { letter: "B", text: "Routine immunisation" },
        { letter: "C", text: "Crop insurance" },
        { letter: "D", text: "School examination management" },
      ],
      correctLetter: "B",
      explanation: "U-WIN digitises routine immunisation records for pregnant women and children.",
    },
    quickRevTopic: "U-WIN",
  },
  {
    number: 16,
    title: "NATIONAL URBAN INNOVATION STACK",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which organisation jointly developed the National Urban Innovation Stack (NUIS) Digital Blueprint with the Ministry of Housing and Urban Affairs (MoHUA)?",
    options: [
      { letter: "A", text: "Ministry of Electronics and IT" },
      { letter: "B", text: "National Institute of Urban Affairs (NIUA)" },
      { letter: "C", text: "NITI Aayog" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) National Institute of Urban Affairs (NIUA)",
    conceptSections: [
      {
        heading: "Concept: What is an urban innovation stack?",
        paragraphs: ["Cities require digital systems for:"],
        bullets: [
          "Urban planning.",
          "Public transport.",
          "Water and sanitation.",
          "Property and municipal services.",
          "Citizen grievance redressal.",
          "Urban data management.",
        ],
      },
      {
        paragraphs: [
          "A digital blueprint helps cities develop interoperable systems rather than maintaining isolated databases and software.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Ministry of Electronics and IT",
        verdict: "incorrect",
        text: "It is important for India's digital ecosystem but is not the keyed organisation.",
      },
      {
        letter: "B",
        label: "NIUA",
        verdict: "correct",
        text: "The National Institute of Urban Affairs worked with MoHUA on the digital blueprint.",
      },
      {
        letter: "C",
        label: "NITI Aayog",
        verdict: "incorrect",
        text: "It is a policy think tank, not the named partner in this question.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "The answer key identifies NIUA.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related facts",
        tables: [
          {
            headers: ["Organisation", "Main role"],
            rows: [
              ["MoHUA", "Urban development policy and programmes"],
              ["NIUA", "Urban research, capacity building and innovation"],
              ["NITI Aayog", "Policy think tank"],
              ["MeitY", "Digital technology and electronics policy"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "NIUA is primarily associated with which field?",
      options: [
        { letter: "A", text: "Urban affairs" },
        { letter: "B", text: "Space research" },
        { letter: "C", text: "Atomic energy" },
        { letter: "D", text: "Banking regulation" },
      ],
      correctLetter: "A",
      explanation: "The National Institute of Urban Affairs works on urban affairs.",
    },
    quickRevTopic: "NUIS",
  },
  {
    number: 17,
    title: "BHARATMALA PARIYOJANA",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which state had the highest constructed road length under Bharatmala Pariyojana as of 31 October 2024?",
    options: [
      { letter: "A", text: "Rajasthan" },
      { letter: "B", text: "Uttar Pradesh" },
      { letter: "C", text: "Maharashtra" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Rajasthan",
    conceptSections: [
      {
        heading: "What is Bharatmala Pariyojana?",
        paragraphs: [
          "Bharatmala Pariyojana is a centrally sponsored highway development programme designed to improve freight and passenger movement through better road connectivity.",
          "Its major components include:",
        ],
        bullets: [
          "Economic corridors.",
          "Inter-corridor and feeder routes.",
          "National corridor efficiency improvements.",
          "Border and international connectivity roads.",
          "Coastal and port connectivity roads.",
          "Expressways.",
        ],
      },
      {
        heading: "Why was it needed?",
        paragraphs: [
          "India's logistics costs and transport delays are influenced by fragmented road networks, congestion and weak connectivity between production centres, markets and ports.",
          "Bharatmala aims to improve logistics efficiency and national connectivity.",
        ],
        tables: [
          {
            caption: "Data point",
            headers: ["State", "Constructed length up to 31 October 2024"],
            rows: [
              ["Rajasthan", "2,241 km"],
              ["Uttar Pradesh", "1,854 km"],
              ["Maharashtra", "1,837 km"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Rajasthan",
        verdict: "correct",
        text: "Parliamentary data as of 31 October 2024 recorded the highest constructed length here.",
      },
      {
        letter: "B",
        label: "Uttar Pradesh",
        verdict: "incorrect",
        text: "It had a high constructed length but was below Rajasthan in the cited data.",
      },
      {
        letter: "C",
        label: "Maharashtra",
        verdict: "incorrect",
        text: "It was also below Rajasthan in the cited data.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Rajasthan alone had the highest length.",
      },
    ],
    probableMcq: {
      question: "Bharatmala Pariyojana is primarily related to:",
      options: [
        { letter: "A", text: "National highway development" },
        { letter: "B", text: "Rural housing" },
        { letter: "C", text: "River interlinking" },
        { letter: "D", text: "Urban metro rail" },
      ],
      correctLetter: "A",
      explanation: "Bharatmala Pariyojana is a highway development programme.",
    },
    quickRevTopic: "Bharatmala",
  },
  {
    number: 18,
    title: "KISAN RIN PORTAL",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Before the launch of Kisan Rin Portal (KRP), farmers used to submit manual claims under the Interest Subvention and Prompt Repayment Incentive schemes to which of the following institutions?",
    options: [
      { letter: "A", text: "Ministry of Agriculture and Farmers Welfare and NABARD" },
      { letter: "B", text: "Reserve Bank of India and NABARD" },
      {
        letter: "C",
        text: "National Payments Corporation of India and Reserve Bank of India",
      },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Reserve Bank of India and NABARD",
    conceptSections: [
      {
        heading: "What is Kisan Rin Portal?",
        paragraphs: [
          "The Kisan Rin Portal is a digital platform designed to improve the administration and monitoring of interest-subvention-related agricultural credit schemes.",
          "It supports better data integration, transparency and tracking of claims.",
        ],
      },
      {
        heading: "Understand the two concepts",
        bullets: [
          "Interest Subvention: Government support that reduces the effective interest burden on eligible agricultural loans.",
          "Prompt Repayment Incentive: Additional benefit for eligible farmers who repay loans on time.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "incorrect",
        text: "The Ministry of Agriculture is involved in policy and scheme implementation, but this is not the pair identified in the answer key.",
      },
      {
        letter: "B",
        verdict: "correct",
        text: "RBI and NABARD were the institutions associated with the earlier manual claims process described in the question.",
      },
      {
        letter: "C",
        verdict: "incorrect",
        text: "NPCI is associated with payment infrastructure; it is not the correct pair here.",
      },
      {
        letter: "D",
        verdict: "incorrect",
        text: "The answer key identifies B alone.",
      },
    ],
    relatedFactsSections: [
      {
        heading: "Related facts",
        tables: [
          {
            headers: ["Institution", "Function"],
            rows: [
              ["RBI", "Banking regulation and monetary policy"],
              ["NABARD", "Agriculture and rural development finance"],
              ["NPCI", "Retail payment systems"],
              ["Ministry of Agriculture", "Agricultural policy and schemes"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "NABARD was established in:",
      options: [
        { letter: "A", text: "1969" },
        { letter: "B", text: "1982" },
        { letter: "C", text: "1991" },
        { letter: "D", text: "2005" },
      ],
      correctLetter: "B",
      explanation: "NABARD was established in 1982.",
    },
    quickRevTopic: "Kisan Rin Portal",
  },
  {
    number: 19,
    title: "INDIA'S FOREIGN EXCHANGE RESERVES",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText: "India's foreign exchange reserves:",
    options: [
      {
        letter: "A",
        text: "Increased to around US$640 billion as of the end of December 2024.",
      },
      { letter: "B", text: "Are the largest in the world." },
      {
        letter: "C",
        text: "Decreased caused by a Balance of Payments deficit of around US$24 billion in 2024.",
      },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay:
      "(A) Increased to around US$640 billion as of the end of December 2024",
    conceptSections: [
      {
        heading: "What are foreign exchange reserves?",
        paragraphs: [
          "Foreign exchange reserves are external assets held and managed by the Reserve Bank of India. They help the country:",
        ],
        bullets: [
          "Meet external payment obligations.",
          "Manage excessive exchange-rate volatility.",
          "Maintain confidence in the economy.",
          "Provide a buffer during external shocks.",
          "Support orderly foreign-exchange market functioning.",
        ],
        tables: [
          {
            caption: "Four major components",
            headers: ["Component", "Meaning"],
            rows: [
              ["Foreign Currency Assets", "Foreign-currency-denominated assets"],
              ["Gold", "Monetary gold held by RBI"],
              ["Special Drawing Rights", "Reserve asset created by IMF"],
              ["Reserve Tranche Position", "India's reserve position in the IMF"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "correct",
        text: "Correct according to the question's specified period and answer key. The figure is an approximate historical reserve level, not a current reserve figure.",
      },
      {
        letter: "B",
        verdict: "incorrect",
        text: "India was not the country with the world's largest foreign exchange reserves.",
      },
      {
        letter: "C",
        verdict: "incorrect",
        text: "The stated explanation does not accurately establish the claimed reserve decline.",
      },
      {
        letter: "D",
        verdict: "incorrect",
        text: "Only A is treated as correct.",
      },
    ],
    callouts: [
      {
        type: "CURRENT AFFAIRS UPDATE",
        text: "Foreign exchange reserves fluctuate weekly. Always attach a date to a reserve figure; do not reuse the December 2024 figure as a current 2026 figure.",
      },
    ],
    probableMcq: {
      question: "Which institution manages India's foreign exchange reserves?",
      options: [
        { letter: "A", text: "SEBI" },
        { letter: "B", text: "RBI" },
        { letter: "C", text: "NABARD" },
        { letter: "D", text: "Finance Commission" },
      ],
      correctLetter: "B",
      explanation: "The Reserve Bank of India (RBI) manages India's foreign exchange reserves.",
    },
    quickRevTopic: "Foreign exchange reserves",
  },
  {
    number: 20,
    title: "MULTIDIMENSIONAL POVERTY AND NFHS-5",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "As per NFHS-5 data, which of the following states recorded less than 6% of the population as multidimensionally poor in 2019–20?",
    options: [
      { letter: "A", text: "Jammu and Kashmir" },
      { letter: "B", text: "Himachal Pradesh" },
      { letter: "C", text: "Uttar Pradesh" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Himachal Pradesh (Supplied key)",
    hasCaution: true,
    cautionNote:
      "This question should be checked against the exact NFHS-5-derived state-wise MPI table used by the examiner. The reference period and the distinction between NFHS-5 estimates and NITI Aayog's national MPI estimates matter. Do not replace the supplied key without checking the underlying table.",
    conceptSections: [
      {
        heading: "What is multidimensional poverty?",
        paragraphs: [
          "Poverty is not only lack of income. A household may also experience deprivation in:",
        ],
        bullets: [
          "Nutrition.",
          "Child mortality.",
          "Maternal health.",
          "School attendance.",
          "Years of schooling.",
          "Drinking water.",
          "Sanitation.",
          "Housing.",
          "Electricity.",
          "Cooking fuel.",
          "Assets and financial inclusion.",
        ],
      },
      {
        heading: "NFHS-5",
        paragraphs: [
          "The National Multidimensional Poverty Index uses multiple indicators to assess overlapping deprivation.",
          "The fifth National Family Health Survey was conducted in 2019–21. It provides data on population, health, nutrition and family welfare.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "Jammu and Kashmir",
        verdict: "incorrect",
        text: "Not the keyed answer. The question's answer key does not select this option.",
      },
      {
        letter: "B",
        label: "Himachal Pradesh",
        verdict: "caution",
        text: "Correct according to the supplied key. It is the keyed state below the specified threshold.",
      },
      {
        letter: "C",
        label: "Uttar Pradesh",
        verdict: "incorrect",
        text: "Its multidimensional poverty level was much higher than the stated threshold.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "Not the keyed answer.",
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "This question should be checked against the exact NFHS-5-derived state-wise MPI table used by the examiner. The reference period and the distinction between NFHS-5 estimates and NITI Aayog's national MPI estimates matter. Do not replace the supplied key without checking the underlying table.",
      },
    ],
    probableMcq: {
      question: "NFHS-5 was conducted during which period?",
      options: [
        { letter: "A", text: "2015–16" },
        { letter: "B", text: "2019–21" },
        { letter: "C", text: "2021–23" },
        { letter: "D", text: "2023–24" },
      ],
      correctLetter: "B",
      explanation: "NFHS-5 was conducted during 2019–21.",
    },
    quickRevTopic: "NFHS-5 / MPI",
    quickRevNote: "*",
  },
  {
    number: 21,
    title: "PAT, MISHTI, LiFE AND NCAP",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText: "Match List-I with List-II.",
    listMatch: {
      list1Title: "List-I",
      list1Items: [
        "(a) Perform, Achieve and Trade (PAT) scheme",
        "(b) Mangrove Initiative for Shoreline Habitats & Tangible Incomes (MISHTI)",
        "(c) The Lifestyle for Environment (LiFE) initiative",
        "(d) National Clean Air Programme (NCAP)",
      ],
      list2Title: "List-II",
      list2Items: [
        "1. Introduced in 2012",
        "2. Aims to promote mangrove plantation and conservation",
        "3. Launched in 2019",
        "4. Launched at COP26 in Glasgow in November 2021",
      ],
      promptAfter: "Select the correct answer using the codes given below.",
    },
    options: [
      { letter: "A", text: "2, 1, 4, 3" },
      { letter: "B", text: "3, 4, 1, 2" },
      { letter: "C", text: "1, 2, 4, 3" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) 1, 2, 4, 3",
    conceptSections: [
      {
        heading: "Understand each initiative",
        bullets: [
          "1. PAT Scheme: Perform, Achieve and Trade is an energy-efficiency mechanism under the National Mission for Enhanced Energy Efficiency. It sets energy-consumption targets for designated industrial units and allows trading of energy-saving certificates.",
          "2. MISHTI: Mangrove Initiative for Shoreline Habitats & Tangible Incomes was announced in the Union Budget 2023–24 to promote mangrove plantation along India's coastline and salt-pan lands.",
          "3. LiFE: Lifestyle for Environment promotes environmentally responsible lifestyles and individual behaviour changes. It was launched at COP26 in Glasgow in 2021.",
          "4. NCAP: The National Clean Air Programme was launched in January 2019 to improve air quality in Indian cities.",
        ],
        tables: [
          {
            caption: "Correct matching",
            headers: ["Initiative", "Correct match"],
            rows: [
              ["PAT", "1 — Introduced in 2012"],
              ["MISHTI", "2 — Mangrove conservation and plantation"],
              ["LiFE", "4 — Launched at COP26 in 2021"],
              ["NCAP", "3 — Launched in 2019"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "incorrect",
        text: "The first two matches are reversed.",
      },
      {
        letter: "B",
        verdict: "incorrect",
        text: "It does not correctly match the initiatives.",
      },
      {
        letter: "C",
        verdict: "correct",
        text: "The sequence is 1, 2, 4, 3.",
      },
      { letter: "D", verdict: "incorrect", text: "Only C matches." },
    ],
    probableMcq: {
      question: "The National Clean Air Programme was launched in:",
      options: [
        { letter: "A", text: "2015" },
        { letter: "B", text: "2017" },
        { letter: "C", text: "2019" },
        { letter: "D", text: "2021" },
      ],
      correctLetter: "C",
      explanation: "The National Clean Air Programme (NCAP) was launched in January 2019.",
    },
    quickRevTopic: "PAT, MISHTI, LiFE, NCAP",
  },
  {
    number: 22,
    title: "PERIODIC LABOUR FORCE SURVEY 2023–24",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText: "According to the Annual PLFS 2023–24 report:",
    options: [
      {
        letter: "A",
        text: "There is greater increase in Labour Force Participation Rate (LFPR) of rural females as compared to urban females since 2021–22.",
      },
      {
        letter: "B",
        text: "Among the 36 states and union territories, 90% states have a Workforce Participation Rate below the national average of 43.7%.",
      },
      {
        letter: "C",
        text: "The share of female workers in agriculture has decreased significantly from 2017–18 to 2023–24.",
      },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Greater increase in rural female LFPR since 2021–22",
    diagram: {
      type: "plfs",
      title: "PLFS 2023–24 — Female LFPR Comparison (Aged 15+, Usual Status)",
      caption: "Visual comparison of 2017–18 vs 2023–24 female LFPR percentages.",
    },
    conceptSections: [
      {
        heading: "What is PLFS?",
        paragraphs: [
          "The Periodic Labour Force Survey is conducted by the National Statistical Office (NSO), Ministry of Statistics and Programme Implementation.",
          "It measures employment and unemployment conditions in India.",
        ],
        tables: [
          {
            caption: "Important terms",
            headers: ["Indicator", "Meaning"],
            rows: [
              [
                "LFPR",
                "Percentage of population that is working or seeking/available for work",
              ],
              ["WPR", "Percentage of population that is employed"],
              [
                "Unemployment Rate",
                "Percentage of labour force that is unemployed but seeking/available for work",
              ],
            ],
          },
        ],
      },
      {
        heading: "Important PLFS figures (aged 15+, usual status)",
        tables: [
          {
            headers: ["Indicator", "2017–18", "2023–24"],
            rows: [
              ["Rural female LFPR", "24.6%", "47.6%"],
              ["Urban female LFPR", "20.4%", "28.0%"],
              ["All-India female LFPR", "23.3%", "41.7%"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "correct",
        text: "The increase in rural female LFPR since 2021–22 was greater than the corresponding urban increase.",
      },
      {
        letter: "B",
        verdict: "incorrect",
        text: "The stated 90% figure is not the correct interpretation of the state/UT distribution in the report.",
      },
      {
        letter: "C",
        verdict: "incorrect",
        text: "The share of women workers in agriculture did not show the claimed significant decline over the period.",
      },
      { letter: "D", verdict: "incorrect", text: "Only A is correct." },
    ],
    probableMcq: {
      question: "PLFS is conducted by:",
      options: [
        { letter: "A", text: "RBI" },
        { letter: "B", text: "NSO" },
        { letter: "C", text: "NITI Aayog" },
        { letter: "D", text: "Labour Bureau alone" },
      ],
      correctLetter: "B",
      explanation: "The Periodic Labour Force Survey is conducted by NSO (MoSPI).",
    },
    quickRevTopic: "PLFS 2023–24",
  },
  {
    number: 23,
    title: "SCIENCE, TECHNOLOGY AND INNOVATION POLICY 2020",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which of the following was NOT the outcome of Science, Technology and Innovation Policy 2020?",
    options: [
      { letter: "A", text: "One Nation, One Subscription" },
      { letter: "B", text: "Research and Innovation Excellence Frameworks (RIEF)" },
      { letter: "C", text: "Atal Innovation Mission" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Atal Innovation Mission",
    conceptSections: [
      {
        heading: "What is STI Policy 2020?",
        paragraphs: [
          "The Science, Technology and Innovation Policy 2020 is India's policy framework for strengthening research, innovation and scientific capacity. It focuses on:",
        ],
        bullets: [
          "Strengthening research institutions.",
          "Promoting innovation.",
          "Improving collaboration between academia and industry.",
          "Encouraging open science.",
          "Increasing participation in research.",
          "Improving the country's research ecosystem.",
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        label: "One Nation, One Subscription",
        verdict: "incorrect",
        text: "It is associated with the broader policy direction of expanding access to scholarly research publications.",
      },
      {
        letter: "B",
        label: "RIEF",
        verdict: "incorrect",
        text: "Research and Innovation Excellence Frameworks are associated with the STI policy framework.",
      },
      {
        letter: "C",
        label: "Atal Innovation Mission",
        verdict: "correct",
        text: "It was launched by NITI Aayog in 2016, before the STI Policy 2020.",
      },
      {
        letter: "D",
        label: "More than one",
        verdict: "incorrect",
        text: "C alone is the keyed answer.",
      },
    ],
    probableMcq: {
      question: "Atal Innovation Mission was launched by:",
      options: [
        { letter: "A", text: "RBI" },
        { letter: "B", text: "NITI Aayog" },
        { letter: "C", text: "ISRO" },
        { letter: "D", text: "UGC" },
      ],
      correctLetter: "B",
      explanation: "Atal Innovation Mission was launched by NITI Aayog in 2016.",
    },
    quickRevTopic: "STI Policy",
  },
  {
    number: 24,
    title: "MSME CONTRIBUTION TO GVA",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "The share of Micro, Small and Medium Enterprises in India's Gross Value Added (GVA) has increased from ____ in 2020–21 to ____ in 2022–23.",
    options: [
      { letter: "A", text: "30.3%, 35.6%" },
      { letter: "B", text: "27.3%, 30.1%" },
      { letter: "C", text: "35.1%, 38.2%" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 27.3%, 30.1%",
    conceptSections: [
      {
        heading: "What is GVA?",
        paragraphs: [
          "Gross Value Added measures the value created by producers after subtracting intermediate consumption from the value of output.",
        ],
        formula: "GVA = Value of Output − Intermediate Consumption",
      },
      {
        paragraphs: [
          "GDP at market prices is broadly obtained by adding product taxes and subtracting product subsidies from aggregate GVA.",
        ],
      },
      {
        heading: "MSMEs in India",
        paragraphs: ["MSMEs are important because they:"],
        bullets: [
          "Generate employment.",
          "Support exports.",
          "Promote entrepreneurship.",
          "Strengthen supply chains.",
          "Support regional and rural industrialisation.",
          "Provide ancillary services to large industries.",
        ],
        tables: [
          {
            caption: "Official figures",
            headers: ["Financial year", "MSME share in all-India GDP"],
            rows: [
              ["2020–21", "27.3%"],
              ["2021–22", "29.6%"],
              ["2022–23", "30.1%"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      {
        letter: "A",
        verdict: "incorrect",
        text: "The figures are not the official values for the stated years.",
      },
      {
        letter: "B",
        verdict: "correct",
        text: "27.3% and 30.1% match the published figures.",
      },
      {
        letter: "C",
        verdict: "incorrect",
        text: "These figures are too high.",
      },
      { letter: "D", verdict: "incorrect", text: "Only B is correct." },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "The cited government series labels the measure as MSME GVA as a share of all-India GDP. Preserve that denominator when reproducing the statistic.",
      },
    ],
    probableMcq: {
      question: "Which of the following is a major function of MSMEs in India?",
      options: [
        { letter: "A", text: "Employment generation" },
        { letter: "B", text: "Regional industrial development" },
        { letter: "C", text: "Export contribution" },
        { letter: "D", text: "All of the above" },
      ],
      correctLetter: "D",
      explanation: "MSMEs contribute to employment, regional development and exports.",
    },
    quickRevTopic: "MSME GVA",
  },
  {
    number: 25,
    title: "INDIAN CEMENT INDUSTRY",
    section: "Economy, Environment, Government Schemes and Bihar",
    sectionCode: "B",
    questionText:
      "Which statement(s) is/are correct regarding the Indian cement industry?",
    statements: [
      "1. Around 87% of the industry's concentration is in a few major states including Rajasthan, Andhra Pradesh and Madhya Pradesh.",
      "2. India is the largest producer of cement in the world.",
      "3. Most cement plants in India are located far from raw material sources and near ports to support exports.",
    ],
    options: [
      { letter: "A", text: "1" },
      { letter: "B", text: "2" },
      { letter: "C", text: "1 and 3" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 1",
    conceptSections: [
      {
        heading: "Understand the cement industry",
        paragraphs: [
          "Cement is a basic construction material used in buildings, roads, bridges, dams, rail infrastructure and industrial construction.",
          "The major raw materials include limestone, clay, gypsum and other additives.",
        ],
      },
      {
        heading: "Why are cement plants often located near limestone deposits?",
        paragraphs: [
          "Cement manufacturing is bulky and energy-intensive. Limestone is a major raw material, so locating plants near limestone sources reduces transportation costs.",
        ],
        tables: [
          {
            caption: "Statement analysis",
            headers: ["Statement", "Evaluation", "Explanation"],
            rows: [
              [
                "1",
                "Correct",
                "Cement capacity is concentrated in major producing states, including those mentioned.",
              ],
              [
                "2",
                "Incorrect",
                "India is the world's second-largest cement producer, after China.",
              ],
              [
                "3",
                "Incorrect",
                "Plants are generally located close to limestone and other raw material sources, not far away from them.",
              ],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "1", verdict: "correct", text: "Only statement 1 is correct." },
      { letter: "B", label: "2", verdict: "incorrect", text: "India is not the largest producer." },
      { letter: "C", label: "1 and 3", verdict: "incorrect", text: "Statement 3 is false." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only statement 1 is correct." },
    ],
    probableMcq: {
      question: "India is generally ranked as the world's:",
      options: [
        { letter: "A", text: "First-largest cement producer" },
        { letter: "B", text: "Second-largest cement producer" },
        { letter: "C", text: "Third-largest cement producer" },
        { letter: "D", text: "Fifth-largest cement producer" },
      ],
      correctLetter: "B",
      explanation: "India is the world's second-largest cement producer, after China.",
    },
    quickRevTopic: "Cement industry",
  },
]
