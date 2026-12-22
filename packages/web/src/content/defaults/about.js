// Original wording and photos of the about page. Edits made in the website editor are stored
// in the database and win over these values.

export const about = {
  seo: {
    title: 'About Comet Healthcare',
    description: 'Building a distinguished reputation and gaining extensive experience over 20 years of pharmaceutical excellence in Kenya and East Africa.',
  },
  hero: {
    eyebrow: 'About Us',
    title: 'About Comet Healthcare',
    lead: 'Building a distinguished reputation and gaining extensive experience over 20 years of pharmaceutical excellence in Kenya and East Africa.',
    image: '/images/gallery/DSC_0481.jpg',
    imageAlt: 'Main entrance of the Comet Healthcare plant in Machakos',
    focus: 'center 60%',
  },
  story: {
    eyebrow: 'Our Story',
    title: 'Leading Pharmaceutical Manufacturer in Kenya & East Africa',
    paragraphs: [
      'Comet Healthcare Ltd has built a distinguished reputation and gained extensive experience over the last 20 years. Our purpose is to bridge the gaps that limit access to essential medicines and healthcare support in Kenya.',
      'We are a manufacturer of generic and brand pharmaceuticals with a mission to provide high quality, safe, efficacious, and cost-effective medicines to alleviate global health challenges.',
      'Our dedicated team continuously works to develop innovative pharmaceutical solutions that address the evolving healthcare needs of our communities. We invest in research to improve existing formulations and create new treatment options that are both effective and accessible.',
    ],
    link: { label: 'Explore our purpose', to: '/our-purpose' },
    stats: [
      { icon: 'building', value: '20+', label: 'Years in Operation' },
      { icon: 'pill', value: '14+', label: 'Products' },
      { icon: 'users', value: '100+', label: 'Team Members' },
      { icon: 'microscope', value: 'BP', label: 'Compliant Standards' },
    ],
    image: '/images/pharma.jpg',
    imageAlt: 'Quality control team at work in the Comet Healthcare laboratory',
  },
  journey: {
    eyebrow: 'Our Journey',
    title: 'Milestones',
    items: [
      {
        year: '2006',
        title: 'Founded',
        desc: 'Comet Healthcare Ltd was established with a vision to provide affordable, quality pharmaceuticals to Kenya.',
      },
      {
        year: '2010',
        title: 'PPB Licensed',
        desc: "Received full manufacturing and distribution licenses from Kenya's Pharmacy and Poisons Board.",
      },
      {
        year: '2015',
        title: 'Regional Expansion',
        desc: 'Expanded distribution networks across East Africa, serving Uganda, Tanzania, Rwanda, and South Sudan.',
      },
      {
        year: '2020',
        title: 'Digital Transformation',
        desc: 'Embraced digital health solutions including e-pharmacy integration and WhatsApp-based prescription support.',
      },
      {
        year: '2024',
        title: 'CDMO Launch',
        desc: 'Launched full-service Contract Development and Manufacturing Organization capabilities.',
      },
      {
        year: '2026',
        title: '20 Years Strong',
        desc: 'Celebrating two decades of pharmaceutical excellence and community impact.',
      },
    ],
  },
  values: {
    eyebrow: 'What Guides Us',
    title: 'Core Values',
    link: { label: 'See how we work together', to: '/culture' },
    items: [
      {
        icon: 'shield',
        title: 'Integrity',
        desc: 'We uphold the highest ethical standards in all our operations. Transparency, honesty, and accountability guide every decision we make.',
      },
      {
        icon: 'award',
        title: 'Excellence',
        desc: 'We strive for excellence in everything we do, from product development to customer service, setting the bar high for pharmaceutical manufacturing.',
      },
      {
        icon: 'bulb',
        title: 'Innovation',
        desc: 'We invest in research and development to create innovative solutions that address the evolving healthcare needs of our communities.',
      },
      {
        icon: 'heart',
        title: 'Quality Assurance',
        desc: 'Patient safety is our top priority. We maintain rigorous quality control standards at every stage of pharmaceutical production.',
      },
    ],
  },
  plant: {
    eyebrow: 'Inside the plant',
    title: 'A look around our Machakos site',
    lead: 'The rooms, equipment and people behind our medicines.',
    items: [
      {
        image: '/images/gallery/DSC_0481.jpg',
        alt: 'Main entrance of the Comet Healthcare building',
        title: 'Main entrance',
        desc: 'Production, laboratories, stores and offices share one site.',
      },
      {
        image: '/images/gallery/DSC_3138.jpg',
        alt: 'Production corridor with sealed doors on both sides',
        title: 'Production corridor',
        desc: 'Separate rooms keep each manufacturing step apart from the next.',
      },
      {
        image: '/images/gallery/DSC_3117.jpg',
        alt: 'Bottles moving along the liquid filling and capping line',
        title: 'Liquid filling line',
        desc: 'Bottles are filled and capped on a continuous line.',
      },
      {
        image: '/images/gallery/DSC_3014.jpg',
        alt: 'Analyst working beside laboratory instruments',
        title: 'Quality control laboratory',
        desc: 'Analysts test and record results before a batch can move on.',
      },
      {
        image: '/images/gallery/DSC_3456.jpg',
        alt: 'Engineers inspecting the electrical control panels',
        title: 'Engineering',
        desc: 'Our engineers look after the power and utilities that production relies on.',
      },
      {
        image: '/images/gallery/DSC_3261.jpg',
        alt: 'Warehouse team checking palletised cartons',
        title: 'Warehouse',
        desc: 'Finished cartons are palletised, checked and prepared for dispatch.',
      },
    ],
  },
  credentials: {
    title: 'Certifications',
    items: [
      {
        icon: 'shieldcheck',
        title: 'PPB Certified',
        desc: 'Fully licensed by the Pharmacy & Poisons Board.',
      },
      {
        icon: 'award',
        title: 'GMP Compliant',
        desc: 'Audited manufacturing to recognised quality standards.',
      },
      {
        icon: 'globe',
        title: 'East Africa operations',
        desc: 'Serving Kenya, Uganda, Tanzania, Rwanda and South Sudan.',
      },
    ],
    contactTitle: 'Contact and location',
    button: { label: 'Contact our team', to: '/contact' },
  },
}
