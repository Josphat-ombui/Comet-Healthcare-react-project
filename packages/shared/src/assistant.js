// The website assistant: finds answers in the website's own content and works out
// which department a question belongs to. It runs in the visitor's browser and on
// the server, needs no outside service, and never invents an answer.
//
// Questions about harm, health advice and certificates always get a fixed answer
// (`fixed: true`) that no language model may replace.

import { DEFAULT_TOPIC } from './enquiries.js'

export const MAX_QUESTION = 500
/** Longest message the enquiry API accepts. */
const MAX_MESSAGE = 4000

// ---------------------------------------------------------------------- words

const STOP = new Set(`a an and any are as at be been but by can could did do does for from get give got had has have he hello her
him his how i if in into is it its just know let like looking may me more much my need of on or our out please really regarding she should so some
something tell than that the their them then there these they this to too up us very want was we were what when where which who why will with would you your
yours comet healthcare company about also am offer thing things use used using
ok okay well hi hello hey good morning afternoon evening habari jambo dear team staff employees work works`.split(/\s+/))

// Common Kiswahili words in short questions, and words that mean the same here.
const SAME = {
  bei: 'price', cost: 'price', costs: 'price', pricing: 'price', prices: 'price', dawa: 'medicine', drug: 'medicine', product: 'medicine',
  medication: 'medicine', wapi: 'where', kazi: 'job', career: 'job', vacancy: 'job', vacancies: 'job', internship: 'job', attachment: 'job',
  hiring: 'job', nunua: 'buy', purchase: 'buy', homa: 'fever', maumivu: 'pain', allergy: 'allergic', allergies: 'allergic', kampuni: 'company', lab: 'laboratory',
  manufacture: 'make', manufacturing: 'make', manufacturer: 'make', produce: 'make', appointment: 'book', booking: 'book', schedule: 'book',
  meeting: 'consultation', ceo: 'chief', founder: 'founded', started: 'founded', established: 'founded', store: 'storage', stored: 'storage', keep: 'storage',
  antibiotic: 'antibacterial', antibiotics: 'antibacterial', export: 'country', exports: 'country', countries: 'country',
}

const stem = (word) => {
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3).replace(/(.)\1$/, '$1')
  if (word.length > 4 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (word.length > 4 && word.endsWith('ed')) return word.slice(0, -2)
  if (word.length > 3 && word.endsWith('s') && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1)
  return word
}

const plain = (text) => String(text || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase()

/** The meaningful words of a text, in one common form. */
export function words(text) {
  return plain(text).replace(/'s\b/g, '').split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOP.has(word))
    .map((word) => stem(SAME[word] || SAME[stem(word)] || word))
}

// -------------------------------------------------------------- what is known

const link = (label, to) => (label && to ? [{ label, to }] : [])
const join = (...parts) => parts.flat().filter(Boolean).join(' ')

/** Everything the assistant may say, as { title, text, links, hints }, from the website's content. */
function readPassages(site) {
  const { global, products, services, book, about, science, mission, contact, experts, popups } = site
  const out = []
  const add = (title, text, links = [], hints = '', extra = {}) => text && out.push({ title, text, links, hints, ...extra })

  for (const { question, words: also, answer, link: more, topic } of popups.chat.answers) {
    if (question && answer) add(question, answer, link(more.label, more.to), also, { own: true, topic })
  }
  const { labels, note } = products.range
  for (const item of products.range.items.filter(({ name }) => name)) {
    const facts = ['use', 'form', 'pack', 'storage'].filter((key) => item[key]).map((key) => `${labels[key] || key}: ${item[key]}.`)
    add(`${item.name} ${item.generic}`, join(`${item.name}${item.generic ? ` is ${item.generic}` : ''}.`, facts, note),
      link('See our medicines', '/products#range'), 'medicine', { medicine: item.name })
  }
  const names = products.range.items.map((item) => (item.generic ? `${item.name} (${item.generic})` : item.name)).filter(Boolean)
  if (names.length) {
    add('Medicines we make', `Some of the medicines we make: ${names.join(', ')}. Ask for the catalogue to see the full list.`,
      [...link('See our medicines', '/products'), ...link('Request the catalogue', '/products#catalogue')], 'medicine make range list tablet syrup sell available', { range: true })
  }
  for (const item of services.list.items) {
    add(item.title, join(item.blurb, item.bullets.length && `This covers: ${item.bullets.join('; ')}.`), [...link(item.link.label, item.link.to), ...link('All services', '/services')], 'service help')
  }
  add('What services do you offer', `We can help with: ${services.list.items.map((item) => item.title).filter(Boolean).join('; ')}.`, link('See our services', '/services'), 'service')
  for (const item of book.faq.items) add(item.question, item.answer, link('Book a consultation', '/book'), 'consultation session book')
  add('How to book a consultation', join(book.process.items.map((item) => item.desc)), link('Book a consultation', '/book'), 'book consultation visit online')
  for (const text of about.story.paragraphs) add(about.story.title, text, link('About us', '/about'), 'history')
  for (const item of about.journey.items) add(`${item.title} ${item.year}`, `${item.year}: ${item.desc}`, link('About us', '/about'), 'history milestone year')
  add(about.values.title, join(about.values.items.map((item) => `${item.title}: ${item.desc}`)), link('See how we work together', '/culture'), 'value')
  add(mission.mission.title, mission.mission.body || mission.mission.lead, link('Our mission', '/mission'), 'mission')
  add(mission.vision.title, mission.vision.body || mission.vision.lead, link('Our mission', '/mission'), 'vision')
  for (const item of [...science.approach.items, ...science.journey.items]) add(item.title, item.desc, link('See our science', '/science'), 'laboratory science test')
  for (const item of services.route.items) add(item.title, item.desc, link('See how it is made', '/services#route'), 'make production step')
  for (const item of services.how.items) add(item.title, item.desc, link('See our services', '/services'), 'start partnership')
  add(services.how.industriesTitle, services.how.industriesBody, link('See our services', '/services'), 'client customer serve')
  add(contact.visit.title, contact.visit.body, link('Contact page', '/contact'), 'tour plant factory')
  for (const person of experts.profiles.items.filter((item) => item.visible && item.name)) {
    add(`${person.name} ${person.title}`, `${person.name} is ${person.title ? `our ${person.title}` : 'part of our team'}.`, [
      ...link('Read their profile', person.slug && `/people/${person.slug}`),
      ...link('Send them a message', person.slug && `/contact?to=${person.slug}`),
    ], 'team people', { person: person.name })
  }
  add('Who leads the company', `Our leadership: ${experts.profiles.items.filter((item) => item.visible && item.leader).map((item) => `${item.name}, ${item.title}`).join('; ')}.`, link('Meet our team', '/team'), 'leader leadership director boss manager team people')
  add('Address', join(global.legalName, 'is at', `${global.address}.`, global.poBox && `Post: ${global.poBox}.`), link('Contact page', '/contact'), 'located')
  return out.map((item) => ({ ...item, head: new Set(words(`${item.title} ${item.hints}`)), body: new Set(words(item.text)) }))
}

const known = new WeakMap()
/** Passages with how rare each word is, prepared once for each version of the content. */
function knowledge(site) {
  if (!known.has(site)) {
    const passages = readPassages(site)
    const counts = new Map()
    for (const { head, body } of passages) for (const word of new Set([...head, ...body])) counts.set(word, (counts.get(word) || 0) + 1)
    const rarity = (word) => Math.log(1 + passages.length / (counts.get(word) || 0.5))
    known.set(site, { passages, rarity })
  }
  return known.get(site)
}

/** The passages that fit a question best, as { ...passage, score }, where 1 means every word was found. */
export function search(site, question, limit = 5) {
  const asked = [...new Set(words(question))]
  const { passages, rarity } = knowledge(site)
  const all = asked.reduce((sum, word) => sum + rarity(word), 0)
  if (!all) return []
  return passages
    .map((passage) => {
      const found = asked.reduce((sum, word) => sum + rarity(word) * (passage.head.has(word) ? 1 : passage.body.has(word) ? 0.6 : 0), 0)
      const hits = asked.filter((word) => passage.head.has(word)).length
      // Between equal matches the shorter title is the closer one, and the company's own answers come first.
      return { ...passage, hits, score: found / all + (found ? hits / (passage.head.size + 12) / 4 + (passage.own ? 0.15 : 0) : 0) }
    })
    .filter((passage) => passage.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}

// ---------------------------------------------------------------- departments

// Each pattern found counts; the first topic wins a tie, so the narrow ones come first.
const TOPIC_WORDS = [
  ['delivery', [/\b(?:i|we) (?:have )?(?:ordered|placed an order)\b.*\b(?:ago|yet|still|since|weeks?|days?|months?|nobody|no one)\b/, /\b(?:where|track|status|late|delay\w*|waiting|missing|received?)\b.*\b(?:order|deliver\w*|parcel|shipment|consignment|goods)\b/, /\border (?:number|no|status)\b/, /\b(?:deliver\w*|dispatch\w*|shipment|shipping|courier|waybill|consignment)\b/]],
  ['cdmo', [/\b(?:contract|toll|third.party) (?:manufactur\w*|packag\w*|packing)\b/, /\bcdmo\b|\bcmo\b/, /\b(?:my|our) (?:own )?(?:brand|formula\w*|product|molecule|recipe)\b/, /\b(?:private|white).label\b/, /\b(?:formulation|scale.?up|technology transfer|tech transfer|pilot batch|trial batch)\b/, /\b(?:manufacture|make|produce) (?:it |this |them )?for (?:us|me)\b/, /\b(?:manufactur\w*|make|making|produc(?:e|ing)|pack|packing)\b.*\b(?:for|under)\b.*\b(?:compan(?:y|ies)|business(?:es)?|brands?|clients?|customers?|third part(?:y|ies)|manufacturers?|others|someone else)\b/]],
  ['laboratory', [/\b(?:laborator\w+|lab)\b/, /\b(?:dissolution|stability|assay|analytical|analys[ie]s|quality control|qc|test method\w*|sample testing)\b/]],
  ['quality', [/\b(?:quality assurance|qa|sops?|gmp|audit\w*|deviation|capa|certificat\w*|batch records?|supplier (?:check|approval)\w*|quality)\b/]],
  ['facilities', [/\b(?:engineer\w*|maintenance|machine\w*|equipment|utilities|generator|hvac|boiler|spare parts?|construction|electrical|facilit(?:y|ies) (?:manage\w*|visit))\b/]],
  ['production', [/\b(?:production|tablet press|capacity|batch sizes?|filling line|blister|compression|granulat\w*)\b/]],
  ['catalogue', [/\b(?:catalogue|catalog|price\w*|pricing|cost|bei|quot\w+|discount\w*|tender\w*)\b/, /\b(?:buy|nunua|purchas\w*|order\w*|stock\w*|suppl(?:y|ies)|wholesale\w*|distribut\w*|reseller|bulk|sales|pharmac(?:y|ies)|chemist|county|ngo)\b/, /\b(?:tablets?|syrups?|medicines?|dawa)\b/]],
]

/** The department a question belongs to. */
export function topicOf(text) {
  const said = plain(text)
  let best = { code: DEFAULT_TOPIC, found: 0 }
  for (const [code, patterns] of TOPIC_WORDS) {
    const found = patterns.filter((pattern) => pattern.test(said)).length
    if (found > best.found) best = { code, found }
  }
  return best.code
}

// -------------------------------------------------------- answers with a rule

const SELF_HARM = /\b(?:suicid\w*|kill(?:ing)? my ?self|end my life|(?:want|going) to die|hurt(?:ing)? my ?self|self.harm)\b/
const URGENT = /\b(?:can't|cannot|can not|difficulty|trouble|struggling|hard to|not|stopped) breath|\boverdos|\b(?:took|taken|swallowed|drank|ate|given) (?:way )?(?:too many|too much|a whole|the whole|all the)|\b(?:unconscious|collapsed|passed out|seizure|convuls\w+|fitting|anaphyla\w+|chest pain|poisoned)\b|\bswollen (?:face|throat|tongue|lips)|\b(?:face|throat|tongue|lips) (?:is |are )?(?:swelling|swollen)/
const HARM = /\bside.?effects?\b|\badverse (?:event|reaction|effect|drug)|\b(?:allergic|bad|skin) reaction|\breact(?:ed|ing) (?:badly )?to\b|\b(?:rash|vomit\w*|hives|itching|swelling|dizz\w+|unwell|nause\w+|diarrh\w+|bleeding|sick|ill)\b.*\b(?:after|since|from|when)\b|\b(?:after|since) (?:i |he |she |they |my \w+ )?(?:took|taking|take|using|used|given|giving|drinking)\b|\bmade (?:me|him|her|them|my \w+) (?:feel |very |so )*(?:sick|ill|worse|dizzy|unwell|vomit)/
const PRODUCT_FAULT = /\b(?:fake|counterfeit|substandard|falsified)\b|\b(?:broken|leak\w*|discolou?r\w*|mould\w*|mold\w*|expired|crushed|smells?|smelly|contaminated|damaged|empty|wrong label\w*|strange|odd)\b.*\b(?:tablets?|syrups?|bottles?|packs?|medicines?|capsules?|seal\w*|blisters?|suspension|pills?|drugs?)\b|\b(?:tablets?|syrups?|bottles?|packs?|medicines?|capsules?|blisters?|suspension|pills?|drugs?)\b.*\b(?:broken|leak\w*|discolou?r\w*|mould\w*|mold\w*|expired|crushed|smells?|smelly|contaminated|damaged|wrong label\w*|changed colou?r|not work\w*|(?:does|did)(?:n't| not) work)\b/
const ADVICE = /\b(?:dosage|dose|doses|overdose|dosing)\b(?! forms?)|\bhow (?:many|much|often)\b.*\b(?:take|give|drink|swallow|per day|a day|daily)\b|\b(?:can|should|may|could|must) (?:i|we|my \w+|he|she|they|a child|children|babies) (?:still )?(?:take|give|mix|stop|drink|combine|swallow)\b(?! (?:a|an|the)? ?(?:tour|photo|look|sample|catalogue|copy|meeting|quote))|\bpregnan\w*|\bbreast.?feed\w*|\bfor my (?:child|baby|son|daughter|mother|father|wife|husband|pain|fever|cough|headache|stomach)\b|\bwhat (?:should|can|do) i take\b|\bwhich (?:medicine|tablet|syrup|drug|antibiotic)s? (?:is|should|can|for)\b|\b(?:i|he|she|my \w+) (?:have|has|am having|is having) (?:a |an |some )?(?:\w+ )?(?:fever|headache|pain|cough|cold|flu|malaria|infection|allerg\w+|rash|typhoid|diarrh\w+|ulcers?)\b|\b(?:prescribe|diagnos\w+|drug interaction|interact with|symptoms? of|cure for|treatment for|remedy)\b|\b(?:is|are) \w+ safe (?:for|with|in|during)\b|\bwith alcohol\b|\b(?:i am|i'm|he is|she is|my \w+ is) (?:very |so )?(?:sick|ill|unwell)\b/
const CERTIFICATES = /\b(?:are|is) (?:you|comet|your|the)\b.*\b(?:certif\w+|gmp|iso|licen[sc]\w*|accredit\w*|approved|registered|complian\w*|legal|legit\w*)\b|\b(?:do|does) (?:you|comet)\b.*\b(?:hold|have|got|comply)\b.*\b(?:certif\w+|gmp|iso|licen[sc]\w*|accredit\w*|approval|registration)\b|\byour (?:\w+ )?(?:gmp|iso|licen[sc]\w*|certificat\w*|accreditation|registration|ppb)\b|^\W*(?:gmp|iso|who)?\W*(?:certif\w+|licen[sc]\w*|accreditation)\W*$|\bcertificates? of (?:gmp|analysis|registration)\b/
// Nothing but a greeting: "Hello, do you make Pamol?" is a question.
const GREETING = /^\W*(?:(?:hi+|hello+|hey+|habari|jambo|hujambo|mambo|sasa|niaje|greetings|good (?:morning|afternoon|evening|day)|there|team|comet|everyone|dear|sir|madam|how are you|yako|zenu)\b\W*)+$/
const THANKS = /\b(?:thanks?|thank you|asante|shukran|cheers|appreciate it)\b/
const GOODBYE = /^\W*(?:bye|goodbye|kwaheri|see you|that's all|no,? that)\b/
// How the visitor is, in answer to the greeting. "I am sick" is ADVICE above.
const FINE = /^\W*(?:(?:i'?m|i am|am|we are|we're|feeling|doing|very|so|quite|pretty|just|all|really|fine|good|great|ok|okay|well|alright|wonderful|excellent|not bad|poa|nzuri|mzuri|salama|njema|sana|thanks?|thank you|asante|and you|how are you|you|today|too)\b\W*)+$/
// After an answer, a bare "ok" only means "I see".
const NOTED = /^\W*(?:ok|okay|alright|well|good|great|all|just|really|thanks?|thank you|\W)+$/
const FINE_WORD = /\b(?:fine|good|great|ok|okay|well|alright|wonderful|excellent|not bad|poa|nzuri|mzuri|salama|njema)\b/
const LOW = /^\W*(?:(?:i'?m|i am|am|feeling|doing|i feel)\W+)*(?:not (?:so |very |too |really |feeling |doing )*(?:well|good|great|fine|ok|okay)|bad|sad|tired|stressed|down|terrible|awful|low)\b(?:\W+(?:today|really|at all|thanks?|thank you))*\W*$/
const ROBOT = /\bare you (?:a |an |really )*(?:human|robot|bot|real|person|ai|machine|computer|automated)\b|\bwho (?:are you|am i (?:talking|chatting|speaking))\b|\bis this (?:a )?(?:bot|robot|human|real)/
const PERSON = /\b(?:human|real person|live (?:agent|chat|person)|customer (?:care|service|support)|representative|call me|call.?back)\b|\b(?:speak|talk|chat|connect\w*|contact|reach)\b.*\b(?:someone|somebody|person|agent|staff|team|you|department)\b/
const LEAVE_MESSAGE = /\b(?:send|leave|write|drop|submit)\b.*\b(?:message|email|e-mail|enquiry|inquiry|complaint|feedback)\b|\b(?:complain\w*|complaint|suggestion|recommendation|feedback)\b/
const HOURS = /\b(?:opening|working|business|office|service|operating) (?:hours|time\w*|days?)\b|\bwhat time\b|\bwhen (?:do|are|is|does)\b.*\b(?:open|clos\w*)\b|\bare you open\b|\bopen (?:on|today|now|tomorrow)\b|\b(?:saturdays?|sundays?|weekends?|public holidays?)\b/
const PLACE = /\bwhere\b.*\b(?:you|comet|located|based|find|office|plant|factory|company)\b|\bwapi\b|\b(?:location|located|address|directions|google maps?)\b/
const PHONE = /\b(?:phone|telephone|whatsapp|simu)\b|\b(?:your|contact|mobile|call\w*) numbers?\b|\bcan i call\b/
const EMAIL = /\be-?mail\b|\bbarua pepe\b/

// The same in Kiswahili, answered in Kiswahili.
const SW_SELF_HARM = /\b\w*jiua\b|\bnataka kufa\b|\b\w*jidhuru\b/
const SW_URGENT = /\b(?:siwezi|hawezi|nashindwa|anashindwa|shida ya) kupumua\b|\b(?:ni|a)mezimia\b|\bdegedege\b|\b(?:ni|a)me(?:meza|kunywa) (?:\w+ )?(?:vingi|nyingi|zote|vyote|sumu)\b/
const SW_SYMPTOM = '(?:kizunguzungu|\\w*tapika|vipele|upele|(?:ku|na|ana|nime|ame)hara|\\w*harisha|kichefuchefu|mzio|\\w*washwa|muwasho|\\w*vimba|uvimbe|(?:na|ana|nili|ali|nime|ame)umwa|\\w*(?:hisi|sikia) vibaya|mgonjwa)'
const SW_AFTER = '(?:baada|tangu|kutokana|imenifanya|imemfanya|ilinifanya|ilimfanya)'
const SW_HARM = new RegExp(`\\bmadhara\\b|\\b(?:ni|a|tu|wa)(?:me|li)pata mzio\\b|\\b${SW_SYMPTOM}\\b.*\\b${SW_AFTER}\\b|\\b${SW_AFTER}\\b.*\\b${SW_SYMPTOM}\\b`)
const SW_FAULT = /\b(?:dawa|vidonge|chupa|pakiti|syrup)\b.*\b(?:feki|bandia|\w+haribika|\w+pasuka|\w+vunjika|\w*expired?|\w+isha muda|inanuka|zinanuka)\b/
const SW_ADVICE = /\bdozi\b|\bkipimo\b|^(?!.*\b(?:pakiti|boksi|katoni)\b).*\bvidonge vingapi\b|\bmara ngapi\b|\b(?:m|wa)jamzito\b|\bujauzito\b|\b\w*nyonyesha\b|\b(?:naweza|anaweza|tunaweza|napaswa|anapaswa|nifae|niruhusiwe) (?:ku)?(?:meza|kunywa|nywa|tumia|changanya|mpa)\b|\b(?:naumwa|anaumwa|naugua|anaugua)\b|\b(?:nina|ana) (?:homa|maumivu|kikohozi|mafua|malaria|kizunguzungu|vipele)\b/
const SW_CERTIFICATES = /\b(?:mna|mnayo|mko|mmepata|ina|zina)\b.*\b(?:cheti|vyeti|leseni|kibali|idhini|gmp|iso)\b|\bmme(?:idhinishwa|thibitishwa|sajiliwa)\b/
const SW_HELLO = /\b(?:habari|jambo|hujambo|mambo|sasa|niaje)\b/
const SW_THANKS = /\b(?:asante|shukran)\b/

// Outside its work, and unhappy clients.
const NOT_WORK = /\b(?:jokes?|poem|riddle|horoscope|football|election|politic\w*|flirt|girlfriend|boyfriend|mzaha|kichekesho)\b/
const UNHAPPY = /\b(?:terrible|useless|horrible|awful|worst|pathetic|rubbish|nonsense|stupid|idiots?|incompetent|scam\w*|frustrat\w*|disappoint\w*|unacceptable|angry|fed up|unprofessional|rude|ignored|nobody (?:answers|replies)|no one (?:answers|replies)|(?:bad|poor) (?:service|experience)|huduma mbaya|mbaya sana|sijaridhika|nimekasirika)\b/

const REPORT_LINK = '/safety#report'

/** True for words that belong in a safety report and must not travel with an ordinary message. */
export function isSafetyMatter(text) {
  const said = plain(text)
  return [SELF_HARM, URGENT, HARM, PRODUCT_FAULT, SW_SELF_HARM, SW_URGENT, SW_HARM, SW_FAULT].some((pattern) => pattern.test(said))
}

/** The reply to how the visitor is ('well' or 'unwell'), with the menu of what the assistant can do. */
export function feelingReply(site, mood) {
  const { wellReply, unwellReply } = site.popups.greeting
  const well = mood === 'well'
  return {
    kind: 'feeling', text: well ? wellReply : unwellReply, links: well ? [] : link('Report a side effect', REPORT_LINK),
    topic: DEFAULT_TOPIC, offer: false, fixed: true, menu: well ? 'all' : 'gentle',
  }
}

const reportLinks = ({ safety }) => [{ label: 'Report it to us', to: REPORT_LINK }, ...link(safety.next.boardLink.label, safety.next.boardLink.to)]

/** The fixed reply when a language model finds that a question is about harm ('harm') or health advice ('health'). */
export function concernReply(site, concern) {
  const { chat } = site.popups
  const same = { topic: DEFAULT_TOPIC, offer: false, fixed: true }
  if (concern === 'harm') return { kind: 'safety', text: chat.safetyReply, links: reportLinks(site), ...same }
  return { kind: 'advice', text: chat.adviceReply, links: link('See our medicines', '/products'), ...same }
}

function ruled(site, question) {
  const said = plain(question)
  const { global, safety, popups } = site
  const chat = popups.chat
  const few = words(question).length
  const fixed = (kind, text, links = [], extra = {}) => ({ kind, text, links, topic: DEFAULT_TOPIC, offer: false, fixed: true, ...extra })
  const report = reportLinks(site)

  if (SELF_HARM.test(said)) {
    return fixed('urgent', 'I am sorry that things are this hard. Please get help from a person right now: call 999 or 112, go to the nearest hospital, or stay with someone you trust. I am an automated assistant, so I cannot give you the help you deserve.')
  }
  if (SW_SELF_HARM.test(said)) {
    return fixed('urgent', 'Pole sana kwa unayopitia. Tafadhali pata msaada wa mtu sasa hivi: piga simu 999 au 112, nenda hospitali iliyo karibu, au kaa na mtu unayemwamini. Mimi ni msaidizi wa kiotomatiki, kwa hivyo siwezi kukupa msaada unaostahili.')
  }
  if (SW_URGENT.test(said)) return fixed('urgent', 'Tafadhali pata matibabu kwanza. Nenda hospitali iliyo karibu au piga simu 999 au 112 sasa hivi. Unaweza kutuma ripoti baadaye.', [{ label: 'Medicine safety page', to: '/safety' }])
  if (URGENT.test(said)) return fixed('urgent', safety.contact.urgentBody, [{ label: 'Medicine safety page', to: '/safety' }])
  if (HARM.test(said)) return fixed('safety', chat.safetyReply, report)
  if (PRODUCT_FAULT.test(said)) return fixed('safety', `Please do not use it, and keep the pack. ${chat.safetyReply}`, report)

  if (SW_HARM.test(said) || SW_FAULT.test(said)) return fixed('safety', chat.safetyReplySw, report)

  const medicine = knowledge(site).passages.find((passage) => passage.medicine && words(passage.medicine).every((word) => words(question).includes(word)))
  if (ADVICE.test(said)) {
    return fixed('advice', join(chat.adviceReply, medicine && `\n\nFrom the pack: ${medicine.text}`), medicine?.links || link('See our medicines', '/products'))
  }
  if (SW_ADVICE.test(said)) return fixed('advice', chat.adviceReplySw, medicine?.links || link('See our medicines', '/products'))
  if (SW_CERTIFICATES.test(said)) return fixed('certificates', chat.certificatesReplySw, [], { topic: 'quality', offer: true })
  if (CERTIFICATES.test(said)) return fixed('certificates', chat.certificatesReply, [], { topic: 'quality', offer: true })

  if (ROBOT.test(said)) return fixed('robot', `I am ${chat.title}, an automated assistant. I answer from the information on this website, and I can pass your message to a person at ${global.brand}.`, [], { offer: true })
  if (UNHAPPY.test(said)) {
    return fixed('complaint', 'I am sorry that our service has not met your expectations. Please send us the details, with any order number, and I will pass them to the responsible department for a direct reply.', [], { topic: topicOf(question), offer: true })
  }
  if (NOT_WORK.test(said)) {
    return fixed('scope', `I can only assist with matters about ${global.brand}: our medicines, services, orders, consultations and people. How may I help you with one of these?`)
  }
  if (LOW.test(said)) return feelingReply(site, 'unwell')
  if (FINE.test(said) && FINE_WORD.test(said) && !NOTED.test(said)) return feelingReply(site, 'well')
  if (GREETING.test(said) && SW_HELLO.test(said)) return fixed('greeting', `Habari, na karibu ${global.brand}. Ninaweza kukueleza kuhusu dawa na huduma zetu, au kupeleka ujumbe wako kwa idara inayohusika. Naweza kukusaidia vipi?`)
  if (GREETING.test(said)) return fixed('greeting', chat.greeting)
  if (SW_THANKS.test(said) && few <= 3) return fixed('thanks', 'Karibu. Je, kuna jambo lingine ninaloweza kukusaidia?')
  if (NOTED.test(said) || (THANKS.test(said) && few <= 3)) return fixed('thanks', 'You are welcome. Is there anything else I can help you with?')
  if (GOODBYE.test(said)) return fixed('goodbye', 'Thank you for contacting us. Have a good day.')
  return null
}

/** Phone, hours, address and "I want a person": short facts that must be exact. */
function practical(site, question) {
  const said = plain(question)
  const { global } = site
  const topic = topicOf(question)
  const tel = `tel:${global.phone.replace(/[^\d+]/g, '')}`
  const reply = (kind, text, links, offer = false) => ({ kind, text, links, topic, offer })
  if (HOURS.test(said) && global.hours) return reply('hours', `We are open ${global.hours}.`, link('Contact page', '/contact'))
  if (LEAVE_MESSAGE.test(said)) return reply('message', 'Certainly. Please write your message here, and I will send it to the responsible person.', [], true)
  if (PERSON.test(said)) return reply('person', `You can call us on ${global.phone}${global.hours ? ` (${global.hours})` : ''}, or leave a message here, and I will send it to the responsible person.`, link('Call us', tel), true)
  if (PLACE.test(said)) return reply('place', join('You will find us at', `${global.address}.`, global.poBox && `Our post address is ${global.poBox}.`, 'Please call or write before you travel.'), link('Contact page', '/contact'))
  if (PHONE.test(said)) return reply('phone', `Our number is ${global.phone}${global.whatsapp ? `, and we are on WhatsApp at ${global.whatsapp}` : ''}.`, link('Call us', tel))
  if (EMAIL.test(said)) return reply('email', `Our email address is ${global.email}. You can also write your message here, and I will send it to the responsible person.`, link('Send an email', `mailto:${global.email}`), true)
  return null
}

/** "Do you make …?": the medicine with that name, substance or use, or the list of what we make. */
function ranged(site, question) {
  const wanted = words(question).filter((word) => !MAKING.has(word)).join(' ')
  const range = knowledge(site).passages.find((passage) => passage.range)
  const found = wanted && search(site, wanted, 20).find((passage) => passage.medicine && passage.score >= SURE)
  const { text, links } = found || range || { text: site.popups.chat.unsureReply, links: [] }
  const missing = wanted && !found && range
  return { kind: 'answer', text: missing ? `I do not see that on our website. ${text}` : text, links, topic: 'catalogue', offer: Boolean(missing || !range) }
}

const MAKING = new Set(['make', 'medicine', 'sell', 'stock', 'supply', 'kind', 'type', 'range'])
const SURE = 0.5
const PRICE = /\bhow much\b(?!.*\b(?:consultation|session|booking)\b)/
const DO_YOU_MAKE = /\b(?:do|can|did) (?:you|comet) (?:\w+ )?(?:make|sell|stock|manufacture|produce|supply)\b/
const FOLLOW_UP = /\b(?:it|its|that|this|them|they|those|these|one)\b|^\W*(?:and|what about|how about)\b/

/**
 * The reply to the last question. `earlier` holds the visitor's previous
 * questions, so that "how is it stored?" can refer to the medicine before.
 * Returns { kind, text, links, topic, offer, fixed }. `offer` means that
 * sending a message to the department in `topic` would help.
 */
export function answer(site, question, earlier = []) {
  const rule = ruled(site, question)
  if (rule) return rule

  const before = earlier.filter((text) => !isSafetyMatter(text)).at(-1)
  const [person] = search(site, question, 3).filter((passage) => passage.person && words(passage.person).some((word) => word !== 'dr' && words(question).includes(word)))
  const fact = person ? null : practical(site, question)
  if (fact) return fact

  // "How much is Pamol?" is about the price, not about Pamol.
  const priced = !person && (PRICE.test(plain(question)) || words(question).includes('price'))
    && knowledge(site).passages.find((passage) => passage.own && passage.head.has('price'))
  // "Do you make tablets for other companies?" is about contract manufacturing, not our own range.
  const made = !person && !priced && /\b(?:make|manufacture|produce|pack)\b/.test(plain(question)) && topicOf(question) === 'cdmo'
    && knowledge(site).passages.find((passage) => passage.own && passage.topic === 'cdmo')
  const sure = priced || made
  let [best] = person ? [person] : sure ? [{ ...sure, score: 1 }] : search(site, question, 1)
  if (before && words(question).length <= 4 && FOLLOW_UP.test(plain(question)) && !(best?.score >= 0.9)) {
    const [together] = search(site, `${before} ${question}`, 1)
    if (together?.score >= SURE) best = together
  }
  if (!person && !priced && !(best?.own && best.score >= SURE) && DO_YOU_MAKE.test(plain(question)) && topicOf(question) !== 'cdmo') return ranged(site, question)
  if (person || best?.score >= SURE) {
    const topic = best.topic || topicOf(`${question} ${best.title}`)
    return { kind: 'answer', text: best.text, links: best.links, topic, offer: Boolean(best.own && best.topic) }
  }
  return { kind: 'unsure', text: site.popups.chat.unsureReply, links: [], topic: topicOf(question), offer: true }
}

// ------------------------------------------------------------ passing it on

/**
 * The message for the department: what the visitor wrote in the form, then
 * their questions in the chat. Anything about harm or a faulty medicine stays
 * out, because only the medicine safety team may receive that.
 */
export function chatMessage(message, questions) {
  const asked = questions.filter((text) => !isSafetyMatter(text) && text.trim() !== message.trim())
  const text = message.trim()
  if (!asked.length) return text.slice(0, MAX_MESSAGE)
  const head = '\n\nAsked in the website chat before this message:'
  let tail = ''
  // The newest questions matter most when there is no room for all.
  for (const item of [...asked].reverse()) {
    const line = `\n- ${item.replace(/\s+/g, ' ').trim()}`
    if (text.length + head.length + tail.length + line.length > MAX_MESSAGE) break
    tail = line + tail
  }
  return tail ? text + head + tail : text.slice(0, MAX_MESSAGE)
}
