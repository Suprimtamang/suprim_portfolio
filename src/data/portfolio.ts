export const MENU_LINKS = [
  { id: 'chapter-works', label: 'WORKS', number: '01', action: 'scroll' },
  { id: 'chapter-journey', label: 'TIMELINE', number: '02', action: 'scroll' },
  { id: 'chapter-personal', label: 'ABOUT ME', number: '03', action: 'scroll' },
  { id: 'chapter-contact', label: 'CONTACT', number: '04', action: 'scroll' },
  { id: 'more-to-life', label: 'THERE IS MORE TO LIFE', number: '05', action: 'more-to-life' },
] as const;

export const PROJECTS = [
  {
    id: 'sajuro',
    title: 'Sajuro',
    summary: 'Helps security teams spot suspicious changes to Meta ad accounts and test how to block unauthorized access in a sandbox.',
    name: 'Sajuro — AdSecOps Sandbox',
    year: '2025',
    role: 'Security systems engineer',
    scope: 'Graph API anomaly detection and token quarantine',
    stack: 'Java · Spring Boot · React',
    highlight: 'AdSecOps · AES-256 + RLS',
    previewImage: '/img/sajuro-dashboard.webp',
    previewAlt: 'Sajuro Incident Response Portal dashboard preview',
    previewFit: 'cover' as const,
    brief:
      'Hey Suprim, rogue Graph API tokens and unauthorized permission mutations are hitting enterprise ad accounts. Build us an automated AdSecOps sentinel that detects anomalies and quarantines tokens in real time...',
    description:
      'An interactive AdSecOps sandbox for inspecting suspicious Graph API activity and demonstrating how an anomalous token can be isolated.',
    architecture: [
      ['Perimeter Monitor', '@Scheduled 60s anomaly polling and webhook ingest for Meta Graph API v20.'],
      ['Meta API Service', 'Rate-limited Graph API access and token lifecycle coordination.'],
      ['Token Vault', 'AES-256-GCM encrypted token storage with automatic refresh.'],
      ['Auth / JWT', 'Authenticated requests carry tenant context through the application.'],
      ['PostgreSQL 16', 'Row-Level Security (RLS) scopes tenant data at the database layer.'],
    ],
  },
  {
    id: 'simplify',
    title: 'Simplify',
    summary: 'Guides international students through university applications in Portugal, from preparing documents to arranging a visa.',
    name: 'Simplify — Portugal Admission Guide',
    year: '2024–present',
    role: 'Founder',
    scope: 'A practical roadmap for international university applicants',
    stack: 'Product design · Web · Admissions',
    highlight: '10+ Student Admissions',
    previewImage: '/img/simplify-roadmap.webp',
    previewAlt: 'Simplify Portugal admission roadmap preview',
    previewFit: 'cover' as const,
    brief:
      "International students applying to Portuguese universities are getting lost in DGES equivalences, visas, and NIF paperwork. Let's turn our 10+ successful MVP student admissions into a step-by-step interactive roadmap...",
    description:
      'A clearer route through the Portuguese university application process, informed by more than ten successful MVP student admissions.',
    architecture: [
      ['Discover', 'Understand goals, application windows, and target programs.'],
      ['Prepare', 'Collect documents and map equivalence requirements.'],
      ['Apply', 'Track submissions and university-specific next steps.'],
      ['Arrive', 'Keep visa, NIF, and relocation actions in one roadmap.'],
    ],
  },
  {
    id: 'nepalese-in-tech',
    title: 'Nepalese in Tech EU',
    summary: 'Co-founded and built on WordPress with a directory of 6 featured members, join requests, and a growing network of 20+ people across Europe.',
    name: 'Nepalese in Tech EU — Community Website',
    year: '2026–present',
    role: 'Co-Founder & Web Developer',
    scope: 'WordPress website, member directory & community onboarding',
    stack: 'WordPress · Member Directory · Community',
    highlight: '20+ Members · Europe',
    previewImage: '/img/nepalese-in-tech-home.webp',
    previewAlt: 'Nepalese in Tech Europe homepage preview',
    previewFit: 'cover' as const,
    brief:
      'Nepalese students, engineers, and founders across Europe need a shared home online. Build our first website on WordPress, showcase our founding members in a public directory, and let newcomers request to join the community...',
    description:
      'A community website built on WordPress for Nepalese technologists in Europe—featuring a public directory of 6 members, a request-to-join flow, and an active community of 20+ people.',
    architecture: [
      ['WordPress Website', 'Designed and launched the initial Nepalese in Tech EU site on WordPress as a public hub for the community.'],
      ['Member Directory', 'Added 6 featured member profiles highlighting students, engineers, analysts, and founders across Europe.'],
      ['Join Requests', 'Created a straightforward path for prospective members to request to join the community and get listed in the directory.'],
      ['Growing Network', 'Grew the community past 20+ members through peer connections, outreach, and practical tech initiatives.'],
    ],
  },
] as const;

export type Project = (typeof PROJECTS)[number];

export const MILESTONES = [
  {
    image: '/img/logo-quidgest.webp',
    imageAlt: 'Quidgest logo',
    imageFit: 'cover',
    date: 'Dec 2026 — Present',
    location: 'Lisbon, Portugal',
    organization: 'Quidgest',
    role: 'Brand Ambassador',
    detail: 'Representing Quidgest and its Genio low-code platform to students and new talent.',
    quip: 'Back where my first full-stack steps began.',
  },
  {
    id: 'nepalese-in-tech',
    image: '/img/logo-nepalese-in-tech.webp',
    imageAlt: 'Nepalese in Tech Europe logo',
    date: 'June 2026 — Present',
    location: 'Europe · Remote',
    organization: 'Nepalese in Tech Europe',
    role: 'Co-Founder & Community Builder',
    detail: 'Building practical programs and AI for Everyone.',
    quip: 'Growing the community, one connection at a time.',
  },
  {
    image: '/img/logo-teleperformance.webp',
    imageAlt: 'Teleperformance logo',
    date: 'Jul 2025 – Present',
    location: 'Lisbon, Portugal · Hybrid',
    organization: 'Teleperformance',
    role: 'Tier-2 Enterprise Technical Support',
    detail: 'Top performer resolving Meta Ads, Pixel and API issues for enterprise advertisers.',
    quip: 'Calm under pressure; pixels in their place.',
  },
  {
    monogram: 'S',
    date: 'April 2025',
    location: 'Lisbon, Portugal',
    organization: 'Simplify',
    role: 'Developer',
    detail: 'Guided 10+ university admissions in the MVP.',
    quip: 'Making the next step easier to find.',
  },
  {
    image: '/img/logo-quidgest.webp',
    imageAlt: 'Quidgest logo',
    imageFit: 'cover',
    date: 'Aug 2024',
    location: 'Lisbon, Portugal',
    organization: 'Quidgest',
    role: 'Full stack trainee',
    detail: 'Worked with the Genio low-code platform.',
    quip: 'First full-stack steps, built to last.',
  },
  {
    image: '/img/logo-nova-fct.png',
    imageAlt: 'NOVA FCT logo',
    date: 'Feb 2024 – Present',
    location: 'Caparica, Lisbon',
    organization: 'NOVA FCT',
    role: 'BSc Computer Science & Engineering',
    detail: 'Studying in Lisbon, Portugal.',
    quip: 'Still learning, still shipping.',
  },
] as const;

export const PERSONAL_CARDS = [
  {
    id: 'homes',
    title: 'Kathmandu (1,400m) ➔ Lisbon (0m)',
    caption: 'Nepali · English · Portuguese · Hindi',
    style: 'personal-card--portrait personal-card--wide',
    image: '/img/portrait.webp',
  },
  {
    id: 'house',
    title: 'Off-Screen Builder.',
    caption: 'Bought my first house at 22.',
    style: 'personal-card--terracotta',
    image: '/img/home.webp',
  },
  {
    id: 'youtube',
    title: 'Stories on YouTube',
    caption: 'Life in Portugal · Milestones · Guides',
    style: 'personal-card--youtube',
    image: '/img/youtube-channel.jpg',
  },
  {
    id: 'pitch',
    title: 'Pitching Simplify',
    caption: 'Fundação Aga Khan Portugal',
    style: 'personal-card--pitch',
    image: '/img/impulso-pitch.webp',
  },
  {
    id: 'magma',
    title: 'Talent & Community',
    caption: 'Magma Studio @ NOVA FCT',
    style: 'personal-card--magma',
    image: '/img/magma-event.webp',
  },
  {
    id: 'more-to-life',
    title: 'There Is More to Life.',
    caption: 'Himalayan bridge hike · 0:48 film · 4 memories',
    style: 'personal-card--more-to-life personal-card--wide',
    image: '/img/himalayan-valley.jpg',
  },
] as const;

export const ENDORSEMENTS = [
  {
    name: 'Joana Bogalho',
    role: 'Operations Supervisor · Team Leader at Teleperformance',
    date: 'April 20, 2026',
    avatar: '/img/avatar-joana.webp',
    image: '/img/rec-joana-bogalho.webp',
    quote:
      'I had the pleasure of supervising Suprim for a significant period... He is a remarkably fast learner—curious, proactive, and always eager to refine his abilities... He developed strong expertise with Meta Pixel, Meta Ads, and the troubleshooting of complex advertising-related technical issues... calm problem-solving that makes him incredibly reliable in high-pressure situations.',
  },
  {
    name: 'Alexandre Batalha',
    role: 'Instructional Designer · Mentor at Quidgest',
    date: 'January 26, 2025',
    avatar: '/img/avatar-alexandre.webp',
    image: '/img/rec-alexandre-batalha.webp',
    quote:
      'Had the pleasure to deliver a Full-Stack Development training to Suprim... I was impressed by his enthusiasm and commitment to every task he undertook. Suprim is an exceptionally quick learner with a proactive, hands-on approach to problem-solving.',
  },
  {
    name: 'Deepak Pal Thakuri',
    role: 'Co-Founder · Digigurkhas, Byte.Media & Digital Loyalty Card.io',
    date: 'November 1, 2026',
    avatar: '/img/avatar-deepak.webp',
    image: '/img/rec-deepak-pal-thakuri.webp',
    preview:
      'I highly recommend Suprim for any technical or operations-focused role. He is an exceptionally fast learner who consistently demonstrates a proactive, hands-on approach to problem-solving.',
    quote:
      'I highly recommend Suprim for any technical or operations-focused role. He is an exceptionally fast learner who consistently demonstrates a proactive, hands-on approach to problem-solving. Whether navigating CRM platforms, Help Desk software, or engaging with Full-Stack Development tasks, he masters new tools much faster than expected.\n\nSuprim is naturally curious and never hesitates to ask insightful questions or seek out knowledge from documentation and peers to continuously refine his abilities. His enthusiasm, commitment, and professional attitude make him a standout team member who elevates the work of those around him. With his proven adaptability across various environments—from technical support to digital marketing tools like Meta Ads—Suprim will undoubtedly be an invaluable asset to any organization fortunate enough to bring him on board.',
  },
] as const;

export type Endorsement = (typeof ENDORSEMENTS)[number];

export const CYCLIST_FRAMES = [
  '/img/cyclist/frame-1.png',
  '/img/cyclist/frame-2.png',
  '/img/cyclist/frame-3.png',
  '/img/cyclist/frame-4.png',
] as const;

export const STAGE_HIKER_FRAMES = [
  '/img/hiker/frame-1.png',
  '/img/hiker/frame-2.png',
  '/img/hiker/frame-3.png',
  '/img/hiker/frame-4.png',
] as const;

export type StageChapter = 'hero' | 'works' | 'journey' | 'personal' | 'contact';

export const STAGE_CHAPTER_RANGES: Record<StageChapter, { from: number; to: number }> = {
  hero: { from: 0, to: 5.2 },
  works: { from: 6.2, to: 16.8 },
  journey: { from: 18.6, to: 29.6 },
  personal: { from: 31.8, to: 31.8 },
  contact: { from: 31.8, to: 45.8 },
};

export const SAJURO_VIEWS = [
  {
    id: 'identity',
    label: 'Identity Points of Compromise',
    detail: 'Investigate suspicious identities and the signals surrounding a compromise.',
  },
  {
    id: 'audit',
    label: 'Ad Infrastructure Audit',
    detail: 'Review advertising infrastructure, identify risk, and track containment.',
  },
  {
    id: 'appeals',
    label: 'Automated Client Communication & Appeals Pack',
    detail: 'Prepare a clear client update and supporting appeal materials.',
  },
] as const;

export const COMMUNITY_MEMBERS = [
  {
    name: 'Deepak (Max) Pal Thakuri',
    role: 'Founder — DigiGurkhas, Byte.Media & Digital Loyalty Card',
    location: 'Lisbon',
  },
  {
    name: 'Suprim Tamang',
    role: 'Computer Science student at NOVA FCT',
    location: 'Lisbon',
  },
  {
    name: 'Bishwojeet Bhattarai',
    role: 'Data Analyst in BI & Analytics',
    location: 'Lisbon',
  },
  {
    name: 'Jangmu Sherpa',
    role: 'Intercultural Mediator at AIMA',
    location: 'Lisbon',
  },
  {
    name: 'Aradhya Thapa',
    role: 'BIM student in Business Administration',
    location: 'Portugal',
  },
  {
    name: 'Rushmita Shrestha',
    role: 'Telecommunications & Informatics Engineering student at ULisboa – IST',
    location: 'Lisbon',
  },
] as const;

export const CREDENTIALS_LIST = [
  'Google Cloud Cybersecurity',
  'NOVA FCT',
  'Quidgest Genio',
  'SQL',
  'C / OCaml',
  'Java',
  'Linux / Bash',
  'REST APIs',
  'React',
  'Firebase',
  'Cloudflare',
  'API Security',
  'Docker',
  'Flutter',
] as const;

export const CONTACT_EMAIL = 's.tamang@campus.fct.unl.pt';
