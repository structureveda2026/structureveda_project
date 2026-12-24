/**
 * Authentic benchmarked dataset for Mantra & Stotra Library
 * Sourced from Astromantra, Sri Mandir, StotraNidhi, Vignanam, Drik Panchang, and Green Message
 */

export const DEFAULT_MANTRA_BRANCHES = [
  {
    id: "branch-mantra-shiva",
    categorySlug: "mantra",
    slug: "shiva",
    name: "शिव मंत्र संग्रह",
    enName: "Shiva Mantras",
    desc: "Rigvedic and Puranic Shiva mantras including Maha Mrityunjaya and Shiva Panchakshari.",
    stats: "15+ Mantras",
    badge: "Vedic & Healing",
    deity: "shiva",
    imageKey: "deity-shiva.jpg",
    orderIndex: 1,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-vishnu",
    categorySlug: "mantra",
    slug: "vishnu",
    name: "विष्णु मंत्र संग्रह",
    enName: "Vishnu Mantras",
    desc: "Maha Vishnu, Krishna, and Rama mantras including Dvadashakshari and Vishnu Gayatri.",
    stats: "12+ Mantras",
    badge: "Liberation Mantra",
    deity: "vishnu",
    imageKey: "deity-vishnu.jpg",
    orderIndex: 2,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-devi",
    categorySlug: "mantra",
    slug: "devi",
    name: "देवी एवं शक्ति मंत्र",
    enName: "Devi & Shakti Mantras",
    desc: "Durga Navarna, Sarva Mangala Mangalye, and Sri Suktam Shakti mantras.",
    stats: "18+ Mantras",
    badge: "Shakti Sadhana",
    deity: "devi",
    imageKey: "deity-durga.jpg",
    orderIndex: 3,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-gayatri",
    categorySlug: "mantra",
    slug: "gayatri",
    name: "वैदिक गायत्री एवं शांति मंत्र",
    enName: "Vedic Gayatri & Shanti Mantras",
    desc: "Rigvedic Gayatri Mahamantra and cosmic Shanti mantras for peace and spiritual awakening.",
    stats: "15+ Mantras",
    badge: "Vedic Mantra",
    deity: "gayatri",
    imageKey: "deity-saraswati.jpg",
    orderIndex: 4,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-ganesh",
    categorySlug: "mantra",
    slug: "ganesh",
    name: "श्री गणेश मंत्र",
    enName: "Ganesh Mantras",
    desc: "Vakratunda Mahakaya, Gam Ganapataye Namah, and Ganapati Atharvashirsha mantras.",
    stats: "10+ Mantras",
    badge: "Obstacle Remover",
    deity: "ganesh",
    imageKey: "deity-ganesh.jpg",
    orderIndex: 5,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-surya",
    categorySlug: "mantra",
    slug: "surya",
    name: "सूर्य मंत्र संग्रह",
    enName: "Surya Mantras",
    desc: "Surya Gayatri, Aditya Arghya mantras, and solar health chants for vitality and brilliance.",
    stats: "10+ Mantras",
    badge: "Solar Vitality",
    deity: "surya",
    imageKey: "deity-navagraha.jpg",
    orderIndex: 6,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-hanuman",
    categorySlug: "mantra",
    slug: "hanuman",
    name: "हनुमान मंत्र संग्रह",
    enName: "Hanuman Mantras",
    desc: "Manojavam Dhyana mantra, Ham Hanumate Namah, and protection Beej mantras.",
    stats: "10+ Mantras",
    badge: "Strength & Protection",
    deity: "hanuman",
    imageKey: "card-puja.jpg",
    orderIndex: 7,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-agni",
    categorySlug: "mantra",
    slug: "agni",
    name: "श्री अग्नि एवं यज्ञ मंत्र",
    enName: "Agni & Yajna Mantras",
    desc: "Rigvedic Agni Suktam and Agni Gayatri mantras invoking the divine fire messenger.",
    stats: "10+ Mantras",
    badge: "Agni Sukta",
    deity: "agni",
    imageKey: "card-yagya-fire.jpg",
    orderIndex: 8,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-navagraha",
    categorySlug: "mantra",
    slug: "navagraha",
    name: "नवग्रह शांति बीज मंत्र",
    enName: "Navagraha Beej Mantras",
    desc: "Complete 9-planet Tantrokta Beej mantras from Surya to Ketu for astrological remedies.",
    stats: "10+ Mantras",
    badge: "Planetary Remedy",
    deity: "navagraha",
    imageKey: "deity-navagraha.jpg",
    orderIndex: 9,
    status: "ACTIVE",
  },
  {
    id: "branch-mantra-saraswati",
    categorySlug: "mantra",
    slug: "saraswati",
    name: "माँ सरस्वती एवं विद्या मंत्र",
    enName: "Saraswati & Vidya Mantras",
    desc: "Aim Beej mantra and Saraswati Gayatri for learning, eloquence, music, and wisdom.",
    stats: "10+ Mantras",
    badge: "Wisdom & Arts",
    deity: "saraswati",
    imageKey: "deity-saraswati.jpg",
    orderIndex: 10,
    status: "ACTIVE",
  },
];

export const DEFAULT_STOTRA_BRANCHES = [
  {
    id: "branch-stotra-shiva",
    categorySlug: "stotra",
    slug: "shiva",
    name: "शिव स्तोत्र संग्रह",
    enName: "Shiva Stotras",
    desc: "Shiva Panchakshara, Shiva Tandava, Rudrashtakam, and Karpura Gauram hymns.",
    stats: "12+ Stotras",
    badge: "Shiva Stotra",
    deity: "shiva",
    imageKey: "deity-shiva.jpg",
    orderIndex: 1,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-vishnu",
    categorySlug: "stotra",
    slug: "vishnu",
    name: "विष्णु स्तोत्र संग्रह",
    enName: "Vishnu Stotras",
    desc: "Achyutashtakam, Vishnu Sahasranama, Narayana Kavacham, and Madhurashtakam.",
    stats: "12+ Stotras",
    badge: "Vishnu Stotra",
    deity: "vishnu",
    imageKey: "deity-vishnu.jpg",
    orderIndex: 2,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-devi",
    categorySlug: "stotra",
    slug: "devi",
    name: "देवी एवं दुर्गा स्तोत्र",
    enName: "Devi & Durga Stotras",
    desc: "Mahishasura Mardini (Aigiri Nandini), Durga Saptashati Argala, and Devi Kavacham.",
    stats: "15+ Stotras",
    badge: "Shakti Stotra",
    deity: "devi",
    imageKey: "deity-durga.jpg",
    orderIndex: 3,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-ganesh",
    categorySlug: "stotra",
    slug: "ganesh",
    name: "श्री गणेश स्तोत्र",
    enName: "Ganesh Stotras",
    desc: "Sankata Nashana Ganesha Stotram (Narada Purana) and Ganesha Pancharatnam.",
    stats: "10+ Stotras",
    badge: "Ganesh Stotra",
    deity: "ganesh",
    imageKey: "deity-ganesh.jpg",
    orderIndex: 4,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-surya",
    categorySlug: "stotra",
    slug: "surya",
    name: "सूर्य स्तोत्र संग्रह",
    enName: "Surya Stotras",
    desc: "Aditya Hridaya Stotram from Valmiki Ramayana and Surya Ashtakam.",
    stats: "10+ Stotras",
    badge: "Solar Stotra",
    deity: "surya",
    imageKey: "deity-navagraha.jpg",
    orderIndex: 5,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-hanuman",
    categorySlug: "stotra",
    slug: "hanuman",
    name: "हनुमान चालीसा एवं स्तोत्र",
    enName: "Hanuman Stotras & Chalisa",
    desc: "Hanuman Chalisa, Sankata Mochana Hanumanashtak, and Bajrang Baan.",
    stats: "10+ Stotras",
    badge: "Chalisa & Ashtak",
    deity: "hanuman",
    imageKey: "card-puja.jpg",
    orderIndex: 6,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-navagraha",
    categorySlug: "stotra",
    slug: "navagraha",
    name: "नवग्रह स्तोत्र संग्रह",
    enName: "Navagraha Stotras",
    desc: "Vyasadeva's Navagraha Stotram with Phalashruti for planetary peace and balance.",
    stats: "10+ Stotras",
    badge: "Graha Shanti",
    deity: "navagraha",
    imageKey: "deity-navagraha.jpg",
    orderIndex: 7,
    status: "ACTIVE",
  },
  {
    id: "branch-stotra-saraswati",
    categorySlug: "stotra",
    slug: "saraswati",
    name: "सरस्वती एवं महालक्ष्मी स्तोत्र",
    enName: "Saraswati & Lakshmi Stotras",
    desc: "Saraswati Vandana (Ya Kundendu) and Indrakrita Sri Mahalakshmi Ashtakam.",
    stats: "10+ Stotras",
    badge: "Wisdom & Wealth",
    deity: "saraswati",
    imageKey: "deity-lakshmi.jpg",
    orderIndex: 8,
    status: "ACTIVE",
  },
];

export const DEFAULT_MANTRA_ITEMS = [
  {
    id: "ms-mantra-agni-gayatri",
    slug: "shri-agni-gayatri-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-agni",
    branchSlug: "agni",
    deity: "Agni",
    deityHi: "अग्नि देव",
    title: "Shri Agni Gayatri & Rigvedic Agni Aahuti Mantra",
    titleHi: "श्री अग्नि गायत्री एवं ऋग्वेदीय अग्नि मंत्र",
    subtitle:
      "Vedic invocation of Lord Agni—the sacred mouth of all deities, purifier of karma, and carrier of Yajna offerings.",
    subtitleHi:
      "देवताओं के मुख, यज्ञ के पुरोहित एवं समस्त कर्मों के साक्षी श्री अग्निदेव का पावन वैदिक मंत्र।",
    sourceRef: "Rigveda 1.1.1 & Agni Gayatri (Sri Mandir)",
    featuredImage: "card-yagya-fire.jpg",
    sanskrit:
      "ॐ महाज्वालाय विद्महे अग्निदेवाय धीमहि ।\nतन्नो अग्निः प्रचोदयात् ॥\n\nअग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् ।\nहोतारं रत्नधातमम् ॥",
    transliteration:
      "Oṁ Mahājvālāya Vidmahe Agnidevāya Dhīmahi |\nTanno Agniḥ Pracodayāt ||\n\nAgnimīḻe Purohitaṁ Yajñasya Devamṛtvijam |\nHotāraṁ Ratnadhātamam ||",
    hindiTranslation:
      "हम महाज्वाला स्वरूप भगवान अग्निदेव का ध्यान करते हैं; वे हमारे मन, बुद्धि और भविष्य को अपने दिव्य तेज से आलोकित करें। हम यज्ञ के पुरोहित, देवस्वरूप ऋत्विज, आहुति पहुँचाने वाले होता और भक्तों को रत्न (समृद्धि) प्रदान करने वाले अग्निदेव की स्तुति करते हैं।",
    englishTranslation:
      "We meditate upon the great radiant form of Lord Agni; may Agni illuminate our intellect and future with divine brilliance. I praise Agni, the household priest of the sacrifice, the luminous minister, the invoker, and the supreme bestower of treasures.",
    hinglishTranslation:
      "Hum Mahajwala swaroop Bhagwan Agnidev ka dhyan karte hain; ve hamari buddhi aur bhavishya ko apne divya tej se prakashit karein. Hum yajna ke purohit aur ratna-samriddhi dene wale Agnidev ki stuti karte hain.",
    verses: [
      {
        verseNo: 1,
        sanskrit: "ॐ अग्नये नमः ॥",
        transliteration: "Oṁ Agnaye Namaḥ ||",
        meaningHi:
          "हे अग्निदेव! मेरा प्रणाम स्वीकार करें और हमारे पूजन एवं हवन अनुष्ठान को सफल बनाएं।",
        meaningEn:
          "Salutations to Lord Agni; accept our obeisance and sanctify our worship and sacred fire offerings.",
      },
      {
        verseNo: 2,
        sanskrit:
          "ॐ महाज्वालाय विद्महे अग्निदेवाय धीमहि । तन्नो अग्निः प्रचोदयात् ॥",
        transliteration:
          "Oṁ Mahājvālāya Vidmahe Agnidevāya Dhīmahi | Tanno Agniḥ Pracodayāt ||",
        meaningHi:
          "हे महाज्वाला स्वरूप अग्नि देव! हम आपका ध्यान करते हैं; आप हमारी बुद्धि और जीवन को दिव्य प्रकाश से आलोकित करें।",
        meaningEn:
          "We meditate upon the Supreme Flame Agni; may Lord Agni inspire and illuminate our intellect.",
      },
      {
        verseNo: 3,
        sanskrit:
          "अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् । होतारं रत्नधातमम् ॥",
        transliteration:
          "Agnimīḻe Purohitaṁ Yajñasya Devamṛtvijam | Hotāraṁ Ratnadhātamam ||",
        meaningHi:
          "मैं यज्ञ के पुरोहित, देवस्वरूप ऋत्विज, होता तथा अपार ऐश्वर्य-रत्न धारण करने वाले अग्निदेव की वंदना करता हूँ।",
        meaningEn:
          "I adore Agni, the priest of the Yajna, the radiant divine officiant, the invoker, and the greatest bestower of wealth.",
      },
    ],
    canonAnga: {
      rishi: "Madhuchhanda Vaishvamitra (मधुच्छन्दा वैश्वामित्र)",
      chhandas: "Gayatri (गायत्री)",
      devata: "Agnideva (भगवान अग्निदेव)",
      beejam: "Ram (रं)",
      shakti: "Svaha (स्वाहा)",
      keelakam: "Prachodayat (प्रचोदयात्)",
    },
    vidhi: {
      bestDay: "Sunday or Tuesday / Daily Homa",
      muhurat: "Sunrise (Pratah Sandhya) or Yajna Havan time",
      direction: "East (Purva) or South-East (Agneya)",
      asana: "Red or Kusha grass mat",
      mala: "Rudraksha or Red Sandalwood Mala",
      sankhya: "108",
      samagri:
        "Pure Cow Ghee, Mango wood samidha, Til, Jau, Camphor, Red flowers",
    },
    benefits: [
      {
        category: "Purification & Energy",
        textHi:
          "तन, मन और घर के वातावरण की शुद्धि होकर सकारात्मक तेज का संचार होता है।",
        textEn:
          "Purifies mind, body, and living space while radiating vibrant positive energy.",
      },
      {
        category: "Prosperity & Wealth",
        textHi:
          "यज्ञ की आहुतियाँ देवताओं तक पहुँचती हैं और घर में अन्न-धन व ऐश्वर्य की वृद्धि होती है।",
        textEn:
          "Carries offerings to the deities and invites abundance, nourishment, and material prosperity.",
      },
      {
        category: "Protection from Fear",
        textHi:
          "अग्नि की दिव्य ऊर्जा नकारात्मक शक्तियों, बुरी दृष्टि और भय का नाश करती है।",
        textEn:
          "Dispels fear, negative vibrations, and obstacles through Agni's transformative power.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Madhuchhanda Vaishvamitra",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Harmonizes Agni Tattva (Manipura Chakra), strengthens Mars (Mangala) and Sun (Surya), and removes Vastu Agneya-kona dosha.",
    tags: ["Agni", "SriMandir", "Rigveda", "Havan", "Yajna", "Purification"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 1,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-maha-mrityunjaya",
    slug: "maha-mrityunjaya-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-shiva",
    branchSlug: "shiva",
    deity: "Shiva",
    deityHi: "भगवान शिव (त्र्यम्बक)",
    title: "Maha Mrityunjaya Mantra (Tryambakam)",
    titleHi: "महामृत्युंजय मंत्र (संजीवनी महामंत्र)",
    subtitle:
      "The supreme Rigvedic healing and Moksha mantra revealed to Sage Vashistha & Markandeya.",
    subtitleHi:
      "अकाल मृत्यु भय नाशक, आरोग्य प्रदाता एवं मोक्ष दायिनी ऋग्वेदीय संजीवनी साधना।",
    sourceRef: "Rigveda 7.59.12 (Astromantra Benchmark)",
    featuredImage: "deity-shiva.jpg",
    sanskrit:
      "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात् ॥",
    transliteration:
      "Oṁ Tryambakaṁ Yajāmahe Sugandhiṁ Puṣṭivardhanam |\nUrvārukamiva Bandhanān Mṛtyormukṣīya Māmṛtāt ||",
    hindiTranslation:
      "हम तीन नेत्रों वाले, सुगंधित एवं समस्त प्राणियों का पोषण करने वाले भगवान शिव की आराधना करते हैं। जैसे पका हुआ खरबूजा अपनी बेल के बंधन से सहज ही मुक्त हो जाता है, वैसे ही आप हमें मृत्यु के बंधन से मुक्त करें, किंतु अमरता (मोक्ष) से अलग न करें।",
    englishTranslation:
      "We worship the Three-Eyed Lord Shiva, who is fragrant and nourishes all beings. Just as a ripe fruit effortlessly detaches from its vine, may He liberate us from death and bondage, but never from Immortality.",
    hinglishTranslation:
      "Hum teen netron wale, sugandhit aur sabhi jeevon ko poshan dene wale Bhagwan Shiv ki aradhana karte hain. Jaise paka hua phal daali se sahaj hi mukt ho jata hai, vaise hi Prabhu hume mrityu ke bandhan se mukt karein par amritatva se kabhi alag na karein.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् । उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय मामृतात् ॥",
        transliteration:
          "Oṁ Tryambakaṁ Yajāmahe Sugandhiṁ Puṣṭivardhanam | Urvārukamiva Bandhanān Mṛtyormukṣīya Māmṛtāt ||",
        meaningHi:
          "हम त्रिनेत्र भगवान त्र्यम्बक रुद्र की उपासना करते हैं; वे हमें रोग और अकाल मृत्यु से मुक्त कर अमृतत्व प्रदान करें।",
        meaningEn:
          "We worship the three-eyed Tryambaka; may He free us from the clutches of death and grant immortality.",
      },
    ],
    canonAnga: {
      rishi: "Maharshi Vashistha / Markandeya (महर्षि वशिष्ठ)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Lord Tryambaka Rudra (श्री त्र्यम्बक रुद्र)",
      beejam: "Hroum (ह्रौं)",
      shakti: "Jum (जूं)",
      keelakam: "Sah (सः)",
    },
    vidhi: {
      bestDay: "Monday or Pradosh Vrat",
      muhurat: "Brahma Muhurta (4:00 AM - 6:00 AM) or Pradosh Kaal",
      direction: "North or North-East (Ishanya)",
      asana: "White woolen or Kusha mat",
      mala: "5-Mukhi Rudraksha Mala",
      sankhya: "108",
      samagri:
        "Bilva patra, Gangajal, Raw milk, White sandalwood, Dhatura, Ghee lamp",
    },
    benefits: [
      {
        category: "Health & Longevity",
        textHi:
          "असाध्य रोगों से लड़ने की शक्ति मिलती है और अकाल मृत्यु का भय समाप्त होता है।",
        textEn:
          "Boosts vital pranic immunity, supports recovery from severe illness, and wards off untimely death.",
      },
      {
        category: "Astrological Shield",
        textHi:
          "मारकेश दशा, शनि साढ़े साती और राहु-केतु के अशुभ गोचर का शमन करता है।",
        textEn:
          "Pacifies Markesh Dasha, Saturn Sade Sati, and severe Rahu-Ketu planetary afflictions.",
      },
    ],
    count: "108 Chants (1 Mala) / 1.25 Lakh Anushthan",
    rishi: "Maharshi Vashistha",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Supreme Vedic remedy for Markesh Dasha, Moon/Saturn afflictions, and prolonged health crises.",
    tags: ["Shiva", "MahaMrityunjaya", "Rigveda", "Healing", "MarkeshRemedy"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 2,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-vasudeva-dvadashakshari",
    slug: "om-namo-bhagavate-vasudevaya",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-vishnu",
    branchSlug: "vishnu",
    deity: "Vishnu",
    deityHi: "भगवान विष्णु / श्रीकृष्ण",
    title: "Om Namo Bhagavate Vasudevaya (Dvadashakshari Mantra)",
    titleHi: "ॐ नमो भगवते वासुदेवाय (द्वादशाक्षर मंत्र)",
    subtitle:
      "The supreme twelve-syllable Mukti mantra of Lord Vishnu and Sri Krishna.",
    subtitleHi:
      "भगवान श्रीहरि विष्णु एवं श्रीकृष्ण का परम पावन द्वादशाक्षर मोक्ष मंत्र।",
    sourceRef: "Shrimad Bhagavatam & Vishnu Purana (Drik Panchang)",
    featuredImage: "deity-vishnu.jpg",
    sanskrit: "ॐ नमो भगवते वासुदेवाय ॥",
    transliteration: "Oṁ Namo Bhagavate Vāsudevāya ||",
    hindiTranslation:
      "ॐ, सर्वव्यापक, समस्त ऐश्वर्यों से युक्त, सबके अंतर्यामी भगवान श्री वासुदेव (विष्णु/कृष्ण) को मेरा सादर प्रणाम है।",
    englishTranslation:
      "Om, I bow in complete surrender to the Supreme Lord Vasudeva (Vishnu/Krishna), who dwells within all beings.",
    hinglishTranslation:
      "Om, sabhi praniyon ke antaryami aur sampoorn aishwarya ke swami Bhagwan Shri Vasudev (Vishnu/Krishna) ko mera pranam hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit: "ॐ नमो भगवते वासुदेवाय ॥",
        transliteration: "Oṁ Namo Bhagavate Vāsudevāya ||",
        meaningHi: "सर्वव्यापी भगवान श्री वासुदेव को बारंबार नमन।",
        meaningEn: "Prostrations unto the all-pervading Supreme Lord Vasudeva.",
      },
    ],
    canonAnga: {
      rishi: "Prajapati / Narada Rishi (प्रजापति / नारद)",
      chhandas: "Gayatri / Anushtup",
      devata: "Lord Vasudeva Vishnu (श्री वासुदेव विष्णु)",
      beejam: "Om (ॐ)",
      shakti: "Namah (नमः)",
      keelakam: "Vasudevaya (वासुदेवाय)",
    },
    vidhi: {
      bestDay: "Thursday or Ekadashi",
      muhurat: "Brahma Muhurta or Evening Sandhya",
      direction: "East or North",
      asana: "Yellow silk or Kusha mat",
      mala: "Tulsi Mala (108 beads)",
      sankhya: "108",
      samagri: "Tulsi leaves, Yellow flowers, Chandan, Panchamrit, Ghee diya",
    },
    benefits: [
      {
        category: "Liberation (Moksha)",
        textHi:
          "जन्म-मरण के बंधन से मुक्ति तथा भगवान विष्णु की परम भक्ति प्राप्त होती है।",
        textEn:
          "Purifies karmic impressions and guides the seeker toward liberation and divine devotion.",
      },
      {
        category: "Peace & Protection",
        textHi: "मानसिक अशांति, भय और जीवन की बाधाओं से रक्षा होती है।",
        textEn:
          "Dissolves anxiety, protects the household, and fosters serene Sattvic clarity.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Prajapati / Narada",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Strengthens Jupiter (Brihaspati) and brings harmony during Guru-Chandal or Vish-Yoga transits.",
    tags: ["Vishnu", "Krishna", "Dvadashakshari", "Moksha", "Ekadashi"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 3,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-vishnu-gayatri",
    slug: "shri-vishnu-gayatri-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-vishnu",
    branchSlug: "vishnu",
    deity: "Vishnu",
    deityHi: "भगवान श्री नारायण",
    title: "Shri Vishnu Gayatri Mantra",
    titleHi: "श्री विष्णु गायत्री मंत्र",
    subtitle:
      "Sacred Vedic Gayatri invoking Narayana for preservation, dharma, and radiant wisdom.",
    subtitleHi:
      "धर्म, सद्बुद्धि एवं श्रीहरि के संरक्षण हेतु पावन श्री विष्णु गायत्री मंत्र।",
    sourceRef: "Mahanarayana Upanishad / Taittiriya Aranyaka",
    featuredImage: "deity-vishnu.jpg",
    sanskrit:
      "ॐ नारायणाय विद्महे वासुदेवाय धीमहि ।\nतन्नो विष्णुः प्रचोदयात् ॥",
    transliteration:
      "Oṁ Nārāyaṇāya Vidmahe Vāsudevāya Dhīmahi |\nTanno Viṣṇuḥ Pracodayāt ||",
    hindiTranslation:
      "हम सर्वव्यापक भगवान नारायण को जानते हैं तथा वासुदेव का ध्यान करते हैं; वे भगवान विष्णु हमारी बुद्धि को सन्मार्ग पर प्रेरित करें।",
    englishTranslation:
      "We know Lord Narayana and meditate upon Vasudeva; may Lord Vishnu inspire and illuminate our intellect.",
    hinglishTranslation:
      "Hum sarvavyapak Bhagwan Narayan ko jante hain aur Vasudev ka dhyan karte hain; ve Bhagwan Vishnu hamari buddhi ko satmarg par prerit karein.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "ॐ नारायणाय विद्महे वासुदेवाय धीमहि । तन्नो विष्णुः प्रचोदयात् ॥",
        transliteration:
          "Oṁ Nārāyaṇāya Vidmahe Vāsudevāya Dhīmahi | Tanno Viṣṇuḥ Pracodayāt ||",
        meaningHi:
          "नारायण का बोध, वासुदेव का ध्यान—भगवान विष्णु हमारी चेतना को जागृत करें।",
        meaningEn:
          "Knowing Narayana and meditating on Vasudeva, may Vishnu illumine our minds.",
      },
    ],
    canonAnga: {
      rishi: "Narayana Rishi (नारायण ऋषि)",
      chhandas: "Gayatri (गायत्री)",
      devata: "Lord Vishnu Narayana (श्री विष्णु नारायण)",
      beejam: "Om (ॐ)",
      shakti: "Narayanaya (नारायणाय)",
      keelakam: "Prachodayat (प्रचोदयात्)",
    },
    vidhi: {
      bestDay: "Thursday or Wednesday",
      muhurat: "Morning sunrise",
      direction: "East",
      asana: "Yellow cloth or Kusha mat",
      mala: "Tulsi or Sphatik Mala",
      sankhya: "108",
      samagri: "Tulsi dal, Yellow flowers, Turmeric tilak, Ghee lamp",
    },
    benefits: [
      {
        category: "Harmony & Stability",
        textHi: "जीवन में स्थिरता, धर्म-निष्ठा और पारिवारिक सुख-शांति आती है।",
        textEn:
          "Establishes emotional balance, household harmony, and righteous discernment.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Narayana Rishi",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Enhances benefic Mercury (Budha) and Jupiter (Brihaspati) in the natal chart.",
    tags: ["Vishnu", "Gayatri", "Narayana", "Upanishad"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 4,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-devi-navarna",
    slug: "shri-durga-navarna-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-devi",
    branchSlug: "devi",
    deity: "Devi",
    deityHi: "माँ दुर्गा / चामुण्डा",
    title: "Shri Durga Navarna Mantra (Nine-Syllable Shakti Mantra)",
    titleHi: "श्री दुर्गा नवार्ण महामंत्र",
    subtitle:
      "The potent nine-syllable mantra uniting Mahakali (Aim), Mahalakshmi (Hreem), and Mahasaraswati (Kleem).",
    subtitleHi:
      "महाकाली, महालक्ष्मी एवं महासरस्वती की संयुक्त महाशक्ति से युक्त दुर्गा सप्तशती का मूल नवार्ण मंत्र।",
    sourceRef: "Durga Saptashati / Markandeya Purana (Sri Mandir)",
    featuredImage: "deity-durga.jpg",
    sanskrit: "ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे ॥",
    transliteration: "Oṁ Aiṁ Hrīṁ Klīṁ Cāmuṇḍāyai Vicce ||",
    hindiTranslation:
      "ॐ (प्रणव), ऐं (महासरस्वती ज्ञान बीज), ह्रीं (महालक्ष्मी माया बीज), क्लीं (महाकाली काम-शक्ति बीज) स्वरूपिणी चण्ड-मुण्ड विनाशिनी माँ चामुण्डा को मेरा नमन है।",
    englishTranslation:
      "Om; invoking the supreme wisdom (Aim), cosmic radiance (Hreem), and transformative power (Kleem), I bow to Goddess Chamunda (Durga), the slayer of all inner and outer negativities.",
    hinglishTranslation:
      "Om, Aim (Gyan), Hreem (Shakti) aur Kleem (Samriddhi) beejon se yukt Maa Chamunda Durga ko mera koti-koti pranam.",
    verses: [
      {
        verseNo: 1,
        sanskrit: "ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे ॥",
        transliteration: "Oṁ Aiṁ Hrīṁ Klīṁ Cāmuṇḍāyai Vicce ||",
        meaningHi:
          "त्रिगुणात्मिका महाशक्ति माँ चामुण्डा हमें ज्ञान, ऐश्वर्य और अभय प्रदान करें।",
        meaningEn:
          "May the threefold Supreme Mother Chamunda bless us with wisdom, prosperity, and fearlessness.",
      },
    ],
    canonAnga: {
      rishi: "Brahma, Vishnu & Rudra (ब्रह्मा, विष्णु, रुद्र)",
      chhandas: "Gayatri, Ushnik & Anushtup",
      devata: "Mahakali, Mahalakshmi, Mahasaraswati",
      beejam: "Aim Hreem Kleem (ऐं ह्रीं क्लीं)",
      shakti: "Chamundayai (चामुण्डायै)",
      keelakam: "Vichche (विच्चे)",
    },
    vidhi: {
      bestDay: "Tuesday, Friday, Ashtami, or Navratri",
      muhurat: "Brahma Muhurta or Midnight (Nishitha Kaal)",
      direction: "East or North",
      asana: "Red woolen mat",
      mala: "Red Chandan, Rudraksha, or Sphatik Mala",
      sankhya: "108",
      samagri: "Red hibiscus flowers, Kumkum, Cloves, Camphor, Ghee lamp",
    },
    benefits: [
      {
        category: "Protection & Courage",
        textHi:
          "नकारात्मक ऊर्जा, भय और शत्रु बाधाओं से अमोघ रक्षा कवच प्राप्त होता है।",
        textEn:
          "Builds an impenetrable spiritual shield against negativity, fear, and hidden adversaries.",
      },
      {
        category: "Tri-Shakti Awakening",
        textHi:
          "बुद्धि (ऐं), समृद्धि (ह्रीं) और आकर्षण/शक्ति (क्लीं) तीनों का संतुलित विकास होता है।",
        textEn:
          "Harmonizes wisdom, abundance, and dynamic willpower simultaneously.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Brahma-Vishnu-Rudra",
    chhandas: "Gayatri-Ushnik-Anushtup",
    astrologicalRemedy:
      "Pacifies Rahu, Ketu, and Saturn afflictions while empowering Venus (Shukra) and Mars (Mangala).",
    tags: ["Devi", "Durga", "Navarna", "Navratri", "SriMandir", "Shakti"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 5,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-sarva-mangala",
    slug: "sarva-mangala-mangalye-devi-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-devi",
    branchSlug: "devi",
    deity: "Devi",
    deityHi: "माँ नारायणी (दुर्गा)",
    title: "Sarva Mangala Mangalye (Devi Durga Auspicious Mantra)",
    titleHi: "सर्वमंगल मांगल्ये (श्री दुर्गा कल्याण मंत्र)",
    subtitle:
      "Universal prayer from Durga Saptashati for auspiciousness, shelter, and fulfillment of all goals.",
    subtitleHi:
      "संपूर्ण मनोरथ सिद्धि एवं सर्वकल्याण हेतु श्री दुर्गा सप्तशती का पावन श्लोक मंत्र।",
    sourceRef: "Durga Saptashati Ch. 11.10 (Sri Mandir)",
    featuredImage: "deity-durga.jpg",
    sanskrit:
      "सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
    transliteration:
      "Sarvamaṅgalamāṅgalye Śive Sarvārthasādhike |\nŚaraṇye Tryambake Gauri Nārāyaṇi Namostu Te ||",
    hindiTranslation:
      "हे नारायणी! आप सब प्रकार के मंगल प्रदान करने वाली मंगलमयी हैं, कल्याणदायिनी शिवा हैं, सब पुरुषार्थों को सिद्ध करने वाली हैं, शरणागतवत्सला, तीन नेत्रों वाली एवं गौरी हैं; आपको बारंबार नमस्कार है।",
    englishTranslation:
      "O Goddess Narayani, You are the auspiciousness of all that is auspicious, the benevolent consort of Shiva, the fulfiller of all objectives, the supreme refuge, three-eyed, and radiant Gauri—salutations to You!",
    hinglishTranslation:
      "He Narayani! Aap sabhi mangalon ko dene wali, sabhi karyon ko siddh karne wali, sharan dene wali, trinetra Gauri hain; aapko mera barambar pranam hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके । शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते ॥",
        transliteration:
          "Sarvamaṅgalamāṅgalye Śive Sarvārthasādhike | Śaraṇye Tryambake Gauri Nārāyaṇi Namostu Te ||",
        meaningHi: "सर्वमंगलमयी माँ दुर्गा नारायणी को नमन।",
        meaningEn: "Salutations to the all-auspicious Mother Narayani.",
      },
    ],
    canonAnga: {
      rishi: "Maharshi Markandeya (महर्षि मार्कण्डेय)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Bhagavati Narayani Durga (भगवती नारायणी)",
      beejam: "Hreem (ह्रीं)",
      shakti: "Dum (दुं)",
      keelakam: "Namostu Te (नमोऽस्तु ते)",
    },
    vidhi: {
      bestDay: "Friday, Tuesday, or Navratri",
      muhurat: "Morning or Evening Aarti",
      direction: "East or North",
      asana: "Red mat",
      mala: "Rudraksha or Red Chandan Mala",
      sankhya: "108",
      samagri: "Red flowers, Kumkum, Incense, Ghee diya",
    },
    benefits: [
      {
        category: "Success & Auspiciousness",
        textHi:
          "हर शुभ कार्य की शुरुआत में बाधाएं दूर होती हैं और कार्य सिद्धि मिलती है।",
        textEn:
          "Removes obstacles before new endeavors and blesses family life with auspiciousness.",
      },
    ],
    count: "108 Chants (1 Mala) or 11 Daily",
    rishi: "Maharshi Markandeya",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Restores harmony during Rahu/Moon stress and enhances domestic auspiciousness.",
    tags: ["Devi", "DurgaSaptashati", "SarvaMangala", "SriMandir"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 6,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-gayatri-maha",
    slug: "gayatri-maha-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-gayatri",
    branchSlug: "gayatri",
    deity: "Gayatri",
    deityHi: "माँ गायत्री / सविता देव",
    title: "Gayatri Maha Mantra (Rigveda 3.62.10)",
    titleHi: "गायत्री महामंत्र (वेदमाता स्तुति)",
    subtitle:
      "The supreme 24-syllable Vedic mantra revealed to Brahmarshi Vishwamitra for illuminating intellect (Dhi).",
    subtitleHi:
      "ऋग्वेद ३.६२.१० - सद्बुद्धि, तेज एवं आत्म-जागरण का सर्वोत्कृष्ट वैदिक महामंत्र।",
    sourceRef: "Rigveda 3.62.10 (Astromantra Benchmark)",
    featuredImage: "deity-saraswati.jpg",
    sanskrit:
      "ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥",
    transliteration:
      "Oṁ Bhūrbhuvaḥ Svaḥ Tatsaviturvareṇyaṁ\nBhargo Devasya Dhīmahi Dhiyo Yo Naḥ Pracodayāt ||",
    hindiTranslation:
      "हम उस प्राणस्वरूप, दुःखनाशक, सुखस्वरूप, श्रेष्ठ, तेजस्वी, पापनाशक, देवस्वरूप परमात्मा (सविता) को अपनी अंतरात्मा में धारण करते हैं; वह परमात्मा हमारी बुद्धि को सन्मार्ग पर प्रेरित करे।",
    englishTranslation:
      "We meditate upon the supreme, adorable divine effulgence of Savitr (the Cosmic Solar Creator). May that Divine Light illuminate our intellect and inspire us toward righteousness.",
    hinglishTranslation:
      "Hum us pranaswaroop, dukh-nashak, tejaswi Savita Parmatma ke divya prakash ka dhyan karte hain; ve hamari buddhi ko satmarg par prerit karein.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥",
        transliteration:
          "Oṁ Bhūrbhuvaḥ Svaḥ Tatsaviturvareṇyaṁ Bhargo Devasya Dhīmahi Dhiyo Yo Naḥ Pracodayāt ||",
        meaningHi:
          "तीनों लोकों के स्रष्टा सविता देव हमारी बुद्धि को सन्मार्ग की ओर प्रेरित करें।",
        meaningEn:
          "May the Supreme Solar Reality illumine our intellect across all three planes of existence.",
      },
    ],
    canonAnga: {
      rishi: "Brahmarshi Vishwamitra (ब्रह्मर्षि विश्वामित्र)",
      chhandas: "Gayatri (गायत्री - २४ अक्षर)",
      devata: "Savita / Goddess Gayatri (सविता देव / माँ गायत्री)",
      beejam: "Om (ॐ)",
      shakti: "Bhur Bhuvah Svah (भूर्भुवः स्वः)",
      keelakam: "Prachodayat (प्रचोदयात्)",
    },
    vidhi: {
      bestDay: "Daily (Trikala Sandhya) / Sunday",
      muhurat: "Dawn Sunrise, Solar Noon, Sunset",
      direction: "East (Morning) / West (Evening)",
      asana: "Kusha grass mat or Yellow woolen mat",
      mala: "Tulsi, Chandan, or Rudraksha Mala",
      sankhya: "108",
      samagri:
        "Copper vessel with water (Arghya), Yellow flowers, Incense, Ghee lamp",
    },
    benefits: [
      {
        category: "Intellect & Memory",
        textHi:
          "स्मरण शक्ति, एकाग्रता और विवेक-बुद्धि का अद्भुत विकास होता है।",
        textEn:
          "Sharpens focus, memory retention, and higher intuitive wisdom.",
      },
      {
        category: "Chakra Awakening",
        textHi: "२४ अक्षरों के नाद से सूक्ष्म नाड़ी चक्रों का परिशोधन होता है।",
        textEn:
          "Resonates through the 24 subtle energetic centers to purify consciousness.",
      },
    ],
    count: "108 Chants (1 Mala) / 3 Malas",
    rishi: "Brahmarshi Vishwamitra",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Strengthens Sun (Surya) in natal chart, enhancing leadership, confidence, and clarity.",
    tags: ["Gayatri", "Rigveda", "VedicMantra", "Astromantra", "Intellect"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 7,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-vakratunda-ganesh",
    slug: "vakratunda-mahakaya-ganesh-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-ganesh",
    branchSlug: "ganesh",
    deity: "Ganesh",
    deityHi: "भगवान श्री गणेश",
    title: "Vakratunda Mahakaya & Ganesh Mool Mantra",
    titleHi: "वक्रतुण्ड महाकाय एवं श्री गणेश मूल मंत्र",
    subtitle:
      "The universal invocation of Vighnaharta Ganesha chanted before every auspicious beginning.",
    subtitleHi:
      "प्रत्येक शुभ कार्य के आरंभ में निर्विघ्न सफलता हेतु श्री गणेश का पावन महामंत्र।",
    sourceRef: "Mudgala Purana & Ganapati Upanishad (Drik Panchang)",
    featuredImage: "deity-ganesh.jpg",
    sanskrit:
      "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥\n\nॐ गं गणपतये नमः ॥",
    transliteration:
      "Vakratuṇḍa Mahākāya Sūryakoṭi Samaprabha |\nNirvighnaṁ Kuru Me Deva Sarvakāryeṣu Sarvadā ||\n\nOṁ Gaṁ Gaṇapataye Namaḥ ||",
    hindiTranslation:
      "हे घुमावदार सूँड़ वाले, विशालकाय और करोड़ों सूर्यों के समान तेजस्वी श्री गणेश! मेरे समस्त कार्यों को सदा सर्वदा निर्विघ्न रूप से पूर्ण कीजिए। ॐ गं गणपतये नमः।",
    englishTranslation:
      "O Lord Ganesha of the curved trunk, immense form, and brilliance equal to ten million suns, please make all my endeavors completely free of obstacles forever. Om Gam Ganapataye Namah.",
    hinglishTranslation:
      "He Vakratunda, Mahakaya aur karodon Suryon ke saman tejaswi Bhagwan Ganesh! Mere sabhi karyon ko sada nirvighna poorna kijiye. Om Gam Ganapataye Namah.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥",
        transliteration:
          "Vakratuṇḍa Mahākāya Sūryakoṭi Samaprabha | Nirvighnaṁ Kuru Me Deva Sarvakāryeṣu Sarvadā ||",
        meaningHi: "हे देव! हमारे सभी कार्यों को सर्वदा बाधा-रहित बनाएं।",
        meaningEn:
          "O Lord, remove all obstacles from my undertakings at all times.",
      },
      {
        verseNo: 2,
        sanskrit: "ॐ गं गणपतये नमः ॥",
        transliteration: "Oṁ Gaṁ Gaṇapataye Namaḥ ||",
        meaningHi: "बीज मंत्र 'गं' सहित भगवान गणपति को नमन।",
        meaningEn: "Salutations to Lord Ganapati with the sacred Gam Beeja.",
      },
    ],
    canonAnga: {
      rishi: "Ganaka Rishi (गणक ऋषि)",
      chhandas: "Anushtup / Nichrit Gayatri",
      devata: "Lord Maha Ganapati (भगवान महागणपति)",
      beejam: "Gam (गं)",
      shakti: "Svaha / Namah",
      keelakam: "Sarvakaryeshu Sarvada",
    },
    vidhi: {
      bestDay: "Wednesday or Sankashti Chaturthi",
      muhurat: "Morning after bath",
      direction: "North or East",
      asana: "Red or Yellow mat",
      mala: "Red Sandalwood, Rudraksha, or Haldi Mala",
      sankhya: "108",
      samagri:
        "Durva grass (21 blades), Modak/Ladoo, Red hibiscus, Vermilion (Sindoor)",
    },
    benefits: [
      {
        category: "Obstacle Removal",
        textHi:
          "नए व्यवसाय, शिक्षा और यात्रा में आने वाली समस्त अड़चनें दूर होती हैं।",
        textEn:
          "Clears delays in career, education, business launches, and new ventures.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Ganaka Rishi",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Pacifies Ketu dosha and strengthens Mercury (Budha) for sharp intellect and communication.",
    tags: ["Ganesh", "Vakratunda", "MoolMantra", "Vighnaharta", "KetuRemedy"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 8,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-surya-gayatri",
    slug: "surya-gayatri-aditya-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-surya",
    branchSlug: "surya",
    deity: "Surya",
    deityHi: "भगवान सूर्य देव",
    title: "Shri Surya Gayatri & Aditya Arghya Mantra",
    titleHi: "श्री सूर्य गायत्री एवं आदित्य अर्घ्य मंत्र",
    subtitle:
      "Morning solar invocation for radiant vitality, eye health, and leadership brilliance.",
    subtitleHi:
      "प्रातःकाल सूर्य अर्घ्य के साथ आरोग्य, तेज एवं आत्मबल प्रदान करने वाला सूर्य मंत्र।",
    sourceRef: "Taittiriya Aranyaka & Sri Mandir",
    featuredImage: "deity-navagraha.jpg",
    sanskrit:
      "ॐ भास्कराय विद्महे महातेजाय धीमहि ।\nतन्नो सूर्यः प्रचोदयात् ॥\n\nॐ घृणिः सूर्याय नमः ॥",
    transliteration:
      "Oṁ Bhāskarāya Vidmahe Mahātejāya Dhīmahi |\nTanno Sūryaḥ Pracodayāt ||\n\nOṁ Ghṛṇiḥ Sūryāya Namaḥ ||",
    hindiTranslation:
      "हम प्रकाश के दाता भगवान भास्कर का ज्ञान प्राप्त करते हैं और महातेजस्वी सूर्यदेव का ध्यान करते हैं; वे सूर्यदेव हमारी बुद्धि को सन्मार्ग पर प्रेरित करें।",
    englishTranslation:
      "We meditate upon Lord Bhaskara, the luminous source of cosmic brilliance. May Lord Surya illumine our intellect and vitalize our spirit.",
    hinglishTranslation:
      "Hum prakash ke swami Bhagwan Bhaskar ka dhyan karte hain; ve Mahatejaswi Suryadev hamari buddhi ko satmarg par prerit karein.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "ॐ भास्कराय विद्महे महातेजाय धीमहि । तन्नो सूर्यः प्रचोदयात् ॥",
        transliteration:
          "Oṁ Bhāskarāya Vidmahe Mahātejāya Dhīmahi | Tanno Sūryaḥ Pracodayāt ||",
        meaningHi: "महातेजस्वी भगवान भास्कर हमारी बुद्धि को प्रकाशित करें।",
        meaningEn: "May the supremely radiant Surya illuminate our intellect.",
      },
      {
        verseNo: 2,
        sanskrit: "ॐ घृणिः सूर्याय नमः ॥",
        transliteration: "Oṁ Ghṛṇiḥ Sūryāya Namaḥ ||",
        meaningHi: "किरणमाली भगवान सूर्य को सादर प्रणाम।",
        meaningEn: "Salutations to the radiant Sun God.",
      },
    ],
    canonAnga: {
      rishi: "Hiranyastupa / Vishwamitra (हिरण्यस्तूप / विश्वामित्र)",
      chhandas: "Gayatri (गायत्री)",
      devata: "Lord Surya Narayana (श्री सूर्य नारायण)",
      beejam: "Hraam Hreem Hroum (ह्रां ह्रीं ह्रौं)",
      shakti: "Ghrinih (घृणिः)",
      keelakam: "Prachodayat (प्रचोदयात्)",
    },
    vidhi: {
      bestDay: "Sunday (Ravivar)",
      muhurat: "Sunrise (within 1 hour of Surya Udaya)",
      direction: "East (facing rising Sun)",
      asana: "Standing barefoot on clean mat / Red woolen asana",
      mala: "Red Sandalwood or Rudraksha Mala",
      sankhya: "108",
      samagri:
        "Copper Lota with water, Red Roli, Akshata, Red flower for Arghya",
    },
    benefits: [
      {
        category: "Vitality & Eyesight",
        textHi: "नेत्र ज्योति, हृदय बल और शारीरिक स्फूर्ति में वृद्धि होती है।",
        textEn:
          "Supports eye clarity, physical vitality, and uplifting morning energy.",
      },
      {
        category: "Authority & Career",
        textHi:
          "राजकीय सम्मान, प्रशासनिक सफलता और आत्म-विश्वास प्राप्त होता है।",
        textEn: "Boosts leadership aura, confidence, and career recognition.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Hiranyastupa",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Direct remedy for debilitated or afflicted Sun (Surya) in Libra or Saturn-aspect.",
    tags: ["Surya", "Sun", "Arghya", "SriMandir", "Vitality"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 9,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-hanuman-manojavam",
    slug: "hanuman-manojavam-mool-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-hanuman",
    branchSlug: "hanuman",
    deity: "Hanuman",
    deityHi: "श्री हनुमान जी",
    title: "Shri Hanuman Dhyana & Mool Mantra (Manojavam)",
    titleHi: "श्री हनुमान ध्यान एवं मूल मंत्र (मनोजवं मारुततुल्यवेगम्)",
    subtitle:
      "Classical Hanuman Dhyana verse praising his speed, self-mastery, supreme wisdom, and devotion to Shri Rama.",
    subtitleHi:
      "मन के समान तीव्रगामी, जितेन्द्रिय, बुद्धिमानों में श्रेष्ठ श्री रामदूत हनुमान जी का पावन ध्यान मंत्र।",
    sourceRef: "Anand Ramayana & Sri Mandir",
    featuredImage: "card-puja.jpg",
    sanskrit:
      "मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।\nवातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥\n\nॐ हं हनुमते नमः ॥",
    transliteration:
      "Manojavaṁ Mārutatulyavegaṁ Jitendriyaṁ Buddhimatāṁ Variṣṭham |\nVātātmajaṁ Vānarayūthamukhyaṁ Śrīrāmadūtaṁ Śaraṇaṁ Prapadye ||\n\nOṁ Haṁ Hanumate Namaḥ ||",
    hindiTranslation:
      "जो मन के समान वेग वाले, वायु के समान गतिमान, इन्द्रियों को जीतने वाले, बुद्धिमानों में सर्वश्रेष्ठ, पवनपुत्र, वानर सेना के प्रमुख और श्रीराम के परम दूत हैं—उन श्री हनुमान जी की शरण में मैं जाता हूँ।",
    englishTranslation:
      "I take refuge in Lord Hanuman, the divine messenger of Shri Rama, who is swift as the mind, fast as the wind, master of the senses, foremost among the wise, son of Vayu, and commander of the Vanara hosts.",
    hinglishTranslation:
      "Jo man ke saman veg wale, vayu ke saman tez, jitendriya, buddhimano mein shreshtha aur Shri Ram ke doot hain—un Pavanputra Hanuman ji ki main sharan leta hoon.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् । वातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥",
        transliteration:
          "Manojavaṁ Mārutatulyavegaṁ Jitendriyaṁ Buddhimatāṁ Variṣṭham | Vātātmajaṁ Vānarayūthamukhyaṁ Śrīrāmadūtaṁ Śaraṇaṁ Prapadye ||",
        meaningHi: "श्रीरामदूत पवनपुत्र हनुमान जी की शरण ग्रहण करता हूँ।",
        meaningEn:
          "I surrender unto Shri Hanuman, the supreme messenger of Lord Rama.",
      },
      {
        verseNo: 2,
        sanskrit: "ॐ हं हनुमते नमः ॥",
        transliteration: "Oṁ Haṁ Hanumate Namaḥ ||",
        meaningHi: "हनुमान जी के बीज मंत्र सहित नमन।",
        meaningEn: "Salutations to Lord Hanuman with the Ham Beeja.",
      },
    ],
    canonAnga: {
      rishi: "Vibhishana / Sage Valmiki (विभीषण / वाल्मीकि)",
      chhandas: "Indravajra / Upajati (उपजाति)",
      devata: "Shri Hanuman (श्री मारुतिनंदन हनुमान)",
      beejam: "Ham (हं)",
      shakti: "Pavanaputraya",
      keelakam: "Sharanam Prapadye",
    },
    vidhi: {
      bestDay: "Tuesday or Saturday",
      muhurat: "Morning or Evening after bath (Brahmacharya & purity)",
      direction: "East or North",
      asana: "Red mat",
      mala: "Red Chandan, Tulsi, or Rudraksha Mala",
      sankhya: "108",
      samagri:
        "Jasmine oil with Sindoor, Besan ladoo, Tulsi leaf, Jasmine diya",
    },
    benefits: [
      {
        category: "Fearlessness & Strength",
        textHi:
          "अज्ञात भय, दुःस्वप्न और नकारात्मक शक्तियों से तत्काल रक्षा मिलती है।",
        textEn:
          "Banishes fear, nightmares, and weakness while cultivating courageous self-control.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Vibhishana",
    chhandas: "Upajati",
    astrologicalRemedy:
      "Alleviates Shani Sade Sati, Dhaiyya, and Mangala Dosha afflictions.",
    tags: ["Hanuman", "Manojavam", "SriMandir", "ShaniRemedy", "Strength"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 10,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-navagraha-beej",
    slug: "navagraha-shanti-beej-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-navagraha",
    branchSlug: "navagraha",
    deity: "Navagraha",
    deityHi: "नवग्रह देव",
    title: "Navagraha Shanti Beej Mantra Sangrah (All 9 Planets)",
    titleHi: "नवग्रह शांति बीज मंत्र संग्रह",
    subtitle:
      "Complete Tantrokta Beej Mantras for Surya, Chandra, Mangala, Budha, Guru, Shukra, Shani, Rahu, and Ketu.",
    subtitleHi:
      "सूर्य से लेकर केतु तक सभी ९ ग्रहों की शांति और अनुकूलता के प्रामाणिक बीज मंत्र।",
    sourceRef: "Brihat Parashara & Tantrokta Navagraha Vidhana (Astromantra)",
    featuredImage: "deity-navagraha.jpg",
    sanskrit:
      "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः ।\nॐ श्रां श्रीं श्रौं सः चन्द्राय नमः ।\nॐ क्रां क्रीं क्रौं सः भौमाय नमः ॥",
    transliteration:
      "Oṁ Hrāṁ Hrīṁ Hrauṁ Saḥ Sūryāya Namaḥ |\nOṁ Śrāṁ Śrīṁ Śrauṁ Saḥ Candrāya Namaḥ |\nOṁ Krāṁ Krīṁ Krauṁ Saḥ Bhaumāya Namaḥ ||",
    hindiTranslation:
      "समस्त नवग्रहों—सूर्य, चंद्र, मंगल, बुध, बृहस्पति, शुक्र, शनि, राहु एवं केतु—के बीज मंत्रों द्वारा कुंडली के अशुभ ग्रह दोषों का शमन एवं शुभ फल की प्राप्ति।",
    englishTranslation:
      "By vibrating the acoustic Beej Mantras of the nine celestial bodies—Surya through Ketu—unfavorable planetary dashas are pacified and cosmic harmony is restored.",
    hinglishTranslation:
      "Sabhi navagrahon (Surya se Ketu tak) ke Beej Mantron ke jap se kundali ke ashubh grah dosh shant hote hain aur jeevan mein samriddhi aati hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit: "ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः ॥",
        transliteration: "Oṁ Hrāṁ Hrīṁ Hrauṁ Saḥ Sūryāya Namaḥ ||",
        meaningHi:
          "सूर्य देव बीज मंत्र (रविवार, ७००० जप) — तेज, स्वास्थ्य व मान-सम्मान हेतु।",
        meaningEn:
          "Surya (Sun) Beej Mantra — Sunday; grants vitality, authority, and clarity.",
      },
      {
        verseNo: 2,
        sanskrit: "ॐ श्रां श्रीं श्रौं सः चन्द्राय नमः ॥",
        transliteration: "Oṁ Śrāṁ Śrīṁ Śrauṁ Saḥ Candrāya Namaḥ ||",
        meaningHi:
          "चन्द्र देव बीज मंत्र (सोमवार, ११००० जप) — मानसिक शांति व भावनात्मक संतुलन हेतु।",
        meaningEn:
          "Chandra (Moon) Beej Mantra — Monday; calms the mind and nurtures emotional balance.",
      },
      {
        verseNo: 3,
        sanskrit: "ॐ क्रां क्रीं क्रौं सः भौमाय नमः ॥",
        transliteration: "Oṁ Krāṁ Krīṁ Krauṁ Saḥ Bhaumāya Namaḥ ||",
        meaningHi:
          "मंगल देव बीज मंत्र (मंगलवार, १०००० जप) — साहस, भूमि व ऋण मुक्ति हेतु।",
        meaningEn:
          "Mangala (Mars) Beej Mantra — Tuesday; grants courage and resolves debt/land disputes.",
      },
      {
        verseNo: 4,
        sanskrit: "ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः ॥",
        transliteration: "Oṁ Brāṁ Brīṁ Brauṁ Saḥ Budhāya Namaḥ ||",
        meaningHi:
          "बुध देव बीज मंत्र (बुधवार, ९००० जप) — बुद्धि, वाणी व व्यापार वृद्धि हेतु।",
        meaningEn:
          "Budha (Mercury) Beej Mantra — Wednesday; sharpens intellect, speech, and commerce.",
      },
      {
        verseNo: 5,
        sanskrit: "ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः ॥",
        transliteration: "Oṁ Grāṁ Grīṁ Grauṁ Saḥ Gurave Namaḥ ||",
        meaningHi:
          "बृहस्पति (गुरु) बीज मंत्र (गुरुवार, १९००० जप) — ज्ञान, संतान व सौभाग्य हेतु।",
        meaningEn:
          "Brihaspati (Jupiter) Beej Mantra — Thursday; invites wisdom, fortune, and spiritual growth.",
      },
      {
        verseNo: 6,
        sanskrit: "ॐ द्रां द्रीं द्रौं सः शुक्राय नमः ॥",
        transliteration: "Oṁ Drāṁ Drīṁ Drauṁ Saḥ Śukrāya Namaḥ ||",
        meaningHi:
          "शुक्र देव बीज मंत्र (शुक्रवार, १६००० जप) — वैवाहिक सुख, कला व ऐश्वर्य हेतु।",
        meaningEn:
          "Shukra (Venus) Beej Mantra — Friday; blesses relationships, arts, and material refinement.",
      },
      {
        verseNo: 7,
        sanskrit: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः ॥",
        transliteration: "Oṁ Prāṁ Prīṁ Prauṁ Saḥ Śanaiścarāya Namaḥ ||",
        meaningHi:
          "शनि देव बीज मंत्र (शनिवार, २३००० जप) — कर्म शुद्धि, धैर्य व साढ़े साती शांति हेतु।",
        meaningEn:
          "Shani (Saturn) Beej Mantra — Saturday; eases Sade Sati, delays, and karmic trials.",
      },
      {
        verseNo: 8,
        sanskrit: "ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः ॥",
        transliteration: "Oṁ Bhrāṁ Bhrīṁ Bhrauṁ Saḥ Rāhave Namaḥ ||",
        meaningHi:
          "राहु देव बीज मंत्र (शनिवार/बुधवार, १८००० जप) — भ्रम निवारण व आकस्मिक संकट शांति हेतु।",
        meaningEn:
          "Rahu Beej Mantra — Saturday/Wednesday; clears mental fog and sudden karmic turbulence.",
      },
      {
        verseNo: 9,
        sanskrit: "ॐ स्रां स्रीं स्रौं सः केतवे नमः ॥",
        transliteration: "Oṁ Srāṁ Srīṁ Srauṁ Saḥ Ketave Namaḥ ||",
        meaningHi:
          "केतु देव बीज मंत्र (मंगलवार/गुरुवार, १७००० जप) — मोक्ष, आध्यात्मिक अंतर्दृष्टि व बाधा निवारण हेतु।",
        meaningEn:
          "Ketu Beej Mantra — Tuesday/Thursday; deepens spiritual insight and dissolves hidden obstacles.",
      },
    ],
    canonAnga: {
      rishi: "Kashyapa / Vyasadeva (कश्यप / वेदव्यास)",
      chhandas: "Gayatri / Tantrokta",
      devata: "Navagraha Devata (नवग्रह देव)",
      beejam: "Hraam Shraam Kraam Braam Graam Draam Praam Bhraam Sraam",
      shakti: "Sah (सः)",
      keelakam: "Namah (नमः)",
    },
    vidhi: {
      bestDay: "Respective Graha Weekday (or Sunday/Saturday for all 9)",
      muhurat: "Brahma Muhurta or Hora of the respective planet",
      direction: "East or North",
      asana: "Clean woolen or Kusha mat",
      mala: "Rudraksha Mala (universal for all 9 Grahas) or Sphatik Mala",
      sankhya: "108",
      samagri:
        "Navagraha Samidha, Sesame oil/Ghee lamp, Colored flowers as per planet",
    },
    benefits: [
      {
        category: "Planetary Pacification",
        textHi:
          "कुंडली में प्रतिकूल ग्रह दशा और गोचर के अशुभ प्रभाव बिना किसी दुष्प्रभाव के शांत होते हैं।",
        textEn:
          "Pacifies unfavorable planetary dashas and transits safely without gemstone side effects.",
      },
    ],
    count: "108 Chants (1 Mala) per Graha",
    rishi: "Maharshi Vyasadeva",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Direct, comprehensive Jyotisha remedy for all 9 Graha Dashas, Antardashas, and transit afflictions.",
    tags: ["Navagraha", "BeejMantra", "Astromantra", "Jyotisha", "GrahaShanti"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 11,
    status: "ACTIVE",
  },
  {
    id: "ms-mantra-saraswati-beej",
    slug: "shri-saraswati-vidya-beej-mantra",
    type: "mantra",
    categorySlug: "mantra",
    branchId: "branch-mantra-saraswati",
    branchSlug: "saraswati",
    deity: "Saraswati",
    deityHi: "माँ सरस्वती",
    title: "Shri Saraswati Beej & Gayatri Mantra",
    titleHi: "माँ सरस्वती विद्या बीज एवं गायत्री मंत्र",
    subtitle:
      "The sacred Vak-Beej ('Aim') mantra invoking Goddess Saraswati for learning, speech, music, and creative mastery.",
    subtitleHi:
      "विद्या, वाक्-सिद्धि, संगीत एवं कला के वरदान हेतु माँ सरस्वती का दिव्य बीज मंत्र।",
    sourceRef: "Saraswati Rahasya Upanishad",
    featuredImage: "deity-saraswati.jpg",
    sanskrit:
      "ॐ ऐं सरस्वत्यै नमः ॥\n\nॐ वाग्देव्यै च विद्महे कामराजाय धीमहि ।\nतन्नो देवी प्रचोदयात् ॥",
    transliteration:
      "Oṁ Aiṁ Saraswatyai Namaḥ ||\n\nOṁ Vāgdevyai Ca Vidmahe Kāmarājāya Dhīmahi |\nTanno Devī Pracodayāt ||",
    hindiTranslation:
      "वाक्-बीज 'ऐं' सहित विद्या की अधिष्ठात्री देवी माँ सरस्वती को नमन है। हम वाग्देवी का बोध करते हैं और कामराज-स्वरूप का ध्यान करते हैं; वे माँ सरस्वती हमारी बुद्धि को प्रकाशित करें।",
    englishTranslation:
      "Om Aim, salutations to Goddess Saraswati. We meditate upon Vagdevi (Goddess of Speech and Wisdom); may that Supreme Goddess inspire and enlighten our intellect.",
    hinglishTranslation:
      "Om Aim Saraswatyai Namah — hum Vidya aur Vaani ki Devi Maa Saraswati ka dhyan karte hain; ve hamari buddhi aur kala ko nikharein.",
    verses: [
      {
        verseNo: 1,
        sanskrit: "ॐ ऐं सरस्वत्यै नमः ॥",
        transliteration: "Oṁ Aiṁ Saraswatyai Namaḥ ||",
        meaningHi: "विद्या बीज 'ऐं' सहित माँ सरस्वती को प्रणाम।",
        meaningEn: "Salutations to Goddess Saraswati with the Vak-Beeja Aim.",
      },
      {
        verseNo: 2,
        sanskrit:
          "ॐ वाग्देव्यै च विद्महे कामराजाय धीमहि । तन्नो देवी प्रचोदयात् ॥",
        transliteration:
          "Oṁ Vāgdevyai Ca Vidmahe Kāmarājāya Dhīmahi | Tanno Devī Pracodayāt ||",
        meaningHi:
          "वाग्देवी माँ सरस्वती हमारी बुद्धि को सन्मार्ग पर प्रेरित करें।",
        meaningEn:
          "May Goddess Vagdevi awaken clarity, eloquence, and wisdom within us.",
      },
    ],
    canonAnga: {
      rishi: "Kanva / Brihaspati (कण्व / बृहस्पति)",
      chhandas: "Gayatri (गायत्री)",
      devata: "Goddess Mahasaraswati (माँ महासरस्वती)",
      beejam: "Aim (ऐं)",
      shakti: "Hreem (ह्रीं)",
      keelakam: "Namah (नमः)",
    },
    vidhi: {
      bestDay: "Thursday, Wednesday, or Vasant Panchami",
      muhurat: "Brahma Muhurta (early morning before study)",
      direction: "North or East",
      asana: "White silk or cotton mat",
      mala: "Sphatik (Crystal) or White Sandalwood Mala",
      sankhya: "108",
      samagri:
        "White flowers, Yellow/White sweets, Books/Veena symbol, Ghee lamp",
    },
    benefits: [
      {
        category: "Academic & Creative Mastery",
        textHi:
          "छात्रों की एकाग्रता, वाक्पटुता और संगीत-कला में निपुणता बढ़ती है।",
        textEn:
          "Boosts academic retention, articulate speech, and artistic/musical fluency.",
      },
    ],
    count: "108 Chants (1 Mala)",
    rishi: "Kanva Rishi",
    chhandas: "Gayatri",
    astrologicalRemedy:
      "Strengthens Mercury (Budha) and Jupiter (Brihaspati) for students, scholars, and teachers.",
    tags: ["Saraswati", "Vidya", "AimBeej", "Students", "Wisdom"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 12,
    status: "ACTIVE",
  },
];

export const DEFAULT_STOTRA_ITEMS = [
  {
    id: "ms-stotra-shiva-panchakshara",
    slug: "shri-shiva-panchakshara-stotram",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-shiva",
    branchSlug: "shiva",
    deity: "Shiva",
    deityHi: "भगवान शिव",
    title: "Shri Shiva Panchakshara Stotram",
    titleHi: "श्री शिव पञ्चाक्षर स्तोत्रम्",
    subtitle:
      "Adi Shankaracharya's sacred 5-verse hymn glorifying each syllable (Na-Ma-Shi-Va-Ya) of the Panchakshara Mantra.",
    subtitleHi:
      "आदि शंकराचार्य विरचित 'नमः शिवाय' के पाँच दिव्य अक्षरों (न, म, शि, वा, य) की महिमा का संपूर्ण स्तोत्र।",
    sourceRef: "Adi Shankaracharya (StotraNidhi Benchmark)",
    featuredImage: "deity-shiva.jpg",
    sanskrit:
      "नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय ।\nनित्याय शुद्धाय दिगम्बराय तस्मै नकाराय नमः शिवाय ॥ १ ॥",
    transliteration:
      "Nāgendrahārāya Trilocanāya Bhasmāṅgarāgāya Maheśvarāya |\nNityāya Śuddhāya Digambarāya Tasmai Nakārāya Namaḥ Śivāya || 1 ||",
    hindiTranslation:
      "नागराज वासुकि का हार धारण करने वाले, तीन नेत्रों वाले, भस्म को अंगराग के रूप में लगाने वाले, नित्य, शुद्ध एवं दिगम्बर महेश्वर 'न'कार स्वरूप शिव को मेरा नमन है।",
    englishTranslation:
      "Salutations to Lord Shiva, embodied in the five sacred syllables Na-Ma-Shi-Va-Ya—He who wears the serpent garland, has three eyes, is anointed with sacred ash and Ganges water, and grants liberation.",
    hinglishTranslation:
      "Naagendra haar pehanne wale, teen netron wale, bhasma lagane wale, nitya aur shuddha Bhagwan Shiv ke pancho aksharon (Na-Ma-Shi-Va-Ya) ko mera koti-koti pranam.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "नागेन्द्रहाराय त्रिलोचनाय भस्माङ्गरागाय महेश्वराय ।\nनित्याय शुद्धाय दिगम्बराय तस्मै नकाराय नमः शिवाय ॥ १ ॥",
        transliteration:
          "Nāgendrahārāya Trilocanāya Bhasmāṅgarāgāya Maheśvarāya |\nNityāya Śuddhāya Digambarāya Tasmai Nakārāya Namaḥ Śivāya || 1 ||",
        meaningHi:
          "नागराज का हार धारण करने वाले, त्रिनेत्र, भस्म-विभूषित, नित्य, शुद्ध, दिगम्बर महेश्वर 'न'-कार स्वरूप शिव को नमस्कार।",
        meaningEn:
          "Salutations to the syllable 'Na'—Lord Shiva, garlanded with the king of serpents, three-eyed, ash-smeared, eternal, pure, and space-clad.",
      },
      {
        verseNo: 2,
        sanskrit:
          "मन्दाकिनीसलिलचन्दनचर्चिताय नन्दीश्वरप्रमथनाथमहेश्वराय ।\nमन्दारपुष्पबहुपुष्पसुपूजिताय तस्मै मकाराय नमः शिवाय ॥ २ ॥",
        transliteration:
          "Mandākinīsalilacandanacarcitāya Nandīśvarapramathanāthamaheśvarāya |\nMandāramukhyabahupuṣpasupūjitāya Tasmai Makārāya Namaḥ Śivāya || 2 ||",
        meaningHi:
          "गंगाजल व चंदन से चर्चित, नंदीश्वर व प्रमथगणों के स्वामी, मन्दार आदि दिव्य पुष्पों से पूजित 'म'-कार स्वरूप शिव को नमस्कार।",
        meaningEn:
          "Salutations to the syllable 'Ma'—anointed with celestial Ganga water and sandalwood, Lord of Nandi and Pramatha hosts, worshipped with Mandara blossoms.",
      },
      {
        verseNo: 3,
        sanskrit:
          "शिवाय गौरीवदनाब्जबृन्दसूर्याय दक्षाध्वरनाशकाय ।\nश्रीनीलकण्ठाय वृषध्वजाय तस्मै शिकाराय नमः शिवाय ॥ ३ ॥",
        transliteration:
          "Śivāya Gaurīvadanābjabṛndasūryāya Dakṣādhvaranāśakāya |\nŚrīnīlakaṇṭhāya Vṛṣadhvajāya Tasmai Śikārāya Namaḥ Śivāya || 3 ||",
        meaningHi:
          "गौरी के मुखकमल को प्रफुल्लित करने वाले सूर्य, दक्षयज्ञ-विध्वंसक, नीलकंठ एवं वृषभध्वज 'शि'-कार स्वरूप शिव को नमस्कार।",
        meaningEn:
          "Salutations to the syllable 'Shi'—who is the sun blooming Gauri's lotus-face, destroyer of Daksha's sacrifice, Neelakantha, bearing the bull emblem.",
      },
      {
        verseNo: 4,
        sanskrit:
          "वशिष्ठकुम्भोद्भवगौतमार्यमुनीन्द्रदेवार्चितशेखराय ।\nचन्द्रार्कवैश्वानरलोचनाय तस्मै वकाराय नमः शिवाय ॥ ४ ॥",
        transliteration:
          "Vasiṣṭhakumbhodbhavagautamāryamunīndradevārcitaśekharāya |\nCandrārkavaiśvānaralocanāya Tasmai Vakārāya Namaḥ Śivāya || 4 ||",
        meaningHi:
          "वशिष्ठ, अगस्त्य, गौतम आदि मुनियों व देवताओं द्वारा पूजित मस्तक वाले तथा सूर्य-चन्द्र-अग्नि रूप तीन नेत्रों वाले 'व'-कार स्वरूप शिव को नमस्कार।",
        meaningEn:
          "Salutations to the syllable 'Va'—whose crown is adored by sages Vasistha, Agastya, and Gautama, and whose three eyes are Moon, Sun, and Fire.",
      },
      {
        verseNo: 5,
        sanskrit:
          "यज्ञस्वरूपाय जटाधराय पिनाकहस्ताय सनातनाय ।\nदिव्याय देवाय दिगम्बराय तस्मै यकाराय नमः शिवाय ॥ ५ ॥",
        transliteration:
          "Yakṣasvarūpāya Jaṭādharāya Pinākahastāya Sanātanāya |\nDivyāya Devāya Digambarāya Tasmai Yakārāya Namaḥ Śivāya || 5 ||",
        meaningHi:
          "यज्ञ/यक्ष स्वरूप, जटाधारी, हाथ में पिनाक धनुष धारण करने वाले सनातन दिव्य देव 'य'-कार स्वरूप शिव को नमस्कार।",
        meaningEn:
          "Salutations to the syllable 'Ya'—the eternal divine Lord, matted-haired, wielding the Pinaka bow, radiant and space-clad.",
      },
      {
        verseNo: 6,
        sanskrit:
          "पञ्चाक्षरमिदं पुण्यं यः पठेच्छिवसंनिधौ ।\nशिवलोकमवाप्नोति शिवेन सह मोदते ॥ ६ ॥",
        transliteration:
          "Pañcākṣaramidaṁ Puṇyaṁ Yaḥ Paṭhecchivasannidhau |\nŚivalokamavāpnoti Śivena Saha Modate || 6 ||",
        meaningHi:
          "जो व्यक्ति शिवजी के सान्निध्य में इस पावन पञ्चाक्षर स्तोत्र का पाठ करता है, वह शिवलोक को प्राप्त होकर भगवान शिव के साथ आनंदित रहता है।",
        meaningEn:
          "Whoever recites this sacred Panchakshara Stotram in the presence of Lord Shiva attains Shivaloka and rejoices forever with Him.",
      },
    ],
    canonAnga: {
      rishi: "Adi Shankaracharya (आदि शंकराचार्य)",
      chhandas: "Indravajra / Upajati (उपजाति)",
      devata: "Lord Maheshvara Shiva (श्री महेश्वर शिव)",
      beejam: "Na Ma Shi Va Ya (न म शि वा य)",
      shakti: "Om Namah Shivaya",
      keelakam: "Shivalokam Avapnoti",
    },
    vidhi: {
      bestDay: "Monday, Pradosh, or Maha Shivratri",
      muhurat: "Morning Abhishek or Pradosh twilight",
      direction: "North",
      asana: "White woolen or Kusha mat",
      mala: "Rudraksha Mala",
      sankhya: "1 or 11 Recitations",
      samagri: "Bilva leaves, Gangajal, White flowers, Bhasma, Ghee lamp",
    },
    benefits: [
      {
        category: "Inner Purity & Peace",
        textHi:
          "पञ्चतत्वों (पृथ्वी, जल, अग्नि, वायु, आकाश) की शुद्धि होकर मानसिक शांति मिलती है।",
        textEn:
          "Purifies the five elements within the body and quietens restless thoughts.",
      },
      {
        category: "Spiritual Attainment",
        textHi: "भगवान शिव की असीम कृपा और अंततः शिवलोक की प्राप्ति होती है।",
        textEn: "Bestows Lord Shiva's direct grace and spiritual liberation.",
      },
    ],
    count: "1 or 11 Recitations Daily",
    rishi: "Adi Shankaracharya",
    chhandas: "Upajati",
    astrologicalRemedy:
      "Calms Chandra (Moon) afflictions and negative Saturn/Rahu influences.",
    tags: [
      "Shiva",
      "Panchakshara",
      "AdiShankara",
      "StotraNidhi",
      "OmNamahShivaya",
    ],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 1,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-achyutashtakam",
    slug: "shri-achyutashtakam",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-vishnu",
    branchSlug: "vishnu",
    deity: "Vishnu",
    deityHi: "भगवान श्री विष्णु / अच्युत",
    title: "Shri Achyutashtakam (Complete 8 Verses & Phalashruti)",
    titleHi: "श्री अच्युताष्टकम् (संपूर्ण स्तोत्र)",
    subtitle:
      "Adi Shankaracharya's beloved 8-verse hymn celebrating Lord Vishnu in His Rama and Krishna avatars.",
    subtitleHi:
      "आदि शंकराचार्य विरचित श्रीहरि के अच्युत, केशव, राम और कृष्ण रूपों की मधुर वंदना।",
    sourceRef: "Adi Shankaracharya (Vignanam & StotraNidhi)",
    featuredImage: "deity-vishnu.jpg",
    sanskrit:
      "अच्युतं केशवं रामनारायणं कृष्णदामोदरं वासुदेवं हरिम् ।\nश्रीधरं माधवं गोपिकावल्लभं जानकीनायकं रामचन्द्रं भजे ॥ १ ॥",
    transliteration:
      "Acyutaṁ Keśavaṁ Rāmanārāyaṇaṁ Kṛṣṇadāmodaraṁ Vāsudevaṁ Harim |\nŚrīdharaṁ Mādhavaṁ Gopikāvallabhaṁ Jānakīnāyakaṁ Rāmacandraṁ Bhaje || 1 ||",
    hindiTranslation:
      "मैं अच्युत, केशव, रामनारायण, कृष्ण, दामोदर, वासुदेव, हरि, श्रीधर, माधव, गोपिकावल्लभ तथा जानकीनायक श्रीरामचन्द्र का भजन करता हूँ।",
    englishTranslation:
      "I worship Achyuta (the infallible), Keshava, Rama-Narayana, Krishna, Damodara, Vasudeva, Hari, Sridhara, Madhava, the beloved of the Gopis, and Ramachandra, the Lord of Janaki.",
    hinglishTranslation:
      "Main Achyut, Keshav, Ramnarayan, Krishna, Damodar, Vasudev, Hari, Shridhar, Madhav aur Janakinayak Shri Ramchandra ka bhajan karta hoon.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "अच्युतं केशवं रामनारायणं कृष्णदामोदरं वासुदेवं हरिम् ।\nश्रीधरं माधवं गोपिकावल्लभं जानकीनायकं रामचन्द्रं भजे ॥ १ ॥",
        transliteration:
          "Acyutaṁ Keśavaṁ Rāmanārāyaṇaṁ Kṛṣṇadāmodaraṁ Vāsudevaṁ Harim |\nŚrīdharaṁ Mādhavaṁ Gopikāvallabhaṁ Jānakīnāyakaṁ Rāmacandraṁ Bhaje || 1 ||",
        meaningHi:
          "अच्युत, केशव, रामनारायण, कृष्ण, दामोदर, वासुदेव, श्रीधर, माधव और जानकीनायक श्रीराम का मैं भजन करता हूँ।",
        meaningEn:
          "I worship Achyuta, Keshava, Rama-Narayana, Krishna, Damodara, Vasudeva, Hari, Sridhara, Madhava, Gopikavallabha, and Ramachandra.",
      },
      {
        verseNo: 2,
        sanskrit:
          "अच्युतं केशवं सत्यभामाधवं माधवं श्रीधरं राधिकाराधितम् ।\nइन्दिरामन्दिरं चेतसा सुन्दरं देवकीनन्दनं नन्दजं सन्दधे ॥ २ ॥",
        transliteration:
          "Acyutaṁ Keśavaṁ Satyabhāmādhavaṁ Mādhavaṁ Śrīdharaṁ Rādhikārādhitam |\nIndirāmandiraṁ Cetasā Sundaraṁ Devakīnandanaṁ Nandajaṁ Sandadhe || 2 ||",
        meaningHi:
          "सत्यभामा के पति, राधिका द्वारा आराधित, लक्ष्मी के निवास, मनोहारी देवकीनंदन नंदलाल का मैं ध्यान करता हूँ।",
        meaningEn:
          "I meditate upon Achyuta, Keshava, consort of Satyabhama, adored by Radhika, abode of Lakshmi, enchanting son of Devaki and Nanda.",
      },
      {
        verseNo: 3,
        sanskrit:
          "विष्णवे जिष्णवे शङ्खिने चक्रिणे रुक्मिणीरागिणे जानकीजानये ।\nवल्लवीवल्लभायार्चितायात्मने कंसविध्वंसिने वंशिने ते नमः ॥ ३ ॥",
        transliteration:
          "Viṣṇave Jiṣṇave Śaṅkhine Cakriṇe Rukmiṇīrāgiṇe Jānakījānaye |\nVallavīvallabhāyārcitāyātmane Kaṁsavidhvaṁsine Vaṁśine Te Namaḥ || 3 ||",
        meaningHi:
          "विजयी, शंख-चक्रधारी, रुक्मिणी-प्रिय, जानकीपति, गोपवल्लभ, कंसविनाशक वंशीधर विष्णु को प्रणाम।",
        meaningEn:
          "Salutations to victorious Vishnu, holder of conch and discus, beloved of Rukmini and Janaki, slayer of Kamsa, wielder of the flute.",
      },
      {
        verseNo: 4,
        sanskrit:
          "कृष्ण गोविन्द हे राम नारायण श्रीपते वासुदेवाजित श्रीनिधे ।\nअच्युतानन्त हे माधवाधोक्षज द्वारकानायक द्रौपदीरक्षक ॥ ४ ॥",
        transliteration:
          "Kṛṣṇa Govinda He Rāma Nārāyaṇa Śrīpate Vāsudevājita Śrīnidhe |\nAcyutānanta He Mādhavādhokṣaja Dvārakānāyaka Draupadīrakṣaka || 4 ||",
        meaningHi:
          "हे कृष्ण, गोविन्द, राम, नारायण, श्रीपति, अजेय वासुदेव, अच्युत, अनन्त, द्वारकानाथ, द्रौपदीरक्षक! आपकी जय हो।",
        meaningEn:
          "O Krishna, Govinda, Rama, Narayana, Lord of Shri, unconquerable Vasudeva, infinite Achyuta, Lord of Dwaraka, protector of Draupadi!",
      },
      {
        verseNo: 5,
        sanskrit:
          "राक्षसक्षोभितः सीतया शोभितो दण्डकारण्यभूपुण्यताकारणः ।\nलक्ष्मणेनान्वितो वानरैः सेवितो ऽगस्त्यसम्पूजितो राघवः पातु माम् ॥ ५ ॥",
        transliteration:
          "Rākṣasakṣobhitaḥ Sītayā Śobhito Daṇḍakāraṇyabhūpuṇyatākāraṇaḥ |\nLakṣmaṇenānvito Vānaraiḥ Sevito 'gastyasampūjito Rāghavaḥ Pātu Mām || 5 ||",
        meaningHi:
          "सीता सहित शोभित, दण्डकारण्य को पावन करने वाले, लक्ष्मण सहित, वानरसेवित व अगस्त्यपूजित श्रीराघव मेरी रक्षा करें।",
        meaningEn:
          "May Raghava protect me—glorified beside Sita, sanctifier of Dandaka forest, accompanied by Lakshmana, served by Vanaras, worshipped by Agastya.",
      },
      {
        verseNo: 6,
        sanskrit:
          "धेनुकारिष्टकोऽनिष्टकृद्द्वेषिणां केशिहा कंसहृद्वंशिकावादकः ।\nपूतनाकोपकः सूरजाखेलनो बालगोपालकः पातु मां सर्वदा ॥ ६ ॥",
        transliteration:
          "Dhenukāriṣṭako 'niṣṭakṛddveṣiṇāṁ Keśihā Kaṁsahṛdvaṁśikāvādakaḥ |\nPūtanākopakaḥ Sūrajākhelano Bālagopālakaḥ Pātu Māṁ Sarvadā || 6 ||",
        meaningHi:
          "धेनुक-अरिष्ट-केशी-पूतना-कंस संहारक, यमुना तट पर क्रीड़ा करने वाले वंशीधर बालगोपाल सदा मेरी रक्षा करें।",
        meaningEn:
          "May young Gopala always protect me—destroyer of Dhenuka, Arishta, Keshi, and Kamsa, flute-player sporting by the Yamuna.",
      },
      {
        verseNo: 7,
        sanskrit:
          "विद्युदुद्योतवत्प्रस्फुरद्वाससं प्रावृडम्भोदवत्प्रोल्लसद्विग्रहम् ।\nवन्यया मालया शोभितोरःस्थलं लोहिताङ्घ्रिद्वयं वारिजाक्षं भजे ॥ ७ ॥",
        transliteration:
          "Vidyududyotavatprasphuradvāsasaṁ Prāvṛḍambhodavatprollasadvigraham |\nVanyayā Mālayā Śobhitoraḥsthalaṁ Lohitāṅghridvayaṁ Vārijākṣaṁ Bhaje || 7 ||",
        meaningHi:
          "बिजली के समान पीताम्बरधारी, मेघश्याम शरीर वाले, वनमाला से सुशोभित वक्षस्थल तथा कमलनेत्र श्रीहरि का मैं भजन करता हूँ।",
        meaningEn:
          "I worship the lotus-eyed Lord clad in lightning-bright garments, dark as monsoon clouds, adorned with a forest-flower garland.",
      },
      {
        verseNo: 8,
        sanskrit:
          "कुञ्चितैः कुन्तलैर्भ्राजमानाननं रत्नमौलिं लसत्कुण्डलं गण्डयोः ।\nहारकेयूरकं कङ्कणप्रोज्ज्वलं किङ्किणीमञ्जुलं श्यामलं तं भजे ॥ ८ ॥",
        transliteration:
          "Kuñcitaiḥ Kuntalairbhrājamānānanaṁ Ratnamauliṁ Lasatkuṇḍalaṁ Gaṇḍayoḥ |\nHārakeyūrakaṁ Kaṅkaṇaprojjvalaṁ Kiṅkiṇīmañjulaṁ Śyāmalaṁ Taṁ Bhaje || 8 ||",
        meaningHi:
          "घुँघराले केश, रत्नमुकुट, चमकते कुण्डल, हार-केयूर-कंकण और मधुर घुँघरुओं से सुशोभित श्यामसुन्दर का मैं भजन करता हूँ।",
        meaningEn:
          "I worship the dark-hued Lord whose face shines with curly locks, gem-studded crown, glittering earrings, armlets, and musical bells.",
      },
      {
        verseNo: 9,
        sanskrit:
          "अच्युतस्याष्टकं यः पठेदिष्टदं प्रेमतः प्रत्यहं पूरुषः सस्पृहम् ।\nवृत्ततः सुन्दरं कर्तृविश्वम्भरस्तस्य वश्यो हरिर्जायते सत्वरम् ॥ ९ ॥",
        transliteration:
          "Acyutasyāṣṭakaṁ Yaḥ Paṭhediṣṭadaṁ Premataḥ Pratyahaṁ Pūruṣaḥ Saspṛham |\nVṛttataḥ Sundaraṁ Kartṛviśvambharastasya Vaśyo Harirjāyate Satvaram || 9 ||",
        meaningHi:
          "जो भक्त प्रेम और श्रद्धा से नित्य इस सुन्दर अच्युताष्टक का पाठ करता है, जगत्स्रष्टा श्रीहरि शीघ्र ही उसके वश में हो जाते हैं।",
        meaningEn:
          "Whoever recites this wish-fulfilling Achyutashtakam daily with love quickly draws Lord Hari, sustainer of the universe, near to their heart.",
      },
    ],
    canonAnga: {
      rishi: "Adi Shankaracharya (आदि शंकराचार्य)",
      chhandas: "Bhujangaprayata / Sragvini (स्रग्विणी)",
      devata: "Lord Achyuta Vishnu (श्री अच्युत विष्णु)",
      beejam: "Om Namo Narayanaya",
      shakti: "Bhaje",
      keelakam: "Vashyo Harir Jayate",
    },
    vidhi: {
      bestDay: "Thursday, Wednesday, or Ekadashi",
      muhurat: "Morning or Evening Sandhya",
      direction: "East",
      asana: "Yellow mat",
      mala: "Tulsi Mala",
      sankhya: "1 or 3 Recitations",
      samagri: "Tulsi leaves, Yellow flowers, Sandalwood, Ghee diya",
    },
    benefits: [
      {
        category: "Devotion & Divine Grace",
        textHi:
          "भगवान श्रीहरि की अहैतुकी भक्ति, मानसिक सुख और इच्छित मनोरथों की सिद्धि होती है।",
        textEn:
          "Cultivates pure bhakti, fulfills heartfelt intentions, and brings divine protection.",
      },
    ],
    count: "1 or 3 Recitations Daily",
    rishi: "Adi Shankaracharya",
    chhandas: "Sragvini",
    astrologicalRemedy:
      "Strengthens benefic Jupiter (Guru) and Mercury (Budha), easing anxiety and instability.",
    tags: ["Vishnu", "Krishna", "Rama", "Achyutashtakam", "Vignanam"],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 2,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-mahishasura-mardini",
    slug: "shri-mahishasura-mardini-stotram",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-devi",
    branchSlug: "devi",
    deity: "Devi",
    deityHi: "माँ दुर्गा (महिषासुरमर्दिनी)",
    title: "Shri Mahishasura Mardini Stotram (Aigiri Nandini)",
    titleHi: "श्री महिषासुरमर्दिनी स्तोत्रम् (अयि गिरिनन्दिनि)",
    subtitle:
      "The thunderous rhythmic stotra celebrating Goddess Durga's triumph over demonic forces.",
    subtitleHi:
      "अद्भुत लय एवं ओज से परिपूर्ण माँ दुर्गा की शक्ति एवं विजय का पावन स्तोत्र।",
    sourceRef: "Adi Shankaracharya / Ramakrishna Kavi (Drik Panchang)",
    featuredImage: "deity-durga.jpg",
    sanskrit:
      "अयि गिरिनन्दिनि नन्दितमेदिनि विश्वविनोदिनि नन्दिनुते\nगिरिवरविन्ध्यशिरोऽधिनिवासिनि विष्णुविलासिनि जिष्णुनुते ।\nभगवति हे शितिकण्ठकुटुम्बिनि भूरिकुटुम्बिनि भूरिकृते\nजय जय हे महिषासुरमर्दिनि रम्यकपर्दिनि शैलसुते ॥ १ ॥",
    transliteration:
      "Ayi Girinandini Nanditamedini Viśvavinodini Nandinute\nGirivaravindhyaśiro'dhinivāsini Viṣṇuvilāsini Jiṣṇunute |\nBhagavati He Śitikaṇṭhakuṭumbini Bhūrikuṭumbini Bhūrikṛte\nJaya Jaya He Mahiṣāsuramardini Ramyakapardini Śailasute || 1 ||",
    hindiTranslation:
      "हे पर्वतराज हिमालय की पुत्री, पृथ्वी को आनंदित करने वाली, विश्व को हर्षित करने वाली, विंध्याचल के शिखर पर निवास करने वाली, भगवान शिव की कुटुम्बिनी एवं महिषासुर का मर्दन करने वाली माँ दुर्गा! आपकी जय हो, जय हो।",
    englishTranslation:
      "Victory to You, O Daughter of the Mountain, delight of the earth and universe, dweller on the Vindhya peaks, consort of Shiva, slayer of the demon Mahishasura, O beautiful-tressed Shailasuta!",
    hinglishTranslation:
      "He Parvatraj ki putri, samast jagat ko anandit karne wali, Bhagwan Shiv ki priya aur Mahishasur ka mardan karne wali Maa Durga! Aapki jai ho.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "अयि गिरिनन्दिनि नन्दितमेदिनि विश्वविनोदिनि नन्दिनुते गिरिवरविन्ध्यशिरोऽधिनिवासिनि विष्णुविलासिनि जिष्णुनुते ।\nभगवति हे शितिकण्ठकुटुम्बिनि भूरिकुटुम्बिनि भूरिकृते जय जय हे महिषासुरमर्दिनि रम्यकपर्दिनि शैलसुते ॥ १ ॥",
        transliteration:
          "Ayi Girinandini Nanditamedini Viśvavinodini Nandinute Girivaravindhyaśiro'dhinivāsini Viṣṇuvilāsini Jiṣṇunute | Bhagavati He Śitikaṇṭhakuṭumbini Bhūrikuṭumbini Bhūrikṛte Jaya Jaya He Mahiṣāsuramardini Ramyakapardini Śailasute || 1 ||",
        meaningHi:
          "हे गिरिनन्दिनी, विंध्यवासिनी, नीलकंठ की कुटुम्बिनी, महिषासुरमर्दिनी शैलसुता! आपकी जय हो।",
        meaningEn:
          "Hail to Thee, O Daughter of the Mountain, joy of the earth, consort of Shiva, triumphant slayer of Mahishasura!",
      },
      {
        verseNo: 2,
        sanskrit:
          "सुरवरवर्षिणि दुर्धरधर्षिणि दुर्मुखमर्षिणि हर्षरते त्रिभुवनपोषिणि शङ्करतोषिणि किल्बिषमोषिणि घोषरते ।\nदनुजनिरोषिणि दितिसुतरोषिणि दुर्मदशोषिणि सिन्धुसुते जय जय हे महिषासुरमर्दिनि रम्यकपर्दिनि शैलसुते ॥ २ ॥",
        transliteration:
          "Suravaravarṣiṇi Durdharadharṣiṇi Durmukhamarṣiṇi Harṣarate Tribhuvanapoṣiṇi Śaṅkaratoṣiṇi Kilbiṣamoṣiṇi Ghoṣarate | Danujaniroṣiṇi Ditisutaroṣiṇi Durmadaśoṣiṇi Sindhusute Jaya Jaya He Mahiṣāsuramardini Ramyakapardini Śailasute || 2 ||",
        meaningHi:
          "देवताओं को वरदान देने वाली, दुर्धर्ष असुरों का दमन करने वाली, तीनों लोकों का पोषण करने वाली माँ! आपकी जय हो।",
        meaningEn:
          "Hail to Thee who showers boons on the gods, crushes fierce demons, nourishes the three worlds, and delights Lord Shankara!",
      },
      {
        verseNo: 3,
        sanskrit:
          "कमलदलामल कोमलकान्ति कलाकलितामल भाललते सकलविलास कलानिलयक्रम केलिचलत्कल हंसकुले ।\nअलिकुलसङ्कुल कुवलयमण्डल मौलिमिलद्बकुलालिकुले जय जय हे महिषासुरमर्दिनि रम्यकपर्दिनि शैलसुते ॥ २१ ॥",
        transliteration:
          "Kamaladalāmala Komalakānti Kalākalitāmala Bhālalate Sakalavilāsa Kalānilayakrama Kelicalatkala Haṁsakule | Alikulasaṅkula Kuvalayamaṇḍala Maulimiladbakulālikule Jaya Jaya He Mahiṣāsuramardini Ramyakapardini Śailasute || 21 ||",
        meaningHi:
          "कमल दल के समान निर्मल कोमल कान्ति और समस्त कलाओं की आश्रयभूता हे शैलसुते महिषासुरमर्दिनी! आपकी जय हो।",
        meaningEn:
          "Hail to Thee whose forehead shines with spotless lotus-petal grace, the source of all fine arts and auspiciousness!",
      },
    ],
    canonAnga: {
      rishi: "Adi Shankaracharya / Ramakrishna Kavi",
      chhandas: "Drutavilambita / Mattakokila-style Matra Chhanda",
      devata: "Goddess Mahishasura Mardini Durga",
      beejam: "Dum Hreem Aim (दुं ह्रीं ऐं)",
      shakti: "Jaya Jaya He",
      keelakam: "Shailasute",
    },
    vidhi: {
      bestDay: "Friday, Tuesday, or Navratri",
      muhurat: "Morning Puja or Evening Sandhya",
      direction: "East or North",
      asana: "Red mat",
      mala: "Red Chandan or Rudraksha",
      sankhya: "1 Recitation with rhythmic clarity",
      samagri: "Red hibiscus flowers, Sindoor, Kumkum, Camphor aarti",
    },
    benefits: [
      {
        category: "Courage & Fearlessness",
        textHi:
          "भीषण भय, अवसाद और नकारात्मकता दूर होकर अदम्य साहस प्राप्त होता है।",
        textEn:
          "Dispels fear and anxiety while awakening inner Shakti and resolute confidence.",
      },
    ],
    count: "1 Recitation Daily / Navratri Path",
    rishi: "Adi Shankaracharya",
    chhandas: "Matra Chhanda",
    astrologicalRemedy:
      "Overcomes Rahu/Mars afflictions and protects against unseen obstacles and enemies.",
    tags: [
      "Devi",
      "Durga",
      "AigiriNandini",
      "MahishasuraMardini",
      "DrikPanchang",
    ],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 3,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-sankata-nashana-ganesha",
    slug: "sankata-nashana-ganesha-stotram",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-ganesh",
    branchSlug: "ganesh",
    deity: "Ganesh",
    deityHi: "भगवान श्री गणेश",
    title: "Sankata Nashana Ganesha Stotram (Complete 8 Verses)",
    titleHi: "संकटनाशन गणेश स्तोत्रम् (नारद पुराण)",
    subtitle:
      "Complete 8-verse hymn from Narada Purana invoking Ganesha's 12 sacred names to destroy all crises.",
    subtitleHi:
      "नारद पुराण से संकलित श्री गणेश के १२ पावन नामों द्वारा समस्त संकटों का नाश करने वाला संपूर्ण स्तोत्र।",
    sourceRef: "Narada Purana (Green Message Benchmark)",
    featuredImage: "deity-ganesh.jpg",
    sanskrit:
      "प्रणम्य शिरसा देवं गौरीपुत्रं विनायकम् ।\nभक्तावासं स्मरेन्नित्यमायुष्कामार्थसिद्धये ॥ १ ॥",
    transliteration:
      "Praṇamya Śirasā Devaṁ Gaurīputraṁ Vināyakam |\nBhaktāvāsaṁ Smarennityamāyuṣkāmārthasiddhaye || 1 ||",
    hindiTranslation:
      "गौरीपुत्र विनायक को सिर झुकाकर प्रणाम कर, भक्तों के हृदय में निवास करने वाले श्री गणेश का नित्य स्मरण आयु, अभीष्ट कामना और अर्थ-सिद्धि के लिए करना चाहिए।",
    englishTranslation:
      "Bowing the head to Lord Vinayaka, son of Gauri and abode of devotees, one should remember His twelve sacred names daily to attain longevity, wisdom, wealth, and freedom from all crises.",
    hinglishTranslation:
      "Gauriputra Bhagwan Ganesh ke 12 pavitra naamon ka trishandhya smaran karne se vidyarthi ko vidya, dhanarthi ko dhan aur sabhi sankaton se mukti milti hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "प्रणम्य शिरसा देवं गौरीपुत्रं विनायकम् ।\nभक्तावासं स्मरेन्नित्यमायुष्कामार्थसिद्धये ॥ १ ॥",
        transliteration:
          "Praṇamya Śirasā Devaṁ Gaurīputraṁ Vināyakam |\nBhaktāvāsaṁ Smarennityamāyuṣkāmārthasiddhaye || 1 ||",
        meaningHi:
          "गौरीपुत्र विनायक को सिर नवाकर प्रणाम कर, आयु व सिद्धि हेतु नित्य स्मरण करें।",
        meaningEn:
          "Bowing to Gauri's son Vinayaka, abode of devotees, remember Him daily for longevity and fulfillment.",
      },
      {
        verseNo: 2,
        sanskrit:
          "प्रथमं वक्रतुण्डं च एकदन्तं द्वितीयकम् ।\nतृतीयं कृष्णपिङ्गाक्षं गजवक्त्रं चतुर्थकम् ॥ २ ॥",
        transliteration:
          "Prathamaṁ Vakratuṇḍaṁ Ca Ekadantaṁ Dvitīyakam |\nTṛtīyaṁ Kṛṣṇapiṅgākṣaṁ Gajavaktraṁ Caturthakam || 2 ||",
        meaningHi:
          "प्रथम वक्रतुण्ड, द्वितीय एकदन्त, तृतीय कृष्णपिङ्गाक्ष तथा चतुर्थ गजवक्त्र।",
        meaningEn:
          "First Vakratunda, second Ekadanta, third Krishnapingaksha, fourth Gajavaktra.",
      },
      {
        verseNo: 3,
        sanskrit:
          "लम्बोदरं पञ्चमं च षष्ठं विकटमेव च ।\nसप्तमं विघ्नराजं च धूम्रवर्णं तथाष्टमम् ॥ ३ ॥",
        transliteration:
          "Lambodaraṁ Pañcamaṁ Ca Ṣaṣṭhaṁ Vikaṭameva Ca |\nSaptamaṁ Vighnarājaṁ Ca Dhūmravarṇaṁ Tathāṣṭamam || 3 ||",
        meaningHi:
          "पञ्चम लम्बोदर, षष्ठ विकट, सप्तम विघ्नराज तथा अष्टम धूम्रवर्ण।",
        meaningEn:
          "Fifth Lambodara, sixth Vikata, seventh Vighnaraja, eighth Dhumravarna.",
      },
      {
        verseNo: 4,
        sanskrit:
          "नवमं भालचन्द्रं च दशमं तु विनायकम् ।\nएकादशं गणपतिं द्वादशं तु गजाननम् ॥ ४ ॥",
        transliteration:
          "Navamaṁ Bhālacandraṁ Ca Daśamaṁ Tu Vināyakam |\nEkādaśaṁ Gaṇapatiṁ Dvādaśaṁ Tu Gajānanam || 4 ||",
        meaningHi: "नवम भालचन्द्र, दशम विनायक, एकादश गणपति और द्वादश गजानन।",
        meaningEn:
          "Ninth Bhalachandra, tenth Vinayaka, eleventh Ganapati, twelfth Gajanana.",
      },
      {
        verseNo: 5,
        sanskrit:
          "द्वादशैतानि नामानि त्रिसंध्यं यः पठेन्नरः ।\nन च विघ्नभयं तस्य सर्वसिद्धिकरं परम् ॥ ५ ॥",
        transliteration:
          "Dvādaśaitāni Nāmāni Trisaṁdhyaṁ Yaḥ Paṭhennaraḥ |\nNa Ca Vighnabhayaṁ Tasya Sarvasiddhikaraṁ Param || 5 ||",
        meaningHi:
          "जो मनुष्य त्रिकाल संध्या में इन बारह नामों का पाठ करता है, उसे कोई विघ्न भय नहीं रहता।",
        meaningEn:
          "Whoever recites these twelve names at dawn, noon, and dusk fears no obstacle and attains supreme success.",
      },
      {
        verseNo: 6,
        sanskrit:
          "विद्यार्थी लभते विद्यां धनार्थी लभते धनम् ।\nपुत्रार्थी लभते पुत्रान्मोक्षार्थी लभते गतिम् ॥ ६ ॥",
        transliteration:
          "Vidyārthī Labhate Vidyāṁ Dhanārthī Labhate Dhanam |\nPutrārthī Labhate Putrānmokṣārthī Labhate Gatim || 6 ||",
        meaningHi:
          "विद्यार्थी को विद्या, धनार्थी को धन, पुत्रार्थी को संतान तथा मोक्षार्थी को सद्गति मिलती है।",
        meaningEn:
          "The seeker of knowledge gains knowledge; of wealth gains wealth; of progeny gains children; of liberation gains Moksha.",
      },
      {
        verseNo: 7,
        sanskrit:
          "जपेद्गणपतिस्तोत्रं षड्भिर्मासैः फलं लभेत् ।\nसंवत्सरेण सिद्धिं च लभते नात्र संशयः ॥ ७ ॥",
        transliteration:
          "Japedgaṇapatistotraṁ Ṣaḍbhirmāsaiḥ Phalaṁ Labhet |\nSaṁvatsareṇa Siddhiṁ Ca Labhate Nātra Saṁśayaḥ || 7 ||",
        meaningHi:
          "छः माह तक पाठ करने से फल तथा एक वर्ष में पूर्ण सिद्धि प्राप्त होती है, इसमें संशय नहीं।",
        meaningEn:
          "Chanting for six months brings tangible results, and in one year brings complete spiritual siddhi without doubt.",
      },
      {
        verseNo: 8,
        sanskrit:
          "अष्टाभ्यो ब्राह्मणेभ्यश्च लिखित्वा यः समर्पयेत् ।\nतस्य विद्या भवेत्सर्वा गणेशस्य प्रसादतः ॥ ८ ॥",
        transliteration:
          "Aṣṭābhyo Brāhmaṇebhyaśca Likhitvā Yaḥ Samarpayet |\nTasya Vidyā Bhavetsarvā Gaṇeśasya Prasādataḥ || 8 ||",
        meaningHi:
          "जो इस स्तोत्र को लिखकर आठ ब्राह्मणों को समर्पित करता है, श्री गणेश की कृपा से उसे समस्त विद्या प्राप्त होती है।",
        meaningEn:
          "One who writes and offers this hymn to eight learned souls gains complete knowledge by Ganesha's grace.",
      },
    ],
    canonAnga: {
      rishi: "Narada Muni (नारद मुनि)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Lord Sankata Nashana Ganesha",
      beejam: "Gam (गं)",
      shakti: "Vighnanashanaya",
      keelakam: "Sarvasiddhikaram Param",
    },
    vidhi: {
      bestDay: "Wednesday or Sankashti Chaturthi",
      muhurat: "Trisandhya (Morning, Noon, Evening)",
      direction: "North or East",
      asana: "Red or Yellow mat",
      mala: "Rudraksha or Red Sandalwood",
      sankhya: "1 or 3 Recitations Daily",
      samagri: "Durva grass, Modak, Red flower, Ghee lamp",
    },
    benefits: [
      {
        category: "Fourfold Fulfillment",
        textHi:
          "विद्या, धन, संतान और मोक्ष—चारों पुरुषार्थों की सिद्धि होती है।",
        textEn:
          "Blesses seekers with knowledge, prosperity, progeny, and spiritual liberation.",
      },
    ],
    count: "1 or 3 Recitations Daily",
    rishi: "Narada Muni",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Removes Ketu obstacles, delays in education, and recurring financial/career blocks.",
    tags: [
      "Ganesh",
      "SankataNashana",
      "NaradaPurana",
      "GreenMessage",
      "12Names",
    ],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 4,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-aditya-hridaya",
    slug: "shri-aditya-hridaya-stotram",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-surya",
    branchSlug: "surya",
    deity: "Surya",
    deityHi: "भगवान सूर्य देव",
    title: "Shri Aditya Hridaya Stotram (Valmiki Ramayana)",
    titleHi: "श्री आदित्य हृदय स्तोत्रम् (वाल्मीकि रामायण)",
    subtitle:
      "The invincible solar victory hymn imparted by Sage Agastya to Shri Rama on the battlefield.",
    subtitleHi:
      "रणभूमि में महर्षि अगस्त्य द्वारा श्रीराम को उपदेशित सर्वविजय प्रदाता सूर्य स्तोत्र।",
    sourceRef: "Valmiki Ramayana, Yuddha Kanda Sarga 105 (Vignanam)",
    featuredImage: "deity-navagraha.jpg",
    sanskrit:
      "आदित्यहृदयं पुण्यं सर्वशत्रुविनाशनम् ।\nजयावहं जपेन्नित्यमक्षय्यं परमं शिवम् ॥ ४ ॥",
    transliteration:
      "Ādityahṛdayaṁ Puṇyaṁ Sarvaśatruvināśanam |\nJayāvahaṁ Japennityamakṣayyaṁ Paramaṁ Śivam || 4 ||",
    hindiTranslation:
      "यह पावन आदित्य हृदय स्तोत्र समस्त शत्रुओं का नाश करने वाला, सदा विजय दिलाने वाला, अक्षय सुख देने वाला और परम कल्याणकारी है; इसका नित्य जप करना चाहिए।",
    englishTranslation:
      "This sacred Aditya Hridaya hymn destroys all enemies, bestows unfailing victory, grants imperishable joy, and is supremely auspicious when chanted daily.",
    hinglishTranslation:
      "Maharshi Agastya dwara Shri Ram ko diya gaya yeh Aditya Hridaya Stotra sabhi shatruon ka nash karta hai aur har karya mein vijay dilata hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "ततो युद्धपरिश्रान्तं समरे चिन्तया स्थितम् ।\nरावणं चाग्रतो दृष्ट्वा युद्धाय समुपस्थितम् ॥ १ ॥",
        transliteration:
          "Tato Yuddhapariśrāntaṁ Samare Cintayā Sthitam |\nRāvaṇaṁ Cāgrato Dṛṣṭvā Yuddhāya Samupasthitam || 1 ||",
        meaningHi:
          "युद्ध से थके हुए और चिन्तामग्न श्रीराम ने जब सामने रावण को पुनः युद्ध के लिए उपस्थित देखा।",
        meaningEn:
          "Exhausted from battle and absorbed in deep thought, Shri Rama saw Ravana standing ready to fight again.",
      },
      {
        verseNo: 2,
        sanskrit:
          "दैवतैश्च समागम्य द्रष्टुमभ्यागतो रणम् ।\nउपागम्याब्रवीद्राममगस्त्यो भगवानृषिः ॥ २ ॥",
        transliteration:
          "Daivataiśca Samāgamya Draṣṭumabhyāgato Raṇam |\nUpāgamyābravīdrāmamagastyo Bhagavānṛṣiḥ || 2 ||",
        meaningHi:
          "देवताओं के साथ युद्ध देखने आए भगवान महर्षि अगस्त्य ने श्रीराम के पास आकर कहा।",
        meaningEn:
          "Sage Agastya, who had arrived with the gods to witness the combat, approached Rama and spoke.",
      },
      {
        verseNo: 3,
        sanskrit:
          "राम राम महाबाहो शृणु गुह्यं सनातनम् ।\nयेन सर्वानरीन्वत्स समरे विजयिष्यसि ॥ ३ ॥",
        transliteration:
          "Rāma Rāma Mahābāho Śṛṇu Guhyaṁ Sanātanam |\nYena Sarvānarīnvatsa Samare Vijayiṣyasi || 3 ||",
        meaningHi:
          "हे महाबाहो राम! यह सनातन गोपनीय स्तोत्र सुनो, जिससे तुम समर में समस्त शत्रुओं पर विजय पाओगे।",
        meaningEn:
          "O mighty-armed Rama, listen to this eternal secret hymn by which you shall conquer all foes in battle.",
      },
      {
        verseNo: 4,
        sanskrit:
          "आदित्यहृदयं पुण्यं सर्वशत्रुविनाशनम् ।\nजयावहं जपेन्नित्यमक्षय्यं परमं शिवम् ॥ ४ ॥",
        transliteration:
          "Ādityahṛdayaṁ Puṇyaṁ Sarvaśatruvināśanam |\nJayāvahaṁ Japennityamakṣayyaṁ Paramaṁ Śivam || 4 ||",
        meaningHi:
          "यह पावन आदित्य हृदय स्तोत्र सर्वशत्रुनाशक, जयावह, अक्षय और परम कल्याणकारी है।",
        meaningEn:
          "This holy Aditya Hridaya destroys all adversaries, brings victory, and bestows eternal welfare.",
      },
      {
        verseNo: 5,
        sanskrit:
          "सर्वमङ्गलमाङ्गल्यं सर्वपापप्रणाशनम् ।\nचिन्ताशोकप्रशमनमायुर्वर्धनमुत्तमम् ॥ ५ ॥",
        transliteration:
          "Sarvamaṅgalamāṅgalyaṁ Sarvapāpapraṇāśanam |\nCintāśokapraśamanamāyurvardhanamuttamam || 5 ||",
        meaningHi:
          "यह समस्त मंगलों का मंगल, सर्वपापनाशक, चिंता-शोक शमन करने वाला तथा उत्तम आयु बढ़ाने वाला है।",
        meaningEn:
          "It is the highest blessing among all auspicious things, destroys sins, soothes grief, and lengthens life.",
      },
    ],
    canonAnga: {
      rishi: "Maharshi Agastya (महर्षि अगस्त्य)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Lord Aditya Surya (श्री आदित्य भगवान)",
      beejam: "Hraam Hreem Sah",
      shakti: "Adityaya Namah",
      keelakam: "Jayavaham",
    },
    vidhi: {
      bestDay: "Sunday (Ravivar)",
      muhurat: "Sunrise after offering Copper-vessel Surya Arghya",
      direction: "East (facing Sun)",
      asana: "Red woolen or Kusha mat",
      mala: "Red Sandalwood",
      sankhya: "3 Recitations",
      samagri: "Copper vessel water, Red flowers, Roli, Incense",
    },
    benefits: [
      {
        category: "Victory & Resilience",
        textHi:
          "भय, निराशा और थकान दूर होकर हर कठिन कार्य में विजय प्राप्त होती है।",
        textEn:
          "Removes fatigue, anxiety, and self-doubt, granting unshakeable victory.",
      },
    ],
    count: "3 Recitations on Sundays / 1 Daily",
    rishi: "Maharshi Agastya",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Maximizes Sun's dignity in career, government affairs, vitality, and leadership.",
    tags: ["Surya", "AdityaHridaya", "Ramayana", "Agastya", "Vignanam"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 5,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-hanuman-ashtak",
    slug: "sankat-mochan-hanumanashtak",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-hanuman",
    branchSlug: "hanuman",
    deity: "Hanuman",
    deityHi: "श्री हनुमान जी",
    title: "Shri Sankata Mochana Hanumath Ashtakam (Complete 9 Verses)",
    titleHi: "श्री संकटमोचन हनुमदष्टकम् (तुलसीदास कृत)",
    subtitle:
      "Goswami Tulsidas's complete Sanskrit octet invoking Hanuman's protection in moments of severe distress.",
    subtitleHi:
      "गोस्वामी तुलसीदास विरचित समस्त संकटों से उबारने वाला संपूर्ण हनुमदष्टकम्।",
    sourceRef: "Goswami Tulsidas (StotraNidhi Benchmark)",
    featuredImage: "card-puja.jpg",
    sanskrit:
      "ततोऽहं तुलसीदासः स्मरामि रघुनन्दनम् ।\nहनूमन्तं तत्पुरस्ताद्रक्षार्थे भक्तरक्षकम् ॥ १ ॥",
    transliteration:
      "Tato'haṁ Tulasīdāsaḥ Smarāmi Raghunandanam |\nHanūmantaṁ Tatpurastādrakṣārthe Bhaktarakṣakam || 1 ||",
    hindiTranslation:
      "मैं तुलसीदास भक्तों के रक्षक श्री रघुनन्दन और उनके सम्मुख स्थित श्री हनुमान जी का अपनी रक्षा हेतु स्मरण करता हूँ।",
    englishTranslation:
      "I, Tulsidas, remember Lord Raghunandana and invoke Shri Hanuman, protector of devotees, to shield us from every peril and remove all distress.",
    hinglishTranslation:
      "Goswami Tulsidas dwara rachit yeh Sankat Mochan Hanumanashtak har prakar ki vipatti aur kasht se bhakt ki raksha karta hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "ततोऽहं तुलसीदासः स्मरामि रघुनन्दनम् ।\nहनूमन्तं तत्पुरस्ताद्रक्षार्थे भक्तरक्षकम् ॥ १ ॥",
        transliteration:
          "Tato'haṁ Tulasīdāsaḥ Smarāmi Raghunandanam |\nHanūmantaṁ Tatpurastādrakṣārthe Bhaktarakṣakam || 1 ||",
        meaningHi:
          "मैं तुलसीदास रघुनन्दन श्रीराम और भक्तरक्षक हनुमान जी का रक्षा हेतु स्मरण करता हूँ।",
        meaningEn:
          "Remembering Raghunandana, I invoke Hanuman, the protector of devotees, for protection.",
      },
      {
        verseNo: 2,
        sanskrit:
          "हनूमन्नञ्जनासूनो वायुपुत्र महाबल ।\nमहालाङ्गूलनिक्षेपनिहताखिलराक्षस ॥ २ ॥",
        transliteration:
          "Hanūmannañjanāsūno Vāyuputra Mahābala |\nMahālāṅgūlanikṣepanihatākhilarākṣasa || 2 ||",
        meaningHi:
          "हे अञ्जनापुत्र, महाबली पवनसुत, अपनी विशाल पूँछ के प्रहार से राक्षसों का संहार करने वाले हनुमान! मेरी रक्षा करें।",
        meaningEn:
          "O son of Anjana and Vayu of immense might, who vanquished demons with the sweep of your tail!",
      },
      {
        verseNo: 3,
        sanskrit:
          "अक्षवक्षोविनिक्षेपकुलिशाग्रनखाञ्चित ।\nश्रीरामहृदयानन्द विपत्तौ शरणं भव ॥ ३ ॥",
        transliteration:
          "Akṣavakṣovinikṣepakuliśāgranakhāñcita |\nŚrīrāmahṛdayānanda Vipattau Śaraṇaṁ Bhava || 3 ||",
        meaningHi:
          "वज्रसम नखों से अक्षयकुमार का वक्ष विदीर्ण करने वाले एवं श्रीराम के हृदय को आनंदित करने वाले! विपत्ति में शरण हों।",
        meaningEn:
          "Crusher of Aksha's chest with thunderbolt nails and delight of Rama's heart—be my refuge in calamity.",
      },
      {
        verseNo: 4,
        sanskrit:
          "उल्लङ्घ्य सागरं येन छायाग्राही निपातिता ।\nसिंहनादहतामित्र विपत्तौ शरणं भव ॥ ४ ॥",
        transliteration:
          "Ullaṅghya Sāgaraṁ Yena Chāyāgrāhī Nipātitā |\nSiṁhanādahatāmitra Vipattau Śaraṇaṁ Bhava || 4 ||",
        meaningHi:
          "समुद्र लाँघकर सिंहिका का वध करने वाले तथा सिंहनाद से शत्रुओं को ध्वस्त करने वाले! विपत्ति में रक्षा करें।",
        meaningEn:
          "Having leaped the ocean and struck down Simhika, vanquishing foes with a lion's roar—protect me in danger.",
      },
      {
        verseNo: 5,
        sanskrit:
          "लक्ष्मणे निहते भूमावानीय ह्यचलं ततः ।\nयया जीवितवानद्य तां शक्तिं प्रकटी कुरु ॥ ५ ॥",
        transliteration:
          "Lakṣmaṇe Nihate Bhūmāvānīya Hyacalaṁ Tataḥ |\nYayā Jīvitavānadya Tāṁ Śaktiṁ Prakaṭī Kuru || 5 ||",
        meaningHi:
          "लक्ष्मण के मूर्छित होने पर पूरा पर्वत लाकर उन्हें जीवित करने वाली अपनी दिव्य शक्ति आज प्रकट करें।",
        meaningEn:
          "Reveal that miraculous power by which you brought the mountain of Sanjeevani to revive Lakshmana.",
      },
      {
        verseNo: 6,
        sanskrit:
          "येन लङ्केश्वरो वीरो निःशङ्कं विजितः स्वयम् ।\nदुर्निरीक्ष्योऽपि देवानां तद्बलं दर्शयाधुना ॥ ६ ॥",
        transliteration:
          "Yena Laṅkeśvaro Vīro Niḥśaṅkaṁ Vijitaḥ Svayam |\nDurnirīkṣyo'pi Devānāṁ Tadvalaṁ Darśayādhunā || 6 ||",
        meaningHi:
          "जिन्होंने निर्भय होकर लंकेश्वर को परास्त किया, देवताओं के लिए भी दुर्लभ उस बल को अभी प्रदर्शित करें।",
        meaningEn:
          "Display that invincible might with which you fearlessly overwhelmed the lord of Lanka.",
      },
      {
        verseNo: 7,
        sanskrit:
          "यया लङ्कां प्रविश्य त्वं ज्ञातवान् जानकीं स्वयम् ।\nरावणान्तःपुरेऽत्युग्रे तां बुद्धिं प्रकटी कुरु ॥ ७ ॥",
        transliteration:
          "Yayā Laṅkāṁ Praviśya Tvaṁ Jñātavān Jānakīṁ Svayam |\nRāvaṇāntaḥpure'tyugre Tāṁ Buddhiṁ Prakaṭī Kuru || 7 ||",
        meaningHi:
          "रावण के उग्र अन्तःपुर में प्रवेश कर सीता माता को खोज लेने वाली अपनी उस सूक्ष्म बुद्धि को प्रकट करें।",
        meaningEn:
          "Manifest that penetrating wisdom with which you entered Ravana's fortress and found Devi Janaki.",
      },
      {
        verseNo: 8,
        sanskrit:
          "रुद्रावतार भक्तार्तिविमोचन महाभुज ।\nकपिराज प्रपन्नस्त्वां शरणं भव रक्ष माम् ॥ ८ ॥",
        transliteration:
          "Rudrāvatāra Bhaktārtivimocana Mahābhuja |\nKapirāja Prapannastvāṁ Śaraṇaṁ Bhava Rakṣa Mām || 8 ||",
        meaningHi:
          "हे रुद्रावतार, भक्तों के कष्ट हरने वाले महाबाहु कपिराज! मैं आपकी शरण में हूँ, मेरी रक्षा करें।",
        meaningEn:
          "O Rudra-incarnate, reliever of devotees' suffering, mighty Kapiraj—I surrender to you, protect me!",
      },
      {
        verseNo: 9,
        sanskrit:
          "इत्यष्टकं हनुमतो यः पठेच्छ्रद्धयान्वितः ।\nसर्वकष्टविनिर्मुक्तो लभते वाञ्छितं फलम् ॥ ९ ॥",
        transliteration:
          "Ityaṣṭakaṁ Hanumato Yaḥ Paṭhecchraddhayānvitaḥ |\nSarvakaṣṭavinirmukto Labhate Vāñchitaṁ Phalam || 9 ||",
        meaningHi:
          "जो श्रद्धापूर्वक इस हनुमदष्टक का पाठ करता है, वह समस्त कष्टों से मुक्त होकर वांछित फल प्राप्त करता है।",
        meaningEn:
          "Whoever recites this Hanumanashtakam with faith is freed from all afflictions and attains desired fruits.",
      },
    ],
    canonAnga: {
      rishi: "Goswami Tulsidas (गोस्वामी तुलसीदास)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Shri Sankata Mochana Hanuman",
      beejam: "Ham (हं)",
      shakti: "Rudravatara",
      keelakam: "Sarvakashtavinirmuktah",
    },
    vidhi: {
      bestDay: "Tuesday or Saturday",
      muhurat: "Morning or Evening",
      direction: "East or North",
      asana: "Red mat",
      mala: "Red Chandan or Tulsi",
      sankhya: "1 or 7 Recitations",
      samagri: "Sindoor, Jasmine oil, Boondi/Besan prasad, Ghee lamp",
    },
    benefits: [
      {
        category: "Crisis Relief",
        textHi:
          "अचानक आए संकट, रोग, शत्रु भय और कोर्ट-कचहरी की बाधाओं से मुक्ति मिलती है।",
        textEn:
          "Provides swift relief from sudden crises, adversaries, and severe Saturn/Mars afflictions.",
      },
    ],
    count: "1 or 7 Recitations on Tuesdays/Saturdays",
    rishi: "Goswami Tulsidas",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Direct shield during Shani Sade Sati, Dhaiyya, and Mangala Mahadasha.",
    tags: [
      "Hanuman",
      "Hanumanashtak",
      "SankatMochan",
      "StotraNidhi",
      "Tulsidas",
    ],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 6,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-navagraha",
    slug: "shri-navagraha-stotram",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-navagraha",
    branchSlug: "navagraha",
    deity: "Navagraha",
    deityHi: "नवग्रह देव",
    title: "Shri Navagraha Stotram (Vyasadeva Krutam — All 9 Planets)",
    titleHi: "श्री नवग्रह स्तोत्रम् (महर्षि व्यास विरचित)",
    subtitle:
      "Complete 9-shloka planetary hymn + Phalashruti composed by Sage Vyasadeva for pacifying all 9 Grahas.",
    subtitleHi:
      "सूर्य से केतु तक सभी ९ ग्रहों की स्तुति व फलश्रुति सहित महर्षि वेदव्यास कृत संपूर्ण नवग्रह स्तोत्र।",
    sourceRef: "Maharshi Vyasadeva (Astromantra, StotraNidhi & Vignanam)",
    featuredImage: "deity-navagraha.jpg",
    sanskrit:
      "जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥ १ ॥",
    transliteration:
      "Japākusumasaṅkāśaṁ Kāśyapeyaṁ Mahādyutim |\nTamo'riṁ Sarvapāpaghnaṁ Praṇato'smi Divākaram || 1 ||",
    hindiTranslation:
      "जपा पुष्प (गुड़हल) के समान लाल वर्ण वाले, कश्यप ऋषि के पुत्र, महातेजस्वी, अंधकार के शत्रु तथा समस्त पापों का नाश करने वाले भगवान सूर्य देव को मैं प्रणाम करता हूँ।",
    englishTranslation:
      "I bow to Divakara (the Sun), radiant like the hibiscus flower, son of Kashyapa, dispeller of darkness and destroyer of all sins—and likewise offer obeisance to all nine celestial deities.",
    hinglishTranslation:
      "Maharshi Vyasadeva dwara rachit yeh Navagraha Stotra Surya, Chandra, Mangal, Budha, Guru, Shukra, Shani, Rahu aur Ketu ke sabhi doshon ko shant karta hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥ १ ॥",
        transliteration:
          "Japākusumasaṅkāśaṁ Kāśyapeyaṁ Mahādyutim |\nTamo'riṁ Sarvapāpaghnaṁ Praṇato'smi Divākaram || 1 ||",
        meaningHi:
          "सूर्य: गुड़हल के पुष्प समान कान्ति वाले, कश्यपपुत्र, अंधकार के शत्रु और पापनाशक सूर्यदेव को प्रणाम।",
        meaningEn:
          "Surya (Sun): I bow to Divakara, crimson like hibiscus, son of Kashyapa, foe of darkness, destroyer of sins.",
      },
      {
        verseNo: 2,
        sanskrit:
          "दधिशङ्खतुषाराभं क्षीरार्णवसमुद्भवम् ।\nनमामि शशिनं सोमं शम्भोर्मुकुटभूषणम् ॥ २ ॥",
        transliteration:
          "Dadhiśaṅkhatuṣārābhaṁ Kṣīrārṇavasamudbhavam |\nNamāmi Śaśinaṁ Somaṁ Śambhormukuṭabhūṣaṇam || 2 ||",
        meaningHi:
          "चन्द्र: दही, शंख व हिम समान श्वेत, क्षीरसागर से उत्पन्न, शिव के मुकुट भूषण सोम को प्रणाम।",
        meaningEn:
          "Chandra (Moon): I bow to Soma, luminous like conch and snow, born of the Milk Ocean, crest-jewel of Lord Shiva.",
      },
      {
        verseNo: 3,
        sanskrit:
          "धरणीगर्भसम्भूतं विद्युत्कान्तिसमप्रभम् ।\nकुमारं शक्तिहस्तं तं मङ्गलं प्रणमाम्यहम् ॥ ३ ॥",
        transliteration:
          "Dharaṇīgarbhasambhūtaṁ Vidyutkāntisamaprabham |\nKumāraṁ Śaktihastaṁ Taṁ Maṅgalaṁ Praṇamāmyaham || 3 ||",
        meaningHi:
          "मंगल: पृथ्वी के गर्भ से उत्पन्न, बिजली समान तेजस्वी, हाथ में शक्ति धारण करने वाले कुमार मंगल को प्रणाम।",
        meaningEn:
          "Mangala (Mars): I bow to Mangala, born of the Earth, radiant as lightning, youthful and holding a spear.",
      },
      {
        verseNo: 4,
        sanskrit:
          "प्रियङ्गुकलिकाश्यामं रूपेणाप्रतिमं बुधम् ।\nसौम्यं सौम्यगुणोपेतं तं बुधं प्रणमाम्यहम् ॥ ४ ॥",
        transliteration:
          "Priyaṅgukalikāśyāmaṁ Rūpeṇāpratimaṁ Budham |\nSaumyaṁ Saumyaguṇopetaṁ Taṁ Budhaṁ Praṇamāmyaham || 4 ||",
        meaningHi:
          "बुध: प्रियंगु कली के समान श्याम, अनुपम रूपवान तथा सौम्य गुणों से युक्त बुध देव को प्रणाम।",
        meaningEn:
          "Budha (Mercury): I bow to Budha, dark-hued like a Priyangu bud, peerless in beauty and gentle virtues.",
      },
      {
        verseNo: 5,
        sanskrit:
          "देवानां च ऋषीणां च गुरुं काञ्चनसन्निभम् ।\nबुद्धिमन्तं त्रिलोकेशं तं नमामि बृहस्पतिम् ॥ ५ ॥",
        transliteration:
          "Devānāṁ Ca Ṛṣīṇāṁ Ca Guruṁ Kāñcanasannibham |\nBuddhibhūtaṁ Trilokeśaṁ Taṁ Namāmi Bṛhaspatim || 5 ||",
        meaningHi:
          "बृहस्पति (गुरु): देवताओं और ऋषियों के गुरु, सुवर्ण समान कान्ति वाले, त्रिलोकेश बृहस्पति को प्रणाम।",
        meaningEn:
          "Brihaspati (Jupiter): I bow to Brihaspati, preceptor of gods and sages, golden-hued, embodiment of wisdom.",
      },
      {
        verseNo: 6,
        sanskrit:
          "हिमकुन्दमृणालाभं दैत्यानां परमं गुरुम् ।\nसर्वशास्त्रप्रवक्तारं भार्गवं प्रणमाम्यहम् ॥ ६ ॥",
        transliteration:
          "Himakundamṛṇālābhaṁ Daityānāṁ Paramaṁ Gurum |\nSarvaśāstrapravaktāraṁ Bhārgavaṁ Praṇamāmyaham || 6 ||",
        meaningHi:
          "शुक्र: हिम, कुन्द व कमलनाल समान श्वेत, दैत्यों के परम गुरु एवं सर्वशास्त्र प्रवक्ता शुक्राचार्य को प्रणाम।",
        meaningEn:
          "Shukra (Venus): I bow to Bhargava, radiant as snow and jasmine, teacher of all scriptures.",
      },
      {
        verseNo: 7,
        sanskrit:
          "नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम् ।\nछायामार्ताण्डसम्भूतं तं नमामि शनैश्चरम् ॥ ७ ॥",
        transliteration:
          "Nīlāñjanasamābhāsaṁ Raviputraṁ Yamāgrajam |\nChāyāmārtāṇḍasambhūtaṁ Taṁ Namāmi Śanaiścaram || 7 ||",
        meaningHi:
          "शनि: नीले अंजन के समान कान्ति वाले, सूर्यपुत्र, यम के अग्रज एवं छाया-सूर्य से उत्पन्न शनिदेव को प्रणाम।",
        meaningEn:
          "Shani (Saturn): I bow to Shanaishchara, dark as blue collyrium, son of Surya and Chhaya, elder brother of Yama.",
      },
      {
        verseNo: 8,
        sanskrit:
          "अर्धकायं महावीर्यं चन्द्रादित्यविमर्दनम् ।\nसिंहिकागर्भसम्भूतं तं राहुं प्रणमाम्यहम् ॥ ८ ॥",
        transliteration:
          "Ardhakāyaṁ Mahāvīryaṁ Candrādityavimardanam |\nSiṁhikāgarbhasambhūtaṁ Taṁ Rāhuṁ Praṇamāmyaham || 8 ||",
        meaningHi:
          "राहु: अर्धशरीर वाले, महापराक्रमी, सूर्य-चन्द्र को ग्रसने वाले एवं सिंहिका के पुत्र राहु को प्रणाम।",
        meaningEn:
          "Rahu: I bow to Rahu, half-bodied, mighty, eclipser of Sun and Moon, born of Simhika.",
      },
      {
        verseNo: 9,
        sanskrit:
          "पलाशपुष्पसङ्काशं तारकाग्रहमस्तकम् ।\nरौद्रं रौद्रात्मकं घोरं तं केतुं प्रणमाम्यहम् ॥ ९ ॥",
        transliteration:
          "Palāśapuṣpasaṅkāśaṁ Tārakāgrahamastakam |\nRaudraṁ Raudrātmakaṁ Ghoraṁ Taṁ Ketuṁ Praṇamāmyaham || 9 ||",
        meaningHi:
          "केतु: पलाश पुष्प के समान कान्ति वाले, तारागणों में अग्रगण्य और रौद्र स्वरूप केतु देव को प्रणाम।",
        meaningEn:
          "Ketu: I bow to Ketu, bright like the Palasha flower, crown among stars, fierce and transformative.",
      },
      {
        verseNo: 10,
        sanskrit:
          "इति व्यासमुखोद्गीतं यः पठेत्सुसमाहितः ।\nदिवा वा यदि वा रात्रौ विघ्नशान्तिर्भविष्यति ॥ १० ॥",
        transliteration:
          "Iti Vyāsamukhodgītaṁ Yaḥ Paṭhetsusamāhitaḥ |\nDivā Vā Yadi Vā Rātrau Vighnaśāntirbhaviṣyati || 10 ||",
        meaningHi:
          "फलश्रुति: व्यासजी के मुख से निस्सृत इस स्तोत्र का एकाग्र मन से दिन या रात्रि में पाठ करने से समस्त विघ्नों और ग्रह-नक्षत्र जनित पीड़ाओं की शांति होती है।",
        meaningEn:
          "Phalashruti: Whoever recites this hymn of Vyasadeva with serene focus day or night attains complete peace from all obstacles and planetary afflictions.",
      },
    ],
    canonAnga: {
      rishi: "Maharshi Veda Vyasa (महर्षि वेदव्यास)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Navagraha Devata (नवग्रह देवगण)",
      beejam: "Om Adityadi Navagrahebhyo Namah",
      shakti: "Pranamamyaham",
      keelakam: "Vighnashantir Bhavishyati",
    },
    vidhi: {
      bestDay: "Daily / Sunday or Saturday",
      muhurat: "Brahma Muhurta or Evening twilight",
      direction: "East",
      asana: "Clean woolen or Kusha mat",
      mala: "Rudraksha Mala",
      sankhya: "1 or 3 Recitations",
      samagri:
        "Navagraha Yantra/Image, Mixed 9-grain offering, Sesame oil or Ghee lamp",
    },
    benefits: [
      {
        category: "Planetary Harmony",
        textHi:
          "नवग्रह दोष, दुःस्वप्न, रोग और अचानक आने वाले संकट शांत होकर अतुल्य ऐश्वर्य व आरोग्य मिलता है।",
        textEn:
          "Pacifies all nine planetary afflictions, wards off bad dreams, and bestows health and prosperity.",
      },
    ],
    count: "1 or 3 Recitations Daily",
    rishi: "Maharshi Veda Vyasa",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Master astrological remedy recommended by Astromantra for balancing all 9 natal planets simultaneously.",
    tags: [
      "Navagraha",
      "Vyasadeva",
      "Astromantra",
      "StotraNidhi",
      "Vignanam",
      "GrahaShanti",
    ],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 7,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-mahalakshmi-ashtakam",
    slug: "shri-mahalakshmi-ashtakam",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-saraswati",
    branchSlug: "saraswati",
    deity: "Lakshmi",
    deityHi: "माँ महालक्ष्मी",
    title: "Shri Mahalakshmi Ashtakam (Padma Purana — Complete 11 Verses)",
    titleHi: "श्री महालक्ष्म्यष्टकम् (इन्द्रकृत सम्पूर्ण स्तोत्र)",
    subtitle:
      "Lord Indra's complete 8-verse hymn + 3 Phalashruti verses invoking Goddess Mahalakshmi for abundance and liberation.",
    subtitleHi:
      "पद्म पुराणान्तर्गत देवराज इन्द्र द्वारा रचित धन-धान्य, सिद्धि एवं मोक्ष प्रदाता संपूर्ण महालक्ष्म्यष्टकम्।",
    sourceRef: "Padma Purana, Indrakritam (Green Message Benchmark)",
    featuredImage: "deity-lakshmi.jpg",
    sanskrit:
      "नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते ।\nशङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तुते ॥ १ ॥",
    transliteration:
      "Namaste'stu Mahāmāye Śrīpīṭhe Surapūjite |\nŚaṅkhacakragadāhaste Mahālakṣmi Namostute || 1 ||",
    hindiTranslation:
      "हे श्रीपीठ पर विराजमान, देवताओं द्वारा पूजित, हाथों में शंख-चक्र-गदा धारण करने वाली महामाया माँ महालक्ष्मी! आपको मेरा नमस्कार है।",
    englishTranslation:
      "Salutations to You, O Mahamaya, abiding in Sri Pitha, worshipped by all gods, bearing conch, discus, and mace—O Goddess Mahalakshmi, obeisance unto You!",
    hinglishTranslation:
      "Devraj Indra dwara rachit Shri Mahalakshmi Ashtakam ke paath se ghar mein dhan-dhanya, siddhi aur Maa Lakshmi ka sthayi vaas hota hai.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "नमस्तेऽस्तु महामाये श्रीपीठे सुरपूजिते ।\nशङ्खचक्रगदाहस्ते महालक्ष्मि नमोऽस्तुते ॥ १ ॥",
        transliteration:
          "Namaste'stu Mahāmāye Śrīpīṭhe Surapūjite | Śaṅkhacakragadāhaste Mahālakṣmi Namostute || 1 ||",
        meaningHi:
          "श्रीपीठ पर विराजित, देवपूजित, शंख-चक्र-गदाधारी महामाया महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to Mahamaya residing in Sri Pitha, worshipped by the gods, holding conch, discus, and mace.",
      },
      {
        verseNo: 2,
        sanskrit:
          "नमस्ते गरुडारूढे कोलासुरभयङ्करि ।\nसर्वपापहरे देवि महालक्ष्मि नमोऽस्तुते ॥ २ ॥",
        transliteration:
          "Namaste Garuḍārūḍhe Kolāsurabhayaṅkari | Sarvapāpahare Devi Mahālakṣmi Namostute || 2 ||",
        meaningHi:
          "गरुड़ पर आरूढ़, कोलासुर को भय देने वाली तथा सर्वपापनाशिनी महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to You mounted on Garuda, terror to Kolasura, remover of all sins.",
      },
      {
        verseNo: 3,
        sanskrit:
          "सर्वज्ञे सर्ववरदे सर्वदुष्टभयङ्करि ।\nसर्वदुःखहरे देवि महालक्ष्मि नमोऽस्तुते ॥ ३ ॥",
        transliteration:
          "Sarvajñe Sarvavarade Sarvaduṣṭabhayaṅkari | Sarvaduḥkhahare Devi Mahālakṣmi Namostute || 3 ||",
        meaningHi:
          "सर्वज्ञ, सर्ववरदायिनी, दुष्टभयंकरी एवं सर्वदुःखहारिणी महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to the omniscient giver of all boons, terror to the wicked, remover of all sorrows.",
      },
      {
        verseNo: 4,
        sanskrit:
          "सिद्धिबुद्धिप्रदे देवि भुक्तिमुक्तिप्रदायिनि ।\nमन्त्रमूर्ते सदा देवि महालक्ष्मि नमोऽस्तुते ॥ ४ ॥",
        transliteration:
          "Siddhibuddhiprade Devi Bhuktimuktipradāyini | Mantramūrte Sadā Devi Mahālakṣmi Namostute || 4 ||",
        meaningHi:
          "सिद्धि-बुद्धि एवं भोग-मोक्ष प्रदान करने वाली मन्त्रमूर्ति महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to You who bestow success, intellect, worldly joy, and liberation, embodiment of Mantras.",
      },
      {
        verseNo: 5,
        sanskrit:
          "आद्यन्तरहिते देवि आद्यशक्तिमहेश्वरि ।\nयोगजे योगसम्भूते महालक्ष्मि नमोऽस्तुते ॥ ५ ॥",
        transliteration:
          "Ādyantarahite Devi Ādyaśaktimaheśvari | Yogaje Yogasambhūte Mahālakṣmi Namostute || 5 ||",
        meaningHi:
          "आदि-अन्त से रहित आद्यशक्ति महेश्वरी, योग से उत्पन्न महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to the beginningless Primal Shakti Maheshvari, born of Yoga.",
      },
      {
        verseNo: 6,
        sanskrit:
          "स्थूलसूक्ष्ममहारौद्रे महाशक्तिमहोदरे ।\nमहापापहरे देवि महालक्ष्मि नमोऽस्तुते ॥ ६ ॥",
        transliteration:
          "Sthūlasūkṣmamahāraudre Mahāśaktimahodare | Mahāpāpahare Devi Mahālakṣmi Namostute || 6 ||",
        meaningHi:
          "स्थूल-सूक्ष्म रूपिणी, महारौद्रे, महाशक्ति एवं महापापनाशिनी महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to You encompassing gross and subtle, supreme power holding the cosmos, destroyer of great sins.",
      },
      {
        verseNo: 7,
        sanskrit:
          "पद्मासनस्थिते देवि परब्रह्मस्वरूपिणि ।\nपरमेशि जगन्मातर्महालक्ष्मि नमोऽस्तुते ॥ ७ ॥",
        transliteration:
          "Padmāsanasthite Devi Parabrahmasvarūpiṇi | Parameśi Jaganmātarmahālakṣmi Namostute || 7 ||",
        meaningHi:
          "कमल पर विराजमान, परब्रह्म स्वरूपिणी परमेश्वरी जगन्माता महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to You seated on the lotus, form of Supreme Brahman, Mother of the Universe.",
      },
      {
        verseNo: 8,
        sanskrit:
          "श्वेताम्बरधरे देवि नानालङ्कारभूषिते ।\nजगत्स्थिते जगन्मातर्महालक्ष्मि नमोऽस्तुते ॥ ८ ॥",
        transliteration:
          "Śvetāmbaradhare Devi Nānālaṅkārabhūṣite | Jagatsthite Jaganmātarmahālakṣmi Namostute || 8 ||",
        meaningHi:
          "श्वेत वस्त्र धारण करने वाली, नाना अलंकारों से विभूषित जगन्माता महालक्ष्मी को नमन।",
        meaningEn:
          "Salutations to You clad in pure white, adorned with divine ornaments, sustainer of all worlds.",
      },
      {
        verseNo: 9,
        sanskrit:
          "महालक्ष्म्यष्टकं स्तोत्रं यः पठेद्भक्तिमान्नरः ।\nसर्वसिद्धिमवाप्नोति राज्यं प्राप्नोति सर्वदा ॥ ९ ॥",
        transliteration:
          "Mahālakṣmyaṣṭakaṁ Stotraṁ Yaḥ Paṭhedbhaktimānnaraḥ | Sarvasiddhimavāpnoti Rājyaṁ Prāpnoti Sarvadā || 9 ||",
        meaningHi:
          "जो भक्तिपूर्वक इस महालक्ष्म्यष्टक का पाठ करता है, वह सर्वसिद्धि और ऐश्वर्य प्राप्त करता है।",
        meaningEn:
          "He who recites this Mahalakshmi Ashtakam with devotion attains all accomplishments and lasting sovereignty.",
      },
      {
        verseNo: 10,
        sanskrit:
          "एककाले पठेन्नित्यं महापापविनाशनम् ।\nद्विकालं यः पठेन्नित्यं धनधान्यसमन्वितः ॥ १० ॥",
        transliteration:
          "Ekakāle Paṭhennityaṁ Mahāpāpavināśanam | Dvikālaṁ Yaḥ Paṭhennityaṁ Dhanadhānyasamanvitaḥ || 10 ||",
        meaningHi:
          "एक समय पाठ से महापाप नष्ट होते हैं तथा दो समय पाठ से व्यक्ति धन-धान्य से सम्पन्न होता है।",
        meaningEn:
          "Reciting once daily destroys great sins; reciting twice daily blesses one with wealth and abundance.",
      },
      {
        verseNo: 11,
        sanskrit:
          "त्रिकालं यः पठेन्नित्यं महाशत्रुविनाशनम् ।\nमहालक्ष्मीर्भवेन्नित्यं प्रसन्ना वरदा शुभा ॥ ११ ॥",
        transliteration:
          "Trikālaṁ Yaḥ Paṭhennityaṁ Mahāśatruvināśanam | Mahālakṣmīrbhavennityaṁ Prasannā Varadā Śubhā || 11 ||",
        meaningHi:
          "तीनों काल पाठ करने से महाशत्रु नष्ट होते हैं तथा माँ महालक्ष्मी सदैव प्रसन्न और वरदायिनी रहती हैं।",
        meaningEn:
          "Reciting thrice daily vanquishes mighty foes, and Goddess Mahalakshmi remains ever pleased and boon-granting.",
      },
    ],
    canonAnga: {
      rishi: "Devaraja Indra (देवराज इन्द्र)",
      chhandas: "Anushtup (अनुष्टुप्)",
      devata: "Goddess Mahalakshmi (माँ महालक्ष्मी)",
      beejam: "Shreem (श्रीं)",
      shakti: "Hreem (ह्रीं)",
      keelakam: "Prasanna Varada Shubha",
    },
    vidhi: {
      bestDay: "Friday, Purnima, or Diwali",
      muhurat: "Morning or Evening Sandhya",
      direction: "North or North-East",
      asana: "Red or Pink silk mat",
      mala: "Kamal Gatta (Lotus seed) or Sphatik Mala",
      sankhya: "1, 2, or 3 Recitations Daily",
      samagri: "Lotus or Red rose, Kheer/Sweets, Cow ghee diya",
    },
    benefits: [
      {
        category: "Prosperity & Abundance",
        textHi:
          "दरिद्रता दूर होकर धन-धान्य, समृद्धि और पारिवारिक सौभाग्य की प्राप्ति होती है।",
        textEn:
          "Removes scarcity and invites steady abundance, spiritual grace, and material prosperity.",
      },
    ],
    count: "1 or 2 Recitations Daily",
    rishi: "Devaraja Indra",
    chhandas: "Anushtup",
    astrologicalRemedy:
      "Strengthens Venus (Shukra) and Moon (Chandra) for wealth, harmony, and domestic peace.",
    tags: [
      "Lakshmi",
      "MahalakshmiAshtakam",
      "PadmaPurana",
      "GreenMessage",
      "Wealth",
    ],
    audioUrl: "",
    isFeatured: true,
    orderIndex: 8,
    status: "ACTIVE",
  },
  {
    id: "ms-stotra-saraswati-vandana",
    slug: "shri-saraswati-vandana-ya-kundendu",
    type: "stotra",
    categorySlug: "stotra",
    branchId: "branch-stotra-saraswati",
    branchSlug: "saraswati",
    deity: "Saraswati",
    deityHi: "माँ सरस्वती",
    title: "Shri Saraswati Vandana (Ya Kundendu Tushara Hara Dhavala)",
    titleHi: "श्री सरस्वती वन्दना (या कुन्देन्दुतुषारहारधवला)",
    subtitle:
      "The timeless classical invocation to Goddess Saraswati praying for complete removal of ignorance and dullness.",
    subtitleHi:
      "माँ सरस्वती की स्तुति—अज्ञान और जड़ता के समूल नाश एवं ज्ञान-प्रकाश की पावन वन्दना।",
    sourceRef: "Saraswati Stotram / Agastya Samhita (Drik Panchang)",
    featuredImage: "deity-saraswati.jpg",
    sanskrit:
      "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता\nया वीणावरदण्डमण्डितकरा या श्वेतपद्मासना ।\nया ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता\nसा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥ १ ॥",
    transliteration:
      "Yā Kundendutuṣārahāradhavalā Yā Śubhravastrāvṛtā\nYā Vīṇāvaradaṇḍamaṇḍitakarā Yā Śvetapadmāsanā |\nYā Brahmācyutaśaṅkaraprabhṛtibhirdevaiḥ Sadā Vanditā\nSā Māṁ Pātu Sarasvatī Bhagavatī Niḥśeṣajāḍyāpahā || 1 ||",
    hindiTranslation:
      "जो कुन्द पुष्प, चन्द्रमा, हिम और मोतियों के हार के समान श्वेत वर्ण वाली हैं, जो शुभ्र वस्त्रों से आवृत हैं, जिनके हाथ वीणा के वरद दण्ड से सुशोभित हैं, जो श्वेत कमल पर विराजमान हैं तथा ब्रह्मा, विष्णु व महेश आदि देवताओं द्वारा सदा वन्दित हैं—वे सम्पूर्ण जड़ता को हरने वाली भगवती माँ सरस्वती मेरी रक्षा करें।",
    englishTranslation:
      "May Goddess Saraswati—pure white like jasmine, moon, snow, and pearl garlands, clad in spotless white garments, holding the sacred Veena, seated on a white lotus, and adored by Brahma, Vishnu, and Shiva—protect me and completely remove all ignorance.",
    hinglishTranslation:
      "Jo Maa Saraswati kund phool, chandrama aur barf ke saman shwet hain, shwet kamal par virajman hain aur Brahma-Vishnu-Mahesh dwara vandit hain, ve meri sabhi agyanata door karke raksha karein.",
    verses: [
      {
        verseNo: 1,
        sanskrit:
          "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना ।\nया ब्रह्माच्युतशङ्करप्रभृतिभिर्देवैः सदा वन्दिता सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥ १ ॥",
        transliteration:
          "Yā Kundendutuṣārahāradhavalā Yā Śubhravastrāvṛtā Yā Vīṇāvaradaṇḍamaṇḍitakarā Yā Śvetapadmāsanā | Yā Brahmācyutaśaṅkaraprabhṛtibhirdevaiḥ Sadā Vanditā Sā Māṁ Pātu Sarasvatī Bhagavatī Niḥśeṣajāḍyāpahā || 1 ||",
        meaningHi:
          "श्वेतपद्मासना, वीणाधारिणी एवं त्रिमूर्ति-वन्दित माँ सरस्वती हमारी सम्पूर्ण जड़ता हर लें।",
        meaningEn:
          "May the white-lotus-seated Goddess Saraswati, adored by the Trinity, dispel all intellectual dullness.",
      },
      {
        verseNo: 2,
        sanskrit:
          "शुक्लां ब्रह्मविचारसारपरमामाद्यां जगद्व्यापिनीं\nवीणापुस्तकधारिणीमभयदां जाड्यान्धकारापहाम् ।\nहस्ते स्फटिकमालिकां विदधतीं पद्मासने संस्थितां\nवन्दे तां परमेश्वरीं भगवतीं बुद्धिप्रदां शारदाम् ॥ २ ॥",
        transliteration:
          "Śuklāṁ Brahmavicārasāraparamāmādyāṁ Jagadvyāpinīṁ Vīṇāpustakadhāriṇīmabhayadāṁ Jāḍyāndhakārāpahām | Haste Sphaṭikamālikāṁ Vidadhatīṁ Padmāsane Saṁsthitāṁ Vande Tāṁ Parameśvarīṁ Bhagavatīṁ Buddhipradāṁ Śāradām || 2 ||",
        meaningHi:
          "हाथ में वीणा, पुस्तक व स्फटिक माला धारण करने वाली और सद्बुद्धि प्रदान करने वाली माँ शारदा को मैं नमन करता हूँ।",
        meaningEn:
          "I bow to Goddess Sharada, holding Veena, scripture, and crystal rosary, bestower of pure intellect and fearlessness.",
      },
    ],
    canonAnga: {
      rishi: "Maharshi Agastya / Brihaspati",
      chhandas: "Shardulavikridita (शार्दूलविक्रीडित)",
      devata: "Goddess Saraswati Sharada",
      beejam: "Aim (ऐं)",
      shakti: "Vagdevi",
      keelakam: "Nihshesha Jadyapaha",
    },
    vidhi: {
      bestDay: "Thursday, Wednesday, or Vasant Panchami",
      muhurat: "Morning before study or artistic practice",
      direction: "North or East",
      asana: "White cotton or silk mat",
      mala: "Sphatik Mala",
      sankhya: "1 or 3 Recitations",
      samagri: "White flowers, Yellow/White sweets, Ghee lamp",
    },
    benefits: [
      {
        category: "Wisdom & Eloquence",
        textHi:
          "बुद्धि की जड़ता समाप्त होती है तथा वाणी, लेखन और अध्ययन में अद्भुत स्पष्टता आती है।",
        textEn:
          "Clears mental sluggishness and enhances clarity in study, speech, and creative work.",
      },
    ],
    count: "1 or 3 Recitations Daily",
    rishi: "Maharshi Agastya",
    chhandas: "Shardulavikridita",
    astrologicalRemedy:
      "Harmonizes Mercury (Budha) and Jupiter (Brihaspati) for academic and creative excellence.",
    tags: ["Saraswati", "Vandana", "DrikPanchang", "Wisdom", "Sharada"],
    audioUrl: "",
    isFeatured: false,
    orderIndex: 9,
    status: "ACTIVE",
  },
];

export const DEFAULT_MANTRA_BRANCHES_UNIFIED = [
  ...DEFAULT_MANTRA_BRANCHES,
  ...DEFAULT_STOTRA_BRANCHES,
];

export const DEFAULT_MANTRA_STOTRAS = [
  ...DEFAULT_MANTRA_ITEMS,
  ...DEFAULT_STOTRA_ITEMS,
];
