
import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, ResponsiveContainer,
  LineChart, Line, Legend
} from "recharts";
import "./App.css";

const categories = [
  "Food", "Travel", "Shopping", "Education",
  "Bills", "Health", "Entertainment", "Salary", "Other"
];

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("transactions")) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: new Date().toISOString().slice(0, 10)
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const monthlyTransactions = transactions.filter(
    (t) => t.date.startsWith(month)
  );

  const income = monthlyTransactions
    .filter(t => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = monthlyTransactions
    .filter(t => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  const addTransaction = (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.amount || Number(form.amount) <= 0) {
      alert("Please enter valid details!");
      return;
    }

    const newTransaction = {
      ...form,
      id: Date.now(),
      amount: Number(form.amount)
    };

    setTransactions([newTransaction, ...transactions]);

    setForm({
      title: "",
      amount: "",
      type: "Expense",
      category: "Food",
      date: new Date().toISOString().slice(0, 10)
    });
  };

  const deleteTransaction = (id) => {
    if (window.confirm("Delete this transaction?")) {
      setTransactions(transactions.filter(t => t.id !== id));
    }
  };

  const filteredTransactions = monthlyTransactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "All" ||
      t.category === filter ||
      t.type === filter;

    return matchesSearch && matchesFilter;
  });

  const categoryData = categories
    .map(category => ({
      name: category,
      value: monthlyTransactions
        .filter(t => t.category === category && t.type === "Expense")
        .reduce((sum, t) => sum + t.amount, 0)
    }))
    .filter(item => item.value > 0);

  const barData = [
    { name: "Income", amount: income },
    { name: "Expense", amount: expense }
  ];

  const daysInMonth = new Date(
    Number(month.slice(0, 4)),
    Number(month.slice(5, 7)),
    0
  ).getDate();

  const trendData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = String(i + 1).padStart(2, "0");
    const date = `${month}-${day}`;

    return {
      day: i + 1,
      expense: monthlyTransactions
        .filter(t => t.date === date && t.type === "Expense")
        .reduce((sum, t) => sum + t.amount, 0)
    };
  });

  const exportCSV = () => {
    const header = ["Title", "Amount", "Type", "Category", "Date"];

    const rows = transactions.map(t => [
      t.title, t.amount, t.type, t.category, t.date
    ]);

    const csv = [header, ...rows]
      .map(row => row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "expense-tracker.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>💰 Expense Tracker</h1>
          <p>Manage your money smartly</p>
        </div>

        <button className="export-btn" onClick={exportCSV}>
          ⬇ Export CSV
        </button>
      </header>

      <main>
        <div className="month-select">
          <label>Select Month: </label>
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
          />
        </div>

        <section className="summary">
          <div className="summary-card">
            <p>Total Income</p>
            <h2>₹{income.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <p>Total Expense</p>
            <h2>₹{expense.toFixed(2)}</h2>
          </div>

          <div className="summary-card">
            <p>Balance</p>
            <h2>₹{balance.toFixed(2)}</h2>
          </div>
        </section>

        <section className="panel">
          <h2>Add New Transaction</h2>

          <form onSubmit={addTransaction} className="transaction-form">
            <input
              type="text"
              placeholder="Transaction Title"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              required
            />

            <input
              type="number"
              placeholder="Amount (₹)"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              required
            />

            <select
              value={form.type}
              onChange={e => setForm({
                ...form,
                type: e.target.value,
                category: e.target.value === "Income" ? "Salary" : "Food"
              })}
            >
              <option>Expense</option>
              <option>Income</option>
            </select>

            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
            >
              {categories
                .filter(c => form.type === "Income"
                  ? ["Salary", "Other"].includes(c)
                  : c !== "Salary")
                .map(c => <option key={c}>{c}</option>)}
            </select>

            <input
              type="date"
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
              required
            />

            <button type="submit" className="add-btn">
              + Add Transaction
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Transaction History</h2>

          <div className="filters">
            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="All">All Transactions</option>
              <option value="Income">Income</option>
              <option value="Expense">Expense</option>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Amount</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map(t => (
                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>₹{t.amount.toFixed(2)}</td>
                    <td className={t.type === "Income" ? "green" : "red"}>
                      {t.type}
                    </td>
                    <td>{t.category}</td>
                    <td>{t.date}</td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteTransaction(t.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan="6">No transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="charts">
          <div className="panel chart-card">
            <h2>Expenses by Category</h2>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={[
                          "#6366f1", "#f59e0b", "#10b981",
                          "#ef4444", "#8b5cf6", "#06b6d4",
                          "#ec4899", "#84cc16", "#64748b"
                        ][index % 9]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : <p>No expense data available.</p>}
          </div>

          <div className="panel chart-card">
            <h2>Income vs Expense</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="panel chart-card full-chart">
            <h2>Daily Expense Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="#ef4444"
                  strokeWidth={3}
                  name="Daily Expense"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>

      <footer>
        <p>Expense Tracker | React Assignment 8</p>
      </footer>
    </div>
  );
}

export default App;
