import type { SolvedQuestion } from "./types"

export const BPSC_70TH_Q1_25: SolvedQuestion[] = [
  {
    number: 1,
    title: "ENVIRONMENT AND POLLUTION",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Which of the following is a major cause of air pollution?",
    options: [
      { letter: "A", text: "Deforestation" },
      { letter: "B", text: "Excessive use of pesticides" },
      { letter: "C", text: "Disposal of plastics" },
      { letter: "D", text: "Burning of fossil fuels" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Burning of fossil fuels",
    hasCaution: true,
    cautionNote:
      "CO is an incomplete-combustion pollutant, not a universal indicator of total fossil-fuel burning.",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        paragraphs: ["This is a basic environmental science question connecting:"],
        bullets: [
          "Environment and ecology.",
          "Conventional and non-conventional energy.",
          "Air pollution and public health.",
          "Climate change and sustainable development.",
        ],
      },
      {
        heading: "2. Understand the concept",
        paragraphs: [
          "Fossil fuels are formed from the buried remains of ancient organisms over geological time. The three principal fossil fuels are: 1. Coal, 2. Petroleum, 3. Natural gas.",
          "When these fuels are burned, they release pollutants into the atmosphere.",
        ],
        tables: [
          {
            headers: ["Pollutant", "Major source/effect"],
            rows: [
              ["Carbon monoxide (CO)", "Incomplete combustion; reduces oxygen transport in blood"],
              ["Carbon dioxide (CO₂)", "Greenhouse gas; contributes to global warming"],
              ["Sulphur dioxide (SO₂)", "Coal and sulphur-containing fuels; acid rain"],
              ["Nitrogen oxides (NOx)", "Vehicles and power plants; smog and respiratory problems"],
              ["Particulate matter (PM2.5/PM10)", "Combustion, dust and industrial activities"],
              ["Volatile organic compounds (VOCs)", "Fuels, solvents and industrial processes"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "3. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Deforestation", verdict: "incorrect", text: "Contributes to environmental degradation and can worsen air quality through burning, dust and loss of vegetation. However, it is not the best answer to this direct question." },
      { letter: "B", label: "Excessive use of pesticides", verdict: "incorrect", text: "Primarily creates soil, water and ecological contamination, although some pesticides can also volatilise into the air." },
      { letter: "C", label: "Disposal of plastics", verdict: "incorrect", text: "Causes land and water pollution. Open burning of plastic, however, releases toxic air pollutants." },
      { letter: "D", label: "Burning of fossil fuels", verdict: "correct", text: "A major source of urban and industrial air pollution." },
    ],
    relatedFactsSections: [
      {
        heading: "4. BPSC topic expansion: Types of air pollution",
        tables: [
          {
            headers: ["Type", "Meaning", "Example"],
            rows: [
              ["Primary pollutant", "Directly emitted into atmosphere", "CO, SO₂, NO"],
              ["Secondary pollutant", "Formed through atmospheric reactions", "Ozone, PAN"],
              ["Photochemical smog", "Sunlight-driven reactions involving NOx and VOCs", "Urban summer smog"],
              ["Industrial pollution", "Emissions from industrial processes", "SO₂, particulate matter"],
              ["Indoor pollution", "Pollutants inside buildings", "Biomass smoke, tobacco smoke"],
            ],
          },
        ],
      },
      {
        heading: "5. Related environmental conventions and programmes",
        tables: [
          {
            headers: ["Convention/programme", "Year", "Main purpose"],
            rows: [
              ["Vienna Convention", "1985", "Protection of ozone layer"],
              ["Montreal Protocol", "1987", "Phase-out of ozone-depleting substances"],
              ["UNFCCC", "1992", "Climate change framework"],
              ["Kyoto Protocol", "1997", "Emission-reduction commitments"],
              ["Paris Agreement", "2015", "Global climate action"],
              ["National Clean Air Programme (NCAP)", "2019", "Reduction of particulate pollution in Indian cities"],
            ],
          },
        ],
      },
      {
        heading: "6. Likely next BPSC questions",
        bullets: [
          "Q1. Which of the following is a secondary air pollutant? → Answer: C — Ozone.",
          "Q2. Which gas is primarily responsible for acid rain? → Answer: B — Sulphur dioxide, along with nitrogen oxides.",
          "Q3. PM2.5 refers to particles having an aerodynamic diameter of: → Answer: A — Less than or equal to 2.5 micrometres.",
        ],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "The original explanation says that CO release indicates how much fossil fuel is burned. This is not a reliable general measure. CO is primarily an indicator of incomplete combustion, while different fuels and combustion conditions produce different pollutant profiles.",
      },
      {
        type: "IMPORTANT FOR BPSC",
        text: "Exam trend: Learn pollutant → source → effect → control measure. BPSC can convert any one of these into a matching question.",
      },
    ],
    probableMcq: {
      question: "Which of the following is a secondary air pollutant?",
      options: [
        { letter: "A", text: "Carbon monoxide" },
        { letter: "B", text: "Sulphur dioxide" },
        { letter: "C", text: "Ozone" },
        { letter: "D", text: "Carbon dioxide" },
      ],
      correctLetter: "C",
      explanation: "Ozone is formed through atmospheric photochemical reactions and is therefore a secondary pollutant.",
    },
    quickRevTopic: "Air pollution",
    quickRevNote: "*",
  },
  {
    number: 2,
    title: "SIKHISM AND BIHAR CULTURE",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      'The Sikh pilgrimage site “TAKHAT SRI HARIMANDIR JI PATNA SAHIB” which is considered as the second holiest Takhat is located at:',
    options: [
      { letter: "A", text: "Patna" },
      { letter: "B", text: "Bhagalpur" },
      { letter: "C", text: "Gaya" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Patna",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        paragraphs: ["This is a Bihar-specific cultural heritage question testing:"],
        bullets: [
          "Important religious centres of Bihar.",
          "Sikh history.",
          "Historical personalities associated with Bihar.",
          "Religious tourism and important monuments.",
        ],
      },
      {
        heading: "2. Understand the historical connection",
        paragraphs: [
          "Guru Gobind Singh Ji, the tenth Sikh Guru, was born at Patna in 1666. The birthplace is associated with Takhat Sri Harimandir Ji Patna Sahib.",
          "It is one of the five Takhts of Sikhism, which are important seats of Sikh religious authority.",
        ],
        tables: [
          {
            caption: "3. The five Takhts of Sikhism",
            headers: ["Takht", "Location", "State/UT"],
            rows: [
              ["Sri Akal Takht Sahib", "Amritsar", "Punjab"],
              ["Takht Sri Keshgarh Sahib", "Anandpur Sahib", "Punjab"],
              ["Takht Sri Damdama Sahib", "Talwandi Sabo", "Punjab"],
              ["Takht Sri Hazur Sahib", "Nanded", "Maharashtra"],
              ["Takht Sri Harimandir Ji Patna Sahib", "Patna", "Bihar"],
            ],
          },
        ],
      },
    ],
    optionAnalysisHeading: "5. Why are the other options incorrect?",
    optionAnalysis: [
      { letter: "A", label: "Patna", verdict: "correct", text: "The Takht is in Patna City." },
      { letter: "B", label: "Bhagalpur", verdict: "incorrect", text: "Known for Vikramshila and the Gangetic Dolphin Sanctuary." },
      { letter: "C", label: "Gaya", verdict: "incorrect", text: "Famous for Mahabodhi Temple and Vishnupad Temple." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only Patna is correct." },
    ],
    relatedFactsSections: [
      {
        heading: "4. Other important religious places in Bihar",
        tables: [
          {
            headers: ["Place", "District", "Religious association"],
            rows: [
              ["Mahabodhi Temple", "Gaya", "Buddha’s enlightenment"],
              ["Vishnupad Temple", "Gaya", "Hindu pilgrimage"],
              ["Takht Sri Patna Sahib", "Patna", "Sikhism"],
              ["Jal Mandir", "Pawapuri", "Jainism; Mahavira’s nirvana"],
              ["Kundalpur", "Nalanda", "Jain tradition"],
              ["Maner Sharif", "Patna", "Sufi tradition"],
              ["Mandar Hill", "Banka", "Hindu and Jain traditions"],
              ["Mundeshwari Temple", "Kaimur", "Ancient Hindu temple"],
            ],
          },
        ],
      },
      {
        heading: "6. Likely next BPSC questions",
        bullets: [
          "Q1. Guru Gobind Singh Ji was the tenth Sikh Guru.",
          "Q2. Which Takht is located in Maharashtra? → Takht Sri Hazur Sahib, Nanded.",
          "Q3. Which Sikh Guru founded Khalsa Panth in 1699? → Guru Gobind Singh Ji.",
        ],
      },
    ],
    callouts: [
      {
        type: "REMEMBER",
        text: "Bihar has one of the five Takhts of Sikhism (Patna Sahib). PYQ pattern: prepare place + personality + religion + district + historical event together.",
      },
    ],
    probableMcq: {
      question: "Guru Gobind Singh Ji was the:",
      options: [
        { letter: "A", text: "Ninth Sikh Guru" },
        { letter: "B", text: "Tenth Sikh Guru" },
        { letter: "C", text: "First Sikh Guru" },
        { letter: "D", text: "Fifth Sikh Guru" },
      ],
      correctLetter: "B",
      explanation: "Guru Gobind Singh Ji was the tenth Sikh Guru, born in Patna in 1666, and founded Khalsa Panth in 1699.",
    },
    quickRevTopic: "Patna Sahib",
  },
  {
    number: 3,
    title: "CHEMISTRY: ARTIFICIAL ELEMENTS",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Which of the following is the first artificially prepared element?",
    options: [
      { letter: "A", text: "Th" },
      { letter: "B", text: "Tl" },
      { letter: "C", text: "Te" },
      { letter: "D", text: "Tc" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Tc — Technetium",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        paragraphs: ["This periodic-table and scientific-discovery question tests chemical symbols, atomic numbers, discoverers, synthetic elements and medical/tech uses."],
      },
      {
        heading: "2. History of technetium",
        paragraphs: [
          "Technetium was discovered in 1937 by Emilio Segrè and Carlo Perrier. It was the first element to be artificially produced and identified. Its name comes from the Greek word technetos, meaning artificial.",
          "In 1937, Segrè and Perrier identified technetium in molybdenum that had been exposed to high-energy radiation. Technetium has no stable isotope.",
        ],
        tables: [
          {
            headers: ["Property", "Technetium"],
            rows: [
              ["Symbol", "Tc"],
              ["Atomic number", "43"],
              ["Period / Group / Block", "Period 5 · Group 7 · d-block"],
              ["Nature", "Radioactive"],
              ["Stable isotope", "None"],
            ],
          },
        ],
      },
      {
        heading: "4. Medical application",
        paragraphs: [
          "Technetium-99m is widely used in nuclear medicine for diagnostic imaging (bone scans, heart imaging, organ-function studies) because it emits suitable gamma radiation and has a relatively short half-life.",
        ],
      },
    ],
    optionAnalysisHeading: "5. Decode the options",
    optionAnalysis: [
      { letter: "A", label: "Th (Thorium)", verdict: "incorrect", text: "Atomic number 90." },
      { letter: "B", label: "Tl (Thallium)", verdict: "incorrect", text: "Atomic number 81." },
      { letter: "C", label: "Te (Tellurium)", verdict: "incorrect", text: "Atomic number 52." },
      { letter: "D", label: "Tc (Technetium)", verdict: "correct", text: "Atomic number 43; first artificially prepared element (1937)." },
    ],
    relatedFactsSections: [
      {
        heading: "6. Important synthetic elements",
        tables: [
          {
            headers: ["Element", "Symbol", "Atomic number"],
            rows: [
              ["Technetium", "Tc", "43"],
              ["Promethium", "Pm", "61"],
              ["Neptunium", "Np", "93"],
              ["Plutonium", "Pu", "94"],
              ["Americium", "Am", "95"],
              ["Curium", "Cm", "96"],
            ],
          },
        ],
      },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Technetium is now known to occur naturally in extremely small quantities through nuclear processes. The examination phrase “first artificially prepared” refers to its historical discovery as a synthetic element.",
      },
    ],
    probableMcq: {
      question: "Which isotope is widely used in medical diagnostic imaging?",
      options: [
        { letter: "A", text: "Tc-99m" },
        { letter: "B", text: "U-238" },
        { letter: "C", text: "C-14" },
        { letter: "D", text: "Ra-226" },
      ],
      correctLetter: "A",
      explanation: "Technetium-99m (Tc-99m) is widely used in nuclear medicine diagnostic scans.",
    },
    quickRevTopic: "Technetium",
  },
  {
    number: 4,
    title: "WORLD GEOGRAPHY: ANDES MOUNTAINS",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "The Andes extends along which of the following?",
    options: [
      { letter: "A", text: "East Coast of Australia" },
      { letter: "B", text: "West Coast of South America" },
      { letter: "C", text: "West Coast of India" },
      { letter: "D", text: "West Coast of North America" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) West Coast of South America",
    conceptSections: [
      {
        heading: "2. Understand the Andes",
        paragraphs: [
          "The Andes are the great mountain system along the western side of South America, approximately 7,000 km long — the longest continental mountain range in the world.",
          "They extend through seven countries: Venezuela, Colombia, Ecuador, Peru, Bolivia, Chile and Argentina.",
          "Formation: Developed mainly due to the subduction of the Nazca Plate beneath the South American Plate, causing mountain building, earthquakes, volcanic activity and crustal deformation.",
        ],
        tables: [
          {
            caption: "4. Important facts",
            headers: ["Feature", "Detail"],
            rows: [
              ["Mountain system", "Andes"],
              ["Continent / Position", "South America — Western margin"],
              ["Highest peak", "Aconcagua (Argentina)"],
              ["Major geological process", "Subduction (Nazca Plate beneath South American Plate)"],
              ["Important plateau", "Altiplano"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "East Coast of Australia", verdict: "incorrect", text: "Associated with the Great Dividing Range." },
      { letter: "B", label: "West Coast of South America", verdict: "correct", text: "Longest continental mountain range (~7,000 km)." },
      { letter: "C", label: "West Coast of India", verdict: "incorrect", text: "Associated with the Western Ghats." },
      { letter: "D", label: "West Coast of North America", verdict: "incorrect", text: "Associated with the Rocky Mountains." },
    ],
    relatedFactsSections: [
      {
        heading: "5. Compare major mountain ranges",
        tables: [
          {
            headers: ["Mountain range", "Continent/region"],
            rows: [
              ["Andes", "South America"],
              ["Rockies", "North America"],
              ["Alps", "Europe"],
              ["Himalayas", "Asia"],
              ["Atlas", "North Africa"],
              ["Great Dividing Range", "Australia"],
              ["Drakensberg", "Southern Africa"],
            ],
          },
        ],
      },
    ],
    probableMcq: {
      question: "The highest peak of the Andes is:",
      options: [
        { letter: "A", text: "Everest" },
        { letter: "B", text: "Aconcagua" },
        { letter: "C", text: "Kilimanjaro" },
        { letter: "D", text: "Denali" },
      ],
      correctLetter: "B",
      explanation: "Aconcagua in Argentina is the highest peak of the Andes.",
    },
    quickRevTopic: "Andes",
  },
  {
    number: 5,
    title: "BIHAR HISTORY AND HISTORIOGRAPHY",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "The hundred years of Indian National Congress in Bihar was edited by:",
    options: [
      { letter: "A", text: "A. R. Desai" },
      { letter: "B", text: "B. B. Mishra" },
      { letter: "C", text: "K. K. Dutta" },
      { letter: "D", text: "P. N. Ojha" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) P. N. Ojha",
    conceptSections: [
      {
        heading: "1. Why did BPSC ask this question?",
        paragraphs: ["This specialised Bihar history question tests knowledge of historical literature documenting Bihar’s political history — authors, editors, newspapers and Congress sessions."],
        tables: [
          {
            caption: "2. Bihar history bibliography",
            headers: ["Book/newspaper", "Associated personality"],
            rows: [
              ["The Hundred Years of Indian National Congress in Bihar", "P. N. Ojha — editor"],
              ["Bihar Bandhu", "Keshav Ram Bhatt and associates"],
              ["Searchlight", "Associated with Sachchidananda Sinha"],
              ["Lok Sangraha", "Swami Sahajanand Saraswati"],
              ["Gharib Hindustan", "Mohd. Wali Hassan"],
            ],
          },
          {
            caption: "3. Bihar and the Indian National Congress: important sessions",
            headers: ["Year", "Location", "Congress president"],
            rows: [
              ["1912", "Bankipore, Patna", "R. N. Mudholkar"],
              ["1922", "Gaya", "C. R. Das"],
              ["1940", "Ramgarh", "Maulana Abul Kalam Azad"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "A. R. Desai", verdict: "incorrect", text: "Famous sociologist associated with studies of Indian nationalism." },
      { letter: "B", label: "B. B. Mishra", verdict: "incorrect", text: "Important historian of modern Indian history." },
      { letter: "C", label: "K. K. Dutta", verdict: "incorrect", text: "Important historian associated with Bihar history." },
      { letter: "D", label: "P. N. Ojha", verdict: "correct", text: "Editor of The Hundred Years of Indian National Congress in Bihar." },
    ],
    callouts: [
      { type: "REMEMBER", text: "Bankipore is the old name associated with the 1912 Patna INC session venue (R. N. Mudholkar)." },
    ],
    quickRevTopic: "Bihar Congress history",
  },
  {
    number: 6,
    title: "REASONING: ANALOGY",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Motorcycle is related to battery in the same way as Life is related to:",
    options: [
      { letter: "A", text: "Star" },
      { letter: "B", text: "Sun" },
      { letter: "C", text: "Moon" },
      { letter: "D", text: "Earth" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Sun",
    conceptSections: [
      {
        heading: "2. Logical relationship",
        paragraphs: [
          "A battery supplies electrical energy to a motorcycle’s electrical system. Similarly, the Sun is the principal source of energy supporting life on Earth.",
        ],
        formula: "Motorcycle : Battery  ::  Life on Earth : Sun",
        flowSteps: ["Sun", "Producers (Photosynthesis)", "Primary consumers", "Secondary consumers", "Higher consumers"],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Star", verdict: "incorrect", text: "Too broad. The Sun itself is a star." },
      { letter: "B", label: "Sun", verdict: "correct", text: "Provides the energy driving photosynthesis and Earth’s climate system." },
      { letter: "C", label: "Moon", verdict: "incorrect", text: "Does not provide the primary energy supporting life on Earth." },
      { letter: "D", label: "Earth", verdict: "incorrect", text: "Earth is the habitat, not the primary external energy source." },
    ],
    relatedFactsSections: [
      {
        heading: "5. Likely next BPSC questions",
        bullets: [
          "Pigment absorbing light during photosynthesis: Chlorophyll.",
          "Gas released during oxygenic photosynthesis: Oxygen.",
          "Organelle site of photosynthesis: Chloroplast.",
        ],
      },
    ],
    quickRevTopic: "Analogy",
  },
  {
    number: 7,
    title: "INTERNATIONAL CURRENT AFFAIRS: KUWAIT",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "Sheikh Ahmad Abdullah al-Ahmad al Sabah was appointed as the new Prime Minister of which country in April 2024?",
    options: [
      { letter: "A", text: "Lebanon" },
      { letter: "B", text: "Kuwait" },
      { letter: "C", text: "Palestine" },
      { letter: "D", text: "Yemen" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Kuwait",
    conceptSections: [
      {
        heading: "2. What happened?",
        paragraphs: [
          "Sheikh Ahmad Abdullah Al-Ahmad Al-Sabah was appointed Prime Minister of Kuwait on 15 April 2024 by an Amiri Order. Kuwait is a constitutional emirate where the Emir (Head of State) appoints the Prime Minister (Head of Government).",
        ],
        tables: [
          {
            caption: "4. Important Gulf countries and political systems",
            headers: ["Country", "Capital", "Political structure"],
            rows: [
              ["Kuwait", "Kuwait City", "Constitutional emirate"],
              ["Qatar", "Doha", "Emirate"],
              ["Bahrain", "Manama", "Constitutional monarchy"],
              ["Oman", "Muscat", "Sultanate"],
              ["Saudi Arabia", "Riyadh", "Monarchy"],
              ["UAE", "Abu Dhabi", "Federation of seven emirates"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Lebanon", verdict: "incorrect", text: "Not the country of appointment." },
      { letter: "B", label: "Kuwait", verdict: "correct", text: "Appointed PM on 15 April 2024 by Amiri Order." },
      { letter: "C", label: "Palestine", verdict: "incorrect", text: "Not the country of appointment." },
      { letter: "D", label: "Yemen", verdict: "incorrect", text: "Not the country of appointment." },
    ],
    callouts: [
      {
        type: "CURRENT AFFAIRS UPDATE",
        text: "As of 27 December 2026, Kuwait’s official Prime Minister’s website continues to identify Sheikh Ahmad Abdullah Al-Ahmad Al-Sabah as Prime Minister.",
      },
    ],
    quickRevTopic: "Kuwait",
  },
  {
    number: 8,
    title: "ANCIENT INDIA: AMARAKOSHA AND LAND CLASSIFICATION",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Consider the types of land according to The Amarkosha:",
    statements: [
      "1. Urvara — fertile",
      "2. Maru — desert",
      "3. Shadvala — grassy",
      "4. Devmatrika — watered by rain",
    ],
    options: [
      { letter: "A", text: "b, c and d" },
      { letter: "B", text: "a and b both" },
      { letter: "C", text: "c and d both" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) More than one of the above",
    hasCaution: true,
    cautionNote: "All four statements are correct; option D.",
    conceptSections: [
      {
        heading: "2. What is Amarakosha?",
        paragraphs: [
          "Amarakosha is a famous Sanskrit lexicon traditionally attributed to Amarasimha (also called Namalinganushasana).",
        ],
        tables: [
          {
            caption: "3. Complete classification of land",
            headers: ["Term", "Meaning", "Explanation"],
            rows: [
              ["Urvara", "Fertile land", "Land suitable for cultivation"],
              ["Ushara", "Saline/barren land", "Land affected by salinity"],
              ["Maru", "Desert", "Arid land"],
              ["Aprahata", "Fallow land", "Land left untilled"],
              ["Sadvala", "Grassy land", "Land covered with grass"],
              ["Pankila", "Muddy land", "Land with mud"],
              ["Jalaprayamanupam", "Wet land", "Water-rich land"],
              ["Kachchha", "Land adjoining water", "Marshy or river-adjacent land"],
              ["Sharkara", "Pebbly land", "Land with stones and pebbles"],
              ["Sharkaravati", "Sandy land", "Land with sand"],
              ["Nadimatrika", "River-watered land", "Irrigated by rivers"],
              ["Devamatrika", "Rain-watered land", "Dependent on rainfall"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Statement 1 is also correct." },
      { letter: "B", verdict: "incorrect", text: "Statements 3 and 4 are also correct." },
      { letter: "C", verdict: "incorrect", text: "Statements 1 and 2 are also correct." },
      { letter: "D", verdict: "correct", text: "All four statements are correct." },
    ],
    callouts: [
      {
        type: "REMEMBER",
        text: "Key distinction: Nadimatrika = land irrigated by a river. Devamatrika = land dependent on rainfall.",
      },
    ],
    quickRevTopic: "Amarakosha",
    quickRevNote: "*",
  },
  {
    number: 9,
    title: "MODERN HISTORY OF BIHAR: FORMATION OF THE PROVINCE",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "When did the new province Bihar come into force during British rule?",
    options: [
      { letter: "A", text: "March 1912" },
      { letter: "B", text: "April 1912" },
      { letter: "C", text: "April 1911" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) April 1912",
    hasCaution: true,
    cautionNote:
      "Distinguish 12 Dec 1911 announcement, 22 Mar 1912 notification (Bihar Diwas), and 1 Apr 1912 administrative commencement.",
    conceptSections: [
      {
        heading: "2. Complete historical timeline",
        tables: [
          {
            headers: ["Date/year", "Event"],
            rows: [
              ["1765", "Diwani rights granted to East India Company"],
              ["12 December 1911", "King George V announced creation of separate Bihar and Orissa province"],
              ["22 March 1912", "Creation of Bihar and Orissa province formally notified (Bihar Diwas)"],
              ["1 April 1912", "New provincial administration commenced"],
              ["1936", "Bihar separated from Orissa (1 April 1936)"],
              ["1950", "Bihar became a state under the Constitution of India"],
              ["15 November 2000", "Jharkhand separated from Bihar"],
            ],
          },
        ],
        paragraphs: ["Sir Charles Stuart Bayley became the first Lieutenant Governor of Bihar and Orissa."],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "March 1912", verdict: "incorrect", text: "22 March 1912 was the formal notification date (celebrated as Bihar Diwas)." },
      { letter: "B", label: "April 1912", verdict: "correct", text: "1 April 1912 is when the new provincial administration came into force." },
      { letter: "C", label: "April 1911", verdict: "incorrect", text: "The Delhi Durbar announcement was on 12 December 1911." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only B matches 'came into force'." },
    ],
    callouts: [
      {
        type: "EXAM TRAP",
        text: "Three key dates: 12 Dec 1911 (announcement) · 22 Mar 1912 (notification / Bihar Diwas) · 1 Apr 1912 (came into force).",
      },
    ],
    quickRevTopic: "Bihar formation",
    quickRevNote: "*",
  },
  {
    number: 10,
    title: "REASONING: DIRECTION AND DISTANCE",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "Gaurav walks 20 metres towards North. He then turns left and walks 40 metres. He again turns left and walks 20 metres. Further, he moves 20 metres after turning to the right. How far is he from his original position?",
    options: [
      { letter: "A", text: "60 metres" },
      { letter: "B", text: "30 metres" },
      { letter: "C", text: "40 metres" },
      { letter: "D", text: "20 metres" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 60 metres",
    hasCaution: true,
    cautionNote: "Total distance = 100 m; displacement = 60 m west.",
    conceptSections: [
      {
        heading: "2. Step-by-step solution",
        tables: [
          {
            headers: ["Step", "Movement", "Position"],
            rows: [
              ["1", "20 m North", "20 m north of O"],
              ["2", "Turn left, 40 m", "40 m west"],
              ["3", "Turn left, 20 m", "Back to original north-south level"],
              ["4", "Turn right, 20 m", "Further 20 m west"],
            ],
          },
        ],
        formula: "North (20) − South (20) = 0   |   West = 40 + 20 = 60 m displacement (total distance = 100 m)",
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "60 metres", verdict: "correct", text: "Net straight-line displacement from starting point O is 60 m west." },
      { letter: "B", label: "30 metres", verdict: "incorrect", text: "Incorrect." },
      { letter: "C", label: "40 metres", verdict: "incorrect", text: "Ignores the final 20 m westward movement." },
      { letter: "D", label: "20 metres", verdict: "incorrect", text: "Confuses one movement with net displacement." },
    ],
    quickRevTopic: "Direction and distance",
    quickRevNote: "*",
  },
  {
    number: 11,
    title: "INTERNATIONAL AFFAIRS: PALESTINE AND UNITED NATIONS",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "In April 2024, how many members of the UN Security Council either rejected or abstained from voting for the proposal to allow Palestine to become a full member of the UN?",
    options: [
      { letter: "A", text: "3" },
      { letter: "B", text: "5" },
      { letter: "C", text: "6" },
      { letter: "D", text: "2" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) 3",
    hasCaution: true,
    cautionNote: "12 in favour, 1 against (US veto) and 2 abstentions (UK & Switzerland); total non-support = 3.",
    conceptSections: [
      {
        heading: "2. What happened on 18 April 2024?",
        paragraphs: [
          "The UN Security Council voted on a draft resolution recommending that Palestine be admitted as a full UN member. The United States voted against (veto). The United Kingdom and Switzerland abstained.",
        ],
        tables: [
          {
            headers: ["Vote", "Number"],
            rows: [
              ["In favour", "12"],
              ["Against (US veto)", "1"],
              ["Abstentions (UK, Switzerland)", "2"],
              ["Total", "15"],
            ],
          },
        ],
        formula: "Rejected (1) + Abstained (2) = 3 members",
      },
      {
        heading: "5. Important Security Council facts",
        bullets: [
          "Total members: 15 (5 permanent P5: China, France, Russia, UK, USA + 10 elected non-permanent members).",
          "Non-permanent members serve two-year terms; presidency rotates monthly.",
          "Substantive resolution requires at least 9 affirmative votes and no P5 veto.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "3", verdict: "correct", text: "1 against (US) + 2 abstentions (UK, Switzerland) = 3." },
      { letter: "B", label: "5", verdict: "incorrect", text: "Not the vote count." },
      { letter: "C", label: "6", verdict: "incorrect", text: "Not the vote count." },
      { letter: "D", label: "2", verdict: "incorrect", text: "Counts only abstentions, omitting the US veto." },
    ],
    quickRevTopic: "Palestine and UN",
    quickRevNote: "*",
  },
  {
    number: 12,
    title: "BIOLOGY: DIGESTIVE SYSTEM",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Which part of the alimentary canal receives bile from the liver?",
    options: [
      { letter: "A", text: "Small intestine" },
      { letter: "B", text: "Large intestine" },
      { letter: "C", text: "Stomach" },
      { letter: "D", text: "Oesophagus" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Small intestine",
    conceptSections: [
      {
        heading: "2. Understand the pathway",
        paragraphs: [
          "The liver produces bile; the gallbladder stores and concentrates it. Bile travels into the duodenum, the first part of the small intestine.",
          "Major digestive function: emulsification of fats (breaking large fat globules into smaller droplets for lipase). Bile is NOT a digestive enzyme.",
        ],
        flowSteps: ["Liver", "Hepatic duct", "Common bile duct", "Duodenum (Small intestine)"],
        tables: [
          {
            caption: "4. Parts of the small intestine",
            headers: ["Part", "Function"],
            rows: [
              ["Duodenum", "Receives bile and pancreatic juice"],
              ["Jejunum", "Major site of nutrient absorption"],
              ["Ileum", "Absorption of remaining nutrients, including vitamin B12 and bile salts"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Small intestine", verdict: "correct", text: "The duodenum (first part of the small intestine) receives bile." },
      { letter: "B", label: "Large intestine", verdict: "incorrect", text: "Primarily absorbs water and electrolytes." },
      { letter: "C", label: "Stomach", verdict: "incorrect", text: "Secretes HCl, pepsinogen and mucus." },
      { letter: "D", label: "Oesophagus", verdict: "incorrect", text: "Conducts food from mouth to stomach." },
    ],
    quickRevTopic: "Digestive system",
  },
  {
    number: 13,
    title: "AGRICULTURE: ZAID CROPS",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Which of the following is a zaid crop?",
    options: [
      { letter: "A", text: "Mustard" },
      { letter: "B", text: "Cotton" },
      { letter: "C", text: "Gram" },
      { letter: "D", text: "Fodder" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Fodder",
    conceptSections: [
      {
        heading: "2. Three major cropping seasons",
        tables: [
          {
            headers: ["Season", "Sowing", "Harvesting", "Examples"],
            rows: [
              ["Kharif", "June–July", "September–October", "Rice, maize, cotton"],
              ["Rabi", "October–November", "March–April", "Wheat, gram, mustard"],
              ["Zaid", "March–April", "June", "Watermelon, cucumber, fodder crops"],
            ],
          },
        ],
        paragraphs: [
          "Zaid crops are grown during the short summer season between Rabi and Kharif and generally require irrigation.",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Mustard", verdict: "incorrect", text: "Primarily a Rabi crop." },
      { letter: "B", label: "Cotton", verdict: "incorrect", text: "Generally a Kharif crop." },
      { letter: "C", label: "Gram", verdict: "incorrect", text: "A Rabi pulse." },
      { letter: "D", label: "Fodder", verdict: "correct", text: "Correct in the context of summer fodder crops." },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "Fodder is a broad crop-use category, not a single botanical crop. Certain fodder crops can be grown in different seasons.",
      },
    ],
    quickRevTopic: "Zaid crops",
  },
  {
    number: 14,
    title: "BIHAR HISTORY: HINDI JOURNALISM",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "The first Hindi daily newspaper to be published in Bihar was:",
    options: [
      { letter: "A", text: "Sarwa Hitaishi" },
      { letter: "B", text: "Chaitanya Chandrika" },
      { letter: "C", text: "Kshatriya Samachar" },
      { letter: "D", text: "Udyoga" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Sarwa Hitaishi",
    hasCaution: true,
    cautionNote: "Bihar Bandhu was an early Hindi weekly (1872); Sarwa Hitaishi is the expected first Hindi daily.",
    conceptSections: [
      {
        heading: "2. Important distinction",
        paragraphs: [
          "Do not confuse: First Hindi newspaper/weekly of Bihar = Bihar Bandhu (1872; moved to Patna in 1874). First Hindi daily of Bihar = Sarwa Hitaishi.",
        ],
        tables: [
          {
            caption: "3. Bihar newspaper history",
            headers: ["Newspaper", "Historical association"],
            rows: [
              ["Akhbar-e-Bihar", "Urdu newspaper, Patna, 1856"],
              ["Bihar Bandhu", "Early Hindi weekly, 1872"],
              ["Bihar Herald", "English newspaper, 1872"],
              ["Sarwa Hitaishi", "First Hindi daily, as commonly cited"],
              ["Bihar Times", "Important in Bihar’s separation movement"],
              ["Searchlight", "Nationalist English newspaper"],
              ["Lok Sangraha", "Associated with Sahajanand Saraswati"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Sarwa Hitaishi", verdict: "correct", text: "Identified in Bihar journalism references as the first Hindi daily." },
      { letter: "B", label: "Chaitanya Chandrika", verdict: "incorrect", text: "Not the first Hindi daily." },
      { letter: "C", label: "Kshatriya Samachar", verdict: "incorrect", text: "Not the first Hindi daily." },
      { letter: "D", label: "Udyoga", verdict: "incorrect", text: "Not the first Hindi daily." },
    ],
    quickRevTopic: "Bihar journalism",
    quickRevNote: "*",
  },
  {
    number: 15,
    title: "ANCIENT INDIA: AJIVIKA SECT",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Consider the following about Ajivika sect:",
    statements: [
      "1. Makhali Gosala was its most important leader.",
      '2. Central idea of the philosophy was “NIYATI” that is fate.',
      "3. The discrimination on the basis of caste and class.",
      "4. The Ajivikas had regular sabhas for meetings.",
    ],
    options: [
      { letter: "A", text: "a and d are correct" },
      { letter: "B", text: "b, c and d are correct" },
      { letter: "C", text: "a, b and d are correct" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) a, b and d are correct",
    hasCaution: true,
    cautionNote: "Answer C is correct; the supplied coaching explanation mistakenly says B at the end.",
    conceptSections: [
      {
        heading: "7. Comparison of religious movements",
        tables: [
          {
            headers: ["Feature", "Buddhism", "Jainism", "Ajivika"],
            rows: [
              ["Important personality", "Gautama Buddha", "Mahavira", "Makkhali Gosala"],
              ["Major idea", "Four Noble Truths", "Three Jewels", "Niyati"],
              ["Core principle", "Middle Path", "Ahimsa", "Determinism"],
              ["Historical region", "Gangetic plain", "Gangetic plain", "Magadha and surrounding regions"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", verdict: "incorrect", text: "Statement 2 (Niyati) is also correct." },
      { letter: "B", verdict: "incorrect", text: "Statement 3 (caste/class discrimination) is not a defining doctrine." },
      { letter: "C", verdict: "correct", text: "Statements 1, 2 and 4 are correct." },
      { letter: "D", verdict: "incorrect", text: "Only C is correct." },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "The original answer key gives C, while the supplied explanation had a typo saying B. Correct combination is statements 1, 2 and 4 → Option (C).",
      },
    ],
    quickRevTopic: "Ajivika",
    quickRevNote: "*",
  },
  {
    number: 16,
    title: "CHEMISTRY: ALUMINIUM ORES",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Which of the following corundum and cryolite are important ores?",
    options: [
      { letter: "A", text: "Tin" },
      { letter: "B", text: "Iron" },
      { letter: "C", text: "Aluminium" },
      { letter: "D", text: "Silver" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Aluminium",
    hasCaution: true,
    cautionNote: "Bauxite is the principal commercial ore of aluminium.",
    conceptSections: [
      {
        heading: "3. Corundum, cryolite & bauxite",
        tables: [
          {
            headers: ["Mineral", "Formula", "Important fact"],
            rows: [
              ["Corundum", "Al₂O₃", "Aluminium oxide; gemstone and abrasive"],
              ["Cryolite", "Na₃AlF₆", "Solvent/flux in aluminium extraction"],
              ["Bauxite", "Al₂O₃·nH₂O", "Principal commercial ore of aluminium"],
            ],
          },
        ],
        flowSteps: [
          "Bauxite",
          "Bayer process (purification to alumina)",
          "Hall-Héroult process (electrolytic reduction in molten cryolite)",
          "Pure Aluminium",
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Tin", verdict: "incorrect", text: "Principal ore is Cassiterite (SnO₂)." },
      { letter: "B", label: "Iron", verdict: "incorrect", text: "Principal ores are Hematite (Fe₂O₃) and Magnetite (Fe₃O₄)." },
      { letter: "C", label: "Aluminium", verdict: "correct", text: "Corundum and cryolite are aluminium-bearing minerals." },
      { letter: "D", label: "Silver", verdict: "incorrect", text: "Not associated with corundum/cryolite." },
    ],
    quickRevTopic: "Aluminium minerals",
    quickRevNote: "*",
  },
  {
    number: 17,
    title: "BIHAR FREEDOM MOVEMENT AND COLONIAL CENSORSHIP",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "The book critical of the British Policies Gharib Hindustan was banned in Bihar in 1930 by the British was written by:",
    options: [
      { letter: "A", text: "Badrul Hassan" },
      { letter: "B", text: "Shaikh Mian Jaan" },
      { letter: "C", text: "Ali Mohd. Shad" },
      { letter: "D", text: "Mohd. Wali Hassan" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Mohd. Wali Hassan",
    conceptSections: [
      {
        heading: "2. Historical context (1930)",
        paragraphs: [
          "Gharib Hindustan, critical of British colonial policies, was banned in Bihar in 1930. It was written by Mohd. Wali Hassan.",
        ],
        tables: [
          {
            caption: "3. Key 1930 timeline",
            headers: ["Event", "Date/year"],
            rows: [
              ["Lahore Congress / Purna Swaraj", "December 1929"],
              ["Independence Day observed", "26 January 1930"],
              ["Dandi March", "March–April 1930"],
              ["Civil Disobedience Movement", "1930"],
              ["Gandhi-Irwin Pact", "1931"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Badrul Hassan", verdict: "incorrect", text: "Not the author in the supplied key." },
      { letter: "B", label: "Shaikh Mian Jaan", verdict: "incorrect", text: "Not the author." },
      { letter: "C", label: "Ali Mohd. Shad", verdict: "incorrect", text: "Not the author." },
      { letter: "D", label: "Mohd. Wali Hassan", verdict: "correct", text: "Author of Gharib Hindustan." },
    ],
    quickRevTopic: "Gharib Hindustan",
  },
  {
    number: 18,
    title: "REASONING: CALENDAR",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "If February 1, 1996 is Wednesday, what day is March 3, 1996?",
    options: [
      { letter: "A", text: "Saturday" },
      { letter: "B", text: "Monday" },
      { letter: "C", text: "Friday" },
      { letter: "D", text: "Sunday" },
    ],
    correctAnswer: "A",
    correctAnswerDisplay: "(A) Saturday",
    hasCaution: true,
    cautionNote: "Correct elapsed time is 31 days (leap year 1996), giving remainder 3 → Saturday.",
    conceptSections: [
      {
        heading: "2. Step-by-step solution",
        paragraphs: [
          "1996 is a leap year (divisible by 4, not a century year), so February has 29 days.",
        ],
        formula: "Feb 1 → Feb 29 (28 days) + Feb 29 → Mar 3 (3 days) = 31 days  ⇒  31 mod 7 = 3  ⇒  Wed + 3 = Saturday",
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Saturday", verdict: "correct", text: "Wednesday + 3 odd days = Saturday." },
      { letter: "B", label: "Monday", verdict: "incorrect", text: "Incorrect odd-day count." },
      { letter: "C", label: "Friday", verdict: "incorrect", text: "Forgets the leap-year day (Feb 29)." },
      { letter: "D", label: "Sunday", verdict: "incorrect", text: "Incorrect odd-day count." },
    ],
    callouts: [
      {
        type: "FACT-CHECK / KEY QUALIFICATION",
        text: "The supplied coaching explanation subtracted 29 and 1 to get −27 days — that calculation is incorrect. Correct elapsed days = 31 → Saturday.",
      },
    ],
    quickRevTopic: "Calendar",
    quickRevNote: "*",
  },
  {
    number: 19,
    title: "BIHAR GEOGRAPHY: MUNGER HILLS",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "Munger Hilly region is a part of which of the following physiographic regions?",
    options: [
      { letter: "A", text: "Someshwar Hilly Range" },
      { letter: "B", text: "South Bihar Plain" },
      { letter: "C", text: "Southern Hilly Region" },
      { letter: "D", text: "North Bihar Plain" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Southern Hilly Region",
    hasCaution: true,
    cautionNote: "Munger hills belong to the Southern Hilly Region (Kharagpur Hills), not the Someshwar Range.",
    conceptSections: [
      {
        heading: "2. Understand the Munger hills",
        paragraphs: [
          "The Munger hilly region is associated with the Kharagpur Hills in southern Bihar — part of the Southern Hilly Region (northern fringe of the Chotanagpur Plateau system).",
        ],
        tables: [
          {
            caption: "4. Important hills and plateau regions of Bihar",
            headers: ["Feature", "District/region"],
            rows: [
              ["Someshwar Hills", "West Champaran"],
              ["Kharagpur Hills", "Munger-Jamui region"],
              ["Rajgir Hills", "Nalanda"],
              ["Barabar Hills", "Jehanabad"],
              ["Pretshila / Ramshila Hills", "Gaya"],
              ["Kaimur Plateau", "Kaimur and Rohtas"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Someshwar Hilly Range", verdict: "incorrect", text: "Located in West Champaran in north-western Bihar." },
      { letter: "B", label: "South Bihar Plain", verdict: "incorrect", text: "A plain region, not the hilly physiographic division." },
      { letter: "C", label: "Southern Hilly Region", verdict: "correct", text: "Kharagpur Hills / Munger belong here." },
      { letter: "D", label: "North Bihar Plain", verdict: "incorrect", text: "Lies north of the Ganga and is mainly alluvial." },
    ],
    quickRevTopic: "Munger hills",
    quickRevNote: "*",
  },
  {
    number: 20,
    title: "INTERNATIONAL ORGANISATIONS: NATO",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "After remaining neutral for almost 200 years, which one of the following countries officially joined NATO in March 2024?",
    options: [
      { letter: "A", text: "Iceland" },
      { letter: "B", text: "Finland" },
      { letter: "C", text: "Sweden" },
      { letter: "D", text: "North Macedonia" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Sweden",
    hasCaution: true,
    cautionNote: "Finland joined NATO in April 2023 (31st); Sweden joined in March 2024 (32nd).",
    conceptSections: [
      {
        heading: "2. What happened?",
        paragraphs: [
          "Sweden became the 32nd member of NATO on 7 March 2024, ending its long-standing policy of military non-alignment.",
        ],
        tables: [
          {
            caption: "4. NATO: basic facts",
            headers: ["Feature", "Detail"],
            rows: [
              ["Full form", "North Atlantic Treaty Organization"],
              ["Established", "4 April 1949 (12 founding members)"],
              ["Headquarters", "Brussels, Belgium"],
              ["Article 5", "Collective defence"],
              ["Membership (Dec 2026)", "32 countries"],
            ],
          },
          {
            caption: "3. Recent NATO expansion",
            headers: ["Country", "Year joined"],
            rows: [
              ["Montenegro", "2017"],
              ["North Macedonia", "2020"],
              ["Finland (31st)", "April 2023"],
              ["Sweden (32nd)", "March 2024"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Iceland", verdict: "incorrect", text: "Founding member of NATO in 1949." },
      { letter: "B", label: "Finland", verdict: "incorrect", text: "Joined in April 2023 (31st member)." },
      { letter: "C", label: "Sweden", verdict: "correct", text: "Joined on 7 March 2024 (32nd member)." },
      { letter: "D", label: "North Macedonia", verdict: "incorrect", text: "Joined in 2020." },
    ],
    quickRevTopic: "Sweden and NATO",
    quickRevNote: "*",
  },
  {
    number: 21,
    title: "REASONING: ODD ONE OUT",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Choose the group of letters which is different from others.",
    options: [
      { letter: "A", text: "CFIL" },
      { letter: "B", text: "JMPS" },
      { letter: "C", text: "ORUX" },
      { letter: "D", text: "PSVX" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) PSVX",
    conceptSections: [
      {
        heading: "2. Step-by-step analysis",
        tables: [
          {
            headers: ["Group", "Alphabet positions", "Difference"],
            rows: [
              ["CFIL", "3, 6, 9, 12", "+3, +3, +3"],
              ["JMPS", "10, 13, 16, 19", "+3, +3, +3"],
              ["ORUX", "15, 18, 21, 24", "+3, +3, +3"],
              ["PSVX", "16, 19, 22, 24", "+3, +3, +2"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "CFIL", verdict: "incorrect", text: "Follows +3, +3, +3." },
      { letter: "B", label: "JMPS", verdict: "incorrect", text: "Follows +3, +3, +3." },
      { letter: "C", label: "ORUX", verdict: "incorrect", text: "Follows +3, +3, +3." },
      { letter: "D", label: "PSVX", verdict: "correct", text: "The final jump is +2 instead of +3." },
    ],
    quickRevTopic: "Odd one out",
  },
  {
    number: 22,
    title: "BIHAR CURRENT AFFAIRS: NATIONAL DOLPHIN RESEARCH CENTRE",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "In which city of Bihar was the recently inaugurated National Dolphin Research Centre located?",
    options: [
      { letter: "A", text: "Munger" },
      { letter: "B", text: "Gaya" },
      { letter: "C", text: "Darbhanga" },
      { letter: "D", text: "Patna" },
    ],
    correctAnswer: "D",
    correctAnswerDisplay: "(D) Patna",
    hasCaution: true,
    cautionNote: "NDRC was inaugurated on 4 March 2024 in Patna.",
    conceptSections: [
      {
        heading: "2. What is the National Dolphin Research Centre?",
        paragraphs: [
          "The National Dolphin Research Centre (NDRC) is located in Patna and was inaugurated on 4 March 2024 by Bihar Chief Minister Nitish Kumar to support research and conservation of the Gangetic river dolphin.",
        ],
        tables: [
          {
            caption: "3. Gangetic river dolphin: complete revision",
            headers: ["Feature", "Detail"],
            rows: [
              ["Scientific name", "Platanista gangetica"],
              ["National status", "National Aquatic Animal (declared 5 October 2009)"],
              ["Navigation", "Echolocation (reduced eyesight in muddy water)"],
              ["Key sanctuary", "Vikramshila Gangetic Dolphin Sanctuary, Bhagalpur (1991, ~60 km)"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Munger", verdict: "incorrect", text: "Not the location of NDRC." },
      { letter: "B", label: "Gaya", verdict: "incorrect", text: "Not the location of NDRC." },
      { letter: "C", label: "Darbhanga", verdict: "incorrect", text: "Not the location of NDRC." },
      { letter: "D", label: "Patna", verdict: "correct", text: "Inaugurated in Patna on 4 March 2024." },
    ],
    quickRevTopic: "Dolphin Research Centre",
    quickRevNote: "*",
  },
  {
    number: 23,
    title: "BIOLOGY: PHOTOSYNTHESIS",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText: "Which of the following is the chlorophyll in photosynthesis used for?",
    options: [
      { letter: "A", text: "No function" },
      { letter: "B", text: "Absorbing light" },
      { letter: "C", text: "Reduction of CO₂" },
      { letter: "D", text: "Breaking down water molecules" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) Absorbing light",
    conceptSections: [
      {
        heading: "2. What is chlorophyll?",
        paragraphs: [
          "Chlorophyll is the green pigment in the thylakoid membranes of chloroplasts that absorbs mainly blue and red wavelengths of light energy (reflecting green).",
        ],
        formula: "6CO₂ + 6H₂O + light energy  →  C₆H₁₂O₆ + 6O₂",
        tables: [
          {
            caption: "3. Two stages of photosynthesis",
            headers: ["Stage", "Location", "Key events"],
            rows: [
              ["Light-dependent reactions", "Thylakoid membranes", "Light absorption, ATP & NADPH formed, water split, O₂ released"],
              ["Calvin cycle", "Stroma", "CO₂ fixation into carbohydrates using ATP & NADPH"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "No function", verdict: "incorrect", text: "Chlorophyll is essential for light absorption." },
      { letter: "B", label: "Absorbing light", verdict: "correct", text: "Primary function of chlorophyll." },
      { letter: "C", label: "Reduction of CO₂", verdict: "incorrect", text: "Occurs in the Calvin cycle (stroma)." },
      { letter: "D", label: "Breaking down water molecules", verdict: "incorrect", text: "Takes place via the oxygen-evolving complex associated with Photosystem II." },
    ],
    quickRevTopic: "Chlorophyll",
  },
  {
    number: 24,
    title: "BIHAR CULTURE: SONEPUR MELA",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "What is the name of the one month long cattle fair organized at the confluence of Ganga and Gandak rivers?",
    options: [
      { letter: "A", text: "Purnia Mela" },
      { letter: "B", text: "Katihar Mela" },
      { letter: "C", text: "Sonepur Mela" },
      { letter: "D", text: "More than one of the above" },
    ],
    correctAnswer: "C",
    correctAnswerDisplay: "(C) Sonepur Mela",
    conceptSections: [
      {
        heading: "2. What is Sonepur Mela?",
        paragraphs: [
          "Held at Sonepur in Saran district, Bihar, near the confluence of the Ganga and Gandak rivers. Also known as Harihar Kshetra Mela, traditionally associated with Kartik Purnima and worship of Harihar Nath (combined form of Vishnu and Shiva).",
        ],
        tables: [
          {
            caption: "5. Important Bihar fairs and festivals",
            headers: ["Fair/festival", "District/region", "Significance"],
            rows: [
              ["Sonepur Mela", "Saran", "One of Asia’s largest cattle fairs"],
              ["Pitrapaksha Mela", "Gaya", "Ancestor rituals"],
              ["Shravani Mela", "Sultanganj-Deoghar route", "Shiva pilgrimage"],
              ["Bihula Festival", "Bhagalpur", "Anga folk tradition"],
              ["Sama-Chakeva", "Mithila region", "Folk festival"],
              ["Chhath Puja", "Across Bihar", "Sun worship"],
              ["Rajgir Malmas Mela", "Nalanda", "Religious gathering"],
              ["Mandar Mela", "Banka", "Religious and cultural fair"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Purnia Mela", verdict: "incorrect", text: "Not at the Ganga–Gandak confluence." },
      { letter: "B", label: "Katihar Mela", verdict: "incorrect", text: "Not at the Ganga–Gandak confluence." },
      { letter: "C", label: "Sonepur Mela", verdict: "correct", text: "Held at Sonepur (Saran) near Ganga–Gandak confluence." },
      { letter: "D", label: "More than one", verdict: "incorrect", text: "Only Sonepur Mela matches." },
    ],
    quickRevTopic: "Sonepur Mela",
  },
  {
    number: 25,
    title: "MODERN HISTORY: CONGRESS SESSION AT PATNA",
    section: "70th BPSC Prelims — Batch 1 (Q1–Q25)",
    sectionCode: "B1",
    questionText:
      "Who was the President of the Indian National Congress at Patna Session held in 1912?",
    options: [
      { letter: "A", text: "Saiyed Hassan Imam" },
      { letter: "B", text: "R. N. Madhulkar" },
      { letter: "C", text: "Saiyed Mohammad Bahadur" },
      { letter: "D", text: "Sir S. P. Sinha" },
    ],
    correctAnswer: "B",
    correctAnswerDisplay: "(B) R. N. Mudholkar",
    hasCaution: true,
    cautionNote: "The correct historical spelling is Raghunath Narasinha Mudholkar (R. N. Mudholkar).",
    conceptSections: [
      {
        heading: "2. Correct historical identity",
        paragraphs: [
          "Raghunath Narasinha Mudholkar (R. N. Mudholkar) presided over the 27th session of the Indian National Congress held at Bankipore, Patna, in 1912.",
        ],
        tables: [
          {
            caption: "3. Congress sessions held in Bihar",
            headers: ["Year", "Place", "President"],
            rows: [
              ["1912", "Bankipore, Patna", "R. N. Mudholkar"],
              ["1922", "Gaya", "C. R. Das"],
              ["1940", "Ramgarh", "Maulana Abul Kalam Azad"],
            ],
          },
        ],
      },
    ],
    optionAnalysis: [
      { letter: "A", label: "Saiyed Hassan Imam", verdict: "incorrect", text: "Important nationalist personality, not president of the 1912 Patna session." },
      { letter: "B", label: "R. N. Mudholkar", verdict: "correct", text: "Presided over the 27th INC session at Bankipore, Patna (1912)." },
      { letter: "C", label: "Saiyed Mohammad Bahadur", verdict: "incorrect", text: "Presided over the 1913 Karachi session." },
      { letter: "D", label: "Sir S. P. Sinha", verdict: "incorrect", text: "Important constitutional personality, not the president in 1912." },
    ],
    quickRevTopic: "Congress session, 1912",
    quickRevNote: "*",
  },
]
