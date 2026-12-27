import type { SolvedQuestion } from "./types"

export const BPSC_71ST_Q126_150: SolvedQuestion[] = [
  // ─── SECTION K — MENTAL ABILITY AND REASONING ───
  {
    number: 126,
    title: "ODD ONE OUT — STETHOSCOPE",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "In the following question, out of four words given below, three are alike in some manner and fourth word is different. Find the different one.",
    options: [
      { letter: "A", text: "Telescope" },
      { letter: "B", text: "Microscope" },
      { letter: "C", text: "Stethoscope" },
      { letter: "D", text: "Periscope" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Stethoscope",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Telescope, microscope and periscope are optical instruments. They use light and optical components to help observe objects.",
          "A stethoscope is used to listen to sounds inside the human body.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Telescope", verdict: "incorrect", text: "Used to observe distant objects." },
      { letter: "B", label: "Microscope", verdict: "incorrect", text: "Used to observe very small objects." },
      { letter: "C", label: "Stethoscope", verdict: "correct", text: "Used for listening to internal body sounds (acoustic, not optical)." },
      { letter: "D", label: "Periscope", verdict: "incorrect", text: "Used to observe objects from a concealed or obstructed position." },
    ],
    callouts: [
      { type: "REMEMBER", text: "Reasoning Pattern: Classification / Odd One Out." },
    ],
    quickRevTopic: "Odd One Out",
  },
  {
    number: 127,
    title: "CODING–DECODING — SPRING → UNUFRC",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "SPRING is written in a code as UNUFRC. How will the word MOBILE be mentioned in that code language?",
    options: [
      { letter: "A", text: "OMPGNC" },
      { letter: "B", text: "OMEFPA" },
      { letter: "C", text: "MPQSUL" },
      { letter: "D", text: "SEGRFT" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) OMEFPA",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        paragraphs: ["Compare each original letter with its coded letter."],
        formula: "Pattern: +2, −2, +3, −3, +4, −4",
        tables: [
          {
            caption: "SPRING → UNUFRC",
            headers: ["Original", "Code", "Shift"],
            rows: [
              ["S", "U", "+2"],
              ["P", "N", "−2"],
              ["R", "U", "+3"],
              ["I", "F", "−3"],
              ["N", "R", "+4"],
              ["G", "C", "−4"],
            ],
          },
          {
            caption: "Apply to MOBILE",
            headers: ["Letter", "Shift", "Coded letter"],
            rows: [
              ["M", "+2", "O"],
              ["O", "−2", "M"],
              ["B", "+3", "E"],
              ["I", "−3", "F"],
              ["L", "+4", "P"],
              ["E", "−4", "A"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "OMPGNC", verdict: "incorrect", text: "Does not follow the alternating shift pattern." },
      { letter: "B", label: "OMEFPA", verdict: "correct", text: "Exact match following +2, −2, +3, −3, +4, −4." },
      { letter: "C", label: "MPQSUL", verdict: "incorrect", text: "Does not follow the pattern." },
      { letter: "D", label: "SEGRFT", verdict: "incorrect", text: "Does not follow the pattern." },
    ],
    callouts: [
      { type: "REMEMBER", text: "Reasoning Pattern: Alternating alphabet shifts." },
    ],
    quickRevTopic: "Coding–Decoding",
  },
  {
    number: 128,
    title: "BLOOD RELATIONS — MUKESH & RITA",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      'Mukesh said to his friend, "Rita is the mother of my son\'s wife’s daughter". How is Mukesh related to Rita?',
    options: [
      { letter: "A", text: "Son-in-law" },
      { letter: "B", text: "Father" },
      { letter: "C", text: "Son" },
      { letter: "D", text: "Father-in-law" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Father-in-law",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        numbered: [
          "Mukesh has a son.",
          "The son's wife is Mukesh's daughter-in-law.",
          "The daughter of the son's wife is the granddaughter of Mukesh.",
          "Rita is the mother of that granddaughter.",
          "Therefore, Rita is the wife of Mukesh's son.",
        ],
        flowSteps: [
          "Mukesh",
          "Mukesh's Son",
          "Son's Wife = Rita (Mother of Granddaughter)",
          "⇒ Mukesh is Rita's Father-in-law",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Son-in-law", verdict: "incorrect", text: "Mukesh is not Rita's daughter's husband." },
      { letter: "B", label: "Father", verdict: "incorrect", text: "Mukesh is not Rita's biological father." },
      { letter: "C", label: "Son", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", label: "Father-in-law", verdict: "correct", text: "Rita is Mukesh's son's wife, so Mukesh is her father-in-law." },
    ],
    quickRevTopic: "Blood Relations",
  },
  {
    number: 129,
    title: "DIRECTION SENSE — RAM'S TURNS",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "Ram goes North, turns right, then goes right again and then goes to left. In which direction Ram is now?",
    options: [
      { letter: "A", text: "SOUTH" },
      { letter: "B", text: "EAST" },
      { letter: "C", text: "NORTH" },
      { letter: "D", text: "WEST" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) EAST",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        flowSteps: ["North (Initial)", "Turn Right → East", "Turn Right → South", "Turn Left → East"],
        tables: [
          {
            headers: ["Movement", "Direction faced"],
            rows: [
              ["Initial", "North"],
              ["First right", "East"],
              ["Second right", "South"],
              ["Left from South", "East"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "South", verdict: "incorrect", text: "This is the direction after the second right turn." },
      { letter: "B", label: "East", verdict: "correct", text: "Final direction after turning left from South is East." },
      { letter: "C", label: "North", verdict: "incorrect", text: "Initial direction only." },
      { letter: "D", label: "West", verdict: "incorrect", text: "Incorrect." },
    ],
    quickRevTopic: "Direction Sense",
  },
  {
    number: 130,
    title: "ALPHABETICAL ORDER OF NAMES",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "Writing in Alphabetical order, which name of the following will appear in the last?",
    options: [
      { letter: "A", text: "Mohinder" },
      { letter: "B", text: "Mahinder" },
      { letter: "C", text: "Mohender" },
      { letter: "D", text: "Mahendra" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Mohinder",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        numbered: ["Mahendra", "Mahinder", "Mohender", "Mohinder"],
        paragraphs: [
          "Names beginning with \"Ma\" come before names beginning with \"Mo\".",
          "Between Mohender and Mohinder, compare the letters after \"Moh\": Mohender has 'e' and Mohinder has 'i'. Since 'i' comes after 'e', Mohinder appears last.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Mohinder", verdict: "correct", text: "Appears last alphabetically." },
      { letter: "B", label: "Mahinder", verdict: "incorrect", text: "Comes before the \"Mo\" names." },
      { letter: "C", label: "Mohender", verdict: "incorrect", text: "Comes before Mohinder." },
      { letter: "D", label: "Mahendra", verdict: "incorrect", text: "Comes before Mahinder and the \"Mo\" names." },
    ],
    quickRevTopic: "Alphabetical Order",
  },
  {
    number: 131,
    title: "RANKING — NITIN & JOGINDER",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "Nitin is 7 ranks ahead of Joginder in a class of 39. If Joginder's rank is 17th from the last, what is Nitin's rank from the beginning?",
    options: [
      { letter: "A", text: "15th" },
      { letter: "B", text: "17th" },
      { letter: "C", text: "18th" },
      { letter: "D", text: "16th" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 16th",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        formula: "Joginder from start = 39 − 17 + 1 = 23rd  ⇒  Nitin = 23 − 7 = 16th",
        paragraphs: [
          "Total students = 39. Joginder's rank from the last = 17.",
          "Using Rank from beginning + Rank from end − 1 = Total students, Joginder is 23rd from the beginning. Nitin is 7 ranks ahead: 23 − 7 = 16th.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "15th", verdict: "incorrect", text: "One rank ahead of the calculated position." },
      { letter: "B", label: "17th", verdict: "incorrect", text: "Incorrect." },
      { letter: "C", label: "18th", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", label: "16th", verdict: "correct", text: "Nitin's rank from the beginning is 16th." },
    ],
    quickRevTopic: "Ranking",
  },
  {
    number: 132,
    title: "MATHEMATICAL SYMBOL SUBSTITUTION",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "If + means ×, × means -, ÷ means + and – means ÷, then 175 – 25 ÷ 5 + 20 × 3 + 10 equals:",
    options: [
      { letter: "A", text: "87" },
      { letter: "B", text: "77" },
      { letter: "C", text: "140" },
      { letter: "D", text: "70" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) 77",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        bullets: ["+ means ×", "× means −", "÷ means +", "− means ÷"],
        formula: "175 ÷ 25 + 5 × 20 − 3 × 10  =  7 + 100 − 30  =  77",
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "87", verdict: "incorrect", text: "Incorrect calculation." },
      { letter: "B", label: "77", verdict: "correct", text: "Applying BODMAS after sign replacement gives 77." },
      { letter: "C", label: "140", verdict: "incorrect", text: "Incorrect application of the symbol replacement." },
      { letter: "D", label: "70", verdict: "incorrect", text: "Incorrect calculation." },
    ],
    quickRevTopic: "Symbol Substitution",
  },
  {
    number: 133,
    title: "AGES PROBLEM — SEEMA & LAXMI",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "Rahul is 3 times as old as Seema. Laxmi was twice as old as Rahul four years ago. In four year's time, Rahul will be 31. What are the present ages of Seema and Laxmi?",
    options: [
      { letter: "A", text: "9, 52" },
      { letter: "B", text: "10, 50" },
      { letter: "C", text: "9, 45" },
      { letter: "D", text: "9, 50" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 9, 50",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        numbered: [
          "Rahul's age after 4 years = 31 ⇒ Present Rahul = 31 − 4 = 27 years.",
          "Rahul = 3 × Seema ⇒ Present Seema = 27 ÷ 3 = 9 years.",
          "4 years ago Rahul was 27 − 4 = 23 years.",
          "Laxmi 4 years ago = 2 × 23 = 46 years.",
          "Present Laxmi = 46 + 4 = 50 years.",
        ],
        formula: "Seema = 9 years   |   Laxmi = 50 years",
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "9, 52", verdict: "incorrect", text: "Seema is correct, Laxmi's age is incorrect." },
      { letter: "B", label: "10, 50", verdict: "incorrect", text: "Laxmi is correct, Seema's age is incorrect." },
      { letter: "C", label: "9, 45", verdict: "incorrect", text: "Seema is correct, Laxmi's age is incorrect." },
      { letter: "D", label: "9, 50", verdict: "correct", text: "Matches both calculated ages." },
    ],
    quickRevTopic: "Ages Problem",
  },
  {
    number: 134,
    title: "MISSING NUMBER IN GRID",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText: "Find the missing number in the grid:",
    options: [
      { letter: "A", text: "35" },
      { letter: "B", text: "30" },
      { letter: "C", text: "20" },
      { letter: "D", text: "25" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 35",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        tables: [
          {
            caption: "Given Grid",
            headers: ["Col 1", "Col 2 (Middle)", "Col 3"],
            rows: [
              ["28", "20", "7"],
              ["84", "?", "12"],
              ["45", "25", "9"],
            ],
          },
        ],
        formula: "Middle = (First × 5) ÷ Third   ⇒   84 × 5 ÷ 12 = 420 ÷ 12 = 35",
        bullets: [
          "Row 1: 28 × 5 ÷ 7 = 20",
          "Row 2: 84 × 5 ÷ 12 = 35",
          "Row 3: 45 × 5 ÷ 9 = 25",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "35", verdict: "correct", text: "Satisfies the row formula." },
      { letter: "B", label: "30", verdict: "incorrect", text: "Does not satisfy the row pattern." },
      { letter: "C", label: "20", verdict: "incorrect", text: "Repeats the first row's middle value but does not satisfy the formula." },
      { letter: "D", label: "25", verdict: "incorrect", text: "Repeats the third row's middle value but does not satisfy the formula." },
    ],
    quickRevTopic: "Missing Number Grid",
  },
  {
    number: 135,
    title: "SYMBOL CODING — RAIN / MORE → REMAIN",
    section: "Mental Ability and Reasoning",
    sectionCode: "K",
    questionText:
      "RAIN is written in a code as 8$%6 and MORE is mentioned as 7#8@. How will REMAIN be mentioned in code language?",
    options: [
      { letter: "A", text: "%7@%6#" },
      { letter: "B", text: "@$86%7" },
      { letter: "C", text: "86@$#7" },
      { letter: "D", text: "8@7$%6" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) 8@7$%6",
    conceptSections: [
      {
        heading: "Step-by-Step Explanation",
        tables: [
          {
            caption: "Letter-to-Symbol Mapping",
            headers: ["Letter", "R", "A", "I", "N", "M", "O", "E"],
            rows: [["Code", "8", "$", "%", "6", "7", "#", "@"]],
          },
        ],
        formula: "R(8) · E(@) · M(7) · A($) · I(%) · N(6)   ⇒   REMAIN = 8@7$%6",
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Incorrect sequence." },
      { letter: "B", verdict: "incorrect", text: "Incorrect sequence." },
      { letter: "C", verdict: "incorrect", text: "Incorrect sequence." },
      { letter: "D", verdict: "correct", text: "Matches direct letter-to-symbol substitution: 8@7$%6." },
    ],
    quickRevTopic: "Symbol Coding",
  },

  // ─── SECTION L — CURRENT AFFAIRS AND BIHAR SPECIAL ───
  {
    number: 136,
    title: "38TH NATIONAL JUNIOR ATHLETICS CHAMPIONSHIP — DELETED BY BPSC",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText:
      "Deleted by BPSC. (Concerned the number of bronze medals won by Bihar's players at the 38th National Junior Athletics Championship 2025.)",
    options: [],
    correctAnswer: "DELETED",
    correctAnswerDisplay: "DELETED BY BPSC — NOT EVALUATED",
    isDeleted: true,
    conceptSections: [
      {
        heading: "Official Answer-Key Status",
        paragraphs: [
          "BPSC deleted this question because the cited championship had not been held in 2025; the last edition referred to in the Commission's explanation was in 2023.",
        ],
      },
    ],
    optionAnalysis: [],
    callouts: [
      {
        type: "DELETED BY BPSC",
        text: "DELETED — No marks should be assigned. Exam Strategy: Do not memorise an answer from an unofficial coaching key for this deleted question.",
      },
    ],
    quickRevTopic: "Athletics 2025 (Deleted)",
  },
  {
    number: 137,
    title: "KOSI–MECHI LINK PROJECT",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "Which districts in Bihar will benefit from the Kosi-Mechi Link Project?",
    options: [
      { letter: "A", text: "Patna, Nalanda, Gaya, Siwan" },
      { letter: "B", text: "Darbhanga, Muzaffarpur, Sitamarhi, Begusarai" },
      { letter: "C", text: "Araria, Purnea, Kishanganj, Katihar" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Araria, Purnea, Kishanganj, Katihar",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "The Kosi-Mechi Link Project is an intra-state river-linking project in Bihar. Its purpose is to transfer surplus water from the Kosi basin towards the Mahananda basin.",
          "The project is intended to improve irrigation and reduce water imbalance in the region, providing irrigation benefits to approximately 2.1 lakh hectares.",
        ],
        numbered: ["Araria", "Purnea", "Kishanganj", "Katihar"],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "These districts are not the listed beneficiaries of this project." },
      { letter: "B", verdict: "incorrect", text: "These districts are not the listed beneficiaries." },
      { letter: "C", verdict: "correct", text: "All four are the identified beneficiary districts." },
      { letter: "D", verdict: "incorrect", text: "Only option C is correct." },
    ],
    callouts: [
      {
        type: "IMPORTANT FOR BPSC",
        text: "Bihar Geography Link: Understand the Kosi and Mahananda river basins, flood patterns in north-eastern Bihar and irrigation infrastructure.",
      },
    ],
    quickRevTopic: "Kosi–Mechi Link Project",
  },
  {
    number: 138,
    title: "CLASSICAL LANGUAGES OF INDIA (11 LANGUAGES)",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "Which Indian languages are accorded the status of Classical Language?",
    options: [
      { letter: "A", text: "Telugu" },
      { letter: "B", text: "Marathi" },
      { letter: "C", text: "Bengali" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "India recognises certain languages as Classical Languages based on their historical antiquity, literary tradition and independent literary heritage.",
          "Telugu received Classical Language status in 2008. In October 2024, the Union Cabinet approved Classical Language status for five more languages: Marathi, Pali, Prakrit, Assamese and Bengali — bringing the total to eleven.",
        ],
        tables: [
          {
            caption: "All 11 Classical Languages",
            headers: ["Language", "Recognition year"],
            rows: [
              ["Tamil", "2004"],
              ["Sanskrit", "2005"],
              ["Telugu", "2008"],
              ["Kannada", "2008"],
              ["Malayalam", "2013"],
              ["Odia", "2014"],
              ["Marathi", "2024"],
              ["Pali", "2024"],
              ["Prakrit", "2024"],
              ["Assamese", "2024"],
              ["Bengali", "2024"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Telugu", verdict: "correct", text: "Recognised in 2008." },
      { letter: "B", label: "Marathi", verdict: "correct", text: "Recognised in October 2024." },
      { letter: "C", label: "Bengali", verdict: "correct", text: "Recognised in October 2024." },
      { letter: "D", label: "More than one of the above", verdict: "correct", text: "All three named languages have Classical Language status." },
    ],
    callouts: [
      {
        type: "REMEMBER",
        text: "BPSC Tip: Memorise the five languages added in October 2024 as a group — Marathi, Pali, Prakrit, Assamese and Bengali.",
      },
    ],
    quickRevTopic: "Classical Languages",
  },
  {
    number: 139,
    title: "NAGI BIRD SANCTUARY — IBA RECOGNITION",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText:
      "Which organisation recognized the Nagi bird sanctuary Site as an Important Bird and Biodiversity Area (IBA)?",
    options: [
      { letter: "A", text: "UNESCO" },
      { letter: "B", text: "World Wildlife Fund" },
      { letter: "C", text: "Bird Life International" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Bird Life International",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Important Bird and Biodiversity Areas (IBAs) are identified by BirdLife International.",
          "Nagi Bird Sanctuary is located in Jamui district of Bihar. Nagi and Nakti Bird Sanctuaries were recognised as Ramsar sites in June 2024.",
        ],
        tables: [
          {
            caption: "Bihar Ramsar Sites: Important Revision",
            headers: ["Ramsar site", "District"],
            rows: [
              ["Nagi Bird Sanctuary", "Jamui"],
              ["Nakti Bird Sanctuary", "Jamui"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "UNESCO", verdict: "incorrect", text: "Works in heritage and education, not the organisation that identifies IBAs." },
      { letter: "B", label: "World Wildlife Fund", verdict: "incorrect", text: "Works in wildlife conservation but is not the correct IBA identification organisation." },
      { letter: "C", label: "BirdLife International", verdict: "correct", text: "Identifies Important Bird and Biodiversity Areas (IBAs)." },
      { letter: "D", verdict: "incorrect", text: "Only option C is correct." },
    ],
    quickRevTopic: "Nagi Bird Sanctuary",
  },
  {
    number: 140,
    title: "NATIONAL PANCHAYATI RAJ DAY 2025",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "Where was the National Panchayati Raj Day 2025 event organised?",
    options: [
      { letter: "A", text: "Patna" },
      { letter: "B", text: "Madhubani" },
      { letter: "C", text: "Gaya" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Madhubani",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "National Panchayati Raj Day is observed on 24 April every year. The date commemorates the implementation of the 73rd Constitutional Amendment Act, 1992 (effective 24 April 1993).",
          "The 2025 national event was organised at Lohna Uttar Gram Panchayat in Jhanjharpur, Madhubani district, Bihar.",
        ],
        tables: [
          {
            caption: "Constitutional Revision",
            headers: ["Article", "Subject"],
            rows: [
              ["Article 243", "Definitions"],
              ["Article 243B", "Constitution of Panchayats"],
              ["Article 243D", "Reservation of seats"],
              ["Article 243G", "Powers and responsibilities"],
              ["Article 243K", "State Election Commission"],
              ["Article 243I", "State Finance Commission"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Patna", verdict: "incorrect", text: "Incorrect." },
      { letter: "B", label: "Madhubani", verdict: "correct", text: "Held at Lohna Uttar Gram Panchayat, Jhanjharpur, Madhubani district." },
      { letter: "C", label: "Gaya", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", verdict: "incorrect", text: "Only Madhubani is correct." },
    ],
    callouts: [
      { type: "REMEMBER", text: "73rd Amendment = Panchayati Raj; 74th Amendment = Municipalities." },
    ],
    quickRevTopic: "Panchayati Raj Day 2025",
  },
  {
    number: 141,
    title: "NASA LUNAR TRAILBLAZER MISSION",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "What is the primary objective of the Lunar Trailblazer mission?",
    options: [
      { letter: "A", text: "To detect and map water on the Moon's surface" },
      { letter: "B", text: "To create a 3D model of the entire Moon" },
      { letter: "C", text: "To test new lunar rovers" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) To detect and map water on the Moon's surface",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Lunar Trailblazer was a NASA small satellite mission designed to study water on the Moon. Its objectives included mapping the distribution and form of lunar water and understanding how water changes across the lunar surface.",
          "It was launched in February 2025. Contact was lost soon after launch, and the mission was subsequently ended.",
        ],
        tables: [
          {
            caption: "Important Lunar Missions",
            headers: ["Mission", "Organisation/country", "Main purpose"],
            rows: [
              ["Chandrayaan-1", "ISRO", "Lunar exploration; evidence of water molecules"],
              ["Chandrayaan-2", "ISRO", "Orbiter, lander and rover mission"],
              ["Chandrayaan-3", "ISRO", "Successful soft landing"],
              ["Lunar Trailblazer", "NASA", "Mapping lunar water"],
              ["Artemis programme", "NASA-led international programme", "Human exploration of the Moon"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "correct", text: "Mapping lunar water was the mission's primary scientific objective." },
      { letter: "B", verdict: "incorrect", text: "It was not designed to create a complete 3D model of the Moon." },
      { letter: "C", verdict: "incorrect", text: "It was not a lunar rover-testing mission." },
      { letter: "D", verdict: "incorrect", text: "Only A is correct." },
    ],
    quickRevTopic: "Lunar Trailblazer",
  },
  {
    number: 142,
    title: "AFRIKANERS",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "Afrikaners indicate the people:",
    options: [
      { letter: "A", text: "Of Indo-African descent in the U.S." },
      { letter: "B", text: "Indigenous tribal communities in Africa" },
      { letter: "C", text: "The white minority group in South Africa" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) The white minority group in South Africa",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Afrikaners are an ethnic group in South Africa, descended mainly from Dutch settlers and also influenced by French Huguenot and German settlers.",
          "They traditionally speak Afrikaans, a language developed from Dutch (one of South Africa's official languages).",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Afrikaners are not an Indo-African group in the United States." },
      { letter: "B", verdict: "incorrect", text: "They are not indigenous tribal communities." },
      { letter: "C", verdict: "correct", text: "This is the expected examination description." },
      { letter: "D", verdict: "incorrect", text: "C is the only correct option." },
    ],
    quickRevTopic: "Afrikaners",
  },
  {
    number: 143,
    title: "RAJON KI BAOLI CONSERVATION",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText:
      "What is the name of the 16th-century stepwell that the Archaeological Survey of India recently conserved in collaboration with the World Monuments Fund India?",
    options: [
      { letter: "A", text: "Agrasen ki Baoli" },
      { letter: "B", text: "Rajon ki Baoli" },
      { letter: "C", text: "Chauki Bavdi" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Rajon ki Baoli",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Rajon ki Baoli is a historic stepwell situated in Mehrauli Archaeological Park, Delhi. It belongs to the Lodi-era architectural tradition and is generally dated to around 1506.",
          "The Archaeological Survey of India worked with World Monuments Fund India and the TCS Foundation on its conservation.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Agrasen ki Baoli", verdict: "incorrect", text: "A famous historic stepwell in Delhi, but not the one referred to in this conservation question." },
      { letter: "B", label: "Rajon ki Baoli", verdict: "correct", text: "Conserved by ASI, World Monuments Fund India and TCS Foundation." },
      { letter: "C", label: "Chauki Bavdi", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", verdict: "incorrect", text: "Only B is correct." },
    ],
    quickRevTopic: "Rajon ki Baoli",
  },
  {
    number: 144,
    title: "DR B. R. AMBEDKAR DAY IN NEW YORK CITY",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText:
      "What is the name of the city mayor who proclaimed April 14, 2025, as 'Dr B. R. Ambedkar Day' in New York City?",
    options: [
      { letter: "A", text: "Bill de Blasio" },
      { letter: "B", text: "Eric Adams" },
      { letter: "C", text: "Sadiq Khan" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Eric Adams",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "14 April is the birth anniversary of Dr B. R. Ambedkar. In 2025, New York City Mayor Eric Adams proclaimed 14 April as Dr B. R. Ambedkar Day (marking Ambedkar's 134th birth anniversary).",
        ],
        tables: [
          {
            caption: "Ambedkar Revision",
            headers: ["Fact", "Detail"],
            rows: [
              ["Born", "14 April 1891"],
              ["Birthplace", "Mhow, Madhya Pradesh"],
              ["Chairman", "Drafting Committee of the Constituent Assembly"],
              ["Major work", "Annihilation of Caste"],
              ["First Law Minister", "Independent India"],
              ["Death", "6 December 1956"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Bill de Blasio", verdict: "incorrect", text: "Former Mayor of New York City, not associated with this 2025 proclamation." },
      { letter: "B", label: "Eric Adams", verdict: "correct", text: "Proclaimed 14 April 2025 as Dr B. R. Ambedkar Day in NYC." },
      { letter: "C", label: "Sadiq Khan", verdict: "incorrect", text: "Mayor of London, not New York City." },
      { letter: "D", verdict: "incorrect", text: "Only B is correct." },
    ],
    quickRevTopic: "Ambedkar Day NYC",
  },
  {
    number: 145,
    title: "EUROVISION PERMANENT SLOGAN",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "What is the permanent slogan for the Eurovision Song Contest?",
    options: [
      { letter: "A", text: "Music unites us" },
      { letter: "B", text: "Together in Song" },
      { letter: "C", text: "United By Music" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) United By Music",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Eurovision is an international song competition organised by the European Broadcasting Union. The slogan United By Music was first used for the 2023 Eurovision Song Contest and was adopted as the permanent slogan from 2024.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Music unites us", verdict: "incorrect", text: "Incorrect wording." },
      { letter: "B", label: "Together in Song", verdict: "incorrect", text: "Incorrect." },
      { letter: "C", label: "United By Music", verdict: "correct", text: "Permanent Eurovision slogan adopted from 2024." },
      { letter: "D", verdict: "incorrect", text: "Only C is correct." },
    ],
    quickRevTopic: "Eurovision Slogan",
  },
  {
    number: 146,
    title: "ISRO GSLV-F15 MISSION (100TH LAUNCH)",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "What is true of the GSLV-F15 mission by ISRO?",
    options: [
      { letter: "A", text: "It carried the NVS-02 satellite" },
      { letter: "B", text: "It marked ISRO'S 101st launch from Sriharikota" },
      { letter: "C", text: "It marked ISRO's 100th launch from Sriharikota" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "GSLV-F15 was launched on 29 January 2025 from the Satish Dhawan Space Centre, Sriharikota. It carried the NVS-02 navigation satellite and marked ISRO's 100th launch from Sriharikota. Therefore, statements A and C are correct.",
        ],
        tables: [
          {
            caption: "ISRO Revision",
            headers: ["Mission", "Important fact"],
            rows: [
              ["GSLV-F15", "Carried NVS-02"],
              ["NVS-02", "Navigation satellite"],
              ["NavIC", "India's regional navigation satellite system"],
              ["Launch date", "29 January 2025"],
              ["Launch site", "Sriharikota"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "NVS-02", verdict: "correct", text: "The satellite was carried by GSLV-F15." },
      { letter: "B", label: "101st launch", verdict: "incorrect", text: "It was the 100th launch from Sriharikota." },
      { letter: "C", label: "100th launch", verdict: "correct", text: "Marked ISRO's 100th launch from Sriharikota." },
      { letter: "D", label: "More than one of the above", verdict: "correct", text: "Both A and C are true." },
    ],
    quickRevTopic: "GSLV-F15 / NVS-02",
  },
  {
    number: 147,
    title: "18TH G20 SUMMIT (NEW DELHI 2023)",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "What is true of the 18th G20 Summit?",
    options: [
      { letter: "A", text: "It was held in Rio de Janeiro" },
      { letter: "B", text: "Its theme was 'Building a Just World and a Sustainable Planet'" },
      { letter: "C", text: "The Rio de Janeiro Declaration emphasised the taxation of billionaires" },
      { letter: "D", text: "None of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) None of the above",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "The 18th G20 Summit was held in New Delhi, India, in September 2023 with the theme \"One Earth, One Family, One Future.\"",
          "The Rio de Janeiro Summit was the 19th G20 Summit, held in 2024. The statements in the question refer to the 19th summit, not the 18th.",
        ],
        tables: [
          {
            caption: "G20 Summit Timeline",
            headers: ["Summit", "Host city", "Year"],
            rows: [
              ["18th", "New Delhi, India", "2023"],
              ["19th", "Rio de Janeiro, Brazil", "2024"],
              ["20th", "Johannesburg, South Africa", "2025"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Rio de Janeiro hosted the 19th summit, not the 18th." },
      { letter: "B", verdict: "incorrect", text: "This is not the theme of the 18th summit." },
      { letter: "C", verdict: "incorrect", text: "The Rio declaration belongs to the 19th summit." },
      { letter: "D", verdict: "correct", text: "None of the statements correctly describes the 18th summit." },
    ],
    quickRevTopic: "18th G20 Summit",
  },
  {
    number: 148,
    title: "COP29 BAKU CLIMATE FINANCE GOAL",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText: "The UN climate conference held in Baku in 2024 concluded with an agreement that:",
    options: [
      { letter: "A", text: "Aims to ban fossil fuels globally by 2030" },
      {
        letter: "B",
        text: "Calls on developed countries to provide at least $500 billion annually to developing nations by 2030",
      },
      {
        letter: "C",
        text: "Calls on developed countries to provide at least $300 billion annually to developing nations by 2035",
      },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) At least $300 billion annually by 2035",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "COP29 was held in Baku, Azerbaijan, in November 2024. One of its major outcomes was a new climate-finance goal (New Collective Quantified Goal on Climate Finance).",
          "Developed countries were called upon to take the lead in providing at least USD 300 billion annually to developing countries by 2035.",
        ],
        tables: [
          {
            caption: "COP Revision",
            headers: ["COP", "Location", "Year"],
            rows: [
              ["COP26", "Glasgow, UK", "2021"],
              ["COP27", "Sharm el-Sheikh, Egypt", "2022"],
              ["COP28", "Dubai, UAE", "2023"],
              ["COP29", "Baku, Azerbaijan", "2024"],
              ["COP30", "Belém, Brazil", "2025"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "COP29 did not establish a universal global ban on fossil fuels by 2030." },
      { letter: "B", verdict: "incorrect", text: "The stated amount and deadline do not match the COP29 agreement." },
      { letter: "C", verdict: "correct", text: "USD 300 billion annually by 2035." },
      { letter: "D", verdict: "incorrect", text: "Only C is correct." },
    ],
    quickRevTopic: "COP29 Baku",
  },
  {
    number: 149,
    title: "HAN KANG — THE VEGETARIAN",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText:
      "Awarded the Nobel Prize in Literature in 2024, Han Kang's novel 'The Vegetarian' won which other prestigious award?",
    options: [
      { letter: "A", text: "Pulitzer Prize" },
      { letter: "B", text: "Pen America Literary Awards" },
      { letter: "C", text: "International Booker Prize" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) International Booker Prize",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Han Kang is a South Korean writer who received the 2024 Nobel Prize in Literature.",
          "Her novel The Vegetarian, translated into English by Deborah Smith, won the Man Booker International Prize in 2016 (now known as the International Booker Prize).",
        ],
        tables: [
          {
            caption: "Literary Awards: Quick Revision",
            headers: ["Award", "Field"],
            rows: [
              ["Nobel Prize in Literature", "Literature"],
              ["International Booker Prize", "Translated fiction"],
              ["Pulitzer Prize", "Journalism, literature and music"],
              ["Sahitya Akademi Award", "Indian literature"],
              ["Jnanpith Award", "Indian literary contribution"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Pulitzer Prize", verdict: "incorrect", text: "The Vegetarian did not win this award." },
      { letter: "B", label: "PEN America Literary Awards", verdict: "incorrect", text: "Incorrect for this question." },
      { letter: "C", label: "International Booker Prize", verdict: "correct", text: "Won in 2016 (translated by Deborah Smith)." },
      { letter: "D", verdict: "incorrect", text: "Only C is correct." },
    ],
    quickRevTopic: "Han Kang",
  },
  {
    number: 150,
    title: "YALA GLACIER DECLARED 'DEAD' (MAY 2025)",
    section: "Current Affairs and Bihar Special",
    sectionCode: "L",
    questionText:
      "Which glacier of Nepal among the following has been declared 'dead' in May 2025?",
    options: [
      { letter: "A", text: "Khumbu Glacier" },
      { letter: "B", text: "Yala Glacier" },
      { letter: "C", text: "Imja Glacier" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Yala Glacier",
    conceptSections: [
      {
        heading: "Conceptual Explanation",
        paragraphs: [
          "Yala Glacier is located in the Langtang region of Nepal. It has experienced substantial retreat and mass loss due to rising temperatures and climate change.",
          "In May 2025, scientists declared it dead and placed a memorial plaque to highlight the consequences of glacier loss.",
        ],
      },
      {
        heading: "Geography and Environment Connection",
        paragraphs: ["Glacier retreat can lead to:"],
        numbered: [
          "Changes in river flow.",
          "Increased glacial lake outburst flood (GLOF) risk.",
          "Long-term reduction in freshwater availability.",
          "Ecosystem disruption.",
          "Impacts on mountain communities.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Khumbu Glacier", verdict: "incorrect", text: "Not the glacier referred to in this announcement." },
      { letter: "B", label: "Yala Glacier", verdict: "correct", text: "Declared 'dead' in May 2025 in Nepal's Langtang region." },
      { letter: "C", label: "Imja Glacier", verdict: "incorrect", text: "Incorrect." },
      { letter: "D", verdict: "incorrect", text: "Only B is correct." },
    ],
    callouts: [
      {
        type: "IMPORTANT FOR BPSC",
        text: "The Himalayas are highly vulnerable to climate change and glacier retreat.",
      },
    ],
    quickRevTopic: "Yala Glacier",
  },
]
