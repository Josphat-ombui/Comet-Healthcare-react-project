// Safety reports: side effects and product problems sent from the website.
// The choices, their wording and how urgent a report is, shared by the form,
// the email and the private inbox.

/** Not a contact form topic: these reports have their own page and their own inbox. */
export const SAFETY_TOPIC = Object.freeze({ code: 'safety', label: 'Side effect or product problem', kind: 'CONTACT' })

/** Code of the inbox created for these reports. */
export const SAFETY_INBOX = 'pharmacovigilance'

export const REPORT_KINDS = Object.freeze({
  ADVERSE_EVENT: 'A side effect or other harm',
  PRODUCT_COMPLAINT: 'A problem with the product itself',
  BOTH: 'Both',
})

export const SERIOUSNESS = Object.freeze({
  DEATH: 'The person died',
  LIFE_THREATENING: 'It was life-threatening',
  HOSPITAL: 'They were admitted to hospital, or had to stay longer',
  DISABILITY: 'It caused lasting or significant disability',
  BIRTH_DEFECT: 'A baby was born with a birth defect',
  MEDICALLY_IMPORTANT: 'It was medically serious in another way',
  NONE: 'None of these',
})

export const OUTCOMES = Object.freeze({
  RECOVERED: 'Recovered',
  RECOVERING: 'Getting better',
  NOT_RECOVERED: 'Not better yet',
  LASTING_EFFECTS: 'Recovered, with lasting effects',
  DIED: 'Died',
  UNKNOWN: 'I don’t know',
})

export const MEDICINE_ACTIONS = Object.freeze({
  STOPPED: 'Stopped taking it',
  DOSE_CHANGED: 'Changed the dose',
  CONTINUED: 'Kept taking it',
  UNKNOWN: 'I don’t know',
})

export const SEXES = Object.freeze({ FEMALE: 'Female', MALE: 'Male', UNKNOWN: 'I don’t know / prefer not to say' })

export const PROBLEM_TYPES = Object.freeze({
  APPEARANCE: 'Unusual colour, smell, taste or texture',
  DAMAGED: 'Broken, leaking or damaged',
  PACKAGING: 'Wrong or unreadable label, leaflet or pack',
  CONTENTS: 'Missing or wrong contents',
  NOT_WORKING: 'It does not seem to work',
  SUSPECTED_FAKE: 'I think it may be fake',
  OTHER: 'Something else',
})

export const REPORTER_ROLES = Object.freeze({
  PATIENT: 'The person who took the medicine',
  RELATIVE: 'A relative or carer',
  DOCTOR: 'Doctor or clinical officer',
  PHARMACIST: 'Pharmacist or pharmaceutical technologist',
  NURSE: 'Nurse',
  OTHER_HEALTH_WORKER: 'Other health worker',
  OTHER: 'Someone else',
})

export const isAdverseEvent = (about) => about === 'ADVERSE_EVENT' || about === 'BOTH'
export const isProductComplaint = (about) => about === 'PRODUCT_COMPLAINT' || about === 'BOTH'

/** Hours from receipt within which a fatal case must reach the Pharmacy and Poisons Board. */
export const FATAL_REPORT_HOURS = 48

export const PRIORITY = Object.freeze({ ROUTINE: 0, SERIOUS: 1, FATAL: 2 })

export function priorityOf({ seriousness = [], outcome } = {}) {
  if (seriousness.includes('DEATH') || outcome === 'DIED') return PRIORITY.FATAL
  return seriousness.some((item) => item !== 'NONE') ? PRIORITY.SERIOUS : PRIORITY.ROUTINE
}

export const fatalDeadline = (receivedAt) => new Date(new Date(receivedAt).getTime() + FATAL_REPORT_HOURS * 3_600_000)

const NOT_GIVEN = 'Not given'

/** The report as titled groups of [label, value]. Gaps that need a follow-up are shown as "Not given". */
export function reportSections(report) {
  const row = (label, value, wanted = false) => (value || wanted ? [[label, value || NOT_GIVEN]] : [])
  const sections = [{
    title: 'Report',
    rows: [
      ...row('About', REPORT_KINDS[report.about]),
      ...row('Reported by', REPORTER_ROLES[report.role]),
      ...row('Product', report.productName),
      ...row('Batch number', report.batchNumber, true),
      ...row('Expiry date', report.expiryDate, true),
    ],
  }]
  if (isAdverseEvent(report.about)) {
    sections[0].rows.push(
      ...row('Dose and how often', report.dose),
      ...row('Taken for', report.reason),
      ...row('Started', report.started),
      ...row('Stopped', report.stopped),
      ...row('Action taken', MEDICINE_ACTIONS[report.action]),
    )
    sections.push({
      title: 'What happened',
      rows: [
        ...row('Description', report.eventDescription),
        ...row('Seriousness', (report.seriousness || []).map((item) => SERIOUSNESS[item]).join('; '), true),
        ...row('Began', report.eventStarted, true),
        ...row('Outcome', OUTCOMES[report.outcome], true),
      ],
    }, {
      title: 'The person affected',
      rows: [
        ...row('Initials', report.patientInitials, true),
        ...row('Age', report.patientAge, true),
        ...row('Sex', SEXES[report.patientSex], true),
        ...row('Other medicines', report.otherMedicines, true),
        ...row('Other conditions, allergies or pregnancy', report.medicalHistory, true),
      ],
    })
  }
  if (isProductComplaint(report.about)) {
    sections.push({
      title: 'Product problem',
      rows: [
        ...row('Type', PROBLEM_TYPES[report.problemType]),
        ...row('Description', report.problemDescription),
        ...row('Bought or received from', report.boughtFrom, true),
        ...row('Still has the product', { YES: 'Yes', NO: 'No' }[report.sampleKept], true),
      ],
    })
  }
  sections.push({
    title: 'Permission',
    rows: [
      ...row('Agreed to the use of this information', report.consentAt && `Yes, ${new Date(report.consentAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })}`, true),
      ...row('May be contacted for more details', report.contactOk ? 'Yes' : 'No'),
    ],
  })
  return sections
}
