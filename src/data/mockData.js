export const initialStaff = [{
  id: 'usr_admin_01',
  name: 'Anshu Agrawal',
  email: 'admin@example.com',
  profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  role: 'Managing Partner',
  status: 'Active',
  permissions: [],
  createdAt: '2024-01-15T09:00:00.000Z',
  lastLoginAt: '2026-08-30T07:15:00.000Z',
}];

export const leadershipTeam = [
  {
    id: 'leader_nainit_savla',
    name: 'Nainit Savla',
    role: 'Senior Managing Partner',
    credentials: 'FCA, DISA (ICAI), Registered Valuer (IBBI)',
    experience: '22+ Years in Direct Tax, Appellate Litigation & Corporate Structuring',
    bio: 'Nainit leads the firm’s direct tax litigation and high-stakes corporate advisory divisions. He has successfully represented multinational enterprises and prominent business families before the Income Tax Appellate Tribunal (ITAT) and appellate commissioners.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjokzscqHThTZcFr31S8UFjrFjKlcQfA35GHySsoFN-n0vVblWKGuMe19JrLBYehxcJXFHhf0tdgWlFk1jnYyqHABvA_4b2BBXYImJRmD9pzRRby7fEFV355filBgD9TWjEyZsD_c7FhCEGjoYWAJcsVxVynukL1AcF97EW0eQoykR-W9c_YX2uKn1l1h8odvbz3ewEvqCPuwBtZ-SkmctlWFbsUqcih8De5qriMnrwr4SFMUIc2BCkg',
  },
  {
    id: 'leader_rajesh_k',
    name: 'Rajesh K.',
    role: 'Head of Audit & Assurance',
    credentials: 'FCA, CISA, Forensic Accounting Specialist (ICAI)',
    experience: '18+ Years in Statutory Audits, CARO 2020 & Risk Management',
    bio: 'Rajesh oversees the statutory and internal audit practice for listed and large mid-market entities. He specializes in designing robust Internal Financial Controls (ICFR) and automated ERP audit routines.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
  },
  {
    id: 'leader_megha_d',
    name: 'Megha D.',
    role: 'Partner – Corporate Law & ESG Advisory',
    credentials: 'ACA, CS (ICSI), Diploma in International Taxation',
    experience: '14+ Years in Startup India 80-IAC, FEMA FDI & BRSR Disclosures',
    bio: 'Megha spearheads the cross-border FEMA desk and high-growth startup practice. She has advised over 120+ venture-backed founders through Section 80-IAC tax holiday applications, FDI Single Master Form filings, and ESG compliance.',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
  },
];

export const offices = [
  {
    id: 'office_andheri',
    shortName: 'Andheri (Headquarters)',
    city: 'Andheri West (Corporate Headquarters)',
    address: '402, Lotus Corporate Park, Off Western Express Highway, Andheri (East), Mumbai, Maharashtra 400063',
    footerAddress: '402, Lotus Corporate Park, Off Western Express Highway, Andheri (E), Mumbai 400063',
    phone: '+91 (022) 4890-0123',
    email: 'mumbai@kasmco.in',
    hours: 'Mon – Fri: 9:30 AM – 6:30 PM | Sat: 10:00 AM – 2:00 PM',
    icon: 'corporate_fare',
  },
  {
    id: 'office_vashi',
    shortName: 'Vashi (Navi Mumbai)',
    city: 'Vashi, Navi Mumbai (Direct Tax & Audit Wing)',
    address: '704, Real Tech Park, Sector 30A, Vashi, Navi Mumbai, Maharashtra 400703',
    footerAddress: '704, Real Tech Park, Sector 30A, Vashi, Navi Mumbai 400703',
    phone: '+91 (022) 2781-4560',
    email: 'vashi@kasmco.in',
    hours: 'Mon – Fri: 9:30 AM – 6:30 PM',
    icon: 'account_balance',
  },
  {
    id: 'office_thane',
    shortName: 'Thane (Wagle Estate)',
    city: 'Thane (SME & Corporate Law Practice)',
    address: 'B-301, Road No. 16, Wagle Industrial Estate, Thane (West), Maharashtra 400604',
    footerAddress: 'B-301, Road No. 16, Wagle Industrial Estate, Thane 400604',
    phone: '+91 (022) 2582-8990',
    email: 'thane@kasmco.in',
    hours: 'Mon – Fri: 9:30 AM – 6:30 PM',
    icon: 'domain',
  },
];

export const initialServices = [
  {
    id: 'srv_1',
    slug: 'income-tax-advisory',
    title: 'Income Tax Advisory',
    shortDescription: 'Strategic planning, direct tax structuring, and compliance optimization for corporates and HNWIs.',
    iconName: 'receipt_long',
    badge: 'Direct Tax',
    overview: 'In an increasingly scrutinised global tax landscape, proactive income tax management is essential to safeguard enterprise capital. Our direct tax team provides comprehensive tax structuring, advance pricing, corporate tax filings, representation before appellate authorities, and high-net-worth estate planning.',
    deliverables: [
      'Corporate tax strategy and annual computation',
      'Filing of corporate and individual ITR returns',
      'Representation before Assessment and Appellate Authorities (CIT(A), ITAT)',
      'Search, seizure, and survey proceeding advisory',
      'Capital gains optimization and family trust planning',
      'Withholding tax (TDS/TCS) periodic reconciliations',
    ],
    benefits: [
      'Eliminate penal consequences through rigorous advance verification',
      'Capitalize on legitimate deductions and statutory incentives',
      'Seamless electronic scrutiny management with minimal business disruption',
    ],
    clientProblemsAddressed: [
      'Excessive tax incidence due to unorganized group structures',
      'Unresolved demand notices and pending litigation backlogs',
      'Complex cross-border capital gains calculations on share buybacks and exits',
    ],
    processSteps: [
      { step: '01', title: 'Data Audit', description: 'Comprehensive review of past 3 years tax returns, reconciliations, and financials.' },
      { step: '02', title: 'Opportunity Discovery', description: 'Identification of eligible rebates, unutilized losses, and MAT credit offsets.' },
      { step: '03', title: 'Execution & Filing', description: 'Flawless digital computation and submission with digital signature tokens.' },
      { step: '04', title: 'Ongoing Advisory', description: 'Quarterly advance tax review and tax audit compliance.' },
    ],
  },
  {
    id: 'srv_2',
    slug: 'gst-compliance-indirect-tax',
    title: 'GST Filing & Indirect Tax',
    shortDescription: 'Error-free monthly, quarterly GST compliance, automated ITC reconciliation, and departmental audit defense.',
    iconName: 'point_of_sale',
    badge: 'Indirect Tax',
    overview: 'Goods and Services Tax in India demands automated precision and strict vendor invoice matching. We manage end-to-end GST operations: monthly return filing (GSTR-1, GSTR-3B), annual returns (GSTR-9/9C), refund applications for exporters, and department representation.',
    deliverables: [
      'Automated GSTR-2B vs. Books Input Tax Credit (ITC) reconciliation',
      'Timely filing of GSTR-1, GSTR-3B, and annual GSTR-9/9C certifications',
      'GST refund processing for inverted duty structure and SEZ/Zero-rated supplies',
      'Notice responses for ASMT-10, DRC-01, and show cause notices',
      'E-invoicing and E-way bill system integration advisory',
    ],
    benefits: [
      'Zero blockage of Working Capital via accelerated GST refunds',
      'Prevention of ITC disallowances caused by defaulting suppliers',
      'Strict adherence to dynamically changing GST notifications',
    ],
    clientProblemsAddressed: [
      'Large un-reconciled ITC gaps resulting in sudden department demand notices',
      'Export refund rejections due to shipping bill and invoice mismatch',
      'Classification ambiguities on newly launched composite products',
    ],
    processSteps: [
      { step: '01', title: 'Ledger Ingestion', description: 'Direct ingestion of sales and purchase registers via secure protocols.' },
      { step: '02', title: 'Automated 2B Matching', description: 'Algorithmic matching to maximize Input Tax Credit claims safely.' },
      { step: '03', title: 'Challan & Return Filing', description: 'Generation of exact cash ledger challans and timely monthly filing.' },
      { step: '04', title: 'Health Check Report', description: 'Monthly executive dashboard of compliance status and vendor ratings.' },
    ],
  },
  {
    id: 'srv_3',
    slug: 'startup-india-incorporation',
    title: 'Startup India & Incorporation',
    shortDescription: 'End-to-end support for entity incorporation, DPIIT recognition, Section 80-IAC tax holiday, and seed fund compliance.',
    iconName: 'corporate_fare',
    badge: 'High Growth',
    overview: 'Empowering innovative founders from inception to scaling. We assist venture-backed founders with company incorporation (Pvt Ltd, LLP), DPIIT Startup India certification, Section 80-IAC three-year income tax exemption, and Angel Tax relief frameworks.',
    deliverables: [
      'Private Limited / LLP registration with SPICe+ and ROC filings',
      'DPIIT Startup recognition and Angel Tax exemption certification',
      'Section 80-IAC Tax Exemption application dossier preparation',
      'Founders Agreement and ESOP Scheme policy structuring',
      'Foreign Inward Remittance (FIRC) and FC-GPR filing for overseas venture rounds',
    ],
    benefits: [
      'Access to 100% tax exemption for 3 consecutive financial years',
      'Fast-track patent and trademark application fee concessions',
      'Investor-grade capitalization table and compliant share issuance',
    ],
    clientProblemsAddressed: [
      'Delays in opening corporate bank accounts and obtaining GST registration',
      'Complications in issuing CCPS / SAFE notes to foreign investors',
      'Inefficient ESOP allocation leading to heavy tax burden on key talent',
    ],
    processSteps: [
      { step: '01', title: 'Name & Charter Drafting', description: 'Securing RUN name approval and drafting custom MOA/AOA clauses.' },
      { step: '02', title: 'ROC Incorporation', description: 'Obtaining PAN, TAN, Certificate of Incorporation within 5-7 working days.' },
      { step: '03', title: 'DPIIT & IMB Filing', description: 'Submission of pitch deck and innovation statement for Startup India.' },
      { step: '04', title: 'Post-Fundraising Compliance', description: 'PAS-3 filing, stamp duty payment, and RBI portal reporting.' },
    ],
  },
  {
    id: 'srv_4',
    slug: 'statutory-internal-audit',
    title: 'Statutory & Internal Audit',
    shortDescription: 'Independent verification, regulatory assurance, and rigorous internal financial controls for stakeholders.',
    iconName: 'fact_check',
    badge: 'Assurance',
    overview: 'Our audit methodology combines deep sector knowledge with strict adherence to Standards on Auditing (SAs) issued by ICAI. We deliver statutory audits under the Companies Act, tax audits under Section 44AB, and specialized internal controls testing (ICFR).',
    deliverables: [
      'Independent Statutory Auditor Reports with CARO 2020 disclosures',
      'Internal Financial Controls over Financial Reporting (ICFR) testing',
      'Management Information System (MIS) review and operational audits',
      'Fraud risk assessment and forensic transaction investigations',
      'Special purpose assurance certificates for lenders and bidding tenders',
    ],
    benefits: [
      'Unquestioned credibility with bankers, venture capitalists, and boards of directors',
      'Early detection of process leakages and internal control deficiencies',
      'Smooth annual general meeting approvals and transparent disclosures',
    ],
    clientProblemsAddressed: [
      'Qualified audit reports that impair banking credit limits',
      'Inventory variances and unmonitored subsidiary company reconciliations',
      'Weak ERP controls allowing dual payments and unauthorized ledger edits',
    ],
    processSteps: [
      { step: '01', title: 'Risk Assessment & Planning', description: 'Evaluating materiality thresholds and key transaction cycles.' },
      { step: '02', title: 'Substantive Testing', description: 'Verification of vouchers, bank confirmations, and fixed asset registers.' },
      { step: '03', title: 'Management Discussions', description: 'Draft audit observations presented to the Audit Committee.' },
      { step: '04', title: 'Final Report Sign-off', description: 'Issuance of digitally certified audit opinions.' },
    ],
  },
  {
    id: 'srv_5',
    slug: 'fema-fdi-cross-border-advisory',
    title: 'FEMA & FDI Advisory',
    shortDescription: 'Strategic counsel on foreign direct investments, external commercial borrowings (ECB), and RBI regulatory reporting.',
    iconName: 'query_stats',
    badge: 'Cross-Border',
    overview: 'Navigating India’s Foreign Exchange Management Act (FEMA) requires nuanced regulatory insight. We assist multinational corporations, foreign holding companies, and Indian outbound enterprises with compliant capital flows, FIRMS portal filings, and compounding proceedings.',
    deliverables: [
      'Inbound FDI structuring (Automatic vs. Government approval route)',
      'Single Master Form (SMF) filings including FC-GPR, FC-TRS, and FLA returns',
      'External Commercial Borrowing (ECB) documentation and LRN allocation',
      'Overseas Direct Investment (ODI) framework for Indian entities expanding abroad',
      'Liaison Office (LO), Branch Office (BO), and Project Office setup in India',
    ],
    benefits: [
      'Strict adherence to RBI guidelines preventing prohibitive compounding fines',
      'Smooth repatriation of dividends, royalties, and capital proceeds',
      'Optimized international tax holding structures',
    ],
    clientProblemsAddressed: [
      'Late submission of FC-GPR resulting in delayed share certificate issuance',
      'Mismatches in foreign inward remittance remittances and bank FIRCs',
      'Structuring issues with downstream foreign investments into Indian subsidiaries',
    ],
    processSteps: [
      { step: '01', title: 'Sectoral Cap Analysis', description: 'Verification of automatic FDI limits and regulatory approvals needed.' },
      { step: '02', title: 'Valuation Certification', description: 'Preparation of DCF/Chartered Accountant valuation certificate.' },
      { step: '03', title: 'RBI Portal Submission', description: 'Filing on RBI FIRMS / Single Master Form within statutory 30-day window.' },
      { step: '04', title: 'Compliance Ack', description: 'Securing Authorized Dealer (AD) Category-I bank formal acknowledgment.' },
    ],
  },
  {
    id: 'srv_6',
    slug: 'transfer-pricing-international-tax',
    title: 'Transfer Pricing & BEPS',
    shortDescription: 'Arm’s length price determinations, Form 3CEB certification, master file documentation, and APA negotiation support.',
    iconName: 'account_balance',
    badge: 'Global Tax',
    overview: 'With the aggressive implementation of Base Erosion and Profit Shifting (BEPS) guidelines by Indian revenue authorities, transfer pricing documentation must be airtight. We provide benchmarking studies, economic analyses, TP audit defense, and safe harbor rule advisory.',
    deliverables: [
      'Annual Transfer Pricing Study and Benchmarking Analysis using Prowess/Capitaline',
      'Form 3CEB audit certification under Section 92E',
      'Master File (Form 3CEAA) and Country-by-Country (CbCR) reporting',
      'Advance Pricing Agreement (APA) advisory and negotiation strategy',
      'Management cross-charge, IP royalty, and inter-company loan benchmarking',
    ],
    benefits: [
      'Elimination of arbitrary transfer pricing adjustments during department audits',
      'Certainty in group profitability and effective global tax rate management',
      'Comprehensive defense file prepared prior to the commencement of scrutiny',
    ],
    clientProblemsAddressed: [
      'High-risk TP adjustments on IT/ITES software development captive units',
      'Secondary adjustments leading to deemed dividend tax liabilities',
      'Lack of economic justification for corporate guarantee fees and brand royalties',
    ],
    processSteps: [
      { step: '01', title: 'FAR Analysis', description: 'Functions performed, Assets employed, and Risks assumed evaluation.' },
      { step: '02', title: 'Method Selection', description: 'Selecting Most Appropriate Method (TNMM, CUP, CPM, or RPM).' },
      { step: '03', title: 'Database Search', description: 'Rigorous comparable search with qualitative and quantitative screening.' },
      { step: '04', title: '3CEB Certification', description: 'Digital sign-off on Form 3CEB before the November statutory deadline.' },
    ],
  },
  {
    id: 'srv_7',
    slug: 'nri-taxation-repatriation',
    title: 'NRI Taxation & Repatriation',
    shortDescription: 'Double Taxation Avoidance Agreements (DTAA), Form 15CA/15CB certificates, capital gains on property sales, and wealth planning.',
    iconName: 'speed',
    badge: 'NRI Desk',
    overview: 'Dedicated private client desk for Non-Resident Indians (NRIs), Overseas Citizens of India (OCIs), and expatriates. We handle real estate capital gains tax calculations, Lower TDS deduction certificates (Form 13), repatriation of funds (NRO to NRE), and foreign asset declarations.',
    deliverables: [
      'Issuance of Form 15CA and Form 15CB Chartered Accountant certification',
      'Section 197 application for Lower / Nil TDS deduction on Indian asset sales',
      'DTAA relief claims (Tax Residency Certificate & Form 10F verification)',
      'Management of NRE, NRO, and FCNR bank accounts and taxability advice',
      'Inheritance and ancestral property title regularisation and sale assistance',
    ],
    benefits: [
      'Avoid high standard 20%+ TDS withholding on property sales by obtaining Form 13',
      'Rapid clearance of funds from India to foreign accounts in USD, GBP, EUR, AED',
      'Complete protection against dual taxation in India and resident country',
    ],
    clientProblemsAddressed: [
      'Buyers withholding maximum 20-30% TDS without adjusting for indexed cost of acquisition',
      'Bank delays in processing outward remittance due to incomplete 15CB documentation',
      'Confusion regarding resident vs. non-resident status under 182/120-day rules',
    ],
    processSteps: [
      { step: '01', title: 'Residential Status Determination', description: 'Detailed passport stamping review under Section 6 of IT Act.' },
      { step: '02', title: 'TDS Nil Certificate Filing', description: 'Online application with jurisdictional AO for reduced withholding rate.' },
      { step: '03', title: '15CA/CB Generation', description: 'Auditor verification of tax discharge and generating 15CB certificate.' },
      { step: '04', title: 'Bank Remittance', description: 'Coordination with AD banker for instant foreign wire transfer.' },
    ],
  },
  {
    id: 'srv_8',
    slug: 'strategic-tax-planning-wealth',
    title: 'Corporate Finance & Wealth Structuring',
    shortDescription: 'Forward-looking financial structuring, virtual CFO services, corporate restructuring, and family office governance.',
    iconName: 'description',
    badge: 'Advisory',
    overview: 'Beyond traditional accounting, we serve as strategic co-pilots for enterprise leadership. Our Corporate Advisory division delivers Virtual CFO leadership, financial due diligence for M&A, business valuations, cash runway forecasting, and private trust setups.',
    deliverables: [
      'Virtual CFO oversight with monthly Board Deck and KPI dashboards',
      'Financial and tax due diligence for venture capital and M&A transactions',
      'DCF and Relative multiple business valuations for equity fundraising',
      'Working capital optimization and debt syndicate facilitation',
      'Private Family Trust creation for smooth multi-generational wealth transfer',
    ],
    benefits: [
      'C-suite financial leadership at a fraction of full-time executive cost',
      'Data-driven insights to maximize EBITDA margins and cash conversion cycles',
      'Flawless diligence readiness during investor due diligence rounds',
    ],
    clientProblemsAddressed: [
      'Lack of financial clarity in high-growth companies burning capital quickly',
      'Disorganized accounting records that delay institutional investment rounds',
      'Family business succession disputes and estate tax exposure',
    ],
    processSteps: [
      { step: '01', title: 'Financial Diagnostic', description: 'Deep dive into chart of accounts, unit economics, and burn rate.' },
      { step: '02', title: 'Strategy Blueprint', description: 'Designing rolling 13-week cash forecasts and departmental budgets.' },
      { step: '03', title: 'Execution Cadence', description: 'Bi-weekly finance meetings with founders and business department heads.' },
      { step: '04', title: 'Board Governance', description: 'Delivering audited performance packs to institutional investors.' },
    ],
  },
];

export const initialIndustries = [
  {
    id: 'ind_1',
    name: 'Startups & Scaleups',
    description: 'Venture compliance, Section 80-IAC tax holidays, ESOP pools, and fast-paced fundraising diligence.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAIyHmQdgiJOZHrcqlJt2eb40wUb0k1MN5Q3Crl4VwDkuQC2XSGC-AtpCSrLZhvU-EPLcqoALDE-AYq9wL-PLbpHRJwe0yGH_HPKRUNamj_AABKHVSgomvmIMDbcg3uNYKSqeDXrz86CXfwA3-tZMLP7uVFnNEXivm7L5PTiQc1eQ9Ri77ms-MsW4Od4bwcV85ZE8d4At3S8uoBr163_JTpp5dII3n8zm9S3RAdwoLeDc7euuki27XBvw',
  },
  {
    id: 'ind_2',
    name: 'Healthcare & Pharma',
    description: 'Complex GST classification for medical devices, diagnostic chains, and R&D capital expenditure incentives.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9n697q2jn77LY5mvgOrWc8VF3hmMSLOyDn_0MSqLOTL1eY4YFRzznqqIezE_ssxV3fFzcz_jKIkezFivWFt6ygDOUbWGJi9cvbzxa0sNnifI5KTDN4drFhzd5p7G91yRx4zjWAGvKjRobQrLkmO5Hyn0J-RGJWsx-6BRcDJgDMTyxnYHYMipfAL78FY3dGl4r4Lx4EbdrcIm-4snJQed9aXC92teaDitKDOSE4VZVf5aibNh9p8OUVQ',
  },
  {
    id: 'ind_3',
    name: 'Manufacturing & Heavy Industry',
    description: 'Cost accounting audits, inverted duty structure GST refunds, supply chain optimization, and PLI scheme advisory.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBT9Vs7OfZ47VrgUHn7HuDt1lFMl9zMCA-38cVzEkvlRsYGT0aBdC6EbAMgT225nzCTQSsgaW-N5bPKfXx1Y4bPKL85WjOO_YMuaGwCvu5vFYZ1pEFFJrExHhyS-U6hvSOHLs1rofEqwzZCv49A1_miyeqGtJ_zpR4z4Kl5Qf4qGBNdXiTT52oHSZkZInfPpAiGZSho270Vz8d7ILlDOAxl2SWRiocA95F_v4K11FwWqPoRlEoNF9GTxQ',
  },
  {
    id: 'ind_4',
    name: 'IT Companies & SaaS',
    description: 'Export of services under LUT without IGST, Transfer Pricing documentation for offshore captives, and software revenue recognition.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC6I_alB2RtvSV2M_Jwru-TeH7FrBj55e4714R2wOOOXjyWd36pSFYdJYL6M1K6HNqdak4iwNNW4xRjzEKetYOrOCAgyKYI_yygUt47vadZ14NwYl0b-Y_wglv-ytUiqqd67F3YytokrsV70FO65dFiItZ3X01EKhbfOuV2NJROQnw5kbwbVGuAa-hNjmC3s6t9p6gmFE9k4I-F5AR9tJJTF3UdM4zf7Z2ifaB60AMfAGd_lOAaoeOOTQ',
  },
  {
    id: 'ind_5',
    name: 'E-Commerce & Retail Logistics',
    description: 'Multi-state GST registrations, TCS compliance on marketplace transactions, warehouse inventory reconciliation, and D2C cash flows.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9zbgYiuxPpwdH0tzVNz0MnLXMk2xV3qDakn1h90UNgosqmF_SxTENeLw1y2An0EM9LZQYohLoO4Cns4In4Qs8U9aMV8qFxJFZ4XmaxqAET1bMXJ9AiUrpumRM1Nz3-kghPiK2fx9PpgvxSPYxakuuoiWF3iY--mIkL7yz2C1c4vj-XEi3402Yfue3eEAWaMD-IUvy0UBU_E8H-b8csq7WGTIzypKIgrLsWLS4H7IlwuHHY2BKg_awHA',
  },
];

export const initialInsights = [
  {
    id: 'ins_1',
    title: 'Navigating the 2026 GST Reform: What Every CFO Needs to Know',
    slug: 'navigating-2026-gst-reform-what-every-cfo-needs-to-know',
    category: 'GST',
    summary: 'A comprehensive deep dive into the recent GST amendments and their strategic implications for input tax credit matching, supply chain restructuring, and working capital optimization across manufacturing sectors.',
    featuredImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ',
    newsSource: 'GST Council Notification & CBIC Circulars',
    newsDate: 'October 24, 2024',
    content: `The GST Council has introduced sweeping reforms intended to curb fraudulent Input Tax Credit (ITC) pass-throughs while automating invoice reconciliation in real time. For mid-to-large corporates, these changes require an immediate recalibration of vendor management protocols, accounting workflows, and ERP automated validations.

The central pillar of the new framework mandates a strict 100% matching mechanism between GSTR-2B dynamic statements and general purchase ledgers before credit can be availed in GSTR-3B. Any mismatch beyond statutory tolerances now triggers automated scrutiny alerts under Rule 88C, requiring immediate tax deposit or explanatory submission within 7 days.

Furthermore, changes to Section 16(4) time-limits and retrospective relief for specific litigation matters offer a brief window for enterprises to settle lingering disputes under the amnesty scheme.`,
    firmTake: `We view this reform as a pivotal turning point toward fully automated algorithmic tax administration. CFOs must treat vendor compliance as a direct financial risk rather than an administrative afterthought. We strongly recommend instituting vendor rating scorecards, holding payments against GSTR-1 filing acknowledgments, and conducting quarterly vendor reconciliations to avoid capital lockups.`,
    keyImplications: [
      'Transition from manual sample checks to automated API-driven 2B matching in ERP systems.',
      'Clauses in procurement contracts must mandate vendor indemnification for lost ITC due to vendor default.',
      'Accelerated review of open DRC-01 notices to leverage revised dispute settlement thresholds.',
      'Re-evaluation of logistics supply chains following revised warehousing definitions.',
    ],
    tags: ['GST', 'Input Tax Credit', 'CFO Insights', 'Tax Compliance', 'Corporate Governance'],
    seoTitle: 'Navigating 2026 GST Reform: CFO Guide | KASM & Co.',
    seoDescription: 'Comprehensive analysis of GST amendments, input tax credit rules, and corporate compliance strategies by KASM & Co. Chartered Accountants.',
    status: 'Published',
    publishAt: '2024-10-24T09:00:00.000Z',
    author: {
      name: 'Nainit Savla',
      role: 'Senior Managing Partner',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjokzscqHThTZcFr31S8UFjrFjKlcQfA35GHySsoFN-n0vVblWKGuMe19JrLBYehxcJXFHhf0tdgWlFk1jnYyqHABvA_4b2BBXYImJRmD9pzRRby7fEFV355filBgD9TWjEyZsD_c7FhCEGjoYWAJcsVxVynukL1AcF97EW0eQoykR-W9c_YX2uKn1l1h8odvbz3ewEvqCPuwBtZ-SkmctlWFbsUqcih8De5qriMnrwr4SFMUIc2BCkg',
      initials: 'NS',
    },
    readTimeMinutes: 5,
    featured: true,
    isDailyTake: false,
    createdAt: '2024-10-24T08:00:00.000Z',
    updatedAt: '2024-10-24T08:00:00.000Z',
  },
  {
    id: 'ins_2',
    title: 'Direct Tax Code Updates: Implications for High Net Worth Individuals',
    slug: 'direct-tax-code-updates-implications-for-hnwis',
    category: 'Tax',
    summary: 'A quick breakdown of the proposed CBDT guidelines regarding foreign asset disclosure under Schedule FA and strategies for proactive compliance.',
    featuredImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1000&auto=format&fit=crop&q=80',
    newsSource: 'Central Board of Direct Taxes (CBDT)',
    newsDate: 'October 28, 2024',
    content: `The Central Board of Direct Taxes (CBDT) has tightened reporting requirements under Schedule FA (Foreign Assets) of the Income Tax Return for resident individuals. Even minor overseas holdings, such as unvested stock options (RSUs/ESOPs) in foreign parent companies, digital custodian wallets, or depository accounts with nominal balances, must be explicitly reported to prevent stringent penalties under the Black Money Act.`,
    firmTake: `The Black Money Act levies a flat penalty of ₹10 Lakhs for non-disclosure or incorrect disclosure of foreign assets in Schedule FA, regardless of whether taxable income was generated. HNIs and senior corporate executives with overseas equity compensation must conduct an immediate asset inventory with their chartered accountant before submitting annual returns.`,
    keyImplications: [
      'Mandatory reporting of ESOPs, RSUs, foreign bank accounts, and insurance policies held outside India.',
      'Clear valuation reconciliation between foreign brokerage statements and calendar year conversion rates.',
      'Structuring of legitimate offshore investments under the Liberalised Remittance Scheme (LRS).',
    ],
    tags: ['Income Tax', 'Schedule FA', 'HNWI', 'Foreign Assets', 'Black Money Act'],
    seoTitle: 'Direct Tax Updates for High Net Worth Individuals | KASM & Co.',
    seoDescription: 'CBDT guidelines on Schedule FA foreign asset disclosure and tax planning for HNWIs.',
    status: 'Published',
    publishAt: '2024-10-28T10:00:00.000Z',
    author: {
      name: 'Nainit Savla',
      role: 'Senior Managing Partner',
      initials: 'NS',
    },
    readTimeMinutes: 4,
    featured: false,
    isDailyTake: true,
    createdAt: '2024-10-28T09:30:00.000Z',
    updatedAt: '2024-10-28T09:30:00.000Z',
  },
  {
    id: 'ins_3',
    title: 'AI in Financial Reporting: Moving Beyond the Hype to Statutory Audit Rigor',
    slug: 'ai-in-financial-reporting-statutory-audit-rigor',
    category: 'Audit',
    summary: 'How mid-market enterprises are practically deploying automated reconciliation tools in preparation for upcoming statutory audit cycles.',
    featuredImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1000&auto=format&fit=crop&q=80',
    newsSource: 'ICAI Technical Guidance & Enterprise Practice',
    newsDate: 'October 27, 2024',
    content: `Artificial Intelligence and continuous data ingestion engines are reshaping how finance controllers prepare for annual statutory audits. Rather than relying on stressful year-end sampling, modern accounting teams utilize algorithmic ledger testing to spot three-way matching anomalies, duplicate vendor entries, and unusual journal entries across thousands of line items in seconds.`,
    firmTake: `While AI dramatically accelerates trial balance hygiene, it does not replace professional skepticism. Auditors and management must ensure that AI tools maintain auditable trail logs and comply with ICAI guidance on Automated Tools and Techniques (ATT).`,
    keyImplications: [
      'Reduction of year-end audit closing cycles from 6 weeks to under 15 working days.',
      'Automated sampling of high-risk transactions exceeding predefined statistical deviations.',
      'Strengthening of Internal Financial Controls (ICFR) documentation for Board committees.',
    ],
    tags: ['Audit', 'AI in Finance', 'ICAI', 'Financial Reporting', 'Internal Controls'],
    seoTitle: 'AI in Financial Reporting & Statutory Audit | KASM & Co.',
    seoDescription: 'Practical application of automated reconciliation and audit analytics for mid-market CFOs.',
    status: 'Published',
    publishAt: '2024-10-27T11:00:00.000Z',
    author: {
      name: 'Rajesh K.',
      role: 'Head of Audit & Assurance',
      initials: 'RK',
    },
    readTimeMinutes: 4,
    featured: false,
    isDailyTake: true,
    createdAt: '2024-10-27T10:00:00.000Z',
    updatedAt: '2024-10-27T10:00:00.000Z',
  },
  {
    id: 'ins_4',
    title: 'The Rise of ESG Compliance and BRSR Reporting in Indian Manufacturing',
    slug: 'rise-of-esg-compliance-brsr-reporting-indian-manufacturing',
    category: 'Strategy',
    summary: 'BRSR reporting is no longer optional for top listed entities. We analyze the trickledown effect on supply chain partners and necessary SOP adjustments.',
    featuredImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&auto=format&fit=crop&q=80',
    newsSource: 'SEBI Business Responsibility and Sustainability Reporting Directive',
    newsDate: 'October 22, 2024',
    content: `SEBI’s mandate requiring the top 1,000 listed entities to submit comprehensive Business Responsibility and Sustainability Reports (BRSR) has triggered immediate compliance demands throughout tier-1 and tier-2 vendor ecosystems. Unlisted manufacturing vendors are now required to furnish verified carbon emission metrics, labor welfare certifications, and water recycling data to remain on vendor panels.`,
    firmTake: `ESG compliance has rapidly migrated from a public relations exercise into a critical commercial prerequisite. Mid-market manufacturers that fail to establish verified sustainability metrics risk losing long-standing enterprise contracts to greener competitors.`,
    keyImplications: [
      'Institute internal data collection mechanisms for Scope 1 and Scope 2 emissions across production plants.',
      'Conduct independent third-party verification of corporate social responsibility (CSR) initiatives.',
      'Align finance and operations departments to quantify environmental capital expenditure incentives.',
    ],
    tags: ['ESG', 'BRSR', 'SEBI', 'Manufacturing', 'Sustainability', 'Corporate Governance'],
    seoTitle: 'ESG & BRSR Reporting for Indian Manufacturers | KASM & Co.',
    seoDescription: 'How SEBI sustainability reporting mandates impact supply chain vendors and corporate accounting.',
    status: 'Published',
    publishAt: '2024-10-22T08:30:00.000Z',
    author: {
      name: 'Megha D.',
      role: 'Corporate & ESG Practice Lead',
      initials: 'MD',
    },
    readTimeMinutes: 5,
    featured: false,
    isDailyTake: true,
    createdAt: '2024-10-22T08:00:00.000Z',
    updatedAt: '2024-10-22T08:00:00.000Z',
  },
  {
    id: 'ins_5',
    title: 'Cross-Border Transfer Pricing: Arm’s Length Defense in Digital Ecosystems',
    slug: 'cross-border-transfer-pricing-arms-length-defense-digital-ecosystems',
    category: 'Corporate Law',
    summary: 'Evaluating intangible property valuation, management service fees, and APA strategies for multi-jurisdictional SaaS and IT groups.',
    featuredImage: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=1000&auto=format&fit=crop&q=80',
    newsSource: 'OECD BEPS Action Plan & Indian IT Appellate Tribunal Rulings',
    newsDate: 'October 15, 2024',
    content: `Indian transfer pricing authorities have escalated scrutiny over marketing intangibles, software license cross-charges, and management service fee allocations between Indian subsidiaries and their foreign parent companies. Documentation must reflect economic substance rather than mere formal agreements.`,
    firmTake: `Enterprises operating software development centers in India should proactively benchmark operating profit margins using contemporary databases and evaluate the Advance Pricing Agreement (APA) program to lock in tax certainty for a 5-year horizon.`,
    keyImplications: [
      'Conduct granular Functional, Asset, and Risk (FAR) reviews of key Indian engineers and executives.',
      'Ensure contemporaneously maintained Transfer Pricing study reports prior to Form 3CEB submission.',
      'Evaluate unilateral vs. bilateral APA applications to eliminate double taxation risks.',
    ],
    tags: ['Transfer Pricing', 'BEPS', 'Cross-Border', 'SaaS', 'Corporate Tax'],
    seoTitle: 'Transfer Pricing Defense for Tech Enterprises | KASM & Co.',
    seoDescription: 'OECD guidelines, Form 3CEB audit protocols, and APA strategies by transfer pricing specialists.',
    status: 'Published',
    publishAt: '2024-10-15T09:00:00.000Z',
    author: {
      name: 'Nainit Savla',
      role: 'Senior Managing Partner',
      initials: 'NS',
    },
    readTimeMinutes: 6,
    featured: false,
    isDailyTake: false,
    createdAt: '2024-10-15T08:00:00.000Z',
    updatedAt: '2024-10-15T08:00:00.000Z',
  },
  {
    id: 'ins_6',
    title: 'Section 80-IAC Tax Holiday: Strategic Eligibility Checklist for Indian Startups',
    slug: 'section-80-iac-tax-holiday-strategic-eligibility-checklist',
    category: 'Startup Advisory',
    summary: 'Key pitfalls to avoid when applying for the Inter-Ministerial Board (IMB) 3-year 100% tax exemption under Startup India.',
    featuredImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&auto=format&fit=crop&q=80',
    newsSource: 'DPIIT & CBDT Joint Notification',
    newsDate: 'October 10, 2024',
    content: `While thousands of startups hold DPIIT recognition, only a select fraction successfully obtain the coveted Section 80-IAC tax holiday certificate from the Inter-Ministerial Board. The primary rejection causes include insufficient demonstration of proprietary technological innovation, restructuring of existing businesses, and inadequate patent/IP documentation.`,
    firmTake: `A well-crafted IMB application dossier requires an unassailable synthesis of financial models, video demos of proprietary tech architectures, and patent filings. Founders must ensure that their company was incorporated after April 1, 2016 and does not exceed the ₹100 Crore turnover threshold.`,
    keyImplications: [
      'Comprehensive pitch deck demonstrating high potential for employment generation and wealth creation.',
      'Strict separation from pre-existing partnership or proprietorship business assets.',
      'Selection of the optimal 3-year block within the first 10 years of incorporation to maximize tax savings.',
    ],
    tags: ['Startup India', 'Section 80-IAC', 'Tax Holiday', 'DPIIT', 'Venture Capital'],
    seoTitle: 'Section 80-IAC Tax Exemption Guide for Startups | KASM & Co.',
    seoDescription: 'DPIIT Startup India 80-IAC tax holiday application guidelines, IMB criteria, and compliance steps.',
    status: 'Published',
    publishAt: '2024-10-10T10:00:00.000Z',
    author: {
      name: 'Megha D.',
      role: 'Corporate & ESG Practice Lead',
      initials: 'MD',
    },
    readTimeMinutes: 5,
    featured: false,
    isDailyTake: false,
    createdAt: '2024-10-10T09:00:00.000Z',
    updatedAt: '2024-10-10T09:00:00.000Z',
  },
];

export const initialNewsletters = [
  {
    id: 'nl_1',
    title: 'Weekly Financial Brief: Q3 Direct Tax & GST Enforcement Digest',
    subject: 'KASM Executive Briefing: Q3 Tax Shifts, GST Rule 88C, & FDI Updates',
    introduction: 'Welcome to this week’s edition of KASM & Co. Financial Intelligence. In this issue, we analyze the newly enforced CBIC automated scrutiny rules and strategic foreign asset reporting deadlines for corporate leaders.',
    content: `## Executive Summary
This week, corporate finance teams faced tightening enforcement on Input Tax Credit reconciliations alongside fresh RBI updates regarding outward remittance compliance. 

### Key Highlights
1. **GST Council Operational Alerts**: Immediate response required for automated DRC-01B notices.
2. **Direct Tax Schedule FA Strictness**: Ensure full declaration of foreign RSUs and stock purchase plans.
3. **FEMA Inward Remittances**: Bank FIRCs must align with Single Master Form disclosures within 30 days.

*Read the full detailed articles on our Insights portal or connect with our practice partners for personalized counsel.*`,
    status: 'Sent',
    audience: 'All Active Subscribers',
    scheduledAt: '2024-10-25T08:00:00.000Z',
    sentAt: '2024-10-25T08:00:15.000Z',
    recipientCount: 2140,
    openRate: 48.6,
    clickRate: 18.2,
    createdBy: 'Anshu Agrawal',
    createdAt: '2024-10-23T14:00:00.000Z',
    updatedAt: '2024-10-25T08:00:15.000Z',
  },
  {
    id: 'nl_2',
    title: 'Bi-Weekly Advisory: Startup ESOPs, Angel Tax Relief & 80-IAC Exemptions',
    subject: 'Founder’s Tax Guide: Structuring Angel Investments & Claiming 100% Tax Exemption',
    introduction: 'A curated strategic brief for founders, early-stage executives, and venture capital partners navigating Indian corporate tax exemptions and cap-table structuring.',
    content: `## Structuring for Scale
Angel tax uncertainty has significantly diminished with recent circulars, but founders must remain diligent with valuation documentation under Rule 11UA.

### This Issue Covers:
- **Section 80-IAC Dossier Preparation**: Top 5 elements required for Inter-Ministerial Board approval.
- **ESOP Scheme Design**: Balancing founder dilution against personal tax incidence on exercise.
- **Foreign Venture Inflows**: RBI FIRMS compliance checklist for Series A investors.`,
    status: 'Scheduled',
    audience: 'Startups & SMEs',
    scheduledAt: '2026-09-04T08:00:00.000Z',
    recipientCount: 850,
    createdBy: 'Megha D.',
    createdAt: '2026-08-28T11:00:00.000Z',
    updatedAt: '2026-08-29T09:00:00.000Z',
  },
  {
    id: 'nl_3',
    title: 'NRI Wealth Dispatch: Property Sale Capital Gains & 15CA/CB Protocols',
    subject: 'NRI Financial Digest: How to minimize TDS on Indian property sales & smooth repatriation',
    introduction: 'Essential tax and regulatory intelligence for Non-Resident Indians managing investments, ancestral properties, and foreign remittances in India.',
    content: `## Preserving Global Wealth
Selling real estate in India while residing overseas often results in a steep 20% to 30% TDS withholding unless a Lower Deduction Certificate is obtained under Section 197.

### Key Strategies Inside:
- How to apply for Form 13 Lower TDS certificate 60 days prior to property registration.
- Expedited 15CB Chartered Accountant certification for NRO-to-NRE wire transfers.
- Utilizing DTAA treaty benefits to claim foreign tax credits in the US, UK, UAE, and Singapore.`,
    status: 'Draft',
    audience: 'HNWIs & NRIs',
    createdBy: 'Nainit Savla',
    createdAt: '2026-08-29T16:00:00.000Z',
    updatedAt: '2026-08-30T02:00:00.000Z',
  },
];

export const initialSubscribers = [
  { id: 'sub_1', email: 'vikram.mehta@globaltech.com', status: 'Active', subscribedAt: '2024-03-12T10:15:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Home Hero Form' },
  { id: 'sub_2', email: 'priya.sharma@innovatehealth.in', status: 'Active', subscribedAt: '2024-04-05T14:22:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Insights Page' },
  { id: 'sub_3', email: 'aditya.deshmukh@apexmanufacturing.co', status: 'Active', subscribedAt: '2024-05-19T09:00:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Footer Form' },
  { id: 'sub_4', email: 'siddharth.kapoor@venturecapital.sg', status: 'Active', subscribedAt: '2024-06-01T11:40:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Insights Page' },
  { id: 'sub_5', email: 'neha.patel@zenithenterprises.org', status: 'Active', subscribedAt: '2024-07-22T16:30:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Home Hero Form' },
  { id: 'sub_6', email: 'rohit.verma@fintechsaas.io', status: 'Active', subscribedAt: '2024-08-14T08:50:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Weekly Report Download' },
  { id: 'sub_7', email: 'ananya.iyer@cloudsolutions.com', status: 'Unsubscribed', subscribedAt: '2024-02-10T12:00:00.000Z', unsubscribedAt: '2024-09-15T09:00:00.000Z', lastNewsletterSent: '2024-09-01', source: 'Footer Form' },
  { id: 'sub_8', email: 'karan.singh@logisticsnetwork.in', status: 'Active', subscribedAt: '2024-09-02T15:10:00.000Z', lastNewsletterSent: '2024-10-25', source: 'Consultation Inquiry' },
];

export const initialConsultations = [
  {
    id: 'con_1',
    fullName: 'Ramesh Sundaram',
    email: 'ramesh@sundaramlogistics.com',
    phone: '+91 98201 44552',
    company: 'Sundaram Logistics Pvt Ltd',
    serviceInterestedIn: 'GST Filing & Indirect Tax',
    preferredDate: '2026-09-02',
    preferredTime: '11:00 AM',
    message: 'We are expanding to 4 new states and require end-to-end GST registration and monthly automated 2B reconciliation support for our 350+ vendor fleet.',
    status: 'New',
    createdAt: '2026-08-29T14:30:00.000Z',
  },
  {
    id: 'con_2',
    fullName: 'Dr. Alok Verma',
    email: 'alok.verma@curelinkdiagnostics.in',
    phone: '+91 98450 11223',
    company: 'CureLink Diagnostic Labs',
    serviceInterestedIn: 'Statutory & Internal Audit',
    preferredDate: '2026-09-03',
    preferredTime: '03:30 PM',
    message: 'Seeking statutory audit certification for FY 2025-26 along with an internal financial controls review prior to our Series B fundraise.',
    status: 'In Progress',
    createdAt: '2026-08-28T10:15:00.000Z',
    notes: 'Partner Rajesh K. scheduled discovery call for Wednesday 3:30 PM.',
  },
  {
    id: 'con_3',
    fullName: 'Sunita Chawla',
    email: 'sunita.chawla@dubaiholding.ae',
    phone: '+971 50 123 4567',
    company: 'Chawla Family Trust (Dubai/Mumbai)',
    serviceInterestedIn: 'NRI Taxation & Repatriation',
    preferredDate: '2026-09-05',
    preferredTime: '05:00 PM',
    message: 'Selling an ancestral commercial property in Mumbai (Bandra West). Need Lower TDS certificate (Form 13) and Form 15CA/15CB for outward remittance to UAE.',
    status: 'Contacted',
    createdAt: '2026-08-27T08:00:00.000Z',
    notes: 'Documents requested via email for capital gains computation.',
  },
];

export const initialMedia = [
  {
    id: 'med_1',
    title: 'Executive Boardroom Conference',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-lZTBtv5L_uS443Ovc71urJK0-tUv_jCjXSgq8RS8X9OYMdPZgTosmgX81wgXCt2qbuLtCC36edhVfdUrRLpw1q-BJdevDG2tdnG1EFVsEPLANWeDXIC_dqN-8ZMXiWhxeJR6Aqso0mrGbSKPxmDRzhUCVTnk4cZoJz12icqSoKOgoGITK2FGjtiiXlfqV6AyV-0mkDz2m8cK45OIW8jIW2j_I833bsf-MHQfcmKec-HEuyML7tX6Ig',
    size: '1.4 MB',
    dimensions: '1920x1080',
    category: 'Firm Assets',
    uploadedAt: '2024-01-10T09:00:00.000Z',
  },
  {
    id: 'med_2',
    title: 'Financial Dashboard Review Meeting',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ',
    size: '2.1 MB',
    dimensions: '1920x1080',
    category: 'Insights',
    uploadedAt: '2024-02-14T11:30:00.000Z',
  },
  {
    id: 'med_3',
    title: 'Modern Architecture Office Interior',
    url: 'https://lh3.googleusercontent.com/aida/AEtjO1X_ff0cfDwa3U8pDInnnBsVud23QLg9v4RUyYR1vNLXvEeLEJ5RkIEb4K6iFRH_9WKBOHDwn_SvwWy4CoXPxswYPKE2_OmHTeRH-mcuvHhiwZu1NaIGZyrQfJKBF5mz9_sB34WRw9StWXfpusGx2xcQsP_q5QlefKQGEnmPJZvi8KAqITOovfmlEbwh-OfFlMTVvy-XJfu4Ly9z_hGGIueaieQfmNOZlCw0vh6yXvuRg5OtaTUlW5AEl-4r',
    size: '1.8 MB',
    dimensions: '1600x1200',
    category: 'Firm Assets',
    uploadedAt: '2024-03-01T15:00:00.000Z',
  },
  {
    id: 'med_4',
    title: 'Senior Partner Portrait (Nainit Savla)',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjokzscqHThTZcFr31S8UFjrFjKlcQfA35GHySsoFN-n0vVblWKGuMe19JrLBYehxcJXFHhf0tdgWlFk1jnYyqHABvA_4b2BBXYImJRmD9pzRRby7fEFV355filBgD9TWjEyZsD_c7FhCEGjoYWAJcsVxVynukL1AcF97EW0eQoykR-W9c_YX2uKn1l1h8odvbz3ewEvqCPuwBtZ-SkmctlWFbsUqcih8De5qriMnrwr4SFMUIc2BCkg',
    size: '850 KB',
    dimensions: '800x800',
    category: 'Team',
    uploadedAt: '2024-03-10T10:00:00.000Z',
  },
];

export const testimonials = [
  {
    id: 'tst_1',
    quote: 'KASM & Co. handled our complex cross-border corporate restructuring and FEMA filings with extraordinary precision. Their team not only secured our DPIIT 80-IAC tax exemption but also streamlined our multi-state GST reconciliations. Having direct access to their senior partners has been invaluable for our board.',
    name: 'Vikram Mehta',
    role: 'Managing Director, GlobalTech Solutions',
    location: 'Mumbai & Singapore',
    initials: 'VM',
  },
  {
    id: 'tst_2',
    quote: 'The partner team rebuilt our GST reconciliation calendar and closed a year of unmatched input credits without interrupting dispatch. Monthly board reporting now follows a fixed cadence, and audit queries are answered before they become notices.',
    name: 'Ananya Iyer',
    role: 'Chief Financial Officer, Northwind Logistics Pvt. Ltd.',
    location: 'Bengaluru',
    initials: 'AI',
  },
  {
    id: 'tst_3',
    quote: 'KASM & Co. prepared our company for a growth-round review with a documented tax history, related-party charges, and a valuation file our investors could rely on. The work was precise, discreet, and led by the partners we first met.',
    name: 'Rohan Deshpande',
    role: 'Founder, Harbourline Foods',
    location: 'Pune',
    initials: 'RD',
  },
  {
    id: 'tst_4',
    quote: 'We needed one advisor for trust governance, capital gains on a property sale, and ongoing family-office reporting. The firm coordinated each workstream and explained the trade-offs in language our trustees could act on.',
    name: 'Meera Kapoor',
    role: 'Trustee, Kapoor Family Office',
    location: 'Ahmedabad',
    initials: 'MK',
  },
];

export const initialFAQs = [
  {
    question: 'How long does private limited company registration take in India?',
    answer: 'Standard incorporation through the MCA SPICe+ digital portal typically completes in 5 to 7 working days, which includes RUN name reservation, DIN allotment, PAN/TAN generation, and EPFO/ESIC registrations.',
  },
  {
    question: 'What are the mandatory monthly and annual GST filings for a business?',
    answer: 'Enterprises typically file GSTR-1 (statement of outward sales) by the 11th of each month and GSTR-3B (summary return and tax discharge) by the 20th. Additionally, taxpayers exceeding statutory thresholds must file an annual GSTR-9 return and GSTR-9C reconciliation certification.',
  },
  {
    question: 'Do you offer specialized tax and wealth advisory for NRIs and HNWIs?',
    answer: 'Yes. We maintain a dedicated Private Client and NRI Desk that specializes in cross-border wealth structuring, DTAA foreign tax credit relief, Lower TDS certificates (Form 13), Form 15CA/15CB repatriation certifications, and ancestral property capital gains optimization.',
  },
  {
    question: 'How does KASM & Co. handle data privacy and financial confidentiality?',
    answer: 'We adhere to the highest professional standards prescribed by the Institute of Chartered Accountants of India (ICAI). All client financial ledgers, tax documents, and communications are encrypted in transit and at rest with strict role-based access controls and non-disclosure covenants.',
  },
  {
    question: 'Can you assist with representation during departmental tax scrutiny or audits?',
    answer: 'Absolutely. Our senior partners and direct/indirect tax advocates represent corporate and individual clients before the Faceless Assessment Scheme authorities, Commissioner of Income Tax (Appeals), Income Tax Appellate Tribunal (ITAT), and GST adjudicating officers.',
  },
];

export const insightImagePresets = [
  {
    label: 'Corporate Boardroom',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-lZTBtv5L_uS443Ovc71urJK0-tUv_jCjXSgq8RS8X9OYMdPZgTosmgX81wgXCt2qbuLtCC36edhVfdUrRLpw1q-BJdevDG2tdnG1EFVsEPLANWeDXIC_dqN-8ZMXiWhxeJR6Aqso0mrGbSKPxmDRzhUCVTnk4cZoJz12icqSoKOgoGITK2FGjtiiXlfqV6AyV-0mkDz2m8cK45OIW8jIW2j_I833bsf-MHQfcmKec-HEuyML7tX6Ig',
  },
  {
    label: 'Financial Audit Meeting',
    url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ',
  },
  {
    label: 'Direct Tax Documents',
    url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1000&auto=format&fit=crop&q=80',
  },
  {
    label: 'Analytics & Tech',
    url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1000&auto=format&fit=crop&q=80',
  },
];

export const weeklyMarketWrap = {
  title: 'Weekly Market Wrap & Statutory Summary',
  description: 'A high-yield 4-page briefing on benchmark rate trends, CBDT administrative circulars, SEBI corporate governance directives, and foreign investment flows.',
  highlights: [
    'Direct Tax Scrutiny Trends & Appellate Rulings',
    'GST 2B ITC Disallowance Warnings & Remediation',
    'RBI FIRMS & Outward Remittance Reminders',
  ],
  downloadFileName: 'KASM-Weekly-Market-Wrap.txt',
  downloadContent: `KASM & CO. CHARTERED ACCOUNTANTS
WEEKLY FINANCIAL INTELLIGENCE WRAP
Issue #42 - Q3 Financial Year

1. DIRECT TAX & LITIGATION
- Scrutiny notices under Section 143(2) now prioritize automated risk matrices...

2. GST & INDIRECT TAX
- Mandatory 2B reconciliation limits non-reconciled credit to zero...

3. FEMA & CROSS BORDER
- Advance filing on FIRMS portal mandatory within 30 days.

Confidential & Proprietary to KASM & Co. Clients.`,
  chapters: [
    {
      number: '01',
      title: 'Direct Tax & Scrutiny Advisory',
      content: 'The Central Board of Direct Taxes (CBDT) has published automated risk parameters for the upcoming faceless assessment cycle. Entities reporting substantial variations in gross profit margins without proportional turnover increases will be prioritized for digital inquiry.',
    },
    {
      number: '02',
      title: 'GST Input Tax Credit Protocols',
      content: 'Taxpayers must reconcile supplier filings prior to the 20th of every month. Payments to vendors failing to file GSTR-1 should be conditionally paused to protect enterprise working capital from Rule 88C demand notices.',
    },
    {
      number: '03',
      title: 'FEMA & Single Master Form Timeline',
      content: 'Foreign direct investments into Indian private companies require Form FC-GPR submission on the RBI FIRMS portal within 30 days of share allotment. Delays trigger automatic Late Submission Fee (LSF) calculation.',
    },
  ],
};
