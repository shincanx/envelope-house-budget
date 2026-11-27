// Envelope House — seed data for the Novak household, November 2026.
// All money figures are US dollars. Envelope "spent" is always computed from
// the transaction list, so the dashboard, envelopes and reports can never
// disagree with the ledger.

const SEED = {
  household: {
    name: 'The Novak Family',
    members: [
      { name: 'Petra', role: 'Mum · teacher', income: 3900, color: '#1e5c3f' },
      { name: 'Jonas', role: 'Dad · electrician', income: 2950, color: '#c96f3f' },
      { name: 'Mia', role: '9 · saver-in-training', income: 0, color: '#d9a441' },
      { name: 'Leo', role: '5 · coin-jar keeper', income: 0, color: '#5b7fa6' }
    ],
    month: 'November 2026',
    income: 6850,
    currency: '$'
  },

  // Monthly envelopes. "planned" is the budget; "spent" is derived.
  envelopes: [
    { id: 'housing',   name: 'Housing',       planned: 1850, icon: '⌂', color: '#1e5c3f', note: 'Rent + building fees' },
    { id: 'groceries', name: 'Groceries',     planned: 780,  icon: '◍', color: '#4d8a5f', note: 'FreshMart & GreenGrocer' },
    { id: 'transport', name: 'Transport',     planned: 420,  icon: '➤', color: '#5b7fa6', note: 'Metro passes, fuel, parking' },
    { id: 'utilities', name: 'Utilities',     planned: 310,  icon: '◐', color: '#7a6aa8', note: 'Power, water, gas, net, phone' },
    { id: 'dining',    name: 'Dining out',    planned: 260,  icon: '✦', color: '#c96f3f', note: 'One treat meal a week' },
    { id: 'kids',      name: 'Kids & school', planned: 340,  icon: '✎', color: '#d9a441', note: 'Lunches, ballet, swim, books' },
    { id: 'fun',       name: 'Fun & treats',  planned: 180,  icon: '♪', color: '#b65c7a', note: 'Cinema, games, books' },
    { id: 'clothing',  name: 'Clothing',      planned: 150,  icon: '✂', color: '#8a7a5c', note: 'Seasonal, mostly the kids' },
    { id: 'health',    name: 'Health',        planned: 220,  icon: '+', color: '#3f8a7a', note: 'Pharmacy, dentist, vitamins' },
    { id: 'subs',      name: 'Subscriptions', planned: 96,   icon: '↻', color: '#6a6a6a', note: 'Streaming, music, cloud, apps' },
    { id: 'misc',      name: 'Household & misc', planned: 200, icon: '✚', color: '#9a8a6a', note: 'Cleaning, repairs, gifts' },
    { id: 'savings',   name: 'Savings first', planned: 2044, icon: '★', color: '#1e5c3f', note: 'Moved out on payday, untouched' }
  ],

  // Every transaction of November so far (1–27 Nov). Envelope totals are
  // computed from these, so the ledger is the single source of truth.
  transactions: [
    { d: 1,  env: 'housing',   desc: 'November rent — Maple Court 4B', amt: 1850.00 },
    { d: 1,  env: 'savings',   desc: 'Auto-transfer to savings', amt: 2044.00 },
    { d: 1,  env: 'transport', desc: 'Metro monthly pass — Petra', amt: 62.00 },
    { d: 1,  env: 'transport', desc: 'Metro monthly pass — Jonas', amt: 62.00 },
    { d: 1,  env: 'subs',      desc: 'StreamFlix', amt: 15.49 },
    { d: 1,  env: 'subs',      desc: 'MusicBox', amt: 9.99 },
    { d: 2,  env: 'groceries', desc: 'FreshMart — weekly shop', amt: 86.40 },
    { d: 2,  env: 'kids',      desc: 'School lunch top-up — Mia & Leo', amt: 45.00 },
    { d: 3,  env: 'utilities', desc: 'Electric bill — October usage', amt: 96.40 },
    { d: 3,  env: 'subs',      desc: 'Cloud storage 200 GB', amt: 6.99 },
    { d: 4,  env: 'transport', desc: 'Fuel — Shell North', amt: 48.30 },
    { d: 4,  env: 'misc',      desc: 'Cleaning supplies', amt: 28.75 },
    { d: 5,  env: 'groceries', desc: 'GreenGrocer — fruit & veg', amt: 64.20 },
    { d: 5,  env: 'kids',      desc: 'Ballet term — Mia', amt: 60.00 },
    { d: 5,  env: 'subs',      desc: 'NewsDaily subscription', amt: 12.00 },
    { d: 6,  env: 'utilities', desc: 'Water bill', amt: 42.10 },
    { d: 6,  env: 'health',    desc: 'Pharmacy — cough syrup & plasters', amt: 38.40 },
    { d: 7,  env: 'dining',    desc: 'Trattoria Romano — family dinner', amt: 58.40 },
    { d: 8,  env: 'groceries', desc: 'FreshMart — weekly shop', amt: 92.15 },
    { d: 8,  env: 'fun',       desc: 'Cinema — Saturday matinee ×4', amt: 34.00 },
    { d: 8,  env: 'subs',      desc: 'FitTrack — fitness app', amt: 12.99 },
    { d: 9,  env: 'transport', desc: 'Fuel — Shell North', amt: 52.10 },
    { d: 9,  env: 'kids',      desc: 'Swimming lessons — Leo', amt: 48.00 },
    { d: 9,  env: 'misc',      desc: 'Light bulbs & toolbox bits', amt: 34.20 },
    { d: 10, env: 'utilities', desc: 'Internet — fibre 500', amt: 59.99 },
    { d: 10, env: 'clothing',  desc: 'Winter jacket — Jonas', amt: 64.00 },
    { d: 11, env: 'groceries', desc: 'Corner Market — top-up shop', amt: 41.80 },
    { d: 11, env: 'health',    desc: 'Dentist check-up copay — Mia', amt: 65.00 },
    { d: 12, env: 'utilities', desc: 'Gas bill', amt: 48.41 },
    { d: 12, env: 'fun',       desc: 'Board game — “Ticket to Ride”', amt: 28.50 },
    { d: 12, env: 'transport', desc: 'City parking — hospital visit', amt: 18.00 },
    { d: 12, env: 'subs',      desc: 'GamePass', amt: 14.99 },
    { d: 13, env: 'dining',    desc: 'Sushi night — takeaway', amt: 46.25 },
    { d: 13, env: 'misc',      desc: 'Birthday gift — Aunt Rosa', amt: 45.00 },
    { d: 14, env: 'groceries', desc: 'GreenGrocer — fruit & veg', amt: 78.90 },
    { d: 14, env: 'kids',      desc: 'School books & supplies', amt: 52.20 },
    { d: 15, env: 'utilities', desc: 'Family mobile plan', amt: 40.00 },
    { d: 15, env: 'dining',    desc: 'Pizza night — Friday treat', amt: 32.10 },
    { d: 15, env: 'transport', desc: 'Fuel — Shell North', amt: 46.75 },
    { d: 15, env: 'subs',      desc: 'KidsLearn — learning app', amt: 11.99 },
    { d: 16, env: 'fun',       desc: 'Mini golf — Sunday outing', amt: 42.00 },
    { d: 17, env: 'groceries', desc: 'FreshMart — weekly shop', amt: 88.35 },
    { d: 18, env: 'kids',      desc: 'School trip — Mia (museum)', amt: 38.00 },
    { d: 18, env: 'subs',      desc: 'PhotoVault backup', amt: 11.56 },
    { d: 19, env: 'transport', desc: 'Ride share — late shift home', amt: 22.40 },
    { d: 19, env: 'clothing',  desc: 'Winter boots — Mia', amt: 22.00 },
    { d: 20, env: 'groceries', desc: 'Corner Market — top-up shop', amt: 52.60 },
    { d: 20, env: 'health',    desc: 'Vitamins & supplements', amt: 24.60 },
    { d: 21, env: 'dining',    desc: 'Café brunch — Saturday', amt: 41.50 },
    { d: 21, env: 'misc',      desc: 'Draught excluder & tape', amt: 26.35 },
    { d: 22, env: 'transport', desc: 'Fuel — Shell North', amt: 51.60 },
    { d: 22, env: 'fun',       desc: 'Novel — Petra (bookshop)', amt: 28.00 },
    { d: 23, env: 'groceries', desc: 'GreenGrocer — fruit & veg', amt: 71.25 },
    { d: 23, env: 'kids',      desc: 'Craft kit — rainy-day box', amt: 28.00 },
    { d: 24, env: 'dining',    desc: 'Burger joint — Leo’s pick', amt: 36.50 },
    { d: 24, env: 'health',    desc: 'Eye drops & plasters', amt: 17.00 },
    { d: 25, env: 'transport', desc: 'City parking — school fair', amt: 25.00 },
    { d: 25, env: 'fun',       desc: 'Card game — family night', amt: 10.00 },
    { d: 26, env: 'groceries', desc: 'FreshMart — Thanksgiving prep', amt: 36.75 },
    { d: 26, env: 'kids',      desc: 'Piano book — Mia', amt: 25.00 },
    { d: 26, env: 'misc',      desc: 'Laundry service', amt: 30.00 }
  ],

  // Recurring bills. "paid" flips when the household marks one paid.
  bills: [
    { name: 'Rent — Maple Court 4B', amt: 1850.00, due: 1,  paid: true,  cat: 'Housing' },
    { name: 'Electric — City Power', amt: 96.40,  due: 5,  paid: true,  cat: 'Utilities' },
    { name: 'Water — City Water',    amt: 42.10,  due: 8,  paid: true,  cat: 'Utilities' },
    { name: 'Internet — fibre 500',  amt: 59.99,  due: 10, paid: true,  cat: 'Utilities' },
    { name: 'Gas — NorthGas',        amt: 48.41,  due: 12, paid: true,  cat: 'Utilities' },
    { name: 'Family mobile plan',    amt: 40.00,  due: 15, paid: true,  cat: 'Utilities' },
    { name: 'Car insurance',         amt: 128.00, due: 18, paid: false, cat: 'Insurance' },
    { name: 'Home insurance',        amt: 86.00,  due: 20, paid: false, cat: 'Insurance' },
    { name: 'Gym — Riverside Fit',   amt: 35.00,  due: 22, paid: false, cat: 'Health' },
    { name: 'Piano lessons — Mia',   amt: 60.00,  due: 25, paid: false, cat: 'Kids' },
    { name: 'Ballet term — Mia',     amt: 60.00,  due: 28, paid: false, cat: 'Kids' }
  ],

  // Subscriptions with the audit's verdict. Two are flagged as waste.
  subscriptions: [
    { name: 'StreamFlix',      amt: 15.49, cycle: 'monthly', use: 'Watched 9× this month',  verdict: 'keep' },
    { name: 'MusicBox',        amt: 9.99,  cycle: 'monthly', use: 'Daily — both parents',   verdict: 'keep' },
    { name: 'Cloud storage',   amt: 6.99,  cycle: 'monthly', use: 'Family photos backed up', verdict: 'keep' },
    { name: 'NewsDaily',       amt: 12.00, cycle: 'monthly', use: 'Read every morning',     verdict: 'keep' },
    { name: 'FitTrack',        amt: 12.99, cycle: 'monthly', use: 'Not opened since 3 Sep',  verdict: 'waste' },
    { name: 'GamePass',        amt: 14.99, cycle: 'monthly', use: 'Jonas plays most weekends', verdict: 'keep' },
    { name: 'KidsLearn',       amt: 11.99, cycle: 'monthly', use: 'Mia finishes 3 lessons/wk', verdict: 'keep' },
    { name: 'PhotoVault',      amt: 11.56, cycle: 'monthly', use: 'Duplicates Cloud storage', verdict: 'waste' }
  ],

  // Savings goals + the family savings race (November contributions).
  goals: [
    { id: 'emergency', name: 'Emergency fund', saved: 9000, target: 12000, note: '3 months of essentials — nearly there' },
    { id: 'holiday',   name: 'Lake Bled holiday', saved: 1850, target: 3200, note: 'July 2027 · cabin by the lake' },
    { id: 'christmas', name: 'Christmas fund', saved: 640, target: 800, note: 'Presents for 9 people, wrapped by 20 Dec' },
    { id: 'bikes',     name: 'New bikes — Mia & Leo', saved: 420, target: 900, note: 'Spring, when the snow melts' }
  ],
  race: [
    { name: 'Petra', contributed: 820, color: '#1e5c3f' },
    { name: 'Jonas', contributed: 764, color: '#c96f3f' },
    { name: 'Mia',   contributed: 38,  color: '#d9a441' },
    { name: 'Leo',   contributed: 22,  color: '#5b7fa6' }
  ],
  streakWeeks: 11,

  // Twelve months of history for the reports page (Dec 2025 – Nov 2026).
  history: [
    { m: 'Dec 25', income: 6850, spent: 5920 }, { m: 'Jan 26', income: 6850, spent: 6105 },
    { m: 'Feb 26', income: 6850, spent: 5780 }, { m: 'Mar 26', income: 6850, spent: 6340 },
    { m: 'Apr 26', income: 6850, spent: 6010 }, { m: 'May 26', income: 6850, spent: 5890 },
    { m: 'Jun 26', income: 6850, spent: 6230 }, { m: 'Jul 26', income: 6850, spent: 5980 },
    { m: 'Aug 26', income: 6850, spent: 6150 }, { m: 'Sep 26', income: 6850, spent: 5900 },
    { m: 'Oct 26', income: 6850, spent: 6050 }, { m: 'Nov 26', income: 6850, spent: 6326 }
  ],

  tips: [
    'Groceries are pacing $167 under budget — that covers the Christmas fund gap twice over.',
    'FitTrack ($12.99) hasn’t been opened since 3 September. Cancelling it and PhotoVault frees $24.55 a month — $294.60 a year.',
    'The savings streak is 11 weeks old. One more week beats the family record of 12.',
    'Dining out is $45 under budget with 3 days left — a takeaway Friday still fits.'
  ]
};

// ---- state: seed data, then localStorage wins on later visits ----
const KEY = 'envelope-house-v1';
function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && Array.isArray(s.transactions) && Array.isArray(s.bills)) return s;
    }
  } catch (e) { /* fresh start on bad storage */ }
  return JSON.parse(JSON.stringify(SEED));
}
function saveState(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
}
let STATE = loadState();
function resetState() {
  STATE = JSON.parse(JSON.stringify(SEED));
  saveState(STATE);
}
