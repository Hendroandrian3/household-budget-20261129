// Hearth & Ledger — the pages. One job each: turn the household's state
// into the HTML of one view, with real figures and working controls.
// Every view is plain HTML; main.js wires the buttons after render.

import { CATEGORIES, MONTH_LABEL, HOUSEHOLD, spentByCategory, totalIncome, totalSpent, upcomingBills } from './data.js';
import { escapeHtml, money, moneyShort, percent, shortDate } from './format.js';

const CATEGORY_COLORS = {
  'Housing': '#7c5a2e',
  'Groceries': '#2e7d4f',
  'Utilities': '#2b6cb0',
  'Transport': '#6b46c1',
  'Dining Out': '#c05621',
  'Kids & School': '#b83280',
  'Health': '#2c7a7b',
  'Fun & Leisure': '#975a16',
  'Clothing': '#4a5568',
  'Savings': '#276749',
};

function barRow(label, spent, limit) {
  const pct = limit ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const over = limit && spent > limit;
  const left = limit ? limit - spent : 0;
  return `<li class="bar-row">
    <div class="bar-label"><span>${escapeHtml(label)}</span><span><strong>${money(spent)}</strong> of ${money(limit)}</span></div>
    <div class="bar-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${pct}%;background:${CATEGORY_COLORS[label] || '#2e7d4f'}"></div></div>
    <div class="bar-note">${over ? `Over by ${money(-left)} — trim next week.` : `${money(left)} left · ${pct}% used`}</div>
  </li>`;
}

function addTransactionForm(state, compact) {
  const options = CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  return `<section class="card form-card">
    <h2>${compact ? 'Add an expense' : 'Add income or an expense'}</h2>
    <form class="add-form" data-add-form>
      <label>What <input type="text" name="note" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart"></label>
      <label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00"></label>
      <label>Type
        <select name="kind">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </label>
      <label class="cat-field">Category
        <select name="category">${options}</select>
      </label>
      <label>Date <input type="date" name="date" value="2026-11-29" required></label>
      <button type="submit" class="btn">Add to the ledger</button>
      <p class="form-note" data-form-note role="status"></p>
    </form>
  </section>`;
}

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = income - spent;
  const rate = percent(left, income);
  const byCat = spentByCategory(state);
  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const recent = [...state.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  const upcoming = upcomingBills(state).slice(0, 3);
  const budgetTotal = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const budgetSpent = Object.entries(state.budgets).reduce((s, [c, l]) => s + Math.min(byCat[c] || 0, l), 0);

  return `
  <section class="hero">
    <p class="eyebrow">${escapeHtml(HOUSEHOLD)} · ${escapeHtml(MONTH_LABEL)}</p>
    <h1>November is ${money(left)} ahead.</h1>
    <p class="lede">Income ${money(income)}, spending ${money(spent)} — a ${rate}% savings rate with one day of the month left. Rent is paid, the Thanksgiving shop is done, and the emergency fund just passed the halfway mark.</p>
    <p class="hero-links"><a class="btn" href="#/transactions">See every transaction</a> <a class="btn ghost" href="#/report">Monthly report</a></p>
  </section>

  <section class="stat-grid" aria-label="Month at a glance">
    <div class="stat"><span class="stat-label">Income</span><span class="stat-value">${money(income)}</span><span class="stat-note">5 paydays &amp; sales</span></div>
    <div class="stat"><span class="stat-label">Spent</span><span class="stat-value">${money(spent)}</span><span class="stat-note">${state.expenses.length} expenses logged</span></div>
    <div class="stat good"><span class="stat-label">Left over</span><span class="stat-value">${money(left)}</span><span class="stat-note">${rate}% saved this month</span></div>
    <div class="stat"><span class="stat-label">Budget used</span><span class="stat-value">${percent(budgetSpent, budgetTotal)}%</span><span class="stat-note">${money(budgetSpent)} of ${money(budgetTotal)} budgeted</span></div>
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Where the money went</h2>
      <ul class="bar-list">
        ${topCats.map(([cat, amount]) => barRow(cat, amount, state.budgets[cat] || 0)).join('')}
      </ul>
      <p><a href="#/budgets">All ten category budgets →</a></p>
    </section>

    <section class="card">
      <h2>Latest spending</h2>
      <ul class="tx-list">
        ${recent.map((t) => `<li><span class="tx-date">${shortDate(t.date)}</span><span class="tx-note">${escapeHtml(t.note)}</span><span class="tx-cat">${escapeHtml(t.category)}</span><span class="tx-amount">−${money(t.amount)}</span></li>`).join('')}
      </ul>
      <p><a href="#/transactions">Full ledger (${state.expenses.length + state.income.length} entries) →</a></p>
    </section>
  </div>

  <div class="two-col">
    ${addTransactionForm(state, true)}
    <section class="card">
      <h2>Coming up</h2>
      <ul class="bill-list">
        ${upcoming.map((b) => `<li><span><strong>${escapeHtml(b.name)}</strong><br><span class="muted">due ${shortDate(b.due)} · ${escapeHtml(b.repeats)}</span></span><span class="tx-amount">${money(b.amount)}</span></li>`).join('')}
      </ul>
      <p>Next bill: December rent, ${money(1450)}, due Dec 1. <a href="#/bills">All bills →</a></p>
      <h2 class="subhead">Savings goals</h2>
      <ul class="bar-list">
        ${state.goals.slice(0, 2).map((g) => barRow(g.name, g.saved, g.target)).join('')}
      </ul>
      <p><a href="#/goals">All four goals →</a></p>
    </section>
  </div>`;
}

export function renderTransactions(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const all = [
    ...state.income.map((i) => ({ ...i, kind: 'income', category: 'Income', note: i.source })),
    ...state.expenses,
  ].sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
  return `
  <section class="pagehead">
    <h1>Transactions</h1>
    <p class="lede">Every dollar in and out for ${escapeHtml(MONTH_LABEL)} — ${all.length} entries. Income ${money(income)} · spending ${money(spent)} · net ${money(income - spent)}.</p>
  </section>
  <div class="two-col">
    ${addTransactionForm(state, false)}
    <section class="card">
      <h2>Filter the ledger</h2>
      <form class="filter-form" data-filter-form>
        <label>Category
          <select name="category">
            <option value="">All categories</option>
            ${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}
            <option value="Income">Income</option>
          </select>
        </label>
        <label>Search <input type="search" name="q" placeholder="e.g. GreenMart"></label>
        <button type="submit" class="btn">Filter</button>
        <button type="button" class="btn ghost" data-clear-filter>Show all</button>
      </form>
      <p class="muted">Filtering happens on this page — the ledger below updates at once. Deleting an entry removes it from your saved figures.</p>
    </section>
  </div>
  <section class="card">
    <h2>Ledger — newest first</h2>
    <ul class="tx-list full" data-ledger>
      ${all.map((t) => `<li data-cat="${escapeHtml(t.category)}" data-note="${escapeHtml(t.note.toLowerCase())}">
        <span class="tx-date">${shortDate(t.date)}</span>
        <span class="tx-note">${escapeHtml(t.note)}</span>
        <span class="tx-cat">${escapeHtml(t.category)}</span>
        <span class="tx-amount ${t.kind === 'income' ? 'in' : ''}">${t.kind === 'income' ? '+' : '−'}${money(t.amount)}</span>
        <button type="button" class="mini-btn" data-delete="${escapeHtml(t.id)}" data-kind="${t.kind}">Delete</button>
      </li>`).join('')}
    </ul>
    <p class="muted" data-ledger-count>${all.length} entries shown.</p>
  </section>`;
}

export function renderBudgets(state) {
  const byCat = spentByCategory(state);
  const totalLimit = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpentCat = Object.keys(state.budgets).reduce((s, c) => s + (byCat[c] || 0), 0);
  const overCats = Object.entries(state.budgets).filter(([c, l]) => (byCat[c] || 0) > l);
  return `
  <section class="pagehead">
    <h1>Budgets</h1>
    <p class="lede">Ten envelopes for November. ${money(totalSpentCat)} spent of ${money(totalLimit)} budgeted — ${overCats.length === 0 ? 'no category over its limit.' : `${overCats.length} categor${overCats.length === 1 ? 'y' : 'ies'} over: ${overCats.map(([c]) => escapeHtml(c)).join(', ')}.`} Change any limit with the form below; it saves at once.</p>
  </section>
  <section class="card">
    <h2>Category budgets — ${escapeHtml(MONTH_LABEL)}</h2>
    <ul class="bar-list">
      ${CATEGORIES.map((c) => barRow(c, byCat[c] || 0, state.budgets[c] || 0)).join('')}
    </ul>
  </section>
  <section class="card">
    <h2>Change a monthly limit</h2>
    <form class="budget-form" data-budget-form>
      <label>Category
        <select name="category">${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('')}</select>
      </label>
      <label>New monthly limit ($) <input type="number" name="limit" required min="0" step="1" value="950"></label>
      <button type="submit" class="btn">Save limit</button>
      <p class="form-note" data-form-note role="status"></p>
    </form>
    <h2 class="subhead">How the envelopes work</h2>
    <p>Each category gets one envelope a month. Groceries is the big one at ${money(state.budgets['Groceries'])} — five weekly shops plus Thanksgiving. Housing is fixed at ${money(state.budgets['Housing'])}. When an envelope hits 100%, the bar turns red and the note says by how much; the fix is to move money from an envelope with room left, not to pretend the spending did not happen.</p>
  </section>`;
}

export function renderBills(state) {
  const upcoming = upcomingBills(state);
  const paid = state.bills.filter((b) => b.paid);
  const dueSoon = upcoming.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const billRow = (b) => `<li>
    <span><strong>${escapeHtml(b.name)}</strong><br><span class="muted">due ${shortDate(b.due)} · ${escapeHtml(b.repeats)} · ${money(b.amount)}</span></span>
    ${b.paid
      ? `<span class="paid-tag">Paid ✓</span><button type="button" class="mini-btn" data-bill="${escapeHtml(b.id)}" data-paid="false">Mark unpaid</button>`
      : `<button type="button" class="btn small" data-bill="${escapeHtml(b.id)}" data-paid="true">Mark paid</button>`}
  </li>`;
  return `
  <section class="pagehead">
    <h1>Bills</h1>
    <p class="lede">Recurring bills, in due-date order. ${money(paidTotal)} already paid for November; ${money(dueSoon)} still to come (${upcoming.length} bills). Nothing here is a surprise — every bill repeats monthly.</p>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Still to pay (${upcoming.length})</h2>
      <ul class="bill-list">${upcoming.map(billRow).join('') || '<li>Nothing outstanding — every bill is paid.</li>'}</ul>
    </section>
    <section class="card">
      <h2>Paid in November (${paid.length})</h2>
      <ul class="bill-list">${paid.map(billRow).join('')}</ul>
    </section>
  </div>
  <section class="card">
    <h2>Never miss rent again</h2>
    <p>Rent (${money(1450)}) lands on the 1st, before either salary clears on the 15th — so November's rent was paid from October's leftover. The rule that keeps this household calm: the 1st-of-month bills are covered by the previous month's leftover, never by money that has not arrived yet.</p>
  </section>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="pagehead">
    <h1>Savings goals</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals — ${percent(totalSaved, totalTarget)}% of the way there. Add money to a goal and the bar moves at once.</p>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => `
    <article class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="goal-amounts"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${percent(g.saved, g.target)}%</p>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, percent(g.saved, g.target))}%;background:#276749"></div></div>
      <p>${escapeHtml(g.note)}</p>
      <p class="muted">${money(g.target - g.saved)} to go.</p>
      <form class="goal-form" data-goal-form="${escapeHtml(g.id)}">
        <label>Add to this goal ($) <input type="number" name="amount" required min="1" step="1" value="25"></label>
        <button type="submit" class="btn small">Add savings</button>
      </form>
    </article>`).join('')}
  </section>
  <section class="card">
    <h2>How the goals get funded</h2>
    <p>Every month, ${money(400)} goes to the emergency fund the day Dev's second salary lands, ${money(80)} to the summer trip, and whatever is left after the envelopes close goes to the washing machine. The bike fund grows from Leo's chores and birthday money — small, steady, and his own.</p>
  </section>`;
}

export function renderReport(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const byCat = spentByCategory(state);
  const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxHist = Math.max(...state.history.map((h) => Math.max(h.income, h.spent)));
  const avgSpent = state.history.reduce((s, h) => s + h.spent, 0) / state.history.length;
  const bestMonth = [...state.history].sort((a, b) => (b.income - b.spent) - (a.income - a.spent))[0];
  return `
  <section class="pagehead">
    <h1>Monthly report — ${escapeHtml(MONTH_LABEL)}</h1>
    <p class="lede">The whole month on one page: ${money(income)} in, ${money(spent)} out, ${money(income - spent)} kept. November's spending is ${money(avgSpent - spent)} below the six-month average of ${money(avgSpent)} — the best saving month since June was ${escapeHtml(bestMonth.month)} (${money(bestMonth.income - bestMonth.spent)} kept).</p>
  </section>
  <section class="card">
    <h2>Income vs spending — last six months</h2>
    <div class="chart" role="img" aria-label="Bar chart: income versus spending, June to November 2026. November income 7,775 dollars, spending 4,086 dollars.">
      ${state.history.map((h) => `
      <div class="chart-col">
        <div class="chart-bars">
          <div class="chart-bar in" style="height:${Math.round((h.income / maxHist) * 100)}%" title="Income ${money(h.income)}"></div>
          <div class="chart-bar out" style="height:${Math.round((h.spent / maxHist) * 100)}%" title="Spent ${money(h.spent)}"></div>
        </div>
        <span class="chart-label">${escapeHtml(h.month)}</span>
        <span class="chart-values">${moneyShort(h.income)} / ${moneyShort(h.spent)}</span>
      </div>`).join('')}
    </div>
    <p class="muted"><span class="swatch in"></span> Income &nbsp; <span class="swatch out"></span> Spending</p>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Top spending — November</h2>
      <ul class="bar-list">
        ${topCats.map(([cat, amount]) => barRow(cat, amount, state.budgets[cat] || 0)).join('')}
      </ul>
      <p>Housing is ${percent(byCat['Housing'] || 0, spent)}% of all spending; groceries ${percent(byCat['Groceries'] || 0, spent)}%. The two together are ${percent((byCat['Housing'] || 0) + (byCat['Groceries'] || 0), spent)}% of the month.</p>
    </section>
    <section class="card">
      <h2>What November teaches</h2>
      <ol class="tips">
        <li><strong>Thanksgiving cost ${money(311.10)} in groceries</strong> (Nov 21 + Nov 25 shops) — budget ${money(350)} for it next year, not the usual ${money(175)} weekly shop.</li>
        <li><strong>Dining out stayed under budget</strong> at ${money(byCat['Dining Out'] || 0)} of ${money(state.budgets['Dining Out'])} — the pizza-night rule (one takeaway a week, max) is working.</li>
        <li><strong>Transport is creeping up:</strong> three fuel stops totalling ${money((byCat['Transport'] || 0) - 96)} plus ${money(96)} in bus passes. One car-free weekend a month would save about ${money(45)}.</li>
        <li><strong>The emergency fund is the win:</strong> ${money(2180)} of ${money(4350)} — halfway, two months ahead of plan. Keep the ${money(400)} transfer automatic.</li>
      </ol>
      <p><a href="#/budgets">Adjust December's budgets →</a></p>
    </section>
  </div>`;
}
