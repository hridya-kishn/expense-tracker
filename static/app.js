const API = "/expenses";
let chart = null;

function money(n) {
  return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

async function loadExpenses() {
  const response = await fetch(API);
  const expenses = await response.json();
  renderList(expenses);
  renderMonth(expenses);
}

function renderList(expenses) {
  const list = document.getElementById("expense-list");
  list.innerHTML = "";

  if (expenses.length === 0) {
    list.innerHTML = "<li>No expenses yet</li>";
    return;
  }

  for (const e of expenses) {
    const li = document.createElement("li");

    const info = document.createElement("span");
    info.textContent = `${e.date} · ${e.title} (${e.category})`;

    const amount = document.createElement("strong");
    amount.textContent = money(e.amount);

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete-btn";
    del.addEventListener("click", () => deleteExpense(e.id));

    const right = document.createElement("div");
    right.className = "right";
    right.append(amount, del);

    li.append(info, right);
    list.appendChild(li);
  }
}

async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;

  const response = await fetch(`${API}/${id}`, { method: "DELETE" });
  if (!response.ok) {
    alert("Could not delete the expense.");
    return;
  }
  refresh();
}

function renderMonth(expenses) {
  const thisMonth = new Date().toISOString().slice(0, 7);
  const total = expenses
    .filter((e) => e.date.startsWith(thisMonth))
    .reduce((sum, e) => sum + e.amount, 0);
  document.getElementById("stat-month").textContent = money(total);
}

async function loadSummary() {
  const response = await fetch("/expenses/summary");
  const summary = await response.json();

  document.getElementById("stat-total").textContent = money(summary.total);
  const top = summary.by_category[0];
  document.getElementById("stat-top").textContent = top ? top.category : "-";

  renderChart(summary.by_category);
}

function renderChart(categories) {
  if (chart) chart.destroy();
  chart = new Chart(document.getElementById("chart"), {
    type: "doughnut",
    data: {
      labels: categories.map((c) => c.category),
      datasets: [{
        data: categories.map((c) => c.total),
        backgroundColor: ["#4f46e5", "#06b6d4", "#f59e0b", "#ef4444", "#10b981", "#8b5cf6"],
      }],
    },
    options: { plugins: { legend: { position: "bottom" } } },
  });
}

function refresh() {
  loadExpenses();
  loadSummary();
}

const form = document.getElementById("expense-form");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const expense = {
    title: document.getElementById("title").value,
    amount: parseFloat(document.getElementById("amount").value),
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expense),
  });

  if (!response.ok) {
    alert("Could not add expense. Check the values.");
    return;
  }

  form.reset();
  refresh();
});

refresh();