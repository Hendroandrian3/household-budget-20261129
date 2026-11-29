// Hearth & Ledger — the router and the wiring. One job: read the hash,
// render the matching view, mark the nav, and wire every control the
// view just drew (add / delete / filter / budget / bill / goal / reset).
// All figures live in data.js and are saved back through it.

import { loadState, saveState, resetState } from './data.js';
import {
  renderBills,
  renderBudgets,
  renderDashboard,
  renderGoals,
  renderReport,
  renderTransactions,
} from './views.js';

const ROUTES = {
  '': renderDashboard,
  'transactions': renderTransactions,
  'budgets': renderBudgets,
  'bills': renderBills,
  'goals': renderGoals,
  'report': renderReport,
};

let state = loadState();
const app = document.getElementById('app');

function route() {
  const name = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  const render = ROUTES[name] || renderDashboard;
  app.innerHTML = render(state);
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === (ROUTES[name] ? name : ''));
  });
  wireControls();
  window.scrollTo(0, 0);
  window.__hearthReady = true;
}

function rerender() {
  saveState(state);
  route();
}

function note(form, text) {
  const el = form.querySelector('[data-form-note]');
  if (el) el.textContent = text;
}

function wireControls() {
  // Add income / expense, on the dashboard and the transactions page.
  app.querySelectorAll('[data-add-form]').forEach((form) => {
    const kind = form.querySelector('[name="kind"]');
    const catField = form.querySelector('.cat-field');
    const syncKind = () => { catField.style.display = kind.value === 'income' ? 'none' : ''; };
    kind.addEventListener('change', syncKind);
    syncKind();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get('amount'));
      const noteText = String(data.get('note') || '').trim();
      const date = String(data.get('date') || '2026-11-29');
      if (!noteText || !(amount > 0)) {
        note(form, 'Add a note and an amount over $0.');
        return;
      }
      const id = 'u' + Date.now().toString(36);
      if (data.get('kind') === 'income') {
        state.income.push({ id, date, source: noteText, amount });
        note(form, `${noteText} — income added.`);
      } else {
        state.expenses.push({ id, date, category: String(data.get('category')), note: noteText, amount });
        note(form, `${noteText} — expense added.`);
      }
      rerender();
    });
  });

  // Filter the ledger.
  const filterForm = app.querySelector('[data-filter-form]');
  if (filterForm) {
    const applyFilter = () => {
      const data = new FormData(filterForm);
      const cat = String(data.get('category') || '');
      const q = String(data.get('q') || '').trim().toLowerCase();
      let shown = 0;
      app.querySelectorAll('[data-ledger] li').forEach((li) => {
        const ok = (!cat || li.dataset.cat === cat) && (!q || li.dataset.note.includes(q));
        li.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      const count = app.querySelector('[data-ledger-count]');
      if (count) count.textContent = `${shown} entries shown.`;
    };
    filterForm.addEventListener('submit', (event) => { event.preventDefault(); applyFilter(); });
    filterForm.addEventListener('input', applyFilter);
    const clear = app.querySelector('[data-clear-filter]');
    if (clear) clear.addEventListener('click', () => { filterForm.reset(); applyFilter(); });
  }

  // Delete a ledger entry.
  app.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.delete;
      if (btn.dataset.kind === 'income') {
        state.income = state.income.filter((i) => i.id !== id);
      } else {
        state.expenses = state.expenses.filter((e) => e.id !== id);
      }
      rerender();
    });
  });

  // Change a monthly budget limit.
  const budgetForm = app.querySelector('[data-budget-form]');
  if (budgetForm) {
    budgetForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(budgetForm);
      const limit = Number(data.get('limit'));
      const category = String(data.get('category'));
      if (!(limit >= 0)) {
        note(budgetForm, 'The limit needs to be $0 or more.');
        return;
      }
      state.budgets[category] = limit;
      note(budgetForm, `${category} limit saved at $${limit}.`);
      rerender();
    });
  }

  // Mark a bill paid / unpaid.
  app.querySelectorAll('[data-bill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === btn.dataset.bill);
      if (bill) bill.paid = btn.dataset.paid === 'true';
      rerender();
    });
  });

  // Add savings to a goal.
  app.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Number(data.get('amount'));
      const goal = state.goals.find((g) => g.id === form.dataset.goalForm);
      if (!goal || !(amount > 0)) return;
      goal.saved = Math.min(goal.target, goal.saved + amount);
      rerender();
    });
  });
}

// Reset the demo figures, from the footer.
const resetBtn = document.getElementById('reset-demo');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    state = resetState();
    rerender();
  });
}

window.addEventListener('hashchange', route);
route();
