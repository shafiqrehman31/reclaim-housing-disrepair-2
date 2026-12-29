export type DisrepairIssueId =
  | 'damp_mould'
  | 'water_leaks'
  | 'heating_boiler'
  | 'structural_windows'
  | 'plumbing_drainage'
  | 'infestation_rot';

export interface ClaimCategory {
  id: DisrepairIssueId;
  label: string;
  bentoTitle: string;
  summary: string;
  examples: string;
  typicalRange: string;
  claimLinkLabel: string;
}

export interface CaseStudy {
  id: string;
  location: string;
  landlordType: string;
  totalAward: number;
  generalDamages: number;
  specialDamages: number;
  worksCompleted: string;
  issueSummary: string;
  timeframe: string;
  image: string;
  imageAlt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SITE_CONFIG = {
  brandName: 'Claim Housing Disrepair',
  brandLead: 'Claim Housing',
  brandSuffix: 'Disrepair',
  domain: 'reclaim-housing-disrepair.co.uk',
  siteUrl: 'https://reclaim-housing-disrepair.co.uk',
  shortMark: 'CHD',
  legalEntityName: '[Legal Entity Name — Pending Finalization]',
  tagline: 'UK Social Housing Disrepair Specialists',
  phonePlaceholder: '[0800 XXX XXXX]',
  emailPlaceholder: 'claims@reclaim-housing-disrepair.co.uk',
  regulatoryBodyNote:
    'Claim Housing Disrepair is a trading style of [Legal Entity Name — Pending Finalization]. Regulated legal/claims service operating under No Win, No Fee terms (standard success fee up to 25% inc. VAT applies only if your claim succeeds).',
  feeDisclosure:
    'No Win, No Fee (Conditional Fee Agreement). You pay nothing upfront. A standard success fee of up to 25% (inc. VAT) of the compensation recovered applies only if your claim succeeds. If your claim is unsuccessful, there is no legal fee to pay, subject to compliance with the agreement terms. You may also pursue a complaint directly with your landlord or the Housing Ombudsman Service free of charge.',
  referencePrefix: 'CHD',
  trustRating: '4.9',
  trustReviewCount: '1,840',
  eyebrowText: "2026/2027 Tenant Protection · Awaab's Law Enforcement",
  privacyUpdated: 'October 2026',
  termsUpdated: 'October 2026',
} as const;

export const SITE_IMAGES = {
  heroEstate: '/src/assets/images/hero_uk_housing_estate_1798180129470.jpg',
  bentoDampWall: '/src/assets/images/bento_damp_wall_1798180131514.jpg',
  caseManchester: '/src/assets/images/case_manchester_flat_1798180129795.jpg',
  caseBirmingham: '/src/assets/images/case_birmingham_heating_1798180130050.jpg',
  caseLondon: '/src/assets/images/case_london_roof_1798180131303.jpg',
} as const;

export const CLAIM_CATEGORIES: ClaimCategory[] = [
  {
    id: 'damp_mould',
    label: 'Damp & Black Mould',
    bentoTitle: 'Damp & Toxic Mould',
    summary:
      'Persistent rising or penetrating damp, black mould across bedrooms, bathrooms, or living areas, and peeling plaster left unresolved after notice.',
    examples: 'Spreading black mould, wet external walls, condensation tied to structural defects',
    typicalRange: '£2,000 – £8,500+',
    claimLinkLabel: 'Claim for damp & mould',
  },
  {
    id: 'water_leaks',
    label: 'Water Leaks / Roof Damage',
    bentoTitle: 'Roof & Gutter Leaks',
    summary:
      'Slipped slate tiles, failed flat-roof felt, leaking soil pipes, or overflowing gutters allowing rainwater to stain ceilings and damage electrics.',
    examples: 'Ceiling water stains, dripping light fittings, missing flashing, damp loft timbers',
    typicalRange: '£1,800 – £7,000+',
    claimLinkLabel: 'Claim for leaks & roof damage',
  },
  {
    id: 'heating_boiler',
    label: 'Broken Heating / Boiler',
    bentoTitle: 'Heating & Hot Water Failure',
    summary:
      'Recurring boiler breakdowns, cold radiators, unsafe gas appliances, or prolonged periods without reliable hot water during winter months.',
    examples: 'No heating for days, faulty thermostat, boiler pressure loss, broken immersion heater',
    typicalRange: '£1,500 – £5,500+',
    claimLinkLabel: 'Claim for heating issues',
  },
  {
    id: 'structural_windows',
    label: 'Structural Cracks / Windows',
    bentoTitle: 'Structural & Window Defects',
    summary:
      'Subsidence cracks in brickwork, blown double-glazing seals, rotting timber frames, draughty exterior doors, or insecure latches compromising warmth.',
    examples: 'Gaps letting in wind, jammed frames, cracked masonry, unstable floorboards',
    typicalRange: '£1,500 – £6,000+',
    claimLinkLabel: 'Claim for structural defects',
  },
  {
    id: 'plumbing_drainage',
    label: 'Plumbing / Drainage',
    bentoTitle: 'Damaged Belongings Reimbursement',
    summary:
      'Internal pipe leaks, blocked drains, or failing sanitation that force you to live in unsanitary conditions or ruin carpets, bedding, and appliances.',
    examples: 'Burst pipes, foul sewage odours, ruined sofas, stained carpets, damaged clothing',
    typicalRange: '£1,200 – £4,500+',
    claimLinkLabel: 'Claim for plumbing & belongings',
  },
  {
    id: 'infestation_rot',
    label: 'Infestation / Rot',
    bentoTitle: 'Health & Inconvenience Compensation',
    summary:
      'Timber rot, damp-attracted pests, or entry gaps around pipework that allow rodents and insects into the property, impacting day-to-day wellbeing.',
    examples: 'Dry or wet rot, mice entering via structural gaps, worsened asthma or skin irritation',
    typicalRange: '£2,000 – £9,000+',
    claimLinkLabel: 'Claim for rot & health impact',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'manchester-flat',
    location: 'Manchester Council Flat',
    landlordType: 'Local Authority',
    totalAward: 4250,
    generalDamages: 3400,
    specialDamages: 850,
    worksCompleted: 'Full damp-proofing, cavity repair & replastering',
    issueSummary:
      'Penetrating damp and black mould persisted in the main bedroom and lounge for 14 months despite four logged repair tickets.',
    timeframe: 'Settled in 18 weeks',
    image: SITE_IMAGES.caseManchester,
    imageAlt: 'Freshly plastered and damp-proofed living room inside a Manchester brick council flat',
  },
  {
    id: 'birmingham-ha',
    location: 'Birmingham Housing Association',
    landlordType: 'Housing Association',
    totalAward: 3100,
    generalDamages: 2450,
    specialDamages: 650,
    worksCompleted: 'New combi boiler, radiator upgrade & plastering',
    issueSummary:
      'Intermittent heating failure through two winters alongside condensation mould around the kitchen utility wall and hallway ceiling.',
    timeframe: 'Settled in 15 weeks',
    image: SITE_IMAGES.caseBirmingham,
    imageAlt: 'Newly installed wall-mounted combi boiler and clean radiator on plastered utility wall',
  },
  {
    id: 'london-borough',
    location: 'London Borough Tenant',
    landlordType: 'Local Authority',
    totalAward: 5800,
    generalDamages: 4450,
    specialDamages: 1350,
    worksCompleted: 'Slate roof overhaul, lead flashing & mould remediation',
    issueSummary:
      'Failed guttering and slipped slate tiles caused repeated ceiling leaks, ruining bedroom furniture and aggravating a child’s asthma.',
    timeframe: 'Settled in 22 weeks',
    image: SITE_IMAGES.caseLondon,
    imageAlt: 'Repaired London borough brick terraced rooftops with grey slate tiles and lead flashing',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'eviction',
    question: 'Will my landlord evict me if I claim?',
    answer:
      'No. Secure council tenants and assured housing association tenants enjoy strong statutory protection against retaliatory eviction. Asking your landlord to meet its legal repairing obligations under Section 11 of the Landlord and Tenant Act 1985 and the Homes (Fitness for Human Habitation) Act 2018 is your legal right. A landlord cannot lawfully remove you simply for reporting disrepair or pursuing a valid claim.',
  },
  {
    id: 'nwnf',
    question: 'What does No Win, No Fee really mean?',
    answer:
      'Under a Conditional Fee Agreement, there is no upfront cost to start your assessment or instruct a panel solicitor. If the claim is unsuccessful, you do not pay your solicitor’s legal fees (provided you keep to the terms of the agreement, such as cooperating with the survey). If your claim succeeds, a standard success fee of up to 25% (inc. VAT) of the compensation recovered is deducted from the award.',
  },
  {
    id: 'timeline',
    question: 'How long do housing disrepair claims take?',
    answer:
      'Most straightforward social housing disrepair claims settle within 4 to 6 months, depending on how quickly your landlord responds to the formal Letter of Claim and grants surveyor access. Urgent health hazards—such as severe damp, toxic mould, or loss of heating—can trigger accelerated statutory timelines and earlier interim repair works under Awaab’s Law.',
  },
  {
    id: 'evidence',
    question: 'What evidence do I need before checking eligibility?',
    answer:
      'You do not need a complete legal dossier to start. A quick timeline of when you noticed the problem, any dated photographs on your phone, and rough dates of when you contacted the council or housing association are helpful. Once qualified, an independent chartered surveyor inspects your home and prepares the formal technical schedule of defects required for the claim.',
  },
  {
    id: 'rent-arrears',
    question: 'Can I still claim if I have minor rent arrears?',
    answer:
      'Yes, you can still force your landlord to complete essential repairs regardless of rent arrears. Where compensation is awarded, a council or housing association may ask to offset part of a financial payout against genuine rent arrears, so our partner team will discuss your position clearly during your initial review.',
  },
];

export const AWAABS_LAW_TIMELINES = [
  {
    window: 'Within 14 Days',
    title: 'Formal Hazard Investigation',
    detail:
      'Under Awaab’s Law frameworks for social landlords, reported damp and mould hazards must be formally inspected and assessed without indefinite delay.',
  },
  {
    window: 'Within 48 Hours',
    title: 'Written Findings Summary',
    detail:
      'Landlords are expected to give tenants a clear written summary outlining what caused the hazard, planned remedial works, and a realistic completion date.',
  },
  {
    window: '24 Hours (Urgent)',
    title: 'Emergency Safety Remediation',
    detail:
      'Where defects present an immediate threat to health or safety—such as severe toxic mould, total heating loss in winter, or electrical water ingress—urgent action is required.',
  },
] as const;

export const DURATION_OPTIONS = [
  { id: 'short', label: '3–6 Months', multiplier: 1 },
  { id: 'medium', label: '6–12 Months', multiplier: 1.55 },
  { id: 'long', label: '12+ Months', multiplier: 2.2 },
] as const;

export const IMPACT_CALC_OPTIONS = [
  { id: 'repair', label: 'Disrepair Only', generalBase: 1400, specialBase: 250 },
  { id: 'belongings', label: 'Ruined Belongings', generalBase: 1750, specialBase: 950 },
  { id: 'health', label: 'Health & Belongings', generalBase: 2250, specialBase: 1200 },
] as const;

export const TENANCY_OPTIONS = [
  { value: 'Council Tenant', subtitle: 'Local authority rented home or flat' },
  { value: 'Housing Association', subtitle: 'Registered social landlord property' },
  { value: 'Private Landlord', subtitle: 'Rented privately via landlord or agent' },
  { value: 'Homeowner', subtitle: 'Owner-occupied or mortgaged property' },
] as const;

export const REPORTING_OPTIONS = [
  { value: 'Yes, over 3 months ago', subtitle: 'Repair logged or emailed with no lasting fix' },
  { value: 'Yes, recently (under 3 months)', subtitle: 'Reported within the past 12 weeks' },
  { value: 'No, not yet', subtitle: 'Not yet formally raised with landlord' },
] as const;

export const IMPACT_OPTIONS = [
  {
    value: 'Yes — Health / Breathing Issues',
    subtitle: 'Asthma, coughs, skin irritation, or GP visits',
  },
  {
    value: 'Yes — Damaged Furniture / Clothes',
    subtitle: 'Ruined bedding, carpets, sofas, or wardrobes',
  },
  {
    value: 'Both Health & Belongings',
    subtitle: 'Affected household wellbeing and personal items',
  },
  {
    value: 'Neither, Just Unresolved Repairs',
    subtitle: 'Focusing on urgent repair enforcement',
  },
] as const;

export const CALLBACK_WINDOWS = ['Morning', 'Afternoon', 'Evening'] as const;

export const WIZARD_STEPS = [
  'Property Type',
  'Disrepair Issues',
  'Landlord Notice',
  'Health & Impact',
  'Contact Details',
] as const;
