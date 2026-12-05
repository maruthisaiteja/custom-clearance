import { LocaleCode } from '../types/customs';

export interface TranslationDictionary {
  langName: string;
  dir: 'ltr' | 'rtl';
  nav: {
    home: string;
    services: string;
    industries: string;
    whyUs: string;
    operations: string;
    faq: string;
    portal: string;
    contact: string;
  };
  hero: {
    overline: string;
    globeHeadline: string[];
    globeSubtitle: string;
    slides: {
      headline: string;
      subtitle: string;
    }[];
    primaryCta: string;
    secondaryCta: string;
  };
  trust: {
    eyebrow: string;
    stickyHeadline: string[];
    missionPara1: string;
    missionPara2: string;
    statementBefore: string;
    statementAfter: string;
    trustedCount: string;
    metrics: {
      value: string;
      label: string;
      dots: number;
    }[];
    extendedMetrics: {
      numericEnd: number;
      decimals?: number;
      prefix?: string;
      suffix: string;
      label: string;
      staticDisplay?: string;
    }[];
    testimonialsTitle: string;
  };
  services: {
    eyebrow: string;
    giantWord: string;
    trackLeadLines: string[];
    trackSummary: string;
    headline: string;
    subtitle: string;
    cta: string;
    items: {
      title: string;
      description: string;
    }[];
  };
  industries: {
    eyebrow: string;
    cta: string;
    slides: {
      title: string;
      description: string;
    }[];
  };
  process: {
    eyebrow: string;
    headline: string;
    steps: {
      num: string;
      title: string;
      description: string;
      highlight: string;
    }[];
  };
  operations: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    tabs: {
      tracking: string;
      vault: string;
      crm: string;
    };
    tracking: {
      searchPlaceholder: string;
      syncBtn: string;
      stationLabel: string;
      hsnLabel: string;
      dutyLabel: string;
      officerLabel: string;
      etaLabel: string;
      rmsLabel: string;
      advanceTooltip: string;
    };
    vault: {
      dropTitle: string;
      dropHint: string;
      categoryLabel: string;
      shipmentLabel: string;
      uploadBtn: string;
      shaLabel: string;
    };
    crm: {
      statusActive: string;
      providerLabel: string;
      eventsTitle: string;
      testSyncBtn: string;
    };
  };
  team: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    members: {
      name: string;
      role: string;
      specialty: string;
    }[];
  };
  faq: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    searchPlaceholder: string;
    categories: {
      all: string;
      documentation: string;
      compliance: string;
      hyderabad: string;
    };
  };
  ctaBanner: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    button: string;
  };
  contact: {
    title: string;
    subtitle: string;
    hubLabel: string;
    corpLabel: string;
    submitBtn: string;
    successTitle: string;
    successSub: string;
    fields: {
      name: string;
      company: string;
      email: string;
      mobile: string;
      service: string;
      mode: string;
      pol: string;
      pod: string;
      weight: string;
      commodity: string;
      notes: string;
    };
  };
  portal: {
    title: string;
    signInTitle: string;
    demoBtn: string;
    signOut: string;
    tabs: {
      overview: string;
      shipments: string;
      documents: string;
      profile: string;
      crm: string;
    };
  };
  footer: {
    tagline: string;
    quickLinks: string;
    subscribeTitle: string;
    subscribePlaceholder: string;
    subscribeBtn: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<LocaleCode, TranslationDictionary> = {
  en: {
    langName: 'English',
    dir: 'ltr',
    nav: {
      home: 'Home',
      services: 'Services',
      industries: 'Industries',
      whyUs: 'Process',
      operations: 'Track & Vault',
      faq: 'FAQ',
      portal: 'Client Portal',
      contact: 'Contact',
    },
    hero: {
      overline: 'HYDERABAD LICENSED CHA · EST. 2012',
      globeHeadline: ['EVERY LEG', 'OF THE', 'CLEARANCE'],
      globeSubtitle:
        'Air cargo, ocean FCL, ICD rail and customs brokerage in Hyderabad — run as one accountable team with live ICEGATE & Zoho CRM visibility.',
      slides: [
        {
          headline: 'Customs Clearance That Delivers Results',
          subtitle:
            'Licensed Hyderabad Customs House Agent simplifying RGIA Air Cargo, ICD Sanathnagar, and ICD Thimmapur clearances with zero demurrage.',
        },
        {
          headline: 'Zero-Delay Filing For Global Cargo',
          subtitle:
            'AEO & ISO certified customs brokerage ensuring accurate HSN classification, rapid ICEGATE filing, and transparent duty assessment.',
        },
        {
          headline: 'Compliant Clearance For Hyderabad Trade',
          subtitle:
            'Direct port representation, encrypted document verification, and real-time Zoho CRM milestone updates from arrival to release.',
        },
      ],
      primaryCta: 'Request Customs Quote',
      secondaryCta: 'Track Live Cargo',
    },
    trust: {
      eyebrow: 'Trusted expertise',
      stickyHeadline: ['WE CLEAR', 'CARGO.', 'WE OWN', 'THE RELEASE.'],
      missionPara1:
        'With every customs discipline under one roof, your supply chain moves at the speed Hyderabad industry demands.',
      missionPara2:
        'From RGIA Air Cargo Complex to ICD Sanathnagar and ICD Thimmapur, we unite licensed representation, pre-arrival verification, and real-time Zoho CRM visibility.',
      statementBefore: 'Licensed customs brokers helping you streamline clearance, prevent',
      statementAfter: 'demurrage, and move cargo faster',
      trustedCount: '4000+ shipments cleared · AEO & ISO Certified CHA',
      metrics: [
        { value: '99%', label: 'Compliance accuracy', dots: 1 },
        { value: '20K+', label: 'Clearances handled', dots: 2 },
        { value: '15+', label: 'Years CHA experience', dots: 3 },
      ],
      extendedMetrics: [
        { numericEnd: 20000, suffix: '+', label: 'Import & export clearances handled' },
        { numericEnd: 99.0, decimals: 1, suffix: '%', label: 'First-pass ICEGATE & HSN compliance' },
        { numericEnd: 15, suffix: '+', label: 'Years licensed CHA leadership' },
        { numericEnd: 24, prefix: '12–', suffix: 'H', label: 'RGIA Air Cargo green-channel release' },
        { numericEnd: 24, suffix: '/7', staticDisplay: '24/7', label: 'Live shipment tracking & Zoho CRM sync' },
      ],
      testimonialsTitle: 'Verified Hyderabad & Export Client Endorsements',
    },
    services: {
      eyebrow: 'Our Services',
      giantWord: 'CUSTOMS SERVICES',
      trackLeadLines: ['EVERYTHING YOUR', 'CARGO NEEDS.', 'UNDER ONE CHA.'],
      trackSummary:
        'From air cargo to inland container depots, we bring 15+ years of licensed practice to every customs filing — one point of contact from pre-alert to factory gate.',
      headline: 'Strategic Customs Solutions For Modern Enterprises',
      subtitle:
        'Licensed Hyderabad Customs House Agent services built to prevent detention, eliminate demurrage, and ensure full compliance.',
      cta: 'Get in Touch',
      items: [
        {
          title: 'Import & Export Documentation',
          description:
            'Verify Commercial Invoices, Packing Lists, and Bills of Entry in full Indian Customs compliance.',
        },
        {
          title: 'HSN & Tariff Consultation',
          description:
            'Accurate commodity classification, duty rate advisory, IGST exemptions, and regulatory checks.',
        },
        {
          title: 'Customs Filing & ICEGATE',
          description:
            'Rapid EDI filing, RMS Green Channel facilitation, and direct customs appraiser coordination.',
        },
        {
          title: 'Duty, Bond & Tax Payments',
          description:
            'Streamlined TR-6 duty challans, port storage settlements, and statutory bond clearances.',
        },
        {
          title: 'RGIA Air & ICD Clearance',
          description:
            'Round-the-clock representation at Shamshabad Air Cargo, ICD Sanathnagar, and ICD Thimmapur.',
        },
        {
          title: 'Post-Clearance Handover',
          description:
            'Immediate Out-of-Charge release and coordinated dispatch across Hyderabad industrial hubs.',
        },
      ],
    },
    industries: {
      eyebrow: 'Industries We Clear',
      cta: 'Get in Touch',
      slides: [
        {
          title: 'Pharmaceuticals & Healthcare',
          description:
            'Priority 2–8°C cold-chain customs clearance at RGIA Hyderabad for APIs, biologics, medical devices, and CDSCO/ADC NOC approvals.',
        },
        {
          title: 'Electronics & High-Tech',
          description:
            'Static-safe bonded clearance for IT servers, semiconductors, precision instrumentation, and BIS/WPC regulated electronic imports.',
        },
        {
          title: 'Manufacturing & Machinery',
          description:
            'Turnkey capital equipment, EPCG scheme clearances, CNC dies, and heavy industrial FCL containers via ICD Sanathnagar & Thimmapur.',
        },
        {
          title: 'Chemicals, Plastics & Agro',
          description:
            'Compliant clearance for specialty polymers, industrial chemicals, and export shipments such as organic fertilizers to the UAE and GCC.',
        },
      ],
    },
    process: {
      eyebrow: 'Our Process & Advantage',
      headline: 'Structured Guidance For Zero-Demurrage Clearance',
      steps: [
        {
          num: '01',
          title: 'Requirement Understanding',
          description:
            'We evaluate cargo classification, origin, Hyderabad destination terminal, and allied agency permits before vessel or flight arrival.',
          highlight: 'Pre-arrival HSN & regulatory check',
        },
        {
          num: '02',
          title: 'Documentation Preparation',
          description:
            'Our in-house specialists audit invoices, packing lists, AWBs/BLs, and certificates of origin to eliminate discrepancies prior to filing.',
          highlight: 'Zero-error document verification',
        },
        {
          num: '03',
          title: 'Customs Filing & Compliance',
          description:
            'Electronic filing on ICEGATE with full Foreign Trade Policy alignment and prompt response to any customs appraisal queries.',
          highlight: 'Direct EDI & RMS facilitation',
        },
        {
          num: '04',
          title: 'Duty Calculation & Coordination',
          description:
            'Transparent CIF valuation, duty/IGST calculation, TR-6 challan execution, and inspection scheduling to prevent storage penalties.',
          highlight: 'Verified duty & tax optimization',
        },
        {
          num: '05',
          title: 'Clearance & Final Delivery Support',
          description:
            'Immediate Out-of-Charge release coordination, real-time CRM status broadcast, and safe cargo handover across Hyderabad corridors.',
          highlight: 'Live portal & CRM milestone sync',
        },
      ],
    },
    operations: {
      eyebrow: 'Live Customs Operations',
      headline: 'Track Shipments, Upload Encrypted Docs & Sync With Zoho CRM',
      subtitle:
        'Real-time operational transparency for Hyderabad importers and exporters—monitor clearance milestones, verify SHA-256 document uploads, and track live CRM sync events.',
      tabs: {
        tracking: 'Live Shipment Tracking',
        vault: 'Secure Document Vault',
        crm: 'Zoho CRM Real-Time Sync',
      },
      tracking: {
        searchPlaceholder: 'Search Ref, Bill of Entry, AWB or Client (e.g. EWL-HYD-8492)...',
        syncBtn: 'Refresh Telemetry',
        stationLabel: 'Customs Station',
        hsnLabel: 'HSN Classification',
        dutyLabel: 'Assessed Duty',
        officerLabel: 'Assigned CHA',
        etaLabel: 'Release Window',
        rmsLabel: 'RMS Channel',
        advanceTooltip: 'Simulate Next Milestone',
      },
      vault: {
        dropTitle: 'Drop customs documents here or browse files',
        dropHint: 'PDF, PNG, JPG, XLSX · Max 25 MB · Client-side SHA-256 checksum & AES vault log',
        categoryLabel: 'Document Category',
        shipmentLabel: 'Linked Shipment Reference',
        uploadBtn: 'Encrypt & Upload to Vault',
        shaLabel: 'SHA-256 Fingerprint',
      },
      crm: {
        statusActive: 'Zoho CRM Bridge Active',
        providerLabel: 'Connected CRM Schema',
        eventsTitle: 'Live Real-Time Sync Stream',
        testSyncBtn: 'Dispatch Test Sync Event',
      },
    },
    team: {
      eyebrow: 'Our Team',
      headline: 'Meet The Licensed Experts Behind Your Clearance',
      subtitle:
        'Since 2012, our dedicated customs brokerage, compliance, and operations specialists ensure accountable, zero-delay cargo movement across Hyderabad.',
      members: [
        {
          name: 'Bhupathi Perumalsamy',
          role: 'Director & Licensed CHA',
          specialty: '15+ Years Customs & Trade Policy Leadership',
        },
        {
          name: 'Raghavendra Rao',
          role: 'Head of Hyderabad Operations',
          specialty: 'RGIA Air Cargo & ICD Sanathnagar Clearance',
        },
        {
          name: 'Ananya Reddy',
          role: 'Compliance & Documentation Lead',
          specialty: 'HSN Audit, ICEGATE EDI & Allied Agency NOCs',
        },
      ],
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      headline: 'Clarity On Every Hyderabad Customs Procedure',
      subtitle:
        'Answers to common import, export, documentation, duty calculation, and Hyderabad terminal clearance questions.',
      searchPlaceholder: 'Search customs questions...',
      categories: {
        all: 'All Questions',
        documentation: 'Documentation',
        compliance: 'Duties & Compliance',
        hyderabad: 'Hyderabad Ops',
      },
    },
    ctaBanner: {
      eyebrow: 'Get Started',
      headline: 'Ready To Clear Your Cargo Without Delays?',
      subtitle:
        'Partner with Hyderabad’s AEO & ISO certified customs clearing team for accurate documentation, predictable duty assessment, and zero demurrage.',
      button: 'Open Client Portal',
    },
    contact: {
      title: 'Get in Touch',
      subtitle:
        'Submit your Hyderabad import or export clearance inquiry—synced instantaneously to our Zoho CRM operations desk.',
      hubLabel: 'Hyderabad Clearance Coverage',
      corpLabel: 'Corporate CHA Office',
      submitBtn: 'Submit to Customs Desk',
      successTitle: 'Clearance Inquiry Synced to Zoho CRM',
      successSub:
        'Our Hyderabad CHA officer has received your cargo profile and logged it in the live CRM stream.',
      fields: {
        name: 'Full Name *',
        company: 'Company Name *',
        email: 'Work Email *',
        mobile: 'Mobile / WhatsApp *',
        service: 'Clearance Service',
        mode: 'Shipment Mode',
        pol: 'Port of Loading (POL) *',
        pod: 'Port of Discharge (POD) *',
        weight: 'Cargo Weight (e.g. 500 KG) *',
        commodity: 'Commodity & HSN (if known)',
        notes: 'Urgent Handling or Permit Notes',
      },
    },
    portal: {
      title: 'Secure Client Portal',
      signInTitle: 'Sign in to EasyWay Hyderabad Client Workspace',
      demoBtn: 'One-Click Demo Login (Trinity Technologies)',
      signOut: 'Sign Out',
      tabs: {
        overview: 'Account Overview',
        shipments: 'My Shipments',
        documents: 'Document Vault',
        profile: 'IEC / GSTIN Profile',
        crm: 'CRM & Alerts',
      },
    },
    footer: {
      tagline:
        'Licensed Hyderabad Customs House Agent delivering compliant, zero-demurrage import and export clearance since 2012.',
      quickLinks: 'Quick Links',
      subscribeTitle: 'Customs Tariff & Trade Alerts',
      subscribePlaceholder: 'Enter Your Email...',
      subscribeBtn: 'Subscribe Us',
      copyright: '© 2026 EasyWay Customs Hyderabad. All rights reserved.',
    },
  },
  te: {
    langName: 'తెలుగు',
    dir: 'ltr',
    nav: {
      home: 'హోమ్',
      services: 'సేవలు',
      industries: 'రంగాలు',
      whyUs: 'ప్రక్రియ',
      operations: 'ట్రాకింగ్ & డాక్స్',
      faq: 'ప్రశ్నలు',
      portal: 'క్లయింట్ పోర్టల్',
      contact: 'సంప్రదించండి',
    },
    hero: {
      overline: 'హైదరాబాద్ లైసెన్స్‌డ్ CHA · EST. 2012',
      globeHeadline: ['ప్రతి దశలో', 'వేగవంతమైన', 'కస్టమ్స్ సేవ'],
      globeSubtitle:
        'RGIA ఎయిర్ కార్గో, ICD సనత్‌నగర్ మరియు తిమ్మాపూర్ వద్ద ఆలస్యం లేని దిగుమతి, ఎగుమతి క్లియరెన్స్ మరియు రియల్-టైమ్ Zoho CRM ట్రాకింగ్.',
      slides: [
        {
          headline: 'హైదరాబాద్‌లో వేగవంతమైన కస్టమ్స్ క్లియరెన్స్',
          subtitle:
            'RGIA ఎయిర్ కార్గో, ICD సనత్‌నగర్ మరియు తిమ్మాపూర్ వద్ద ఆలస్యం లేకుండా పూర్తి నిబంధనలతో దిగుమతి, ఎగుమతి కస్టమ్స్ సేవలు.',
        },
        {
          headline: 'సురక్షితమైన & కచ్చితమైన కస్టమ్స్ ఫైలింగ్',
          subtitle:
            'AEO & ISO సర్టిఫైడ్ CHA నిపుణులతో HSN వర్గీకరణ, ICEGATE ఫైలింగ్ మరియు పారదర్శక డ్యూటీ లెక్కింపు.',
        },
        {
          headline: 'మీ కార్గోకు రియల్-టైమ్ కస్టమ్స్ పర్యవేక్షణ',
          subtitle:
            'ఎన్‌క్రిప్ట్ చేసిన డాక్యుమెంట్ అప్‌లోడ్, లైవ్ ట్రాకింగ్ మరియు Zoho CRM ద్వారా తక్షణ అప్‌డేట్‌లు.',
        },
      ],
      primaryCta: 'కస్టమ్స్ కోట్ అభ్యర్థించండి',
      secondaryCta: 'లైవ్ షిప్‌మెంట్ ట్రాక్',
    },
    trust: {
      eyebrow: 'విశ్వసనీయ నైపుణ్యం',
      stickyHeadline: ['సరుకు రవాణా.', 'కస్టమ్స్ ఆమోదం.', 'మా బాధ్యత.'],
      missionPara1:
        'అన్ని కస్టమ్స్ సేవలు ఒకే చోట ఉండటంతో మీ హైదరాబాద్ సప్లై చైన్ మరింత వేగంగా కదులుతుంది.',
      missionPara2:
        'RGIA ఎయిర్ కార్గో నుండి ICD సనత్‌నగర్ వరకు, లైసెన్స్‌డ్ ప్రాతినిధ్యం మరియు రియల్-టైమ్ Zoho CRM ట్రాకింగ్‌ను అందిస్తున్నాము.',
      statementBefore: 'మీ కస్టమ్స్ ప్రక్రియను సులభతరం చేసి, జాప్యం లేకుండా',
      statementAfter: 'సరుకును వేగంగా విడుదల చేసే లైసెన్స్‌డ్ నిపుణులు',
      trustedCount: '4000+ షిప్‌మెంట్లు క్లియర్ చేయబడ్డాయి · AEO & ISO సర్టిఫైడ్ CHA',
      metrics: [
        { value: '99%', label: 'నిబంధనల కచ్చితత్వం', dots: 1 },
        { value: '20K+', label: 'క్లియర్ చేసిన సరుకులు', dots: 2 },
        { value: '15+', label: 'సంవత్సరాల CHA అనుభవం', dots: 3 },
      ],
      extendedMetrics: [
        { numericEnd: 20000, suffix: '+', label: 'దిగుమతి & ఎగుమతి క్లియరెన్స్‌లు' },
        { numericEnd: 99.0, decimals: 1, suffix: '%', label: 'ICEGATE & HSN కచ్చితత్వం' },
        { numericEnd: 15, suffix: '+', label: 'సంవత్సరాల లైసెన్స్‌డ్ CHA అనుభవం' },
        { numericEnd: 24, prefix: '12–', suffix: 'H', label: 'RGIA ఎయిర్ కార్గో విడుదల సమయం' },
        { numericEnd: 24, suffix: '/7', staticDisplay: '24/7', label: 'లైవ్ ట్రాకింగ్ & Zoho CRM సింక్' },
      ],
      testimonialsTitle: 'హైదరాబాద్ క్లయింట్ల అభిప్రాయాలు',
    },
    services: {
      eyebrow: 'మా సేవలు',
      giantWord: 'మా సేవలు',
      trackLeadLines: ['మీ కార్గోకు', 'అవసరమైన ప్రతి', 'కస్టమ్స్ సేవ.'],
      trackSummary:
        'ఎయిర్ కార్గో నుండి ఇన్‌ల్యాండ్ కంటైనర్ డిపోల వరకు, 15+ సంవత్సరాల అనుభవంతో పూర్తిస్థాయి కస్టమ్స్ క్లియరెన్స్ సేవలు.',
      headline: 'ఆధునిక వ్యాపారాల కోసం సమగ్ర కస్టమ్స్ పరిష్కారాలు',
      subtitle:
        'డెమరేజ్ ఖర్చులను నివారించి, వేగవంతమైన కస్టమ్స్ ఆమోదాలను అందించే హైదరాబాద్ ప్రత్యేక సేవలు.',
      cta: 'సంప్రదించండి',
      items: [
        {
          title: 'దిగుమతి & ఎగుమతి డాక్యుమెంటేషన్',
          description:
            'కమర్షియల్ ఇన్వాయిస్, ప్యాకింగ్ లిస్ట్, బిల్ ఆఫ్ ఎంట్రీ మరియు షిప్పింగ్ బిల్లులను కస్టమ్స్ నిబంధనల ప్రకారం సిద్ధం చేస్తాము.',
        },
        {
          title: 'HSN & సుంకం సలహా',
          description:
            'వస్తువుల HSN కోడ్ వర్గీకరణ, కస్టమ్స్ డ్యూటీ రేట్లు, IGST మినహాయింపులు మరియు నియంత్రణ అనుమతులపై మార్గదర్శకత్వం.',
        },
        {
          title: 'ICEGATE ఫైలింగ్ & కంప్లైయన్స్',
          description:
            'వేగవంతమైన ఆన్‌లైన్ EDI ఫైలింగ్ మరియు అధికారులతో సమన్వయం చేసి ఆలస్యం లేకుండా సరుకు విడుదల చేస్తాము.',
        },
        {
          title: 'డ్యూటీ, బాండ్ & పన్ను చెల్లింపులు',
          description:
            'TR-6 కస్టమ్స్ డ్యూటీ చలాన్లు, పోర్ట్ స్టోరేజ్ మరియు బాండ్ సంబంధిత చెల్లింపులను సకాలంలో పూర్తి చేస్తాము.',
        },
        {
          title: 'RGIA ఎయిర్ & ICD క్లియరెన్స్',
          description:
            'శంషాబాద్ RGIA ఎయిర్ కార్గో, ICD సనత్‌నగర్ మరియు తిమ్మాపూర్ వద్ద ప్రత్యక్ష CHA సేవలు.',
        },
        {
          title: 'క్లియరెన్స్ తదుపరి డెలివరీ సహాయం',
          description:
            'కస్టమ్స్ విడుదల తర్వాత మీ హైదరాబాద్ ఫ్యాక్టరీ లేదా గిడ్డంగికి సరుకును సురక్షితంగా చేరవేసే సమన్వయం.',
        },
      ],
    },
    industries: {
      eyebrow: 'మేము సేవలందించే రంగాలు',
      cta: 'సంప్రదించండి',
      slides: [
        {
          title: 'ఫార్మాస్యూటికల్స్ & హెల్త్‌కేర్',
          description:
            'RGIA వద్ద 2–8°C కోల్డ్-చైన్ మందులు, APIs మరియు CDSCO/ADC అనుమతులతో వేగవంతమైన కస్టమ్స్ క్లియరెన్స్.',
        },
        {
          title: 'ఎలక్ట్రానిక్స్ & హై-టెక్',
          description:
            'సర్వర్లు, సెమీకండక్టర్లు మరియు BIS/WPC అనుమతి గల ఎలక్ట్రానిక్ పరికరాల సురక్షిత క్లియరెన్స్.',
        },
        {
          title: 'తయారీ & భారీ యంత్రాలు',
          description:
            'ICD సనత్‌నగర్ ద్వారా CNC యంత్రాలు, EPCG పరికరాలు మరియు ఫ్యాక్టరీ కంటైనర్ల క్లియరెన్స్.',
        },
        {
          title: 'రసాయనాలు, ప్లాస్టిక్స్ & అగ్రి',
          description:
            'పాలిమర్లు, రసాయనాలు మరియు UAE వంటి అంతర్జాతీయ మార్కెట్లకు వ్యవసాయ ఉత్పత్తుల ఎగుమతి క్లియరెన్స్.',
        },
      ],
    },
    process: {
      eyebrow: 'మా ప్రక్రియ',
      headline: 'ఆలస్యం లేని క్లియరెన్స్ కోసం 5-దశల విధానం',
      steps: [
        {
          num: '01',
          title: 'సరుకు అవసరాల పరిశీలన',
          description: 'కార్గో రకం, HSN కోడ్ మరియు హైదరాబాద్ టెర్మినల్ వివరాలను ముందుగా అంచనా వేస్తాము.',
          highlight: 'ముందస్తు నిబంధనల తనిఖీ',
        },
        {
          num: '02',
          title: 'డాక్యుమెంటేషన్ తయారీ',
          description: 'ఇన్వాయిస్, ప్యాకింగ్ లిస్ట్ మరియు AWB/BL పత్రాలను తప్పులు లేకుండా సరిచూస్తాము.',
          highlight: 'తప్పులు లేని పత్రాల తనిఖీ',
        },
        {
          num: '03',
          title: 'కస్టమ్స్ ఫైలింగ్ & కంప్లైయన్స్',
          description: 'ICEGATE లో బిల్ ఆఫ్ ఎంట్రీ ఫైల్ చేసి, అధికారులతో సమన్వయం చేస్తాము.',
          highlight: 'నేరుగా EDI ఫైలింగ్',
        },
        {
          num: '04',
          title: 'డ్యూటీ లెక్కింపు & సమన్వయం',
          description: 'కస్టమ్స్ డ్యూటీ మరియు IGST లెక్కించి, డెమరేజ్ రాకుండా సకాలంలో క్లియర్ చేస్తాము.',
          highlight: 'పారదర్శక సుంకం లెక్కింపు',
        },
        {
          num: '05',
          title: 'విడుదల & తుది డెలివరీ సహాయం',
          description: 'Out-of-Charge అనుమతి పొంది మీ సంస్థకు తక్షణమే అందిస్తాము.',
          highlight: 'లైవ్ CRM & పోర్టల్ అప్‌డేట్',
        },
      ],
    },
    operations: {
      eyebrow: 'లైవ్ ఆపరేషన్స్ హబ్',
      headline: 'షిప్‌మెంట్ ట్రాకింగ్, సురక్షిత డాక్యుమెంట్లు & Zoho CRM సింక్',
      subtitle:
        'మీ హైదరాబాద్ సరుకు స్థితిని రియల్-టైమ్‌లో చూడండి మరియు ఎన్‌క్రిప్ట్ చేసిన పత్రాలను అప్‌లోడ్ చేయండి.',
      tabs: {
        tracking: 'లైవ్ షిప్‌మెంట్ ట్రాకింగ్',
        vault: 'సురక్షిత డాక్యుమెంట్ వాల్ట్',
        crm: 'Zoho CRM లైవ్ సింక్',
      },
      tracking: {
        searchPlaceholder: 'రిఫరెన్స్ నంబర్, BOE లేదా AWB నమోదు చేయండి...',
        syncBtn: 'స్టేటస్ అప్‌డేట్',
        stationLabel: 'కస్టమ్స్ స్టేషన్',
        hsnLabel: 'HSN కోడ్',
        dutyLabel: 'సుంకం మొత్తం',
        officerLabel: 'CHA అధికారి',
        etaLabel: 'విడుదల సమయం',
        rmsLabel: 'RMS ఛానల్',
        advanceTooltip: 'తదుపరి దశకు మార్చండి',
      },
      vault: {
        dropTitle: 'కస్టమ్స్ డాక్యుమెంట్లను ఇక్కడ డ్రాప్ చేయండి',
        dropHint: 'PDF, PNG, JPG, XLSX · గరిష్టంగా 25 MB · SHA-256 భద్రత',
        categoryLabel: 'డాక్యుమెంట్ రకం',
        shipmentLabel: 'షిప్‌మెంట్ రిఫరెన్స్',
        uploadBtn: 'సురక్షితంగా అప్‌లోడ్ చేయండి',
        shaLabel: 'SHA-256 సంతకం',
      },
      crm: {
        statusActive: 'Zoho CRM కనెక్ట్ అయింది',
        providerLabel: 'కనెక్ట్ అయిన CRM',
        eventsTitle: 'రియల్-టైమ్ CRM సింక్ లాగ్',
        testSyncBtn: 'టెస్ట్ సింక్ పంపండి',
      },
    },
    team: {
      eyebrow: 'మా బృందం',
      headline: 'మీ కస్టమ్స్ క్లియరెన్స్ వెనుక ఉన్న నిపుణులు',
      subtitle:
        '2012 నుండి హైదరాబాద్‌లో ఖచ్చితమైన కస్టమ్స్ సేవలను అందిస్తున్న మా అనుభవజ్ఞులైన CHA బృందం.',
      members: [
        {
          name: 'భూపతి పెరుమాళ్‌సామి',
          role: 'డైరెక్టర్ & లైసెన్స్‌డ్ CHA',
          specialty: '15+ సంవత్సరాల కస్టమ్స్ & ట్రేడ్ అనుభవం',
        },
        {
          name: 'రాఘవేంద్ర రావు',
          role: 'హైదరాబాద్ ఆపరేషన్స్ హెడ్',
          specialty: 'RGIA ఎయిర్ కార్గో & ICD సనత్‌నగర్',
        },
        {
          name: 'అనన్య రెడ్డి',
          role: 'కంప్లైయన్స్ & డాక్యుమెంటేషన్ లీడ్',
          specialty: 'HSN ఆడిట్ & ICEGATE EDI నిపుణురాలు',
        },
      ],
    },
    faq: {
      eyebrow: 'తరచుగా అడిగే ప్రశ్నలు',
      headline: 'కస్టమ్స్ క్లియరెన్స్ సందేహాలకు సమాధానాలు',
      subtitle: 'హైదరాబాద్ దిగుమతి మరియు ఎగుమతి కస్టమ్స్ విధానాల గురించి పూర్తి వివరాలు.',
      searchPlaceholder: 'ప్రశ్నలను వెతకండి...',
      categories: {
        all: 'అన్నీ',
        documentation: 'డాక్యుమెంటేషన్',
        compliance: 'సుంకాలు & నిబంధనలు',
        hyderabad: 'హైదరాబాద్ సేవలు',
      },
    },
    ctaBanner: {
      eyebrow: 'ప్రారంభించండి',
      headline: 'ఆలస్యం లేకుండా మీ కార్గోను క్లియర్ చేయాలా?',
      subtitle: 'హైదరాబాద్‌లోని AEO & ISO సర్టిఫైడ్ CHA నిపుణులతో నేడే సంప్రదించండి.',
      button: 'క్లయింట్ పోర్టల్ తెరవండి',
    },
    contact: {
      title: 'సంప్రదించండి',
      subtitle: 'మీ షిప్‌మెంట్ వివరాలను పంపండి — నేరుగా మా Zoho CRM డెస్క్‌కు చేరుతుంది.',
      hubLabel: 'హైదరాబాద్ క్లియరెన్స్ కేంద్రాలు',
      corpLabel: 'ప్రధాన CHA కార్యాలయం',
      submitBtn: 'కస్టమ్స్ డెస్క్‌కు పంపండి',
      successTitle: 'మీ అభ్యర్థన Zoho CRM లో నమోదైంది',
      successSub: 'మా హైదరాబాద్ CHA అధికారి త్వరలోనే మిమ్మల్ని సంప్రదిస్తారు.',
      fields: {
        name: 'పూర్తి పేరు *',
        company: 'కంపెనీ పేరు *',
        email: 'ఈమెయిల్ *',
        mobile: 'మొబైల్ నంబర్ *',
        service: 'సేవ రకం',
        mode: 'రవాణా విధానం',
        pol: 'బయలుదేరు పోర్ట్ (POL) *',
        pod: 'గమ్య పోర్ట్ (POD) *',
        weight: 'సరుకు బరువు *',
        commodity: 'వస్తువు వివరాలు',
        notes: 'అదనపు సూచనలు',
      },
    },
    portal: {
      title: 'సురక్షిత క్లయింట్ పోర్టల్',
      signInTitle: 'EasyWay హైదరాబాద్ ఖాతాలోకి లాగిన్ అవ్వండి',
      demoBtn: 'డెమో ఖాతాతో లాగిన్ (Trinity Technologies)',
      signOut: 'లాగ్ అవుట్',
      tabs: {
        overview: 'ఖాతా సారాంశం',
        shipments: 'నా షిప్‌మెంట్లు',
        documents: 'డాక్యుమెంట్ వాల్ట్',
        profile: 'IEC / GSTIN ప్రొఫైల్',
        crm: 'CRM & అలర్ట్ సెట్టింగ్స్',
      },
    },
    footer: {
      tagline: '2012 నుండి హైదరాబాద్‌లో నమ్మకమైన మరియు వేగవంతమైన కస్టమ్స్ క్లియరెన్స్ సేవలు.',
      quickLinks: 'త్వరిత లింక్‌లు',
      subscribeTitle: 'కస్టమ్స్ & టారిఫ్ అప్‌డేట్‌లు',
      subscribePlaceholder: 'మీ ఈమెయిల్ నమోదు చేయండి...',
      subscribeBtn: 'సభ్యత్వం పొందండి',
      copyright: '© 2026 EasyWay Customs Hyderabad. సర్వ హక్కులు ప్రత్యేకించబడినవి.',
    },
  },
  hi: {
    langName: 'हिन्दी',
    dir: 'ltr',
    nav: {
      home: 'होम',
      services: 'सेवाएं',
      industries: 'उद्योग',
      whyUs: 'प्रक्रिया',
      operations: 'ट्रैक और वॉल्ट',
      faq: 'सवाल-जवाब',
      portal: 'क्लाइंट पोर्टल',
      contact: 'संपर्क करें',
    },
    hero: {
      overline: 'हैदराबाद लाइसेंस प्राप्त CHA · EST. 2012',
      globeHeadline: ['हर चरण में', 'त्वरित कस्टम्स', 'क्लीयरेंस'],
      globeSubtitle:
        'RGIA एयर कार्गो, ICD सनथनगर और थिम्मापुर में एक समर्पित लाइसेंस प्राप्त टीम और लाइव ICEGATE व Zoho CRM पारदर्शिता के साथ।',
      slides: [
        {
          headline: 'हैदराबाद में विश्वसनीय कस्टम्स क्लीयरेंस',
          subtitle:
            'RGIA एयर कार्गो, ICD सनथनगर और ICD थिम्मापुर में बिना किसी देरी और डेमरेज के लाइसेंस प्राप्त CHA सेवाएं।',
        },
        {
          headline: 'वैश्विक कार्गो के लिए सटीक कस्टम्स फाइलिंग',
          subtitle:
            'AEO और ISO प्रमाणित टीम द्वारा सटीक HSN वर्गीकरण, त्वरित ICEGATE फाइलिंग और पारदर्शी ड्यूटी मूल्यांकन।',
        },
        {
          headline: 'रियल-टाइम डिजिटल कस्टम्स पोर्टल',
          subtitle:
            'सुरक्षित दस्तावेज़ अपलोड, लाइव शिपमेंट ट्रैकिंग और Zoho CRM के साथ त्वरित अपडेट।',
        },
      ],
      primaryCta: 'कस्टम्स कोट प्राप्त करें',
      secondaryCta: 'लाइव शिपमेंट ट्रैक करें',
    },
    trust: {
      eyebrow: 'विश्वसनीय विशेषज्ञता',
      stickyHeadline: ['सटीक फाइलिंग.', 'तेज़ रिलीज़.', 'पूर्ण जिम्मेदारी.'],
      missionPara1:
        'एक ही छत के नीचे सभी कस्टम्स सेवाओं के साथ आपकी हैदराबाद सप्लाई चेन निर्बाध रूप से आगे बढ़ती है।',
      missionPara2:
        'RGIA एयर कार्गो से लेकर ICD सनथनगर तक, हम लाइसेंस प्राप्त प्रतिनिधित्व और लाइव Zoho CRM अपडेट प्रदान करते हैं।',
      statementBefore: 'लाइसेंस प्राप्त कस्टम्स ब्रोकर जो आपकी क्लीयरेंस को सरल बनाते हैं और',
      statementAfter: 'डेमरेज से बचाकर कार्गो को तेज़ी से रिलीज़ करते हैं',
      trustedCount: '4000+ शिपमेंट क्लियर · AEO & ISO प्रमाणित CHA',
      metrics: [
        { value: '99%', label: 'अनुपालन सटीकता', dots: 1 },
        { value: '20K+', label: 'पूर्ण क्लीयरेंस', dots: 2 },
        { value: '15+', label: 'वर्षों का CHA अनुभव', dots: 3 },
      ],
      extendedMetrics: [
        { numericEnd: 20000, suffix: '+', label: 'सफल आयात एवं निर्यात क्लीयरेंस' },
        { numericEnd: 99.0, decimals: 1, suffix: '%', label: 'प्रथम-प्रयास ICEGATE व HSN सटीकता' },
        { numericEnd: 15, suffix: '+', label: 'वर्षों का लाइसेंस प्राप्त CHA नेतृत्व' },
        { numericEnd: 24, prefix: '12–', suffix: 'H', label: 'औसत RGIA एयर कार्गो रिलीज़' },
        { numericEnd: 24, suffix: '/7', staticDisplay: '24/7', label: 'लाइव ट्रैकिंग व Zoho CRM सिंक' },
      ],
      testimonialsTitle: 'सत्यापित हैदराबाद और निर्यात ग्राहक समीक्षाएं',
    },
    services: {
      eyebrow: 'हमारी सेवाएं',
      giantWord: 'कस्टम्स सेवाएं',
      trackLeadLines: ['आपके कार्गो की', 'हर ज़रूरत.', 'एक ही CHA डेस्क पर.'],
      trackSummary:
        'एयर कार्गो से लेकर इनलैंड कंटेनर डिपो तक, 15+ वर्षों के अनुभव के साथ प्री-अलर्ट से डिलीवरी तक पूर्ण कस्टम्स सेवा।',
      headline: 'आधुनिक आयातकों व निर्यातकों के लिए रणनीतिक कस्टम्स समाधान',
      subtitle:
        'हैदराबाद में समर्पित CHA सेवाएं जो देरी रोकें, लागत बचाएं और पूर्ण कानूनी अनुपालन सुनिश्चित करें।',
      cta: 'संपर्क करें',
      items: [
        {
          title: 'आयात एवं निर्यात दस्तावेज़ीकरण',
          description:
            'कस्टम्स नियमों के अनुसार कमर्शियल इनवॉइस, पैकिंग लिस्ट, बिल ऑफ एंट्री और शिपिंग बिल की सटीक तैयारी।',
        },
        {
          title: 'HSN और टैरिफ परामर्श',
          description:
            'कमोडिटी वर्गीकरण, कस्टम्स ड्यूटी दरें, IGST छूट और आयात-निर्यात प्रतिबंधों पर विशेषज्ञ सलाह।',
        },
        {
          title: 'ICEGATE फाइलिंग एवं अनुपालन',
          description:
            'त्वरित EDI फाइलिंग और कस्टम्स अधिकारियों के साथ सीधे समन्वय द्वारा शीघ्र मंजूरी।',
        },
        {
          title: 'ड्यूटी, बॉन्ड और टैक्स समन्वय',
          description:
            'TR-6 कस्टम्स ड्यूटी भुगतान, पोर्ट स्टोरेज और बॉन्ड औपचारिकताओं का समयबद्ध प्रबंधन।',
        },
        {
          title: 'RGIA एयर और ICD क्लीयरेंस',
          description:
            'शमशाबाद RGIA एयर कार्गो कॉम्प्लेक्स, ICD सनथनगर और थिम्मापुर में 24×7 प्रतिनिधित्व।',
        },
        {
          title: 'क्लीयरेंस के बाद डिलीवरी सहायता',
          description:
            'Out-of-Charge रिलीज के तुरंत बाद हैदराबाद के औद्योगिक क्षेत्रों में सुरक्षित कार्गो डिस्पैच।',
        },
      ],
    },
    industries: {
      eyebrow: 'प्रमुख उद्योग',
      cta: 'संपर्क करें',
      slides: [
        {
          title: 'फार्मास्यूटिकल्स एवं हेल्थकेयर',
          description:
            'RGIA हैदराबाद पर 2–8°C कोल्ड-चेन API, बायोलॉजिक्स और CDSCO/ADC अनुमोदन के साथ त्वरित क्लीयरेंस।',
        },
        {
          title: 'इलेक्ट्रॉनिक्स और हाई-टेक',
          description:
            'आईटी सर्वर, सेमीकंडक्टर और BIS/WPC अनुपालित इलेक्ट्रॉनिक उपकरणों की सुरक्षित क्लीयरेंस।',
        },
        {
          title: 'विनिर्माण और मशीनरी',
          description:
            'ICD सनथनगर के माध्यम से CNC मशीनरी, EPCG पूंजीगत सामान और भारी कंटेनरों का संचालन।',
        },
        {
          title: 'केमिकल्स, प्लास्टिक और एग्रो',
          description:
            'औद्योगिक पॉलिमर, केमिकल्स और UAE जैसे बाजारों के लिए कृषि निर्यात क्लीयरेंस।',
        },
      ],
    },
    process: {
      eyebrow: 'हमारी प्रक्रिया',
      headline: 'बिना देरी क्लीयरेंस के लिए 5-चरणीय प्रणाली',
      steps: [
        {
          num: '01',
          title: 'आवश्यकता की समझ',
          description: 'कार्गो प्रकार, मूल स्थान, हैदराबाद टर्मिनल और परमिट की पूर्व जांच।',
          highlight: 'प्री-अराइवल HSN जांच',
        },
        {
          num: '02',
          title: 'दस्तावेज़ सत्यापन',
          description: 'त्रुटि-रहित इनवॉइस, पैकिंग लिस्ट और AWB/BL का पूर्ण ऑडिट।',
          highlight: 'ज़ीरो-एरर दस्तावेज़ीकरण',
        },
        {
          num: '03',
          title: 'कस्टम्स फाइलिंग एवं अनुपालन',
          description: 'ICEGATE पर इलेक्ट्रॉनिक फाइलिंग और त्वरित अनुमोदन समन्वय।',
          highlight: 'सीधी EDI फाइलिंग',
        },
        {
          num: '04',
          title: 'ड्यूटी गणना और समन्वय',
          description: 'सटीक ड्यूटी व टैक्स गणना और निरीक्षण समन्वय जिससे अतिरिक्त शुल्क न लगे।',
          highlight: 'पारदर्शी ड्यूटी मूल्यांकन',
        },
        {
          num: '05',
          title: 'रिलीज़ और अंतिम डिलीवरी सहायता',
          description: 'Out-of-Charge रिलीज़ के साथ हैदराबाद गंतव्य तक सुरक्षित हैंडओवर।',
          highlight: 'लाइव CRM व पोर्टल सिंक',
        },
      ],
    },
    operations: {
      eyebrow: 'लाइव कस्टम्स ऑपरेशंस',
      headline: 'लाइव ट्रैकिंग, सुरक्षित दस्तावेज़ अपलोड और Zoho CRM सिंक',
      subtitle:
        'अपने शिपमेंट के हर चरण को देखें, SHA-256 सुरक्षित दस्तावेज़ अपलोड करें और रियल-टाइम CRM अपडेट पाएं।',
      tabs: {
        tracking: 'लाइव शिपमेंट ट्रैकिंग',
        vault: 'सुरक्षित दस्तावेज़ वॉल्ट',
        crm: 'Zoho CRM लाइव सिंक',
      },
      tracking: {
        searchPlaceholder: 'रेफरेंस, बिल ऑफ एंट्री या AWB खोजें...',
        syncBtn: 'टेलीमेट्री रीफ्रेश करें',
        stationLabel: 'कस्टम्स स्टेशन',
        hsnLabel: 'HSN वर्गीकरण',
        dutyLabel: 'अनुमानित ड्यूटी',
        officerLabel: 'CHA अधिकारी',
        etaLabel: 'रिलीज़ समय',
        rmsLabel: 'RMS चैनल',
        advanceTooltip: 'अगला चरण देखें',
      },
      vault: {
        dropTitle: 'कस्टम्स दस्तावेज़ यहाँ ड्रॉप करें या फ़ाइल चुनें',
        dropHint: 'PDF, PNG, JPG, XLSX · अधिकतम 25 MB · SHA-256 सत्यापन',
        categoryLabel: 'दस्तावेज़ श्रेणी',
        shipmentLabel: 'शिपमेंट रेफरेंस',
        uploadBtn: 'एन्क्रिप्ट करके अपलोड करें',
        shaLabel: 'SHA-256 फिंगरप्रिंट',
      },
      crm: {
        statusActive: 'Zoho CRM ब्रिज सक्रिय',
        providerLabel: 'कनेक्टेड CRM स्कीमा',
        eventsTitle: 'लाइव CRM सिंक स्ट्रीम',
        testSyncBtn: 'टेस्ट सिंक भेजें',
      },
    },
    team: {
      eyebrow: 'हमारी टीम',
      headline: 'आपकी क्लीयरेंस के पीछे अनुभवी विशेषज्ञ',
      subtitle:
        '2012 से हैदराबाद के आयातकों और निर्यातकों के लिए समर्पित लाइसेंस प्राप्त कस्टम्स नेतृत्व।',
      members: [
        {
          name: 'भूपति पेरुमलसामी',
          role: 'निदेशक एवं लाइसेंस प्राप्त CHA',
          specialty: '15+ वर्षों का कस्टम्स नेतृत्व',
        },
        {
          name: 'राघवेंद्र राव',
          role: 'हैदराबाद ऑपरेशंस प्रमुख',
          specialty: 'RGIA एयर कार्गो और ICD सनथनगर',
        },
        {
          name: 'अनन्या रेड्डी',
          role: 'अनुपालन एवं दस्तावेज़ प्रमुख',
          specialty: 'HSN ऑडिट व ICEGATE EDI विशेषज्ञ',
        },
      ],
    },
    faq: {
      eyebrow: 'अक्सर पूछे जाने वाले प्रश्न',
      headline: 'हैदराबाद कस्टम्स प्रक्रिया की पूरी जानकारी',
      subtitle: 'आयात, निर्यात, आवश्यक दस्तावेज़ और ड्यूटी गणना से जुड़े प्रमुख सवालों के जवाब।',
      searchPlaceholder: 'प्रश्न खोजें...',
      categories: {
        all: 'सभी प्रश्न',
        documentation: 'दस्तावेज़ीकरण',
        compliance: 'ड्यूटी व नियम',
        hyderabad: 'हैदराबाद सेवाएं',
      },
    },
    ctaBanner: {
      eyebrow: 'शुरू करें',
      headline: 'बिना देरी के अपना कार्गो क्लियर कराएं',
      subtitle: 'सटीक फाइलिंग और शून्य डेमरेज के लिए हैदराबाद की AEO व ISO प्रमाणित टीम से जुड़ें।',
      button: 'क्लाइंट पोर्टल खोलें',
    },
    contact: {
      title: 'संपर्क करें',
      subtitle: 'अपनी शिपमेंट जानकारी भेजें — तुरंत हमारे Zoho CRM ऑपरेशंस डेस्क से सिंक होगी।',
      hubLabel: 'हैदराबाद क्लीयरेंस केंद्र',
      corpLabel: 'कॉर्पोरेट CHA कार्यालय',
      submitBtn: 'कस्टम्स डेस्क को भेजें',
      successTitle: 'अनुरोध Zoho CRM में सिंक हो गया',
      successSub: 'हमारे हैदराबाद CHA अधिकारी ने आपका विवरण प्राप्त कर लिया है।',
      fields: {
        name: 'पूरा नाम *',
        company: 'कंपनी का नाम *',
        email: 'ईमेल *',
        mobile: 'मोबाइल / व्हाट्सएप *',
        service: 'सेवा प्रकार',
        mode: 'शिपमेंट मोड',
        pol: 'लोडिंग पोर्ट (POL) *',
        pod: 'डिलीवरी पोर्ट (POD) *',
        weight: 'अनुमानित वजन *',
        commodity: 'उत्पाद विवरण',
        notes: 'अतिरिक्त आवश्यकताएं',
      },
    },
    portal: {
      title: 'सुरक्षित क्लाइंट पोर्टल',
      signInTitle: 'EasyWay हैदराबाद क्लाइंट पोर्टल में साइन इन करें',
      demoBtn: 'डेमो खाता लॉगिन (Trinity Technologies)',
      signOut: 'साइन आउट',
      tabs: {
        overview: 'खाता सारांश',
        shipments: 'मेरे शिपमेंट',
        documents: 'दस्तावेज़ वॉल्ट',
        profile: 'IEC / GSTIN प्रोफ़ाइल',
        crm: 'CRM व अलर्ट सेटिंग्स',
      },
    },
    footer: {
      tagline: '2012 से हैदराबाद में अनुपालन-पूर्ण और शून्य-डेमरेज कस्टम्स क्लीयरेंस सेवाएं।',
      quickLinks: 'त्वरित लिंक',
      subscribeTitle: 'कस्टम्स टैरिफ अपडेट',
      subscribePlaceholder: 'अपना ईमेल दर्ज करें...',
      subscribeBtn: 'सदस्यता लें',
      copyright: '© 2026 EasyWay Customs Hyderabad. सर्वाधिकार सुरक्षित।',
    },
  },
  ar: {
    langName: 'العربية',
    dir: 'rtl',
    nav: {
      home: 'الرئيسية',
      services: 'الخدمات',
      industries: 'القطاعات',
      whyUs: 'الإجراءات',
      operations: 'التتبع والمستندات',
      faq: 'الأسئلة الشائعة',
      portal: 'بوابة العميل',
      contact: 'تواصل معنا',
    },
    hero: {
      overline: 'وكيل جمركي مرخص في حيدر أباد · 2012',
      globeHeadline: ['كل مرحلة من', 'التخليص الجمركي', 'بمسؤولية واحدة'],
      globeSubtitle:
        'الشحن الجوي والحاويات البحرية ومحطات ICD في حيدر أباد تحت فريق واحد مرخص مع تتبع مباشر ومزامنة Zoho CRM.',
      slides: [
        {
          headline: 'تخليص جمركي موثوق يحقق النتائج في حيدر أباد',
          subtitle:
            'وكيل تخليص جمركي مرخص (CHA) لمطار RGIA للشحن الجوي ومواني ICD ساناثناغار وثيمابور دون أي غرامات تأخير.',
        },
        {
          headline: 'إجراءات جمركية سريعة للشحنات الدولية',
          subtitle:
            'شهادة AEO و ISO لضمان تصنيف HSN الدقيق، والتقديم الفوري عبر نظام ICEGATE، وحساب الرسوم بشفافية كاملة.',
        },
        {
          headline: 'تتبع مباشر ومستندات مشفرة لعملائنا الدوليين',
          subtitle:
            'مزامنة فورية مع Zoho CRM وبوابة عملاء آمنة لمتابعة شحنات الاستيراد والتصدير من حيدر أباد إلى الخليج والعالم.',
        },
      ],
      primaryCta: 'اطلب عرض تخليص جمركي',
      secondaryCta: 'تتبع الشحنة مباشرة',
    },
    trust: {
      eyebrow: 'خبرة معتمدة',
      stickyHeadline: ['ننجز التخليص.', 'نضمن الفسح.', 'بلا تأخير.'],
      missionPara1:
        'مع جميع خدمات التخليص الجمركي تحت سقف واحد، تتحرك شحناتك عبر حيدر أباد بالسرعة التي يتطلبها عملك.',
      missionPara2:
        'من مجمع RGIA الجوي إلى محطة ICD ساناثناغار، نجمع بين التمثيل المرخص والرؤية المباشرة عبر Zoho CRM.',
      statementBefore: 'وسطاء جمركيون مرخصون لتسريع الفسح الجمركي ومنع',
      statementAfter: 'غرامات التأخير وضمان تدفق بضائعك بأمان',
      trustedCount: 'أكثر من 4000 شحنة منجزة · معتمد AEO و ISO',
      metrics: [
        { value: '99%', label: 'دقة الامتثال الجمركي', dots: 1 },
        { value: '20K+', label: 'معاملة جمركية منجزة', dots: 2 },
        { value: '15+', label: 'عاماً من الخبرة المرخصة', dots: 3 },
      ],
      extendedMetrics: [
        { numericEnd: 20000, suffix: '+', label: 'شحنة استيراد وتصدير منجزة' },
        { numericEnd: 99.0, decimals: 1, suffix: '%', label: 'دقة الامتثال الجمركي عبر ICEGATE' },
        { numericEnd: 15, suffix: '+', label: 'عاماً من الخبرة المرخصة' },
        { numericEnd: 24, prefix: '12–', suffix: 'ساعة', label: 'معدل الإفراج الجوي عبر RGIA' },
        { numericEnd: 24, suffix: '/7', staticDisplay: '24/7', label: 'تتبع لحظي ومزامنة Zoho CRM' },
      ],
      testimonialsTitle: 'شهادات عملاء الاستيراد والتصدير في حيدر أباد والخليج',
    },
    services: {
      eyebrow: 'خدماتنا الجمركية',
      giantWord: 'خدمات الجمارك',
      trackLeadLines: ['كل ما تحتاجه', 'شحناتك.', 'تحت وكيل واحد.'],
      trackSummary:
        'من الشحن الجوي إلى الموانئ الجافة، نقدم أكثر من 15 عاماً من الخبرة الجمركية الميدانية في حيدر أباد.',
      headline: 'حلول تخليص جمركي متكاملة للشركات الحديثة',
      subtitle:
        'خدمات وكيل التخليص الجمركي في حيدر أباد المصممة لمنع احتجاز الشحنات وخفض التكاليف الجمركية.',
      cta: 'تواصل معنا',
      items: [
        {
          title: 'تجهيز مستندات الاستيراد والتصدير',
          description:
            'إعداد ومراجعة الفواتير التجارية وقوائم التعبئة وبيانات الدخول والشحن وفق أنظمة الجمارك الهندية.',
        },
        {
          title: 'استشارات التعريفة الجمركية و HSN',
          description:
            'تحديد رموز السلع بدقة وحساب الرسوم الجمركية وضريبة IGST والإعفاءات التجارية واتفاقيات التجارة.',
        },
        {
          title: 'التقديم الإلكتروني عبر ICEGATE',
          description:
            'تقديم المعاملات إلكترونياً عبر نظام EDI وتنسيق إجراءات المسار الأخضر للحصول على الموافقات بسرعة.',
        },
        {
          title: 'إدارة الرسوم الجمركية والضمانات',
          description:
            'تنسيق سداد الرسوم الجمركية (TR-6) ورسوم التخزين والضمانات الجمركية دون أي تأخير تشغيلي.',
        },
        {
          title: 'تخليص مطار RGIA ومحطات ICD',
          description:
            'تمثيل ميداني على مدار الساعة في مجمع الشحن الجوي RGIA ومحطة ICD ساناثناغار وثيمابور.',
        },
        {
          title: 'تسليم الشحنات بعد الفسح الجمركي',
          description:
            'إصدار أذون الخروج الفوري وتنسيق النقل النهائي إلى مستودعاتكم في حيدر أباد فور إتمام الفسح.',
        },
      ],
    },
    industries: {
      eyebrow: 'القطاعات التي نخدمها',
      cta: 'تواصل معنا',
      slides: [
        {
          title: 'الأدوية والرعاية الصحية',
          description:
            'تخليص مبرد (2–8°C) في مطار حيدر أباد للمواد الدوائية والمستلزمات الطبية مع موافقات CDSCO.',
        },
        {
          title: 'الإلكترونيات والتقنية المتقدمة',
          description:
            'فسح جمركي دقيق للخوادم وأشباه الموصلات والأجهزة المخبرية المتوافقة مع معايير BIS.',
        },
        {
          title: 'التصنيع والآلات الصناعية',
          description:
            'تخليص المعدات الرأسمالية وخطوط الإنتاج والحاويات الكاملة عبر محطة ICD ساناثناغار.',
        },
        {
          title: 'الكيماويات والبلاستيك والصادرات الزراعية',
          description:
            'تخليص الشحنات الصناعية وتصدير الأسمدة العضوية والمنتجات الهندية إلى الإمارات ودول الخليج.',
        },
      ],
    },
    process: {
      eyebrow: 'منهجية العمل',
      headline: 'إجراءات منظمة لتخليص جمركي بلا تأخير',
      steps: [
        {
          num: '01',
          title: 'فهم متطلبات الشحنة',
          description: 'مراجعة نوع البضاعة ورمز HSN ومحطة الوصول في حيدر أباد قبل وصول الرحلة أو الباخرة.',
          highlight: 'تدقيق مسبق قبل الوصول',
        },
        {
          num: '02',
          title: 'إعداد ومراجعة المستندات',
          description: 'فحص الفواتير وقوائم التعبئة وبوالص الشحن لضمان خلوها من أي أخطاء.',
          highlight: 'مستندات خالية من الأخطاء',
        },
        {
          num: '03',
          title: 'التقديم الجمركي والامتثال',
          description: 'تسجيل البيان الجمركي في ICEGATE ومتابعة التقييم مع المعاينين الجمركيين.',
          highlight: 'ربط إلكتروني مباشر',
        },
        {
          num: '04',
          title: 'حساب الرسوم والتنسيق الميداني',
          description: 'احتساب الرسوم والضرائب بدقة وتنسيق المعاينة لمنع رسوم الأرضيات والتأخير.',
          highlight: 'دقة كاملة في الرسوم',
        },
        {
          num: '05',
          title: 'الفسح النهائي ودعم التسليم',
          description: 'إصدار إذن الإفراج الجمركي وتحديث الحالة لحظياً عبر البوابة ونظام CRM.',
          highlight: 'مزامنة فورية مع CRM',
        },
      ],
    },
    operations: {
      eyebrow: 'مركز العمليات المباشر',
      headline: 'تتبع الشحنات، رفع المستندات المشفرة، ومزامنة Zoho CRM',
      subtitle:
        'شفافية تشغيلية كاملة للمستوردين والمصدرين عبر حيدر أباد مع توثيق SHA-256 للملفات.',
      tabs: {
        tracking: 'تتبع الشحنات المباشر',
        vault: 'خزينة المستندات الآمنة',
        crm: 'مزامنة Zoho CRM الفورية',
      },
      tracking: {
        searchPlaceholder: 'ابحث برقم الشحنة أو البيان الجمركي أو البوليصة...',
        syncBtn: 'تحديث الحالة',
        stationLabel: 'المحطة الجمركية',
        hsnLabel: 'التصنيف الجمركي',
        dutyLabel: 'الرسوم المقدرة',
        officerLabel: 'المخلص المسؤول',
        etaLabel: 'موعد الفسح المتوقع',
        rmsLabel: 'مسار الجمارك',
        advanceTooltip: 'محاكاة المرحلة التالية',
      },
      vault: {
        dropTitle: 'أسقط المستندات الجمركية هنا أو اختر من جهازك',
        dropHint: 'PDF, PNG, JPG, XLSX · بحد أقصى 25 ميجابايت · بصمة SHA-256 فورية',
        categoryLabel: 'نوع المستند',
        shipmentLabel: 'رقم الشحنة المرتبط',
        uploadBtn: 'تشفير ورفع إلى الخزينة',
        shaLabel: 'بصمة التحقق SHA-256',
      },
      crm: {
        statusActive: 'ربط Zoho CRM نشط',
        providerLabel: 'نظام CRM المتصل',
        eventsTitle: 'سجل التحديثات المباشرة',
        testSyncBtn: 'إرسال مزامنة تجريبية',
      },
    },
    team: {
      eyebrow: 'فريق الخبراء',
      headline: 'نخبة المختصين خلف نجاح معاملاتك الجمركية',
      subtitle: 'منذ عام 2012، يقود فريقنا المرخص عمليات التخليص الجمركي في حيدر أباد بدقة ومسؤولية.',
      members: [
        {
          name: 'بوباتي بيرومالسامي',
          role: 'المدير العام ووكيل CHA المرخص',
          specialty: 'خبرة تتجاوز 15 عاماً في السياسات الجمركية',
        },
        {
          name: 'راغافيندرا راو',
          role: 'رئيس عمليات حيدر أباد',
          specialty: 'مطار RGIA ومحطة ICD ساناثناغار',
        },
        {
          name: 'أنانيا ريدي',
          role: 'رئيسة الامتثال والتوثيق',
          specialty: 'تدقيق HSN ونظام ICEGATE',
        },
      ],
    },
    faq: {
      eyebrow: 'الأسئلة الشائعة',
      headline: 'إجابات واضحة حول التخليص الجمركي في حيدر أباد',
      subtitle: 'كل ما تحتاج معرفته حول المستندات المطلوبة والرسوم الجمركية وسرعة الفسح.',
      searchPlaceholder: 'ابحث في الأسئلة الشائعة...',
      categories: {
        all: 'جميع الأسئلة',
        documentation: 'المستندات',
        compliance: 'الرسوم والامتثال',
        hyderabad: 'عمليات حيدر أباد',
      },
    },
    ctaBanner: {
      eyebrow: 'ابدأ الآن',
      headline: 'هل أنت مستعد لتخليص شحنتك دون تأخير؟',
      subtitle: 'تعاون مع فريق EasyWay المعتمد في حيدر أباد للحصول على تخليص جمركي سريع ومضمون.',
      button: 'فتح بوابة العميل',
    },
    contact: {
      title: 'تواصل معنا',
      subtitle: 'أرسل تفاصيل شحنتك ليتم تسجيلها مباشرة في نظام Zoho CRM الخاص بفريق حيدر أباد.',
      hubLabel: 'مناطق التخليص في حيدر أباد',
      corpLabel: 'المكتب الرئيسي المرخص',
      submitBtn: 'إرسال إلى مكتب الجمارك',
      successTitle: 'تمت مزامنة الطلب مع Zoho CRM',
      successSub: 'استلم مسؤول التخليص في حيدر أباد بيانات شحنتك بنجاح.',
      fields: {
        name: 'الاسم الكامل *',
        company: 'اسم الشركة *',
        email: 'البريد الإلكتروني *',
        mobile: 'رقم الهاتف / واتساب *',
        service: 'نوع الخدمة',
        mode: 'وسيلة الشحن',
        pol: 'ميناء الشحن (POL) *',
        pod: 'ميناء الوصول (POD) *',
        weight: 'الوزن التقريبي *',
        commodity: 'وصف البضاعة',
        notes: 'ملاحظات إضافية',
      },
    },
    portal: {
      title: 'بوابة العميل الآمنة',
      signInTitle: 'تسجيل الدخول إلى مساحة عملاء EasyWay حيدر أباد',
      demoBtn: 'دخول تجريبي سريع (Trinity Technologies)',
      signOut: 'تسجيل الخروج',
      tabs: {
        overview: 'نظرة عامة',
        shipments: 'شحناتي',
        documents: 'خزينة المستندات',
        profile: 'ملف IEC / GSTIN',
        crm: 'إعدادات CRM والتنبيهات',
      },
    },
    footer: {
      tagline: 'وكيل تخليص جمركي مرخص في حيدر أباد يقدم حلول استيراد وتصدير موثوقة منذ عام 2012.',
      quickLinks: 'روابط سريعة',
      subscribeTitle: 'تنبيهات التعريفة الجمركية',
      subscribePlaceholder: 'أدخل بريدك الإلكتروني...',
      subscribeBtn: 'اشترك الآن',
      copyright: '© 2026 EasyWay Customs Hyderabad. جميع الحقوق محفوظة.',
    },
  },
  zh: {
    langName: '中文',
    dir: 'ltr',
    nav: {
      home: '首页',
      services: '清关服务',
      industries: '服务行业',
      whyUs: '清关流程',
      operations: '追踪与单证',
      faq: '常见问题',
      portal: '客户门户',
      contact: '联系我们',
    },
    hero: {
      overline: '海得拉巴持牌清关代理 CHA · 2012年创立',
      globeHeadline: ['全程可控', '海得拉巴', '合规清关'],
      globeSubtitle:
        '海得拉巴 RGIA 航空货运、海运整柜与 ICD 内陆港一站式清关代理，集成 ICEGATE 申报与 Zoho CRM 实时追踪。',
      slides: [
        {
          headline: '海得拉巴高效合规清关代理',
          subtitle:
            '持牌海关清关代理 (CHA)，专注海得拉巴 RGIA 航空货运站及 ICD Sanathnagar / Thimmapur 快速清关，杜绝滞港费。',
        },
        {
          headline: '全球货物零延误合规申报',
          subtitle:
            'AEO 与 ISO 双认证清关团队，提供精准 HSN 归类、ICEGATE 极速申报与透明关税核算。',
        },
        {
          headline: '全流程数字化清关协作门户',
          subtitle:
            '支持实时货物节点追踪、SHA-256 加密单证上传及 Zoho CRM 实时状态同步。',
        },
      ],
      primaryCta: '获取清关报价',
      secondaryCta: '实时货物追踪',
    },
    trust: {
      eyebrow: '专业资质信赖',
      stickyHeadline: ['合规申报.', '极速放行.', '全程负责.'],
      missionPara1:
        '所有清关与口岸合规能力集于一处，让您的海得拉巴跨境供应链始终领先一步。',
      missionPara2:
        '从 RGIA 国际机场货运站到 ICD Sanathnagar 与 Thimmapur，我们将持牌现场代理与 Zoho CRM 实时协同融为一体。',
      statementBefore: '持牌清关专家助您简化申报流程、避免',
      statementAfter: '滞港延误并加速货物放行',
      trustedCount: '已清关 4000+ 票货物 · AEO & ISO 认证 CHA',
      metrics: [
        { value: '99%', label: '合规申报准确率', dots: 1 },
        { value: '20K+', label: '累计清关票数', dots: 2 },
        { value: '15+', label: '年持牌清关经验', dots: 3 },
      ],
      extendedMetrics: [
        { numericEnd: 20000, suffix: '+', label: '累计完成进出口清关票数' },
        { numericEnd: 99.0, decimals: 1, suffix: '%', label: 'ICEGATE 一次审单合规准确率' },
        { numericEnd: 15, suffix: '+', label: '年持牌报关管理团队经验' },
        { numericEnd: 24, prefix: '12–', suffix: 'H', label: 'RGIA 空港绿色通道平均放行' },
        { numericEnd: 24, suffix: '/7', staticDisplay: '24/7', label: '实时物流节点与 CRM 状态同步' },
      ],
      testimonialsTitle: '海得拉巴及进出口客户真实评价',
    },
    services: {
      eyebrow: '核心清关服务',
      giantWord: '清关服务',
      trackLeadLines: ['跨境清关全链', '一站协同', '直达工厂交付.'],
      trackSummary:
        '涵盖空运到内陆集装箱港的六大持牌清关学科，从抵港预审到放行派送全程单一窗口对接。',
      headline: '面向现代进出口企业的海得拉巴战略清关方案',
      subtitle:
        '专为海得拉巴贸易商打造的持牌报关服务，防止货物扣留并全面降低滞箱滞港成本。',
      cta: '立即咨询',
      items: [
        {
          title: '进出口清关单证审核',
          description:
            '严格依据印度海关法规核对并制作商业发票、装箱单、进口报关单 (BOE) 及出口报关单。',
        },
        {
          title: 'HSN 编码与关税咨询',
          description:
            '提供商品税则归类、关税与 IGST 税率核算、自贸协定减免及进出口管制合规建议。',
        },
        {
          title: 'ICEGATE 电子申报与合规',
          description:
            '高效 EDI 电子报文申报，对接 RMS 绿色通道与海关审价官，加快查验与放行速度。',
        },
        {
          title: '关税缴纳与保函协调',
          description:
            '统筹办理 TR-6 关税缴款、港口仓储费及保税保函手续，确保资金与流程顺畅。',
        },
        {
          title: 'RGIA 空港与 ICD 现场清关',
          description:
            '在海得拉巴 RGIA 航空货运中心、ICD Sanathnagar 及 Thimmapur 提供全天候现场报关代表服务。',
        },
        {
          title: '放行后提货与工厂交付支持',
          description:
            '取得海关放行令 (OOC) 后迅速安排提箱出闸，无缝衔接海得拉巴工业区末端派送。',
        },
      ],
    },
    industries: {
      eyebrow: '重点服务行业',
      cta: '立即咨询',
      slides: [
        {
          title: '医药与生命科学',
          description:
            '海得拉巴 RGIA 空港 2–8°C 冷链原料药、生物制剂及医疗器械清关与 CDSCO/ADC 批文协调。',
        },
        {
          title: '电子科技与半导体',
          description:
            '针对 IT 服务器、芯片组件及精密仪器提供防静电保税清关及 BIS/WPC 认证核验。',
        },
        {
          title: '智能制造与重型机械',
          description:
            '经由 ICD Sanathnagar 办理 CNC 机床、EPCG 设备及整柜工业机械进口清关。',
        },
        {
          title: '化工材料与农产品出口',
          description:
            '合规处理特种高分子材料进口及销往阿联酋等海外市场的有机农业品出口清关。',
        },
      ],
    },
    process: {
      eyebrow: '标准化清关流程',
      headline: '五步协同机制确保零滞港放行',
      steps: [
        {
          num: '01',
          title: '需求与货物预审',
          description: '在航班或船舶抵港前核查商品 HSN 归类、原产地及监管证件要求。',
          highlight: '抵港前预归类审核',
        },
        {
          num: '02',
          title: '单证标准化核对',
          description: '专职团队交叉审核发票、箱单及提运单，消除申报差错风险。',
          highlight: '零差错单证校验',
        },
        {
          num: '03',
          title: 'ICEGATE 申报与合规',
          description: '提交电子报关单并实时跟进海关审单与风险通道指令。',
          highlight: 'EDI 快速申报',
        },
        {
          num: '04',
          title: '关税核算与现场查验',
          description: '精准核算 CIF 完税价格与税款，统筹海关查验以防产生堆存费。',
          highlight: '税费透明最优化',
        },
        {
          num: '05',
          title: '放行交付与实时同步',
          description: '完成 Out-of-Charge 放行并将节点动态实时回传至客户门户与 CRM。',
          highlight: 'CRM 实时状态同步',
        },
      ],
    },
    operations: {
      eyebrow: '数字化清关控制台',
      headline: '实时追踪货物、加密单证上传与 Zoho CRM 同步',
      subtitle:
        '为海得拉巴进出口客户提供全程可视化的清关进展、SHA-256 单证验真及实时 CRM 事件流。',
      tabs: {
        tracking: '实时货物追踪',
        vault: '加密单证保险箱',
        crm: 'Zoho CRM 实时同步',
      },
      tracking: {
        searchPlaceholder: '输入追踪号、报关单号 (BOE) 或空运提单号...',
        syncBtn: '刷新实时状态',
        stationLabel: '清关口岸',
        hsnLabel: 'HSN 税则号',
        dutyLabel: '核定税额',
        officerLabel: '负责报关员',
        etaLabel: '预计放行时间',
        rmsLabel: '查验通道',
        advanceTooltip: '模拟推进下一节点',
      },
      vault: {
        dropTitle: '拖拽报关文件至此处或点击选择',
        dropHint: '支持 PDF、PNG、JPG、XLSX · 最大 25 MB · 本地计算 SHA-256 校验码',
        categoryLabel: '单证类型',
        shipmentLabel: '关联货物编号',
        uploadBtn: '加密并上传单证',
        shaLabel: 'SHA-256 校验指纹',
      },
      crm: {
        statusActive: 'Zoho CRM 接口已连通',
        providerLabel: '集成 CRM 模型',
        eventsTitle: '实时 CRM 同步日志',
        testSyncBtn: '发送测试同步事件',
      },
    },
    team: {
      eyebrow: '核心专家团队',
      headline: '经验丰富的持牌清关领导团队',
      subtitle: '自 2012 年起深耕印度海关事务，以严谨合规保障海得拉巴进出口企业高效运转。',
      members: [
        {
          name: 'Bhupathi Perumalsamy',
          role: '董事兼持牌清关代理 (CHA)',
          specialty: '15+ 年海关政策与国际货运领导经验',
        },
        {
          name: 'Raghavendra Rao',
          role: '海得拉巴业务负责人',
          specialty: 'RGIA 航空货运站及 ICD Sanathnagar 清关主管',
        },
        {
          name: 'Ananya Reddy',
          role: '合规与单证审核主管',
          specialty: 'HSN 税则审计与 ICEGATE EDI 专家',
        },
      ],
    },
    faq: {
      eyebrow: '常见问题解答',
      headline: '海得拉巴海关清关全流程指南',
      subtitle: '涵盖单证清单、关税计算、清关时效与海得拉巴口岸操作的高频解答。',
      searchPlaceholder: '搜索清关常见问题...',
      categories: {
        all: '全部问题',
        documentation: '单证要求',
        compliance: '关税与合规',
        hyderabad: '海得拉巴口岸',
      },
    },
    ctaBanner: {
      eyebrow: '立即启动',
      headline: '准备体验零延误的清关服务吗？',
      subtitle: '携手海得拉巴 AEO 与 ISO 认证清关团队，享受可预期的时效与全流程合规护航。',
      button: '进入客户门户',
    },
    contact: {
      title: '联系清关顾问',
      subtitle: '提交您的海得拉巴进出口清关需求，数据将实时同步至 EasyWay Zoho CRM 系统。',
      hubLabel: '海得拉巴清关覆盖站点',
      corpLabel: '持牌总部办公地址',
      submitBtn: '提交至清关团队',
      successTitle: '询价已实时同步至 Zoho CRM',
      successSub: '我们的海得拉巴清关专员已收到您的货物信息。',
      fields: {
        name: '联系人姓名 *',
        company: '公司名称 *',
        email: '企业邮箱 *',
        mobile: '手机 / WhatsApp *',
        service: '清关服务类型',
        mode: '运输方式',
        pol: '起运港 (POL) *',
        pod: '目的港 (POD) *',
        weight: '预估货重 *',
        commodity: '货物名称与 HSN',
        notes: '加急或特殊许可说明',
      },
    },
    portal: {
      title: '安全客户门户',
      signInTitle: '登录 EasyWay 海得拉巴企业清关工作台',
      demoBtn: '一键体验演示账户 (Trinity Technologies)',
      signOut: '退出登录',
      tabs: {
        overview: '账户概览',
        shipments: '我的货物',
        documents: '单证保险箱',
        profile: 'IEC / GSTIN 资质',
        crm: 'CRM 与通知设置',
      },
    },
    footer: {
      tagline: '自 2012 年起在海得拉巴提供合规、零滞港的持牌进出口清关代理服务。',
      quickLinks: '快速导航',
      subscribeTitle: '关税与外贸法规订阅',
      subscribePlaceholder: '输入您的邮箱...',
      subscribeBtn: '立即订阅',
      copyright: '© 2026 EasyWay Customs Hyderabad. 保留所有权利。',
    },
  },
};
