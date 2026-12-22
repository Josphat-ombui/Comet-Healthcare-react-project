// Original wording and photos of the services page. Edits made in the website editor are stored
// in the database and win over these values.

export const services = {
  seo: {
    title: 'Our Services',
    description: 'Direct expert consultation layered on 20+ years of GMP manufacturing — so you can move faster with people who have done it before.',
  },
  hero: {
    eyebrow: 'What We Offer',
    title: 'Services built for the whole drug lifecycle',
    lead: 'Direct expert consultation layered on 20+ years of GMP manufacturing — so you can move faster with people who have done it before.',
    image: '/images/gallery/DSC_3117.jpg',
    imageAlt: 'Liquid filling and capping line at Comet Healthcare',
    focus: 'center',
    primary: { label: 'Book a consultation', to: '/book' },
  },
  list: {
    items: [
      {
        icon: 'flask',
        title: 'CDMO & Contract Manufacturing',
        blurb: 'Bespoke end-to-end development and manufacturing partnerships at any scale.',
        image: '/images/gallery/DSC_3480.jpg',
        alt: 'Rapid mixer granulator in the production area',
        bullets: [
          'Pre-formulation studies & formulation development',
          'Scale-up and technology transfer to GMP lines',
          'Process optimisation and packaging design',
          'Analytical method development & validation',
        ],
        link: { label: 'Book a CDMO consultation', to: '/book/christopher-musembi' },
      },
      {
        icon: 'file',
        title: 'Regulatory Affairs & Registration',
        blurb: 'Get products registered across East Africa without the guesswork.',
        image: '/images/gallery/DSC_3021.jpg',
        alt: 'Team preparing product documents',
        bullets: [
          'Dossier preparation and submission',
          'Product registration and renewals (PPB + EAC)',
          'Pharmacopoeia alignment and labelling review',
          'Post-approval change management',
        ],
        link: { label: 'Book a regulatory consultation', to: '/book/dr-peter-asingo' },
      },
      {
        icon: 'shield',
        title: 'Quality Assurance & GMP Compliance',
        blurb: 'Independent quality discipline from batch release to plant readiness.',
        image: '/images/gallery/DSC_3014.jpg',
        alt: 'Analyst working in the quality control laboratory',
        bullets: [
          'Batch testing, release and documentation',
          'SOP development and training',
          'Supplier and raw-material verification',
          'Internal audits & continuous improvement',
        ],
        link: { label: 'Book a QA consultation', to: '/book/dr-george-wafula' },
      },
      {
        icon: 'microscope',
        title: 'R&D & Formulation Science',
        blurb: 'Scientific problem-solving for solid orals, FDCs and novel formats.',
        image: '/images/gallery/DSC_3013.jpg',
        alt: 'Scientists recording laboratory results',
        bullets: [
          'Pre-formulation and excipient selection',
          'Fixed-dose combination development',
          'Bioequivalence-driven optimisation',
          'Scale-up batch strategy',
        ],
        link: { label: 'Book an R&D consultation', to: '/book/christopher-musembi' },
      },
      {
        icon: 'grad',
        title: 'Training & Digital Health',
        blurb: 'Practical programs that build capability inside your organisation.',
        image: '/images/gallery/DSC_2982.jpg',
        alt: 'Colleagues taking part in a training session',
        bullets: [
          'Regulatory compliance & safety training',
          'Digital tools & website security',
          'Healthcare branding & communication',
          'Leadership & professional growth',
        ],
        link: { label: 'Book a training consultation', to: '/book/dr-peter-asingo' },
      },
      {
        icon: 'package',
        title: 'Pharmaceutical Products & Supply',
        blurb: 'Affordable, quality-assured medicines for facilities and distributors.',
        image: '/images/gallery/DSC_3163.jpg',
        alt: 'Packing team preparing product cartons',
        bullets: [
          '14+ registered product lines',
          'County facility and NGO partnership supply',
          'Distributor and stockist programmes',
          'Certificate of Analysis with every batch',
        ],
        link: { label: 'Request our product catalogue', to: '/products#catalogue' },
      },
      {
        icon: 'trend',
        title: 'Affordable Access Initiatives',
        blurb: 'Public-health programmes that make essential medicines reach further.',
        image: '/images/gallery/DSC_3261.jpg',
        alt: 'Cartons being prepared for distribution',
        bullets: [
          'Collaboration with county health facilities',
          'NGO partnership programs',
          'Community health outreach',
        ],
        link: { label: 'Talk to partnerships', to: '/book/peter-ngossi' },
      },
    ],
  },
  brief: {
    eyebrow: 'Not sure where to start?',
    title: "Tell us what you're trying to build.",
    lead: 'Send your brief and the right specialist will reach out with a concrete next step — usually within one business day.',
    primary: { label: 'Send an inquiry', to: '/contact' },
    secondary: { label: 'Browse all experts', to: '/experts' },
  },
  route: {
    eyebrow: 'How we manufacture',
    title: 'From powder to finished pack',
    lead: 'The equipment and people behind our contract manufacturing work, in the order a product meets them.',
    items: [
      {
        image: '/images/gallery/DSC_3480.jpg',
        alt: 'Operators at the top of a rapid mixer granulator',
        title: 'Mix and granulate',
        desc: 'Active ingredient and excipients are blended in a rapid mixer granulator to give an even, workable mix.',
      },
      {
        image: '/images/gallery/DSC_3477.jpg',
        alt: 'Stainless steel fluid bed dryer',
        title: 'Dry',
        desc: 'A fluid bed dryer brings the granules down to the right moisture level for compression.',
      },
      {
        image: '/images/gallery/DSC_3135.jpg',
        alt: 'Operator adjusting a tablet press',
        title: 'Compress',
        desc: 'Granules are pressed into tablets while operators check and adjust the settings.',
      },
      {
        image: '/images/gallery/DSC_3119.jpg',
        alt: 'Capping station on the liquid line, seen from the filling room',
        title: 'Fill liquids',
        desc: 'Syrups, solutions and suspensions run on their own line for filling and capping.',
      },
      {
        image: '/images/gallery/DSC_3086.jpg',
        alt: 'Operators placing bottles on the labelling line',
        title: 'Label and code',
        desc: 'Bottles are labelled and coded so that a pack can be traced to its batch.',
      },
      {
        image: '/images/gallery/DSC_3177.jpg',
        alt: 'Packing team filling cartons by hand',
        title: 'Pack',
        desc: 'The packing team fills, inspects and closes cartons before they go to the warehouse.',
      },
    ],
  },
  how: {
    title: 'How it works',
    items: [
      {
        title: 'Share your brief',
        desc: 'Tell us about your product, timeline and goals. Our team will review it and match you with the right specialist.',
      },
      {
        title: 'Receive a custom proposal',
        desc: 'We outline the scope, timeline and investment required, with no obligation.',
      },
      {
        title: 'Start the partnership',
        desc: 'Begin with a consultation or pilot batch, and we will guide you through each phase from dossier to market.',
      },
    ],
    relyTitle: 'What you can rely on',
    relyPoints: [
      '20+ years GMP expertise',
      'End-to-end CDMO capabilities',
      'Regulatory experience across East Africa',
    ],
    industriesTitle: 'Industries we serve',
    industriesBody: 'Pharmaceuticals, biotechnology, medical devices and nutrition, from early-stage development to commercial-scale manufacturing.',
  },
}
