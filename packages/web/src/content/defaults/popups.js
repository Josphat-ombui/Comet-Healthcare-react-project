// Words of the popups and the floating contact button. Edits made in the website editor are stored
// in the database and win over these values.

export const popups = {
  welcome: {
    visible: true,
    eyebrow: 'Welcome',
    title: 'How can we help you today?',
    lead: 'Choose a shortcut, or close this and keep looking around.',
    image: '/images/gallery/DSC_3117.jpg',
    links: [
      { icon: 'calendar', label: 'Book a consultation', desc: 'Talk to one of our specialists', to: '/book' },
      { icon: 'pill', label: 'Request the catalogue', desc: 'See the medicines we make', to: '/products#catalogue' },
      { icon: 'mail', label: 'Send us a message', desc: 'It goes straight to the right person', to: '/contact' },
    ],
    closeLabel: 'Not now',
  },
  contact: {
    visible: true,
    buttonLabel: 'Contact us',
    title: 'Talk to Comet',
    lead: 'Pick the way that suits you.',
    whatsappLabel: 'Chat on WhatsApp',
    callLabel: 'Call us',
    emailLabel: 'Send an email',
    link: { label: 'Book a consultation', to: '/book' },
  },
  medicine: {
    visible: true,
    linkLabel: 'Quick look',
    note: 'Always read the label and follow the advice of a doctor or pharmacist.',
    primary: { label: 'Ask about this medicine', to: '/contact' },
    secondary: { label: 'See all medicines', to: '/products' },
  },
}
