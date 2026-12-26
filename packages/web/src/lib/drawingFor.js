// Which drawing goes with words that the website editor can change. A drawing is only ever chosen
// for something the words say, so a new step or service without a match simply has none.

const STEPS = [
  [/granul|mix|blend/i, 'granulator'],
  [/dry/i, 'dryer'],
  [/compress|press/i, 'compress'],
  [/label|cod(e|ing)/i, 'label'],
  [/fill|liquid|syrup|bottl/i, 'fill'],
  [/pack|blister/i, 'blister'],
  [/test|laborator/i, 'paddle'],
  [/store|warehouse|dispatch/i, 'cartons'],
]

/** The drawing of a step in the plant, by its name. */
export const stepDrawing = (title = '') => STEPS.find(([words]) => words.test(title))?.[1]

const SERVICES = {
  flask: 'granulator', // Contract manufacturing
  file: 'record', // Dossiers and registration
  shield: 'titration', // Batch testing
  microscope: 'dissolution', // Formulation
  grad: 'schedule', // Training
  package: 'blister', // Medicines and supply
  trend: 'cartons', // Medicines that reach further
}

/** The drawing of a service, by the short name saved with it. */
export const serviceDrawing = (icon) => SERVICES[icon]
