export type Language = "en" | "hi" | "gu";

export interface Translations {
  nav: {
    home: string;
    about: string;
    services: string;
    aiSolutions: string;
    products: string;
    portfolio: string;
    insights: string;
    contact: string;
    getQuote: string;
    chatWhatsapp: string;
    login: string;
    portal: string;
  };
  hero: {
    badge: string;
    heading: string;
    headingHighlight: string;
    description: string;
    exploreBtn: string;
    discussBtn: string;
    statsYears: string;
    statsProjects: string;
    statsUptime: string;
    statsGlobal: string;
  };
  intro: {
    badge: string;
    title: string;
    subtitle: string;
    desc1: string;
    desc2: string;
    point1: string;
    point2: string;
    point3: string;
    point4: string;
    point5: string;
    point6: string;
  };
  services: {
    badge: string;
    title: string;
    subtitle: string;
    viewAll: string;
    learnMore: string;
  };
  aiSolutions: {
    badge: string;
    title: string;
    subtitle: string;
    explorePillars: string;
    consultBtn: string;
  };
  products: {
    badge: string;
    title: string;
    subtitle: string;
    viewDemo: string;
    liveUrl: string;
  };
  industries: {
    badge: string;
    title: string;
    subtitle: string;
  };
  techStack: {
    badge: string;
    title: string;
    subtitle: string;
  };
  whyChoose: {
    badge: string;
    title: string;
    subtitle: string;
  };
  insights: {
    badge: string;
    title: string;
    subtitle: string;
    readMore: string;
  };
  cta: {
    heading: string;
    description: string;
    startProject: string;
    contactTeam: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    ourServices: string;
    aiEnterprise: string;
    contactUs: string;
    rights: string;
    privacy: string;
    terms: string;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    nav: {
      home: "Home",
      about: "About Us",
      services: "Services",
      aiSolutions: "AI Solutions",
      products: "Products",
      portfolio: "Portfolio",
      insights: "Technology Insights",
      contact: "Contact Us",
      getQuote: "Get a Quote",
      chatWhatsapp: "WhatsApp Support",
      login: "Client Portal",
      portal: "Employee Portal",
    },
    hero: {
      badge: "Next-Gen AI & Enterprise Software Engineering",
      heading: "Building Intelligent Digital Solutions for",
      headingHighlight: "Tomorrow.",
      description:
        "We help businesses transform their ideas into intelligent digital products through AI development, Agentic AI, custom software engineering and business automation.",
      exploreBtn: "Explore Our Solutions",
      discussBtn: "Discuss Your Project",
      statsYears: "Years of Engineering Excellence",
      statsProjects: "Enterprise Systems Delivered",
      statsUptime: "Service Reliability & Uptime",
      statsGlobal: "Global Reach (India & Worldwide)",
    },
    intro: {
      badge: "Who We Are",
      title: "Pioneering International Software & AI Innovation",
      subtitle:
        "XPERT WEB SOLUTION is a full-lifecycle technology partner delivering mission-critical applications, autonomous AI agents, and enterprise cloud software for high-growth enterprises.",
      desc1:
        "Headquartered in Vadodara, Gujarat and serving clients across the globe, we engineer resilient software architectures designed to scale effortlessly. We combine deep domain expertise in cloud systems with cutting-edge agentic workflows.",
      desc2:
        "Whether you need complex enterprise ERP modernization, secure generative AI pipelines, or high-throughput web applications, our engineering team brings structured engineering rigour to every sprint.",
      point1: "Custom Software Development Expertise",
      point2: "High-Impact Business Applications",
      point3: "AI-Powered Automation & Agentic Workflows",
      point4: "Resilient Enterprise Cloud Architecture",
      point5: "International Delivery Standards",
      point6: "Dedicated Long-Term Technical Support",
    },
    services: {
      badge: "What We Engineer",
      title: "End-to-End Technology & Software Services",
      subtitle:
        "From autonomous AI agents and enterprise ERPs to high-performance cloud APIs, we deliver bespoke solutions tailored to your operational goals.",
      viewAll: "View All 10 Services",
      learnMore: "Learn More",
    },
    aiSolutions: {
      badge: "Autonomous Intelligence",
      title: "AI Development & Agentic AI Solutions",
      subtitle:
        "Move beyond generic AI marketing into practical, production-grade AI systems. We build source-grounded RAG knowledge bases, maintainable Next.js & TypeScript platforms, and automated business workflows with error monitoring.",
      explorePillars: "Explore All 8 AI Pillars",
      consultBtn: "Book AI Strategy Session",
    },
    products: {
      badge: "Enterprise Products",
      title: "Battle-Tested Software Products & Portfolio",
      subtitle:
        "Explore our proprietary suite of ERP platforms, healthcare suites, cloud management tools, and bespoke client case studies.",
      viewDemo: "Explore System Details",
      liveUrl: "Live System",
    },
    industries: {
      badge: "Domain Expertise",
      title: "Industries We Transform",
      subtitle:
        "Tailored technology implementations built with deep understanding of industry regulations, workflows, and operational scalability.",
    },
    techStack: {
      badge: "Modern Architecture",
      title: "Our Engineering Technology Stack",
      subtitle:
        "We build exclusively on proven, battle-tested modern frameworks ensuring speed, enterprise security, and long-term maintainability.",
    },
    whyChoose: {
      badge: "Our Commitment",
      title: "Why Forward-Thinking Enterprises Choose Xpert",
      subtitle:
        "We combine engineering discipline, architectural honesty, transparent sprint updates, and dedicated post-launch support.",
    },
    insights: {
      badge: "Engineering Research",
      title: "Technology Insights & AI Architecture",
      subtitle:
        "In-depth research, architectural teardowns, and engineering insights curated by our technical team.",
      readMore: "Read Deep Dive",
    },
    cta: {
      heading: "Have an Idea? Let's Build Something Intelligent.",
      description:
        "From architectural conceptualization to enterprise cloud deployment and autonomous AI workflows, our team transforms complex challenges into elegant digital realities.",
      startProject: "Start Your Project",
      contactTeam: "Contact Our Team",
    },
    footer: {
      tagline:
        "XPERT WEB SOLUTION is a premier software development and AI engineering company delivering intelligent digital products, enterprise automation, and cloud platforms globally.",
      quickLinks: "Quick Navigation",
      ourServices: "Core Services",
      aiEnterprise: "AI & Automation",
      contactUs: "Corporate Office",
      rights: "All rights reserved. XPERT WEB SOLUTION.",
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
    },
  },
  hi: {
    nav: {
      home: "होम",
      about: "हमारे बारे में",
      services: "सेवाएं",
      aiSolutions: "AI समाधान",
      products: "उत्पाद",
      portfolio: "पोर्टफोलियो",
      insights: "तकनीकी ज्ञान",
      contact: "संपर्क करें",
      getQuote: "कोटेशन प्राप्त करें",
      chatWhatsapp: "व्हाट्सएप सपोर्ट",
      login: "क्लाइंट पोर्टल",
      portal: "कर्मचारी पोर्टल",
    },
    hero: {
      badge: "नेक्स्ट-जेन AI और एंटरप्राइज सॉफ्टवेयर इंजीनियरिंग",
      heading: "भविष्य के लिए बुद्धिमान डिजिटल समाधान का",
      headingHighlight: "निर्माण।",
      description:
        "हम AI विकास, एजेंटिक AI, कस्टम सॉफ्टवेयर इंजीनियरिंग और व्यावसायिक स्वचालन के माध्यम से व्यवसायों को सशक्त बनाते हैं।",
      exploreBtn: "हमारे समाधान देखें",
      discussBtn: "अपने प्रोजेक्ट पर चर्चा करें",
      statsYears: "वर्षों का इंजीनियरिंग अनुभव",
      statsProjects: "एंटरप्राइज सिस्टम्स वितरित",
      statsUptime: "सेवा विश्वसनीयता और अपटाइम",
      statsGlobal: "वैश्विक पहुंच (भारत और विश्वव्यापी)",
    },
    intro: {
      badge: "हम कौन हैं",
      title: "अंतर्राष्ट्रीय सॉफ्टवेयर और AI नवाचार में अग्रणी",
      subtitle:
        "XPERT WEB SOLUTION एक पूर्ण-चक्र प्रौद्योगिकी भागीदार है जो मिशन-क्रिटिकल अनुप्रयोगों और स्वायत्त AI सिस्टम का निर्माण करता है।",
      desc1:
        "वडोदरा, गुजरात में मुख्यालय और दुनिया भर के ग्राहकों की सेवा करते हुए, हम स्केलेबल और सुरक्षित सॉफ्टवेयर आर्किटेक्चर विकसित करते हैं।",
      desc2:
        "चाहे जटिल एंटरप्राइज ERP का आधुनिकीकरण हो या सुरक्षित जनरेटिव AI पाइपलाइन, हमारी टीम प्रत्येक स्प्रिंट में उच्च गुणवत्ता लाती है।",
      point1: "कस्टम सॉफ्टवेयर विकास विशेषज्ञता",
      point2: "व्यावसायिक अनुप्रयोग विकास",
      point3: "AI-संचालित स्वचालन और एजेंटिक सिस्टम",
      point4: "मजबूत एंटरप्राइज क्लाउड आर्किटेक्चर",
      point5: "अंतर्राष्ट्रीय डिलीवरी मानक",
      point6: "समर्पित दीर्घकालिक तकनीकी सहायता",
    },
    services: {
      badge: "हम क्या बनाते हैं",
      title: "एंड-टू-एंड प्रौद्योगिकी और सॉफ्टवेयर सेवाएं",
      subtitle:
        "स्वायत्त AI एजेंटों और एंटरप्राइज ERP से लेकर हाई-परफॉर्मेंस क्लाउड API तक, हम अनुकूलित समाधान प्रदान करते हैं।",
      viewAll: "सभी 10 सेवाएं देखें",
      learnMore: "और जानें",
    },
    aiSolutions: {
      badge: "स्वायत्त बुद्धिमत्ता",
      title: "AI विकास और एजेंटिक AI समाधान",
      subtitle:
        "सामान्य AI दावों से आगे बढ़कर वास्तविक दुनिया की बुद्धिमत्ता अपनाएं। हम कस्टम मल्टी-एजेंट सिस्टम और सुरक्षित RAG आर्किटेक्चर बनाते हैं।",
      explorePillars: "सभी 8 AI स्तंभ देखें",
      consultBtn: "AI रणनीति सत्र बुक करें",
    },
    products: {
      badge: "एंटरप्राइज उत्पाद",
      title: "परीक्षित सॉफ्टवेयर उत्पाद और पोर्टफोलियो",
      subtitle:
        "हमारे ERP प्लेटफॉर्म, स्वास्थ्य सेवा प्रबंधन प्रणाली, और सफल क्लाइंट प्रोजेक्ट्स का अन्वेषण करें।",
      viewDemo: "सिस्टम विवरण देखें",
      liveUrl: "लाइव सिस्टम",
    },
    industries: {
      badge: "उद्योग विशेषज्ञता",
      title: "उद्योग जिन्हें हम बदलते हैं",
      subtitle:
        "उद्योग के नियमों, वर्कफ़्लो और स्केलेबिलिटी की गहरी समझ के साथ निर्मित अनुकूलित समाधान।",
    },
    techStack: {
      badge: "आधुनिक आर्किटेक्चर",
      title: "हमारा इंजीनियरिंग टेक्नोलॉजी स्टैक",
      subtitle:
        "हम गति, सुरक्षा और दीर्घकालिक स्थिरता सुनिश्चित करने वाले आधुनिक फ्रेमवर्क पर निर्माण करते हैं।",
    },
    whyChoose: {
      badge: "हमारी प्रतिबद्धता",
      title: "उद्यम Xpert को क्यों चुनते हैं",
      subtitle:
        "हम इंजीनियरिंग अनुशासन, पारदर्शी स्प्रिंट अपडेट और समर्पित समर्थन को जोड़ते हैं।",
    },
    insights: {
      badge: "इंजीनियरिंग अनुसंधान",
      title: "तकनीकी अंतर्दृष्टि और AI आर्किटेक्चर",
      subtitle: "हमारी तकनीकी टीम द्वारा तैयार गहन अनुसंधान और व्यावहारिक अंतर्दृष्टि।",
      readMore: "पूरा पढ़ें",
    },
    cta: {
      heading: "क्या आपके पास कोई विचार है? आइए कुछ बुद्धिमान बनाएं।",
      description:
        "आर्किटेक्चरल योजना से लेकर एंटरप्राइज क्लाउड परिनियोजन तक, हमारी टीम आपकी दृष्टि को डिजिटल वास्तविकता में बदलती है।",
      startProject: "प्रोजेक्ट शुरू करें",
      contactTeam: "टीम से संपर्क करें",
    },
    footer: {
      tagline:
        "XPERT WEB SOLUTION एक प्रमुख सॉफ्टवेयर विकास और AI इंजीनियरिंग कंपनी है जो विश्व स्तर पर बुद्धिमान डिजिटल उत्पाद प्रदान करती है।",
      quickLinks: "त्वरित नेविगेशन",
      ourServices: "प्रमुख सेवाएं",
      aiEnterprise: "AI और स्वचालन",
      contactUs: "कॉर्पोरेट कार्यालय",
      rights: "सर्वाधिकार सुरक्षित। XPERT WEB SOLUTION.",
      privacy: "गोपनीयता नीति",
      terms: "नियम और शर्तें",
    },
  },
  gu: {
    nav: {
      home: "હોમ",
      about: "અમારા વિશે",
      services: "સેવાઓ",
      aiSolutions: "AI સોલ્યુશન્સ",
      products: "પ્રોડક્ટ્સ",
      portfolio: "પોર્ટફોલિયો",
      insights: "ટેકનોલોજી ઇનસાઇટ્સ",
      contact: "સંપર્ક કરો",
      getQuote: "ક્વોટ મેળવો",
      chatWhatsapp: "વોટ્સએપ સપોર્ટ",
      login: "ક્લાયન્ટ પોર્ટલ",
      portal: "કર્મચારી પોર્ટલ",
    },
    hero: {
      badge: "નેક્સ્ટ-જનરેશન AI અને એન્ટરપ્રાઇઝ સોફ્ટવેર એન્જિનિયરિંગ",
      heading: "આવતીકાલ માટે બુદ્ધિશાળી ડિજિટલ સોલ્યુશન્સનું",
      headingHighlight: "નિર્માણ.",
      description:
        "અમે AI ડેવલપમેન્ટ, એજન્ટિક AI, કસ્ટમ સોફ્ટવેર એન્જિનિયરિંગ અને બિઝનેસ ઓટોમેશન દ્વારા વ્યવસાયોને સક્ષમ બનાવીએ છીએ.",
      exploreBtn: "અમારા સોલ્યુશન્સ જુઓ",
      discussBtn: "તમારા પ્રોજેક્ટની ચર્ચા કરો",
      statsYears: "વર્ષોનો એન્જિનિયરિંગ અનુભવ",
      statsProjects: "એન્ટરપ્રાઇઝ સિસ્ટમ્સ વિતરિત",
      statsUptime: "સેવા વિશ્વસનીયતા અને અપટાઇમ",
      statsGlobal: "વૈશ્વિક પહોંચ (ભારત અને વિશ્વભરમાં)",
    },
    intro: {
      badge: "અમે કોણ છીએ",
      title: "આંતરરાષ્ટ્રીય સોફ્ટવેર અને AI ઇનોવેશનમાં અગ્રેસર",
      subtitle:
        "XPERT WEB SOLUTION એ પૂર્ણ-ચક્ર ટેકનોલોજી પાર્ટનર છે જે મિશન-ક્રિટિકલ એપ્લિકેશન્સ અને સ્વાયત્ત AI સિસ્ટમ્સ બનાવે છે.",
      desc1:
        "વડોદરા, ગુજરાતમાં હેડક્વાર્ટર અને વિશ્વભરના ક્લાયન્ટ્સની સેવા સાથે, અમે સુરક્ષિત અને સ્કેલેબલ સોફ્ટવેર સોલ્યુશન્સ તૈયાર કરીએ છીએ.",
      desc2:
        "એન્ટરપ્રાઇઝ ERP મોર્ડનાઇઝેશન હોય કે સિક્યોર જનરેટિવ AI સિસ્ટમ્સ, અમારી ટીમ દરેક સ્પ્રિન્ટમાં ઉત્કૃષ્ટ પરિણામ આપે છે.",
      point1: "કસ્ટમ સોફ્ટવેર ડેવલપમેન્ટ એક્સપર્ટાઇઝ",
      point2: "હાઇ-ઇમ્પેક્ટ બિઝનેસ એપ્લિકેશન્સ",
      point3: "AI-સંચાલિત ઓટોમેશન અને એજન્ટિક સિસ્ટમ્સ",
      point4: "મજબૂત એન્ટરપ્રાઇઝ ક્લાઉડ આર્કિટેક્ચર",
      point5: "આંતરરાષ્ટ્રીય ડિલિવરી ધોરણો",
      point6: "લાંબા ગાળાનો સમર્પિત ટેકનિકલ સપોર્ટ",
    },
    services: {
      badge: "અમે શું બનાવીએ છીએ",
      title: "એન્ડ-ટુ-એન્ડ ટેકનોલોજી અને સોફ્ટવેર સેવાઓ",
      subtitle:
        "સ્વાયત્ત AI એજન્ટો અને એન્ટરપ્રાઇઝ ERP થી લઈને હાઇ-સ્પીડ ક્લાઉડ APIs સુધી, અમે કસ્ટમાઇઝ્ડ સોલ્યુશન્સ આપીએ છીએ.",
      viewAll: "બધી 10 સેવાઓ જુઓ",
      learnMore: "વધુ જાણો",
    },
    aiSolutions: {
      badge: "સ્વાયત્ત બુદ્ધિશાળી સિસ્ટમ્સ",
      title: "AI ડેવલપમેન્ટ અને એજન્ટિક AI સોલ્યુશન્સ",
      subtitle:
        "સામાન્ય માર્કેટિંગ દાવાઓથી આગળ વધીને વાસ્તવિક બિઝનેસ ઓટોમેશન અપનાવો. અમે કસ્ટમ મલ્ટી-એજન્ટ સિસ્ટમ્સ અને સિક્યોર RAG બનાવીએ છીએ.",
      explorePillars: "બધા 8 AI પિલર્સ જુઓ",
      consultBtn: "AI સ્ટ્રેટેજી સેશન બુક કરો",
    },
    products: {
      badge: "એન્ટરપ્રાઇઝ પ્રોડક્ટ્સ",
      title: "પરીક્ષિત સોફ્ટવેર પ્રોડક્ટ્સ અને પોર્ટફોલિયો",
      subtitle:
        "અમારા ERP પ્લેટફોર્મ્સ, હેલ્થકેર મેનેજમેન્ટ સ્યુટ્સ અને લાઇવ ક્લાયન્ટ પ્રોજેક્ટ્સનું અન્વેષણ કરો.",
      viewDemo: "સિસ્ટમ વિગત જુઓ",
      liveUrl: "લાઇવ સિસ્ટમ",
    },
    industries: {
      badge: "ઇન્ડસ્ટ્રી નિપુણતા",
      title: "અમે જે ક્ષેત્રોનું રૂપાંતરણ કરીએ છીએ",
      subtitle:
        "ઉદ્યોગના નિયમો, વર્કફ્લો અને સ્કેલેબિલિટીની ઊંડી સમજ સાથે બનાવેલ વ્યવહારિક ટેકનોલોજી અમલીકરણ.",
    },
    techStack: {
      badge: "આધુનિક આર્કિટેક્ચર",
      title: "અમારું એન્જિનિયરિંગ ટેકનોલોજી સ્ટેક",
      subtitle:
        "ઝડપ, સુરક્ષા અને લાંબા ગાળાની સ્થિરતા સુનિશ્ચિત કરવા માટે અમે વિશ્વસનીય અને આધુનિક ફ્રેમવર્ક્સ પર કામ કરીએ છીએ.",
    },
    whyChoose: {
      badge: "અમારી પ્રતિબદ્ધતા",
      title: "પ્રગતિશીલ વ્યવસાયો Xpert કેમ પસંદ કરે છે",
      subtitle:
        "અમે એન્જિનિયરિંગ શિસ્ત, પારદર્શક સ્પ્રિન્ટ અપડેટ્સ અને સતત ટેકનિકલ સપોર્ટ પૂરો પાડીએ છીએ.",
    },
    insights: {
      badge: "એન્જિનિયરિંગ સંશોધન",
      title: "ટેકનોલોજી ઇનસાઇટ્સ અને AI આર્કિટેક્ચર",
      subtitle: "અમારી ટેકનિકલ ટીમ દ્વારા તૈયાર કરાયેલ ઊંડાણપૂર્વકનું સંશોધન અને આર્કિટેક્ચરલ માર્ગદર્શન.",
      readMore: "વિગતવાર વાંચો",
    },
    cta: {
      heading: "તમારી પાસે કોઈ આઈડિયા છે? ચાલો કંઈક બુદ્ધિશાળી બનાવીએ.",
      description:
        "આર્કિટેક્ચરલ પ્લાનિંગથી લઈને એન્ટરપ્રાઇઝ ક્લાઉડ ડિપ્લોયમેન્ટ સુધી, અમારી ટીમ તમારા વિઝનને ડિજિટલ વાસ્તવિકતામાં ફેરવે છે.",
      startProject: "પ્રોજેક્ટ શરૂ કરો",
      contactTeam: "ટીમનો સંપર્ક કરો",
    },
    footer: {
      tagline:
        "XPERT WEB SOLUTION એ વૈશ્વિક સ્તરે કાર્યરત અગ્રણી સોફ્ટવેર ડેવલપમેન્ટ અને AI એન્જિનિયરિંગ કંપની છે.",
      quickLinks: "ઝડપી નેવિગેશન",
      ourServices: "મુખ્ય સેવાઓ",
      aiEnterprise: "AI અને ઓટોમેશન",
      contactUs: "કોર્પોરેટ ઓફિસ",
      rights: "સર્વાધિકાર સુરક્ષિત. XPERT WEB SOLUTION.",
      privacy: "ગોપનીયતા નીતિ",
      terms: "નિયમો અને શરતો",
    },
  },
};
