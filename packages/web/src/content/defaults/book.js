// Original wording and photos of the booking page. Edits made in the website editor are stored
// in the database and win over these values.

export const book = {
  seo: {
    title: 'Book a Consultation',
    description: 'Book a direct consultation with Comet Healthcare’s senior pharmaceutical specialists. Real availability, focused 30-minute sessions and clear written next steps.',
  },
  hero: {
    eyebrow: 'Book a Consultation',
    title: 'Find a time that works',
    lead: 'Real availability from the people who build, register and qualify medicines at Comet — choose a specialist, pick a slot and get a clear written follow-up.',
    image: '/images/gallery/DSC_0481.jpg',
    imageAlt: 'Comet Healthcare manufacturing facility in Machakos',
    focus: 'center',
    primary: { label: 'Browse specialists', to: '#specialists' },
    secondary: { label: 'How booking works', to: '#how-it-works' },
  },
  assurances: {
    items: [
      { icon: 'shieldcheck', value: '20+', label: 'Years of GMP practice' },
      { icon: 'users', value: '8', label: 'Senior specialists' },
      { icon: 'clock', value: '30 min', label: 'Focused sessions' },
      { icon: 'file', value: 'Written', label: 'Follow-up notes' },
    ],
  },
  topics: {
    eyebrow: 'Consultation topics',
    title: 'Start with the outcome you need',
    lead: 'Each topic routes you to the specialist who owns that discipline. Pick one to pre-fill your consultation type and jump straight to their live availability.',
    linkLabel: 'Book this topic',
    items: [
      {
        icon: 'flask',
        title: 'CDMO & manufacturing',
        desc: 'Formulation, scale-up, technology transfer and contract manufacturing at any scale.',
        image: '/images/gallery/DSC_3117.jpg',
        specialist: 'christopher-musembi',
      },
      {
        icon: 'file',
        title: 'Regulatory & registration',
        desc: 'PPB and East African dossier strategy, renewals, variations and inspection readiness.',
        image: '/images/gallery/DSC_3138.jpg',
        specialist: 'dr-peter-asingo',
      },
      {
        icon: 'shieldcheck',
        title: 'Quality & GMP',
        desc: 'Batch release, SOPs, supplier verification, audits and laboratory control.',
        image: '/images/gallery/DSC_2989.jpg',
        specialist: 'dr-george-wafula',
      },
      {
        icon: 'microscope',
        title: 'R&D & analytical work',
        desc: 'Pre-formulation, method validation and bioequivalence-driven development.',
        image: '/images/gallery/DSC_3011.jpg',
        specialist: 'bramwel-wambua',
      },
      {
        icon: 'package',
        title: 'Supply & partnerships',
        desc: 'Distribution, stockist programmes and affordable access initiatives.',
        image: '/images/gallery/DSC_3177.jpg',
        specialist: 'peter-ngossi',
      },
      {
        icon: 'users',
        title: 'Operations & facilities',
        desc: 'Production planning, equipment qualification and compliant infrastructure.',
        image: '/images/gallery/DSC_3480.jpg',
        specialist: 'julius-mala',
      },
    ],
  },
  wizard: {
    eyebrow: 'Live scheduling',
    title: 'Book your consultation',
    lead: 'Three quick steps: choose a specialist, pick a live slot, then add a short brief so we come prepared.',
    chooseTitle: 'Choose a specialist',
    chooseLead: 'Every consultant is a senior member of the Comet team, not an anonymous advisor.',
    types: [
      'CDMO consultation',
      'Regulatory consultation',
      'Quality / GMP consultation',
      'R&D consultation',
      'Training consultation',
      'Partnerships & distribution',
      'General consultation',
    ],
    helpText: 'Need something less structured?',
    helpLink: { label: 'Send us an inquiry', to: '/contact' },
  },
  process: {
    eyebrow: 'How it works',
    title: 'A clear path from question to next step',
    lead: 'No sales funnel and no vague hand-offs. You get a named specialist, a confirmed slot and a written summary you can act on.',
    items: [
      {
        title: 'Choose the right specialist',
        desc: 'Match your question to the person who owns that discipline — from regulatory strategy to production and quality.',
      },
      {
        title: 'Pick a live slot',
        desc: 'Availability comes directly from our scheduling system. No phone tag, no tentative holds, no back-and-forth emails.',
      },
      {
        title: 'Confirm and prepare',
        desc: 'You receive an instant reference and confirmation. Share a short brief and we will come ready to work.',
      },
    ],
  },
  trust: {
    eyebrow: 'Why Comet',
    title: 'Advice from the people who do the work',
    lead: 'You are not routed to a call centre. Our specialists sit inside a PPB-registered, GMP-driven manufacturing operation in Machakos — so the guidance you get is practical, current and accountable.',
    image: '/images/gallery/DSC_3119.jpg',
    imageAlt: 'Comet Healthcare quality and manufacturing team at work',
    points: [
      {
        icon: 'building',
        title: 'Grounded in a real plant',
        desc: 'Our advice comes from active production, QA, QC and regulatory teams — not from a distant sales desk.',
      },
      {
        icon: 'shieldcheck',
        title: 'Quality is the baseline',
        desc: 'Every conversation starts from patient safety, documented systems and standards that stand up to inspection.',
      },
      {
        icon: 'globe',
        title: 'Built for East Africa',
        desc: 'We understand PPB and regional pathways, local supply realities and the pressure to keep medicines affordable.',
      },
    ],
  },
  faq: {
    expectEyebrow: 'What to expect',
    expectTitle: 'A useful conversation, not a sales call',
    expectPoints: [
      'A focused 30-minute conversation about your product, programme or compliance question.',
      'Straight answers grounded in real Kenyan manufacturing and regulatory practice.',
      'A short written summary with proposed next steps — no obligation to proceed.',
      'Direct introductions to the right quality, regulatory or production colleague when needed.',
    ],
    button: { label: 'See live availability', to: '#specialists' },
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    items: [
      {
        question: 'How long is a consultation?',
        answer: 'Sessions are 30 minutes. Pick the topic that best fits your question and we will prepare around it. If the discussion needs more depth, we will recommend the right follow-up.',
      },
      {
        question: 'What should I prepare?',
        answer: 'A short description of your product or challenge, the stage you are at, target markets and any deadlines. You can add this in the notes field when booking.',
      },
      {
        question: 'Is there a fee?',
        answer: 'Introductory consultations are complimentary. Any subsequent project scope, testing or manufacturing work is quoted separately and agreed in writing before work begins.',
      },
      {
        question: 'Can I change or cancel?',
        answer: 'Yes. Use your booking reference in the client portal to review upcoming consultations, or contact us if you need help rescheduling at short notice.',
      },
    ],
  },
  cta: {
    title: 'Still not sure who to book?',
    body: 'Tell us the challenge in a short message and we will point you to the right specialist — or explore the full team and their disciplines first.',
    primary: { label: 'Ask us a question', to: '/contact' },
    secondary: { label: 'Meet all experts', to: '/experts' },
  },
  expect: {
    eyebrow: 'What to expect',
    title: 'A practical conversation with the right person',
    body: 'Tell us about your product, its stage and your target market. You will speak with a specialist who does this work at our plant.',
    points: [
      'A focused 30-minute conversation about your question',
      'Straight answers based on Kenyan manufacturing and regulatory practice',
      'A short written summary with suggested next steps',
    ],
    image: '/images/gallery/DSC_2980.jpg',
    alt: 'Comet Healthcare specialists in discussion around a meeting table',
    link: { label: 'Book a consultation', to: '/book' },
  },
}
