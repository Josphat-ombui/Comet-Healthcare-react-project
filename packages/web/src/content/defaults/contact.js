import { ENQUIRY_TOPICS } from '../../../../shared/src/enquiries.js'

// Original wording and photos of the contact page. Edits made in the website editor are stored
// in the database and win over these values.

export const contact = {
  seo: {
    title: 'Contact Us: Pharmaceutical Company in Machakos',
    description: 'Call, email or visit Comet Healthcare on Mua-Kitanga Road, Machakos, for product enquiries, contract manufacturing and catalogue requests.',
  },
  hero: {
    eyebrow: 'Get in Touch',
    title: 'Contact Comet Healthcare',
    lead: 'Product inquiries, CDMO partnerships, catalogue requests or support — our team is ready with reliable answers.',
    image: '/images/gallery/DSC_3219.jpg',
    imageAlt: 'Comet Healthcare colleague answering enquiries at a desk',
    focus: 'center 40%',
    art: 'trimethoprim',
  },
  details: {
    visitTitle: 'Visit Us',
    callTitle: 'Call Us',
    emailTitle: 'Email Us',
    hoursTitle: 'Working Hours',
    supportTitle: 'Quick support',
    supportBody: 'For urgent scheduling questions, reach us on WhatsApp.',
    whatsappLabel: 'WhatsApp Us',
    formTitle: 'Send a private message',
    formLead: 'Your message goes to one person at Comet, never to a shared list. You’ll get a reply within one business day.',
    privacyNote: 'Your privacy matters to us. What you send here is kept confidential and seen only by those who need it to help you.',
    sendLabel: 'Send Message',
    talkText: 'Prefer to talk?',
    talkWhatsapp: 'WhatsApp us',
    talkOr: 'or',
    talkBook: { label: 'book a consultation', to: '/book' },
    // The words of the form. Each question goes to the person who holds it under Inboxes, so the
    // topics themselves are fixed; a topic without words is not offered.
    fields: {
      name: { label: 'Full name', placeholder: 'Your name' },
      company: { label: 'Company / organisation', placeholder: 'Optional' },
      email: { label: 'Email address', placeholder: 'you@example.com' },
      phone: { label: 'Phone number', placeholder: '+254 7xx xxx xxx' },
      topic: { label: 'Topic' },
      recipient: { label: 'Send to', placeholder: 'The person for this topic' },
      subject: { label: 'Subject', placeholder: 'What’s this about?' },
      message: { label: 'Message', placeholder: 'How can we help you? Be specific: it helps us give you a useful first answer.' },
    },
    topics: Object.fromEntries(ENQUIRY_TOPICS.map(({ code, label }) => [code, label])),
    done: {
      title: 'Message received',
      body: 'Your message is kept confidential. We will reply to you directly within one business day.',
      emailed: 'We sent a confirmation to',
      reference: 'Your reference',
      again: 'Send another message',
    },
  },
  locations: {
    title: 'Locations',
    items: [
      {
        icon: 'map',
        title: 'Head office & plant',
        desc: 'Mua-Kitanga Road, off Mombasa Road, Machakos, Kenya',
      },
      { icon: 'mail', title: 'Commercial & regulatory', desc: 'P.O. BOX 6293, Nairobi, Kenya 00300' },
      {
        icon: 'clock',
        title: 'Service hours (all sites)',
        desc: 'Mon–Fri 8:00am–5:00pm · Sat 8:30am–3:00pm',
      },
    ],
    tone: 'white',
  },
  guide: {
    eyebrow: 'Get a faster answer',
    title: 'What to include in your message',
    items: [
      {
        icon: 'package',
        title: 'Ordering products',
        desc: 'The product names, pack sizes and quantities you need, and where they should be delivered.',
      },
      {
        icon: 'flask',
        title: 'Contract manufacturing',
        desc: 'The dosage form, strength, expected volumes and the stage your product has reached.',
      },
      {
        icon: 'file',
        title: 'Registration and quality',
        desc: 'The product, your target country and any deadline or query you are working to.',
      },
    ],
    art: 'record',
    tone: 'tint',
  },
  visit: {
    eyebrow: 'Find us',
    title: 'Visit the plant in Machakos',
    body: 'Our offices, laboratories and production share one site off Mombasa Road. Please call or write before you travel so the right person is available to meet you.',
    image: '/images/gallery/DSC_3205.jpg',
    alt: 'Path across the lawn to the Comet Healthcare building',
    mapLabel: 'Open in Google Maps',
    art: 'plan',
    tone: 'white',
  },
}
