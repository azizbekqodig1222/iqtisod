// ==========================================
// FINANCE PRO — Core Application Logic (UZS)
// ==========================================

const STORAGE_KEYS = {
  TRANSACTIONS: 'finance_pro_transactions_v1',
  BUDGETS: 'finance_pro_budgets_v1',
  THEME: 'finance_pro_theme_v1'
};

const CATEGORIES = {
  income: [
    { name: 'Salary', icon: '💼' },
    { name: 'Freelance & Consulting', icon: '💻' },
    { name: 'Business Revenue', icon: '🏢' },
    { name: 'Dividends & Deposits', icon: '📈' },
    { name: 'Other Income', icon: '✨' }
  ],
  expense: [
    { name: 'Housing & Rent', icon: '🏠' },
    { name: 'Food & Groceries', icon: '🛒' },
    { name: 'Dining & Coffee', icon: '🍽️' },
    { name: 'Transport & Fuel', icon: '⛽' },
    { name: 'Utilities & Telecom', icon: '⚡' },
    { name: 'Healthcare', icon: '🩺' },
    { name: 'Shopping & Tech', icon: '🛍️' },
    { name: 'Entertainment', icon: '🎬' }
  ]
};

const DEFAULT_BUDGETS = {
  'Housing & Rent': 5000000,
  'Food & Groceries': 3000000,
  'Dining & Coffee': 1500000,
  'Transport & Fuel': 1200000,
  'Utilities & Telecom': 800000,
  'Healthcare': 1000000,
  'Shopping & Tech': 2000000,
  'Entertainment': 1000000
};

const DEMO_TRANSACTIONS = [
  { id: 'tx-1', title: 'Lead Software Engineer Salary', amount: 24500000, type: 'income', category: 'Salary', date: '2026-12-01', note: 'Monthly net payroll deposit' },
  { id: 'tx-2', title: 'Tashkent City Apartment Rent', amount: 6500000, type: 'expense', category: 'Housing & Rent', date: '2026-12-02', note: 'December lease payment' },
  { id: 'tx-3', title: 'Korzinka Weekly Groceries', amount: 1180000, type: 'expense', category: 'Food & Groceries', date: '2026-12-04', note: 'Fresh produce & household essentials' },
  { id: 'tx-4', title: 'UI/UX Architecture Audit', amount: 5200000, type: 'income', category: 'Freelance & Consulting', date: '2026-12-06', note: 'Client milestone payout' },
  { id: 'tx-5', title: 'Uzum Tezkor & Dinner', amount: 420000, type: 'expense', category: 'Dining & Coffee', date: '2026-12-07', note: 'Weekend dinner with friends' },
  { id: 'tx-6', title: 'AI-95 Fuel & Yandex Go', amount: 680000, type: 'expense', category: 'Transport & Fuel', date: '2026-12-09', note: 'Full tank + airport rides' },
  { id: 'tx-7', title: 'Fiber Internet & Ucell', amount: 340000, type: 'expense', category: 'Utilities & Telecom', date: '2026-12-10', note: 'Monthly connectivity bundle' },
  { id: 'tx-8', title: 'November Salary', amount: 24500000, type: 'income', category: 'Salary', date: '2026-11-01', note: 'November payroll' },
  { id: 'tx-9', title: 'Apartment Rent (Nov)', amount: 6500000, type: 'expense', category: 'Housing & Rent', date: '2026-11-02', note: 'November lease' },
  { id: 'tx-10', title: 'Groceries & Market', amount: 2650000, type: 'expense', category: 'Food & Groceries', date: '2026-11-12', note: 'Monthly pantry restock' },
  { id: 'tx-11', title: 'Noise-Cancelling Headphones', amount: 3400000, type: 'expense', category: 'Shopping & Tech', date: '2026-11-18', note: 'Workstation upgrade' },
  { id: 'tx-12', title: 'Bank Deposit Interest', amount: 1450000, type: 'income', category: 'Dividends & Deposits', date: '2026-11-25', note: '22% APY UZS savings yield' },
  { id: 'tx-13', title: 'October Salary', amount: 23000000, type: 'income', category: 'Salary', date: '2026-10-01', note: 'October payroll' },
  { id: 'tx-14', title: 'Apartment Rent (Oct)', amount: 6500000, type: 'expense', category: 'Housing & Rent', date: '2026-10-02', note: 'October lease' },
  { id: 'tx-15', title: 'Dental Checkup', amount: 950000, type: 'expense', category: 'Healthcare', date: '2026-10-15', note: 'Routine cleaning & care' },
  { id: 'tx-16', title: 'Samarkand Weekend Trip', amount: 2100000, type: 'expense', category: 'Entertainment', date: '2026-10-22', note: 'Afrosiyob tickets & hotel' }
];

// Application State
let state = {
  transactions: [],
  budgets: {},
  selectedMonth: 'all',
  searchQuery: '',
  typeFilter: 'all',
  categoryFilter: 'all',
  cashflowChart: null,
  categoryChart: null
};

// Formatters
function formatUZS(amount) {
  const num = Math.round(Number(amount) || 0);
  return `${num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} UZS`;
}

function formatCompactUZS(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(amount / 1_000).toFixed(0)}K`;
  return amount.toString();
}

function formatMonthLabel(ym) {
  if (ym === 'all') return 'All Time';
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function getCategoryIcon(catName) {
  const all = [...CATEGORIES.income, ...CATEGORIES.expense];
  const found = all.find(c => c.name === catName);
  return found ? found.icon : '💳';
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  initTheme();
  populateFilterDropdowns();
  bindEvents();
  refreshAll();
  lucide.createIcons();
});

function loadData() {
  const savedTx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const savedBudgets = localStorage.getItem(STORAGE_KEYS.BUDGETS);

  state.transactions = savedTx ? JSON.parse(savedTx) : [...DEMO_TRANSACTIONS];
  state.budgets = savedBudgets ? JSON.parse(savedBudgets) : { ...DEFAULT_BUDGETS };

  if (!savedTx) saveTransactions();
  if (!savedBudgets) saveBudgets();
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(state.transactions));
}

function saveBudgets() {
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(state.budgets));
}

// Theme Handling
function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEYS.THEME, next);
  renderCharts();
}

// Event Listeners
function bindEvents() {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-nav-jump]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.navJump));
  });

  // Mobile Sidebar
  const sidebar = document.getElementById('sidebar');
  document.getElementById('openSidebar').addEventListener('click', () => sidebar.classList.add('open'));
  document.getElementById('closeSidebar').addEventListener('click', () => sidebar.classList.remove('open'));

  // Theme & Reset Demo
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
  document.getElementById('resetDemoBtn').addEventListener('click', () => {
    state.transactions = [...DEMO_TRANSACTIONS];
    state.budgets = { ...DEFAULT_BUDGETS };
    saveTransactions();
    saveBudgets();
    refreshAll();
    showToast('Demo dataset restored to factory defaults.');
  });

  // Global Month Selector
  document.getElementById('globalMonthFilter').addEventListener('change', (e) => {
    state.selectedMonth = e.target.value;
    refreshAll();
  });

  // Search & Filters
  document.getElementById('searchInput').addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    renderTransactionsTable();
  });

  document.getElementById('typeFilter').addEventListener('change', (e) => {
    state.typeFilter = e.target.value;
    renderTransactionsTable();
  });

  document.getElementById('categoryFilter').addEventListener('change', (e) => {
    state.categoryFilter = e.target.value;
    renderTransactionsTable();
  });

  document.getElementById('clearFiltersBtn').addEventListener('click', () => {
    state.searchQuery = '';
    state.typeFilter = 'all';
    state.categoryFilter = 'all';
    document.getElementById('searchInput').value = '';
    document.getElementById('typeFilter').value = 'all';
    document.getElementById('categoryFilter').value = 'all';
    renderTransactionsTable();
  });

  // Modal Controls
  document.getElementById('openAddModalBtn').addEventListener('click', () => openTxModal());
  document.getElementById('closeModalBtn').addEventListener('click', closeTxModal);
  document.getElementById('cancelModalBtn').addEventListener('click', closeTxModal);
  document.getElementById('txModalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'txModalBackdrop') closeTxModal();
  });

  document.querySelectorAll('input[name="txType"]').forEach(radio => {
    radio.addEventListener('change', () => updateModalCategories(radio.value));
  });

  document.getElementById('txForm').addEventListener('submit', handleTxSubmit);

  // Budget Calculator
  document.getElementById('calcIncomeInput').addEventListener('input', updateBudgetCalculator);
  document.getElementById('useActualIncomeBtn').addEventListener('click', () => {
    const filtered = getPeriodTransactions();
    const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const input = document.getElementById('calcIncomeInput');
    input.value = totalIncome || 15000000;
    updateBudgetCalculator();
  });

  document.getElementById('saveBudgetsBtn').addEventListener('click', () => {
    document.querySelectorAll('.budget-cap-input').forEach(inp => {
      const cat = inp.dataset.category;
      state.budgets[cat] = Math.max(0, Number(inp.value) || 0);
    });
    saveBudgets();
    refreshAll();
    showToast('Monthly category budgets saved.');
  });
}

function switchView(viewName) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.toggle('active', sec.id === `view-${viewName}`));
  document.getElementById('sidebar').classList.remove('open');

  const titles = {
    dashboard: 'Executive Overview',
    transactions: 'Transaction Ledger',
    reports: 'Monthly Financial Reports',
    budget: 'Smart Budget Calculator'
  };
  document.getElementById('pageTitle').textContent = titles[viewName] || 'FINANCE PRO';
  lucide.createIcons();
}

// Data Selectors
function getPeriodTransactions() {
  const sorted = [...state.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  if (state.selectedMonth === 'all') return sorted;
  return sorted.filter(t => t.date.startsWith(state.selectedMonth));
}

function populateMonthDropdown() {
  const select = document.getElementById('globalMonthFilter');
  const months = [...new Set(state.transactions.map(t => t.date.slice(0, 7)))].sort().reverse();
  const prev = state.selectedMonth;

  select.innerHTML = `<option value="all">All Time (${months.length} mos)</option>` +
    months.map(m => `<option value="${m}">${formatMonthLabel(m)}</option>`).join('');

  if (months.includes(prev) || prev === 'all') {
    select.value = prev;
  } else {
    state.selectedMonth = 'all';
    select.value = 'all';
  }
}

function populateFilterDropdowns() {
  const catFilter = document.getElementById('categoryFilter');
  const allCats = [...CATEGORIES.income, ...CATEGORIES.expense];
  catFilter.innerHTML = `<option value="all">All Categories</option>` +
    allCats.map(c => `<option value="${c.name}">${c.icon} ${c.name}</option>`).join('');
}

// Refresh Entire UI
function refreshAll() {
  populateMonthDropdown();
  renderKPIs();
  renderRecentActivity();
  renderTransactionsTable();
  renderMonthlyReports();
  renderBudgetView();
  renderCharts();
  lucide.createIcons();
}

// KPI Rendering
function renderKPIs() {
  const txs = getPeriodTransactions();
  const incomeList = txs.filter(t => t.type === 'income');
  const expenseList = txs.filter(t => t.type === 'expense');

  const totalIncome = incomeList.reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = expenseList.reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  document.getElementById('kpiBalance').textContent = formatUZS(netBalance);
  document.getElementById('kpiIncome').textContent = formatUZS(totalIncome);
  document.getElementById('kpiExpense').textContent = formatUZS(totalExpense);

  document.getElementById('incomeCountText').textContent = `${incomeList.length} inflow transaction${incomeList.length === 1 ? '' : 's'}`;
  document.getElementById('expenseCountText').textContent = `${expenseList.length} outflow transaction${expenseList.length === 1 ? '' : 's'}`;

  const badge = document.getElementById('savingsRateBadge');
  badge.textContent = `${savingsRate}% Savings Rate`;
  badge.className = `badge ${savingsRate >= 0 ? 'positive' : 'negative'}`;

  // Budget Health
  const totalBudgetCap = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  const activeMonth = state.selectedMonth === 'all'
    ? (state.transactions[0]?.date.slice(0, 7) || new Date().toISOString().slice(0, 7))
    : state.selectedMonth;

  const activeMonthExpense = state.transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(activeMonth))
    .reduce((s, t) => s + t.amount, 0);

  const remaining = totalBudgetCap - activeMonthExpense;
  const pct = totalBudgetCap > 0 ? Math.min(100, Math.round((activeMonthExpense / totalBudgetCap) * 100)) : 0;

  document.getElementById('kpiBudgetRemaining').textContent =
    remaining >= 0 ? `${formatUZS(remaining)} left` : `${formatUZS(Math.abs(remaining))} over`;

  const bar = document.getElementById('kpiBudgetBar');
  bar.style.width = `${pct}%`;
  bar.style.backgroundColor = pct > 90 ? 'var(--expense)' : pct > 70 ? 'var(--warning)' : 'var(--income)';
}

// Tables
function createTransactionRowHTML(tx, includeTypeCol = false) {
  const isIncome = tx.type === 'income';
  const sign = isIncome ? '+' : '-';
  const amtClass = isIncome ? 'text-income' : 'text-expense';

  return `
    <tr>
      <td>
        <div class="tx-title-cell">
          <div class="cat-avatar">${getCategoryIcon(tx.category)}</div>
          <div>
            <span class="tx-main-title">${escapeHTML(tx.title)}</span>
            ${tx.note ? `<span class="tx-note">${escapeHTML(tx.note)}</span>` : ''}
          </div>
        </div>
      </td>
      <td><span class="cat-pill">${escapeHTML(tx.category)}</span></td>
      ${includeTypeCol ? `<td><span class="badge ${isIncome ? 'positive' : 'negative'}">${isIncome ? 'Income' : 'Expense'}</span></td>` : ''}
      <td class="mono muted">${tx.date}</td>
      <td class="text-right mono ${amtClass}"><strong>${sign}${formatUZS(tx.amount)}</strong></td>
      <td class="text-right">
        <div class="action-btns">
          <button class="action-btn edit" onclick="openTxModal('${tx.id}')" title="Edit">
            <i data-lucide="pencil"></i>
          </button>
          <button class="action-btn delete" onclick="deleteTransaction('${tx.id}')" title="Delete">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function renderRecentActivity() {
  const recent = getPeriodTransactions().slice(0, 5);
  const tbody = document.getElementById('recentTxBody');
  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted" style="text-align:center;padding:2rem;">No transactions in this period.</td></tr>`;
    return;
  }
  tbody.innerHTML = recent.map(tx => createTransactionRowHTML(tx, false)).join('');
}

function renderTransactionsTable() {
  let list = getPeriodTransactions();

  if (state.typeFilter !== 'all') {
    list = list.filter(t => t.type === state.typeFilter);
  }
  if (state.categoryFilter !== 'all') {
    list = list.filter(t => t.category === state.categoryFilter);
  }
  if (state.searchQuery) {
    list = list.filter(t =>
      t.title.toLowerCase().includes(state.searchQuery) ||
      (t.note && t.note.toLowerCase().includes(state.searchQuery)) ||
      t.category.toLowerCase().includes(state.searchQuery) ||
      t.amount.toString().includes(state.searchQuery)
    );
  }

  const tbody = document.getElementById('allTxBody');
  const empty = document.getElementById('emptyTxState');

  if (!list.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
  } else {
    empty.classList.add('hidden');
    tbody.innerHTML = list.map(tx => createTransactionRowHTML(tx, true)).join('');
  }
  lucide.createIcons();
}

// Monthly Financial Reports
function renderMonthlyReports() {
  const grouped = {};
  state.transactions.forEach(tx => {
    const ym = tx.date.slice(0, 7);
    if (!grouped[ym]) grouped[ym] = { income: 0, expense: 0, cats: {} };
    if (tx.type === 'income') {
      grouped[ym].income += tx.amount;
    } else {
      grouped[ym].expense += tx.amount;
      grouped[ym].cats[tx.category] = (grouped[ym].cats[tx.category] || 0) + tx.amount;
    }
  });

  const months = Object.keys(grouped).sort().reverse();
  const tbody = document.getElementById('monthlyReportTableBody');
  const cardsWrap = document.getElementById('monthlyReportCards');

  if (!months.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted" style="text-align:center;padding:2rem;">No monthly data available.</td></tr>`;
    cardsWrap.innerHTML = '';
    return;
  }

  const avgIncome = months.reduce((s, m) => s + grouped[m].income, 0) / months.length;
  const avgExpense = months.reduce((s, m) => s + grouped[m].expense, 0) / months.length;
  const bestMonth = months.reduce((best, m) =>
    (grouped[m].income - grouped[m].expense) > (grouped[best].income - grouped[best].expense) ? m : best
  , months[0]);

  cardsWrap.innerHTML = `
    <div class="card">
      <span class="kpi-label">Avg. Monthly Income</span>
      <div class="kpi-value mono text-income" style="margin-top:0.5rem;">${formatUZS(avgIncome)}</div>
      <span class="muted">Across ${months.length} active months</span>
    </div>
    <div class="card">
      <span class="kpi-label">Avg. Monthly Expense</span>
      <div class="kpi-value mono text-expense" style="margin-top:0.5rem;">${formatUZS(avgExpense)}</div>
      <span class="muted">Average monthly burn rate</span>
    </div>
    <div class="card">
      <span class="kpi-label">Best Savings Month</span>
      <div class="kpi-value mono" style="margin-top:0.5rem;">${formatMonthLabel(bestMonth)}</div>
      <span class="badge positive">+${formatUZS(grouped[bestMonth].income - grouped[bestMonth].expense)} saved</span>
    </div>
  `;

  tbody.innerHTML = months.map(m => {
    const d = grouped[m];
    const net = d.income - d.expense;
    const rate = d.income > 0 ? Math.round((net / d.income) * 100) : 0;
    const topCatEntry = Object.entries(d.cats).sort((a, b) => b[1] - a[1])[0];
    const topCat = topCatEntry ? `${getCategoryIcon(topCatEntry[0])} ${topCatEntry[0]}` : '—';

    return `
      <tr>
        <td><strong>${formatMonthLabel(m)}</strong></td>
        <td class="text-right mono text-income">${formatUZS(d.income)}</td>
        <td class="text-right mono text-expense">${formatUZS(d.expense)}</td>
        <td class="text-right mono ${net >= 0 ? 'text-income' : 'text-expense'}"><strong>${net >= 0 ? '+' : ''}${formatUZS(net)}</strong></td>
        <td class="text-right"><span class="badge ${rate >= 0 ? 'positive' : 'negative'}">${rate}%</span></td>
        <td>${topCat}</td>
      </tr>
    `;
  }).join('');
}

// Budget Calculator & Category Caps
function renderBudgetView() {
  const calcInput = document.getElementById('calcIncomeInput');
  if (!calcInput.value) {
    const latestMonth = state.transactions[0]?.date.slice(0, 7);
    const inc = state.transactions
      .filter(t => t.type === 'income' && (!latestMonth || t.date.startsWith(latestMonth)))
      .reduce((s, t) => s + t.amount, 0);
    calcInput.value = inc || 20000000;
  }
  updateBudgetCalculator();

  // Category spend for active month
  const targetMonth = state.selectedMonth === 'all'
    ? (state.transactions[0]?.date.slice(0, 7) || new Date().toISOString().slice(0, 7))
    : state.selectedMonth;

  const listEl = document.getElementById('budgetLimitsList');
  listEl.innerHTML = CATEGORIES.expense.map(cat => {
    const cap = state.budgets[cat.name] || 0;
    const spent = state.transactions
      .filter(t => t.type === 'expense' && t.category === cat.name && t.date.startsWith(targetMonth))
      .reduce((s, t) => s + t.amount, 0);

    const pct = cap > 0 ? Math.min(100, Math.round((spent / cap) * 100)) : 0;
    const barColor = pct >= 100 ? 'var(--expense)' : pct >= 75 ? 'var(--warning)' : 'var(--income)';

    return `
      <div class="budget-limit-item">
        <div class="budget-limit-top">
          <div>
            <strong>${cat.icon} ${cat.name}</strong>
            <div class="muted">${formatUZS(spent)} spent (${formatMonthLabel(targetMonth)})</div>
          </div>
          <div class="budget-limit-input-wrap">
            <span class="muted">Cap:</span>
            <input type="number" class="budget-cap-input" data-category="${cat.name}" value="${cap}" step="100000" />
          </div>
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${pct}%; background:${barColor};"></div>
        </div>
      </div>
    `;
  }).join('');
}

function updateBudgetCalculator() {
  const income = Math.max(0, Number(document.getElementById('calcIncomeInput').value) || 0);
  document.getElementById('allocNeedsVal').textContent = formatUZS(income * 0.5);
  document.getElementById('allocWantsVal').textContent = formatUZS(income * 0.3);
  document.getElementById('allocSavingsVal').textContent = formatUZS(income * 0.2);
}

// Modal & CRUD Operations
function updateModalCategories(type, selectedCat = null) {
  const select = document.getElementById('txCategory');
  const list = CATEGORIES[type] || CATEGORIES.expense;
  select.innerHTML = list.map(c => `<option value="${c.name}">${c.icon} ${c.name}</option>`).join('');
  if (selectedCat) select.value = selectedCat;
}

window.openTxModal = function(id = null) {
  const backdrop = document.getElementById('txModalBackdrop');
  const form = document.getElementById('txForm');
  form.reset();

  if (id) {
    const tx = state.transactions.find(t => t.id === id);
    if (!tx) return;
    document.getElementById('modalTitle').textContent = 'Edit Transaction';
    document.getElementById('txId').value = tx.id;
    document.getElementById(tx.type === 'income' ? 'typeIncome' : 'typeExpense').checked = true;
    updateModalCategories(tx.type, tx.category);
    document.getElementById('txTitle').value = tx.title;
    document.getElementById('txAmount').value = tx.amount;
    document.getElementById('txDate').value = tx.date;
    document.getElementById('txNote').value = tx.note || '';
  } else {
    document.getElementById('modalTitle').textContent = 'New Transaction';
    document.getElementById('txId').value = '';
    document.getElementById('typeExpense').checked = true;
    updateModalCategories('expense');
    document.getElementById('txDate').value = new Date().toISOString().slice(0, 10);
  }

  backdrop.classList.add('open');
};

function closeTxModal() {
  document.getElementById('txModalBackdrop').classList.remove('open');
}

function handleTxSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('txId').value;
  const type = document.querySelector('input[name="txType"]:checked').value;
  const title = document.getElementById('txTitle').value.trim();
  const amount = Math.round(Number(document.getElementById('txAmount').value));
  const category = document.getElementById('txCategory').value;
  const date = document.getElementById('txDate').value;
  const note = document.getElementById('txNote').value.trim();

  if (!title || amount <= 0 || !date) return;

  if (id) {
    const idx = state.transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      state.transactions[idx] = { id, title, amount, type, category, date, note };
      showToast('Transaction updated.');
    }
  } else {
    state.transactions.unshift({
      id: 'tx-' + Date.now(),
      title,
      amount,
      type,
      category,
      date,
      note
    });
    showToast('Transaction added to ledger.');
  }

  saveTransactions();
  closeTxModal();
  refreshAll();
}

window.deleteTransaction = function(id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveTransactions();
  refreshAll();
  showToast('Transaction deleted.');
};

// Chart.js Rendering
function renderCharts() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';

  // 1. Monthly Cash Flow Bar Chart
  const monthlyMap = {};
  state.transactions.forEach(t => {
    const ym = t.date.slice(0, 7);
    if (!monthlyMap[ym]) monthlyMap[ym] = { income: 0, expense: 0 };
    monthlyMap[ym][t.type] += t.amount;
  });

  const sortedMonths = Object.keys(monthlyMap).sort();
  const labels = sortedMonths.map(m => formatMonthLabel(m));
  const incomeData = sortedMonths.map(m => monthlyMap[m].income);
  const expenseData = sortedMonths.map(m => monthlyMap[m].expense);

  const cfCtx = document.getElementById('cashflowChart').getContext('2d');
  if (state.cashflowChart) state.cashflowChart.destroy();

  state.cashflowChart = new Chart(cfCtx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Income (UZS)',
          data: incomeData,
          backgroundColor: '#10b981',
          borderRadius: 8,
          maxBarThickness: 32
        },
        {
          label: 'Expenses (UZS)',
          data: expenseData,
          backgroundColor: '#ef4444',
          borderRadius: 8,
          maxBarThickness: 32
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatUZS(ctx.raw)}`
          }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: textColor } },
        y: {
          grid: { color: gridColor },
          ticks: {
            color: textColor,
            callback: (val) => formatCompactUZS(val)
          }
        }
      }
    }
  });

  // 2. Expense Category Doughnut Chart
  const periodExpenses = getPeriodTransactions().filter(t => t.type === 'expense');
  const catTotals = {};
  periodExpenses.forEach(t => {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  });

  const catLabels = Object.keys(catTotals);
  const catValues = Object.values(catTotals);
  const palette = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6', '#f43f5e', '#84cc16'];

  const catCtx = document.getElementById('categoryChart').getContext('2d');
  if (state.categoryChart) state.categoryChart.destroy();

  state.categoryChart = new Chart(catCtx, {
    type: 'doughnut',
    data: {
      labels: catLabels.length ? catLabels : ['No Expenses'],
      datasets: [{
        data: catValues.length ? catValues : [1],
        backgroundColor: catValues.length ? palette : [gridColor],
        borderWidth: 0,
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: textColor, boxWidth: 12, padding: 14, font: { size: 11 } }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => catValues.length ? ` ${ctx.label}: ${formatUZS(ctx.raw)}` : ' No expenses recorded'
          }
        }
      }
    }
  });
}

// Utilities
function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}