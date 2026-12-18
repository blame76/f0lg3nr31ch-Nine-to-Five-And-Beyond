// Illustrative sensitivity model for WHITE TRASH & WHITEPAPERS.
// Not empirical data. No external dependencies or model/API calls.
import { pathToFileURL } from 'node:url';

export const demand = 4800;
export const hoursPerEmployee = 120;
export const monthlyPersonnelCost = 6000;
export const workingDaysPerMonth = 20;
export const plannedPrice = 80;
export const baselinePrice = 100;
export const committedAiCost = 20000;

export function scenario({ label, employees, productivity, price, aiCost, normalDays = 0, normalProductivity = productivity }) {
  if (!Number.isInteger(employees) || employees < 1 ||
      !Number.isFinite(productivity) || productivity < 0 ||
      !Number.isFinite(normalProductivity) || normalProductivity < 0 ||
      !Number.isFinite(price) || price < 0 ||
      !Number.isFinite(aiCost) || aiCost < 0 ||
      !Number.isInteger(normalDays) || normalDays < 0 || normalDays > workingDaysPerMonth) {
    throw new RangeError('Invalid scenario assumptions');
  }
  const capacity = Math.floor(employees * hoursPerEmployee *
    (normalDays * normalProductivity + (workingDaysPerMonth - normalDays) * productivity) / workingDaysPerMonth);
  const completed = Math.min(demand, capacity);
  const revenuePotential = completed * price;
  const personnel = employees * monthlyPersonnelCost;
  return { label, employees, productivity, price, aiCost, normalDays, normalProductivity,
    capacity, completed, backlog: demand - completed, fulfillment: completed / demand,
    revenuePotential, personnel, directBalance: revenuePotential - personnel - aiCost };
}

export const scenarios = [
  { label: 'Vor Transformation', employees: 40, productivity: 1, price: baselinePrice, aiCost: 0 },
  { label: 'Normalbetrieb', employees: 20, productivity: 2, price: plannedPrice, aiCost: committedAiCost },
  { label: 'Alternatives Modell, ganzer Monat', employees: 20, productivity: 1.5, price: plannedPrice, aiCost: committedAiCost },
  { label: 'Ohne KI, ganzer Monat', employees: 20, productivity: 1, price: plannedPrice, aiCost: committedAiCost },
  { label: '7 Arbeitstage ohne KI', employees: 20, productivity: 1, price: plannedPrice, aiCost: committedAiCost, normalDays: 13, normalProductivity: 2 },
];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify({ demand, hoursPerEmployee, monthlyPersonnelCost, workingDaysPerMonth,
    results: scenarios.map(scenario) }, null, 2));
}
