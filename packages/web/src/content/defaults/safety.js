// Original wording and photo of the page for reporting side effects and product problems. Edits made
// in the website editor are stored in the database and win over these values.

export const safety = {
  seo: {
    title: 'Report a side effect or product problem',
    description: 'Tell Comet Healthcare about a side effect or a problem with one of our medicines. Report online, by phone or by email.',
  },
  hero: {
    eyebrow: 'Medicine safety',
    title: 'Report a side effect or product problem',
    lead: 'Patients, families, health workers and anyone else can use this page. You do not need to be sure that the medicine was the cause.',
    image: '/images/gallery/DSC_2989.jpg',
    imageAlt: 'Comet Healthcare quality control team in the laboratory',
    focus: 'center 25%',
    primary: { label: 'Start your report', to: '#report' },
  },
  contact: {
    email: 'pv@comethealthcares.com',
    phone: '',
    title: 'Prefer to call or write?',
    lead: 'You can report without using the form.',
    callTitle: 'Call us',
    emailTitle: 'Email us',
    hoursTitle: 'When we answer the phone',
    urgentTitle: 'Is someone very unwell?',
    urgentBody: 'Get medical help first. Go to the nearest hospital or call 999 or 112. Do not stop a prescribed medicine without asking a doctor or pharmacist.',
  },
  what: {
    eyebrow: 'What to report',
    title: 'If in doubt, report it',
    items: [
      { icon: 'heart', title: 'Side effects', desc: 'Any unwanted effect after taking one of our medicines, even if it is mild or already listed in the leaflet.' },
      { icon: 'package', title: 'Product problems', desc: 'Broken tablets, a leaking bottle, an unusual colour or smell, a wrong label, or a product you think may be fake.' },
      { icon: 'file', title: 'Other concerns', desc: 'A medicine that does not seem to work, a wrong dose or a mix-up, or use during pregnancy or breastfeeding.' },
    ],
  },
  form: {
    title: 'Your report',
    lead: 'Fill in what you know. Boxes marked * are needed; leave the others empty if you are not sure.',
    sendLabel: 'Send report',
  },
  next: {
    eyebrow: 'After you report',
    title: 'What happens next',
    items: [
      { title: 'You get a reference', desc: 'Your report is saved and you see a reference number. Keep it, and quote it if you contact us again.' },
      { title: 'Pharmacovigilance reads it', desc: 'Only our medicine safety team receives it. They may contact you for more details, if you allow it.' },
      { title: 'We act on it', desc: 'We assess the report, and pass it to the Pharmacy and Poisons Board when the rules require it.' },
    ],
    boardText: 'You can also report directly to the Pharmacy and Poisons Board, Kenya’s medicines regulator.',
    boardLink: { label: 'Report to the Board', to: 'https://pv.pharmacyboardkenya.org/' },
  },
  privacy: {
    eyebrow: 'Your privacy',
    title: 'How we use what you tell us',
    items: [
      { title: 'Why we ask', desc: 'We use your report to check the safety and quality of our medicines and to meet our legal duty to report safety information. We do not use it for marketing.' },
      { title: 'Who sees it', desc: 'Our medicine safety team. We may share it with the Pharmacy and Poisons Board. The companies that run our website and email store it for us, including on servers in Germany.' },
      { title: 'What to leave out', desc: 'Give the initials of the person affected, not their full name. Do not send ID numbers or full medical records.' },
      { title: 'How long we keep it', desc: 'We keep reports as part of our medicine safety records, for as long as the rules for those records require.' },
      { title: 'Your choices', desc: 'You do not have to give this information, but we may not be able to look into a report without it. You can ask to see or correct it, ask us to delete it, object to its use or withdraw your consent. We may have to keep safety records that the law requires.' },
      { title: 'Questions or complaints', desc: 'Write to our medicine safety team using the contact details on this page. You can also complain to the Office of the Data Protection Commissioner at www.odpc.go.ke.' },
    ],
  },
  // Shown on other pages, to lead people here.
  banner: {
    title: 'Side effect or problem with a medicine?',
    body: 'Tell us, even if you are not sure. Your report goes to our medicine safety team only.',
    button: { label: 'Make a report', to: '/safety' },
  },
}
