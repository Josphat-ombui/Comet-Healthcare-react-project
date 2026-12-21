// Supporting editorial content for the existing pages: real product packs and
// a photo tour of the Machakos plant. The server CMS seeds these branches (see
// packages/api/lib/content.js), so Content Studio overrides win on the live
// site and pages fall back to this copy when the API is unavailable.
//
// Captions describe only what is visible in Comet's own photographs, and the
// product details are transcribed from the printed packs.

import { gallery } from './media.js'

const photo = (id) => gallery(`DSC_${id}.jpg`)

export const PRODUCT_RANGE = {
  eyebrow: 'From our range',
  title: 'Medicines made by Comet',
  lead: 'A selection of the tablets and oral liquids we manufacture in Machakos for pharmacies, clinics and hospitals.',
  note: 'Details are taken from the printed pack. Always read the label and follow the advice of a doctor or pharmacist.',
  items: [
    { name: 'Pamol', generic: 'Paracetamol tablets 500 mg', use: 'Relieves pain and fever', form: 'Tablets', pack: '10 × 10 tablets', storage: 'Store in a dry place below 30°C, away from light', image: photo('2897'), alt: 'Pamol paracetamol 500 mg tablets, 10 by 10 pack' },
    { name: 'Zorafen-200', generic: 'Ibuprofen tablets BP 200 mg', use: 'Relieves pain, fever and inflammation', form: 'Coated tablets', pack: '10 × 10 tablets', storage: 'Store below 30°C, away from light', image: photo('2923'), alt: 'Zorafen-200 ibuprofen 200 mg tablets, 10 by 10 pack' },
    { name: 'Rizexin', generic: 'Cetirizine hydrochloride 5 mg / 5 ml', use: 'Relieves allergic symptoms, urticaria, sneezing, runny nose and hay fever', form: 'Oral solution', pack: '60 ml', storage: 'Store below 30°C, away from light', image: photo('2885'), alt: 'Rizexin cetirizine hydrochloride oral solution, 60 ml pack' },
    { name: 'Toramin', generic: 'Chlorpheniramine maleate BP 2 mg / 5 ml', use: 'Antihistamine syrup', form: 'Syrup', pack: '60 ml', storage: 'Shake well before use', image: photo('2888'), alt: 'Toramin chlorpheniramine maleate syrup, 60 ml pack' },
    { name: 'Comtrim', generic: 'Trimethoprim 40 mg + sulphamethoxazole 200 mg / 5 ml', use: 'Paediatric antibacterial, used as prescribed', form: 'Oral suspension', pack: '50 ml', storage: 'Store in a dry place below 30°C', image: photo('2901'), alt: 'Comtrim paediatric co-trimoxazole oral suspension, 50 ml pack' },
  ],
}

export const HOME_PLANT = {
  eyebrow: 'Made in Machakos',
  title: 'See where your medicines are made',
  body: 'Granulation, tablet compression, liquid filling, laboratory testing, packing and storage all happen at our plant off Mombasa Road. The specialists you speak to work on the same site.',
  image: photo('3138'),
  alt: 'Production corridor with sealed doors on both sides',
  link: { label: 'Take a look inside', to: '/about#plant' },
}

export const PLANT_TOUR = {
  eyebrow: 'Inside the plant',
  title: 'A look around our Machakos site',
  lead: 'The rooms, equipment and people behind our medicines.',
  items: [
    { image: photo('0481'), alt: 'Main entrance of the Comet Healthcare building', title: 'Main entrance', desc: 'Production, laboratories, stores and offices share one site.' },
    { image: photo('3138'), alt: 'Production corridor with sealed doors on both sides', title: 'Production corridor', desc: 'Separate rooms keep each manufacturing step apart from the next.' },
    { image: photo('3117'), alt: 'Bottles moving along the liquid filling and capping line', title: 'Liquid filling line', desc: 'Bottles are filled and capped on a continuous line.' },
    { image: photo('3014'), alt: 'Analyst working beside laboratory instruments', title: 'Quality control laboratory', desc: 'Analysts test and record results before a batch can move on.' },
    { image: photo('3456'), alt: 'Engineers inspecting the electrical control panels', title: 'Engineering', desc: 'Our engineers look after the power and utilities that production relies on.' },
    { image: photo('3261'), alt: 'Warehouse team checking palletised cartons', title: 'Warehouse', desc: 'Finished cartons are palletised, checked and prepared for dispatch.' },
  ],
}

export const PRODUCTION_ROUTE = {
  eyebrow: 'How we manufacture',
  title: 'From powder to finished pack',
  lead: 'The equipment and people behind our contract manufacturing work, in the order a product meets them.',
  items: [
    { image: photo('3480'), alt: 'Operators at the top of a rapid mixer granulator', title: 'Mix and granulate', desc: 'Active ingredient and excipients are blended in a rapid mixer granulator to give an even, workable mix.' },
    { image: photo('3477'), alt: 'Stainless steel fluid bed dryer', title: 'Dry', desc: 'A fluid bed dryer brings the granules down to the right moisture level for compression.' },
    { image: photo('3135'), alt: 'Operator adjusting a tablet press', title: 'Compress', desc: 'Granules are pressed into tablets while operators check and adjust the settings.' },
    { image: photo('3119'), alt: 'Capping station on the liquid line, seen from the filling room', title: 'Fill liquids', desc: 'Syrups, solutions and suspensions run on their own line for filling and capping.' },
    { image: photo('3086'), alt: 'Operators placing bottles on the labelling line', title: 'Label and code', desc: 'Bottles are labelled and coded so that a pack can be traced to its batch.' },
    { image: photo('3177'), alt: 'Packing team filling cartons by hand', title: 'Pack', desc: 'The packing team fills, inspects and closes cartons before they go to the warehouse.' },
  ],
}

export const LAB_JOURNEY = {
  eyebrow: 'In the laboratory',
  title: 'How we check a batch',
  lead: 'Quality control follows a product from the production floor to the shelf.',
  items: [
    { image: photo('3159'), alt: 'Two analysts carrying out in-process checks beside production', title: 'In-process checks', desc: 'Samples are checked close to the line, so a problem can be corrected while the batch is still running.' },
    { image: photo('3011'), alt: 'Tablet dissolution testers in the laboratory', title: 'Dissolution testing', desc: 'Dissolution testers show how a tablet releases its medicine over time.' },
    { image: photo('3006'), alt: 'Analyst loading samples into a stability chamber', title: 'Stability studies', desc: 'Samples are held at controlled temperature and humidity to support shelf life.' },
    { image: photo('3434'), alt: 'Analyst working at a clean bench', title: 'Clean-bench work', desc: 'Sensitive samples are handled in filtered air to protect them from contamination.' },
    { image: photo('2993'), alt: 'Analysts reviewing results on screen', title: 'Review the data', desc: 'Analysts read, compare and record the results from each instrument.' },
    { image: photo('3021'), alt: 'Quality team working through batch documents', title: 'Document and decide', desc: 'Records are brought together and reviewed before a release decision is made.' },
  ],
}

export const TEAM_FLOOR = {
  eyebrow: 'Across the site',
  title: 'The teams behind every batch',
  lead: 'Our department heads lead people in the laboratory, on the line, in engineering and in the warehouse.',
  items: [
    { image: photo('2991'), alt: 'Quality control analysts gathered around a workstation', title: 'Quality control', desc: 'Test raw materials, in-process samples and finished products.' },
    { image: photo('3148'), alt: 'Two operators running a packaging machine', title: 'Production', desc: 'Run and monitor the equipment that turns formulations into medicines.' },
    { image: photo('3163'), alt: 'Packing team seated around a long table of cartons', title: 'Packing', desc: 'Inspect, count and carton finished products.' },
    { image: photo('3453'), alt: 'Engineer working at an electrical control panel', title: 'Engineering', desc: 'Keep equipment, power and utilities running safely.' },
    { image: photo('3259'), alt: 'Warehouse operator beside stacked cartons', title: 'Warehouse', desc: 'Store, pick and dispatch orders accurately.' },
    { image: photo('3227'), alt: 'Office colleague working at a desk', title: 'Customer and office support', desc: 'Handle enquiries, orders and paperwork.' },
  ],
}

export const TEAM_LEADERSHIP = {
  eyebrow: 'Leadership',
  title: 'One table, every discipline',
  body: 'Quality, production, sales, projects and warehousing are represented when decisions are made. That keeps plans realistic, and it means your question reaches the person responsible for the answer.',
  image: photo('3360'),
  alt: 'Comet Healthcare managers meeting around the boardroom table',
  link: { label: 'Speak to a specialist', to: '/experts' },
}

export const CULTURE_DAY = {
  eyebrow: 'A day at Comet',
  title: 'What our culture looks like at work',
  lead: 'Quality habits are built in ordinary moments, from the morning briefing to the last carton.',
  items: [
    { image: photo('2978'), alt: 'Team briefing around a meeting table', title: 'Start with a briefing', desc: 'Teams share plans, questions and concerns before work begins.' },
    { image: photo('2989'), alt: 'Colleagues learning together at a laboratory workstation', title: 'Learn from each other', desc: 'Analysts work through results together at the screen.' },
    { image: photo('3165'), alt: 'Packing colleagues working side by side', title: 'Finish as a team', desc: 'Careful, steady work at the packing table completes the batch.' },
  ],
}

export const MISSION_PROMISE = {
  eyebrow: 'On the wall, and in the work',
  title: 'To provide high quality and cost-effective pharmaceuticals to meet global health challenges',
  body: 'This is the mission printed on the banner in our offices, and it is the standard our teams are asked to work to every day.',
  image: photo('3324'),
  alt: 'Comet Healthcare leaders standing beside the company mission banner',
  link: { label: 'See how we test our medicines', to: '/science' },
}

export const PURPOSE_JOURNEY = {
  eyebrow: 'Reaching people',
  title: 'From our floor to your shelf',
  lead: 'Access depends on the steps after manufacturing as much as on the medicine itself.',
  items: [
    { image: photo('3177'), alt: 'Packing team preparing medicine cartons', title: 'Packed with care', desc: 'The packing team fills, inspects and closes each carton.' },
    { image: photo('3259'), alt: 'Warehouse operator checking stacked cartons', title: 'Stored and dispatched', desc: 'The warehouse protects stock and prepares orders for distributors and facilities.' },
    { image: photo('3231'), alt: 'Colleague handling customer paperwork at a desk', title: 'Supported afterwards', desc: 'Our office team answers questions about orders, documents and products.' },
  ],
}

export const CONSULTATION = {
  eyebrow: 'What to expect',
  title: 'A practical conversation with the right person',
  body: 'Tell us about your product, its stage and your target market. You will speak with a specialist who does this work at our plant.',
  points: [
    'A focused 30-minute conversation about your question',
    'Straight answers based on Kenyan manufacturing and regulatory practice',
    'A short written summary with suggested next steps',
  ],
  image: photo('2980'),
  alt: 'Comet Healthcare specialists in discussion around a meeting table',
  link: { label: 'Book a consultation', to: '/book' },
}

export const VISIT = {
  eyebrow: 'Find us',
  title: 'Visit the plant in Machakos',
  body: 'Our offices, laboratories and production share one site off Mombasa Road. Please call or write before you travel so the right person is available to meet you.',
  image: photo('3205'),
  alt: 'Path across the lawn to the Comet Healthcare building',
}

export const ENQUIRY_GUIDE = {
  eyebrow: 'Get a faster answer',
  title: 'What to include in your message',
  items: [
    { icon: 'package', title: 'Ordering products', desc: 'The product names, pack sizes and quantities you need, and where they should be delivered.' },
    { icon: 'flask', title: 'Contract manufacturing', desc: 'The dosage form, strength, expected volumes and the stage your product has reached.' },
    { icon: 'file', title: 'Registration and quality', desc: 'The product, your target country and any deadline or query you are working to.' },
  ],
}

// Service cards keep their CMS copy; photos are matched by the service icon.
export const SERVICE_PHOTOS = {
  flask: { image: photo('3480'), alt: 'Rapid mixer granulator in the production area' },
  file: { image: photo('3021'), alt: 'Team preparing product documents' },
  shield: { image: photo('3014'), alt: 'Analyst working in the quality control laboratory' },
  microscope: { image: photo('3013'), alt: 'Scientists recording laboratory results' },
  grad: { image: photo('2982'), alt: 'Colleagues taking part in a training session' },
  package: { image: photo('3163'), alt: 'Packing team preparing product cartons' },
  trend: { image: photo('3261'), alt: 'Cartons being prepared for distribution' },
}

// Accurate captions for the product-page gallery.
export const PRODUCT_GALLERY = [
  ['2897', 'Pamol paracetamol 500 mg tablets'],
  ['2923', 'Zorafen-200 ibuprofen tablets'],
  ['2885', 'Rizexin cetirizine oral solution'],
  ['2888', 'Toramin chlorpheniramine syrup'],
  ['2901', 'Comtrim paediatric suspension'],
  ['3480', 'Rapid mixer granulator'],
  ['3477', 'Fluid bed dryer'],
  ['3126', 'Tablet press'],
  ['3135', 'Setting up the tablet press'],
  ['3147', 'Packaging machine'],
  ['3148', 'Operators at the packaging machine'],
  ['3117', 'Liquid filling and capping line'],
  ['3119', 'Capping station'],
  ['3086', 'Labelling line'],
  ['3177', 'Packing cartons by hand'],
  ['3165', 'Packing table'],
  ['2989', 'Quality control team'],
  ['3000', 'Dissolution testing'],
  ['3004', 'Preparing a laboratory test'],
  ['3011', 'Dissolution testers'],
  ['3006', 'Stability chamber'],
  ['3009', 'Stability storage'],
  ['3014', 'Laboratory analysis'],
  ['3159', 'In-process checks'],
  ['3434', 'Clean-bench work'],
  ['3138', 'Production corridor'],
  ['3259', 'Finished goods in the warehouse'],
  ['3261', 'Preparing orders for dispatch'],
  ['3456', 'Engineering and utilities'],
  ['0481', 'The Comet Healthcare plant'],
].map(([id, alt]) => ({ image: photo(id), alt }))

// Full-width slides for the home hero. Each has 640/1080/1600px derivatives.
export const HERO_SLIDES = [
  { image: photo('3117'), alt: 'Liquid filling and capping line at Comet Healthcare', position: 'center 55%' },
  { image: photo('3205'), alt: 'The Comet Healthcare plant in Machakos', position: 'center 45%' },
  { image: photo('3135'), alt: 'Operator adjusting a tablet press', position: 'center 40%' },
  { image: photo('2989'), alt: 'Quality control team in the Comet Healthcare laboratory', position: 'center 35%' },
  { image: photo('3480'), alt: 'Operators working at a rapid mixer granulator', position: 'center 35%' },
  { image: photo('3000'), alt: 'Analysts running dissolution tests', position: 'center 30%' },
  { image: photo('3177'), alt: 'Packing team preparing medicine cartons', position: 'center 40%' },
  { image: photo('3261'), alt: 'Warehouse team preparing orders for dispatch', position: 'center 45%' },
]
