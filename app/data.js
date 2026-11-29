// Hearth & Ledger — the household's figures.
// One job: hold the seed month, and load / save the household's own copy
// in this browser's local storage (falling back to memory when storage
// is unavailable, e.g. a hosted page that blocks it).

export const MONTH_LABEL = 'November 2026';
export const HOUSEHOLD = 'The Rivera household';
export const CURRENCY = 'USD';

export const CATEGORIES = [
  'Housing',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining Out',
  'Kids & School',
  'Health',
  'Fun & Leisure',
  'Clothing',
  'Savings',
];

const STORAGE_KEY = 'hearth-ledger-v1';

function seedState() {
  return {
    month: MONTH_LABEL,
    income: [
      { id: 'i1', date: '2026-11-01', source: 'Mara — salary (school district)', amount: 3420 },
      { id: 'i2', date: '2026-11-01', source: 'Dev — salary (warehouse, 1st half)', amount: 1980 },
      { id: 'i3', date: '2026-11-15', source: 'Dev — salary (warehouse, 2nd half)', amount: 1980 },
      { id: 'i4', date: '2026-11-08', source: 'Dev — weekend delivery shifts', amount: 310 },
      { id: 'i5', date: '2026-11-20', source: 'Sold the old stroller', amount: 85 },
    ],
    expenses: [
      { id: 'e1', date: '2026-11-01', category: 'Housing', note: 'Rent — Maple St apartment', amount: 1450 },
      { id: 'e2', date: '2026-11-02', category: 'Groceries', note: 'Weekly shop — GreenMart', amount: 186.40 },
      { id: 'e3', date: '2026-11-03', category: 'Transport', note: 'Bus passes — Mara + Dev', amount: 96 },
      { id: 'e4', date: '2026-11-04', category: 'Utilities', note: 'Electric — City Power', amount: 112.75 },
      { id: 'e5', date: '2026-11-05', category: 'Kids & School', note: 'After-school club — Leo (Nov)', amount: 140 },
      { id: 'e6', date: '2026-11-06', category: 'Dining Out', note: 'Pizza night — Fridays', amount: 38.50 },
      { id: 'e7', date: '2026-11-07', category: 'Groceries', note: 'Weekly shop — GreenMart', amount: 172.90 },
      { id: 'e8', date: '2026-11-09', category: 'Health', note: 'Pharmacy — Leo inhaler refill', amount: 24.60 },
      { id: 'e9', date: '2026-11-10', category: 'Transport', note: 'Fuel — family car', amount: 52.30 },
      { id: 'e10', date: '2026-11-11', category: 'Fun & Leisure', note: 'Cinema — family Saturday', amount: 46 },
      { id: 'e11', date: '2026-11-12', category: 'Groceries', note: 'Weekly shop — GreenMart', amount: 198.25 },
      { id: 'e12', date: '2026-11-13', category: 'Utilities', note: 'Internet + mobile — Nov', amount: 89 },
      { id: 'e13', date: '2026-11-14', category: 'Clothing', note: 'Winter coats — Leo + Ana', amount: 132 },
      { id: 'e14', date: '2026-11-15', category: 'Dining Out', note: 'Lunch out — Mara birthday', amount: 64.80 },
      { id: 'e15', date: '2026-11-16', category: 'Groceries', note: 'Weekly shop — GreenMart', amount: 164.55 },
      { id: 'e16', date: '2026-11-18', category: 'Kids & School', note: 'School trip — Ana (museum)', amount: 35 },
      { id: 'e17', date: '2026-11-19', category: 'Transport', note: 'Fuel — family car', amount: 48.90 },
      { id: 'e18', date: '2026-11-20', category: 'Health', note: 'Dentist check — Ana', amount: 55 },
      { id: 'e19', date: '2026-11-21', category: 'Groceries', note: 'Weekly shop + Thanksgiving prep', amount: 214.30 },
      { id: 'e20', date: '2026-11-22', category: 'Fun & Leisure', note: 'Board game + books', amount: 29.99 },
      { id: 'e21', date: '2026-11-23', category: 'Utilities', note: 'Water — City Water', amount: 61.40 },
      { id: 'e22', date: '2026-11-24', category: 'Dining Out', note: 'Takeaway — busy Tuesday', amount: 42.75 },
      { id: 'e23', date: '2026-11-25', category: 'Groceries', note: 'Thanksgiving groceries', amount: 96.80 },
      { id: 'e24', date: '2026-11-26', category: 'Transport', note: 'Fuel — family car', amount: 44.10 },
      { id: 'e25', date: '2026-11-27', category: 'Kids & School', note: 'Ana piano lessons — Nov', amount: 90 },
      { id: 'e26', date: '2026-11-28', category: 'Savings', note: 'Moved to emergency fund', amount: 400 },
    ],
    budgets: {
      'Housing': 1450,
      'Groceries': 950,
      'Utilities': 280,
      'Transport': 260,
      'Dining Out': 180,
      'Kids & School': 320,
      'Health': 120,
      'Fun & Leisure': 120,
      'Clothing': 150,
      'Savings': 400,
    },
    bills: [
      { id: 'b1', name: 'Rent — Maple St apartment', amount: 1450, due: '2026-11-01', paid: true, repeats: 'Monthly' },
      { id: 'b2', name: 'Electric — City Power', amount: 112.75, due: '2026-11-04', paid: true, repeats: 'Monthly' },
      { id: 'b3', name: 'Internet + mobile', amount: 89, due: '2026-11-13', paid: true, repeats: 'Monthly' },
      { id: 'b4', name: 'Water — City Water', amount: 61.40, due: '2026-11-23', paid: true, repeats: 'Monthly' },
      { id: 'b5', name: 'Car insurance', amount: 118, due: '2026-11-28', paid: true, repeats: 'Monthly' },
      { id: 'b6', name: 'After-school club — Leo', amount: 140, due: '2026-11-05', paid: true, repeats: 'Monthly' },
      { id: 'b7', name: 'Piano lessons — Ana', amount: 90, due: '2026-11-27', paid: true, repeats: 'Monthly' },
      { id: 'b8', name: 'Rent — December', amount: 1450, due: '2026-12-01', paid: false, repeats: 'Monthly' },
      { id: 'b9', name: 'Electric — City Power', amount: 115, due: '2026-12-04', paid: false, repeats: 'Monthly' },
      { id: 'b10', name: 'Internet + mobile', amount: 89, due: '2026-12-13', paid: false, repeats: 'Monthly' },
    ],
    goals: [
      { id: 'g1', name: 'Emergency fund — 3 months of rent', target: 4350, saved: 2180, note: '$400 a month, on track for March' },
      { id: 'g2', name: 'Summer trip — coast cabin', target: 1200, saved: 640, note: '$80 a month; book by May' },
      { id: 'g3', name: 'New washing machine', target: 550, saved: 410, note: 'Almost there — old one leaks' },
      { id: 'g4', name: 'Leo’s bike fund', target: 220, saved: 95, note: 'Birthday in February' },
    ],
    // Past months, for the report's six-month chart (income vs spending).
    history: [
      { month: 'Jun 2026', income: 7210, spent: 4980 },
      { month: 'Jul 2026', income: 7480, spent: 5310 },
      { month: 'Aug 2026', income: 7340, spent: 5620 },
      { month: 'Sep 2026', income: 7560, spent: 4890 },
      { month: 'Oct 2026', income: 7690, spent: 5140 },
      { month: 'Nov 2026', income: 7775, spent: 4086.29 },
    ],
  };
}

let memoryFallback = null;

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.expenses) && Array.isArray(parsed.income)) return parsed;
    }
  } catch {
    // Storage blocked: fall through to the in-memory copy.
  }
  if (!memoryFallback) memoryFallback = seedState();
  return memoryFallback;
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    memoryFallback = state;
  }
}

export function resetState() {
  const fresh = seedState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    memoryFallback = fresh;
  }
  return fresh;
}

export function totalIncome(state) {
  return state.income.reduce((sum, item) => sum + item.amount, 0);
}

export function totalSpent(state) {
  return state.expenses.reduce((sum, item) => sum + item.amount, 0);
}

export function spentByCategory(state) {
  const totals = {};
  for (const category of CATEGORIES) totals[category] = 0;
  for (const item of state.expenses) {
    if (totals[item.category] === undefined) totals[item.category] = 0;
    totals[item.category] += item.amount;
  }
  return totals;
}

export function upcomingBills(state) {
  return state.bills.filter((bill) => !bill.paid).sort((a, b) => a.due.localeCompare(b.due));
}
