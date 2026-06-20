const STORAGE_KEY = "moje-finansije";

const CATEGORIES = {
  expense: ["Hrana", "Stanovanje", "Transport", "Zabava", "Zdravlje", "Odeća", "Ostalo"],
  income: ["Plata", "Freelance", "Poklon", "Ostalo"],
};

const state = {
  period: "day",
  anchorDate: startOfDay(new Date()),
  transactions: loadTransactions(),
};

const els = {
  tabs: document.querySelectorAll(".tab"),
  prevPeriod: document.getElementById("prevPeriod"),
  nextPeriod: document.getElementById("nextPeriod"),
  todayBtn: document.getElementById("todayBtn"),
  periodLabel: document.getElementById("periodLabel"),
  totalIncome: document.getElementById("totalIncome"),
  totalExpense: document.getElementById("totalExpense"),
  totalBalance: document.getElementById("totalBalance"),
  balanceCard: document.querySelector(".card.balance"),
  form: document.getElementById("transactionForm"),
  amount: document.getElementById("amount"),
  category: document.getElementById("category"),
  description: document.getElementById("description"),
  date: document.getElementById("date"),
  typeRadios: document.querySelectorAll('input[name="type"]'),
  list: document.getElementById("transactionList"),
  emptyState: document.getElementById("emptyState"),
  count: document.getElementById("transactionCount"),
};

init();

function init() {
  els.date.value = formatInputDate(new Date());
  updateCategoryOptions("expense");

  els.typeRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => updateCategoryOptions(e.target.value));
  });

  els.tabs.forEach((tab) => {
    tab.addEventListener("click", () => setPeriod(tab.dataset.period));
  });

  els.prevPeriod.addEventListener("click", () => shiftPeriod(-1));
  els.nextPeriod.addEventListener("click", () => shiftPeriod(1));
  els.todayBtn.addEventListener("click", () => {
    state.anchorDate = startOfDay(new Date());
    render();
  });

  els.form.addEventListener("submit", handleSubmit);

  render();
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
}

function updateCategoryOptions(type) {
  els.category.innerHTML = CATEGORIES[type]
    .map((cat) => `<option value="${cat}">${cat}</option>`)
    .join("");
}

function setPeriod(period) {
  state.period = period;
  els.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.period === period));
  render();
}

function shiftPeriod(direction) {
  const d = new Date(state.anchorDate);

  if (state.period === "day") {
    d.setDate(d.getDate() + direction);
  } else if (state.period === "week") {
    d.setDate(d.getDate() + direction * 7);
  } else {
    d.setMonth(d.getMonth() + direction);
  }

  state.anchorDate = startOfDay(d);
  render();
}

function handleSubmit(e) {
  e.preventDefault();

  const type = document.querySelector('input[name="type"]:checked').value;
  const amount = parseFloat(els.amount.value);
  const category = els.category.value;
  const description = els.description.value.trim();
  const date = els.date.value;

  if (!amount || amount <= 0) return;

  state.transactions.unshift({
    id: crypto.randomUUID(),
    type,
    amount,
    category,
    description: description || category,
    date,
  });

  saveTransactions();
  els.form.reset();
  els.date.value = formatInputDate(new Date());
  document.querySelector('input[name="type"][value="expense"]').checked = true;
  updateCategoryOptions("expense");
  render();
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveTransactions();
  render();
}

function getPeriodRange() {
  const start = startOfDay(new Date(state.anchorDate));
  let end;

  if (state.period === "day") {
    end = endOfDay(start);
  } else if (state.period === "week") {
    const weekStart = startOfWeek(start);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    end = endOfDay(weekEnd);
    return { start: weekStart, end };
  } else {
    const monthStart = new Date(start.getFullYear(), start.getMonth(), 1);
    const monthEnd = new Date(start.getFullYear(), start.getMonth() + 1, 0);
    end = endOfDay(monthEnd);
    return { start: startOfDay(monthStart), end };
  }

  return { start, end };
}

function getFilteredTransactions() {
  const { start, end } = getPeriodRange();

  return state.transactions
    .filter((t) => {
      const d = parseDate(t.date);
      return d >= start && d <= end;
    })
    .sort((a, b) => parseDate(b.date) - parseDate(a.date) || b.id.localeCompare(a.id));
}

function render() {
  const { start, end } = getPeriodRange();
  const items = getFilteredTransactions();

  els.periodLabel.textContent = formatPeriodLabel(start, end);

  let income = 0;
  let expense = 0;

  items.forEach((t) => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;
  });

  const balance = income - expense;

  els.totalIncome.textContent = formatMoney(income);
  els.totalExpense.textContent = formatMoney(expense);
  els.totalBalance.textContent = formatMoney(balance);
  els.balanceCard.classList.toggle("positive", balance > 0);
  els.balanceCard.classList.toggle("negative", balance < 0);

  els.count.textContent = `${items.length} ${items.length === 1 ? "stavka" : "stavki"}`;

  els.list.innerHTML = items
    .map(
      (t) => `
      <li class="transaction-item">
        <div class="transaction-info">
          <div class="transaction-title">${escapeHtml(t.description)}</div>
          <div class="transaction-meta">${escapeHtml(t.category)} · ${formatDisplayDate(t.date)}</div>
        </div>
        <span class="transaction-amount ${t.type}">
          ${t.type === "income" ? "+" : "−"}${formatMoney(t.amount, false)}
        </span>
        <button class="btn-delete" data-id="${t.id}" title="Obriši">×</button>
      </li>`
    )
    .join("");

  els.list.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", () => deleteTransaction(btn.dataset.id));
  });

  els.emptyState.classList.toggle("visible", items.length === 0);
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function startOfWeek(date) {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function parseDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatInputDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(str) {
  return parseDate(str).toLocaleDateString("sr-Latn-RS", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatPeriodLabel(start, end) {
  if (state.period === "day") {
    return start.toLocaleDateString("sr-Latn-RS", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (state.period === "week") {
    const sameMonth = start.getMonth() === end.getMonth();
    const startStr = start.toLocaleDateString("sr-Latn-RS", {
      day: "numeric",
      month: sameMonth ? "long" : "short",
    });
    const endStr = end.toLocaleDateString("sr-Latn-RS", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return `${startStr} – ${endStr}`;
  }

  return start.toLocaleDateString("sr-Latn-RS", {
    month: "long",
    year: "numeric",
  });
}

function formatMoney(amount, withCurrency = true) {
  const formatted = amount.toLocaleString("sr-Latn-RS", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return withCurrency ? `${formatted} RSD` : formatted;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
