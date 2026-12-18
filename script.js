
// =================================
// 1. Expense Tracker - JavaScript
// =================================

// Dashboard Elements
const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const transactionList = document.getElementById("transactionList");

// Transaction Form Elements
const addTransactionBtn = document.getElementById("addTransactionBtn");
const transactionForm = document.getElementById("transactionForm");
const cancelBtn = document.getElementById("cancelBtn");

// Search and Filter Elements
const searchTransaction = document.getElementById("searchTransaction");
const filterCategory = document.getElementById("filterCategory");
const filterType = document.getElementById("filterType");
const resetFilters = document.getElementById("resetFilters");
const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");
const exportCSVBtn = document.getElementById("exportCSV");

// Form Inputs
const description = document.getElementById("description");
const category = document.getElementById("category");
const date = document.getElementById("date");
const type = document.getElementById("type");
const amount = document.getElementById("amount");

// Budget Elements
const budgetForm = document.getElementById("budgetForm");
const budgetAmount = document.getElementById("budgetAmount");
const totalBudgetDisplay = document.getElementById("totalBudget");
const totalSpentDisplay = document.getElementById("totalSpent");
const budgetRemainingDisplay = document.getElementById("budgetRemaining");
const budgetPercentage = document.getElementById("budgetPercentage");
const budgetProgressBar = document.getElementById("budgetProgressBar");
const budgetContent = document.getElementById("budgetContent");

// Report Elements
const monthlyExpenses = document.getElementById("monthlyExpenses");
const monthlyIncome = document.getElementById("monthlyIncome");
const remainingBudget = document.getElementById("remainingBudget");
const reportContent = document.getElementById("reportContent");

// Theme Element
const themeToggle = document.getElementById("themeToggle");

// =================================
// 2. Transaction Categories
// =================================

const categoryOptions = {
    expense: [
        "Food & Groceries",
        "Shopping",
        "Education",
        "Transportation",
        "Bills & Utilities",
        "Health",
        "Entertainment",
        "Rent",
        "Other"
    ],

    income: [
        "Salary",
        "Freelancing",
        "Business",
        "Allowance",
        "Gift",
        "Investment",
        "Other"
    ]
};

function updateCategories() {
    const selectedType = type.value;

    category.innerHTML = '<option value="">Select Category</option>';

    categoryOptions[selectedType].forEach(function (item) {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;
        category.appendChild(option);
    });
}

type.addEventListener("change", updateCategories);
updateCategories();

// =================================
// 3. Load Saved Data
// =================================

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let monthlyBudget =
    Number(localStorage.getItem("monthlyBudget")) || 0;

// Used to identify the transaction being edited
let editingIndex = null;

// Chart variables
let expenseChart = null;
let monthlyChart = null;

// =================================
// 4. Add and Cancel Transaction Form
// =================================

addTransactionBtn.addEventListener("click", function () {
    transactionForm.hidden = false;
    addTransactionBtn.hidden = true;
});

function resetTransactionForm() {
    transactionForm.reset();

    editingIndex = null;

    transactionForm.querySelector("h3").textContent =
        "Add Daily Income or Expense";

    transactionForm.querySelector('button[type="submit"]').textContent =
        "Save Transaction";

    updateCategories();

    transactionForm.hidden = true;
    addTransactionBtn.hidden = false;
}

cancelBtn.addEventListener("click", resetTransactionForm);

// =================================
// 5. Add and Edit Transactions
// =================================

transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const transaction = {
        description: description.value.trim(),
        category: category.value,
        date: date.value,
        type: type.value,
        amount: Number(amount.value)
    };

    if (
        !transaction.description ||
        !transaction.category ||
        !transaction.date ||
        !Number.isFinite(transaction.amount) ||
        transaction.amount <= 0
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editingIndex !== null) {
        transactions[editingIndex] = transaction;
        alert("Transaction updated successfully!");
    } else {
        transactions.push(transaction);
        alert("Transaction added successfully!");
    }

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    resetTransactionForm();
    updateDashboard();
});

// =================================
// 6. Search and Date Range Filtering
// =================================

function getFilteredTransactions() {
    const searchText = searchTransaction.value.toLowerCase().trim();
    const selectedCategory = filterCategory.value;
    const selectedType = filterType.value;

    const fromDate = startDate.value;
    const toDate = endDate.value;

    return transactions
        .map(function (transaction, index) {
            return {
                ...transaction,
                originalIndex: index
            };
        })
        .filter(function (transaction) {

            const matchesSearch =
                transaction.description.toLowerCase().includes(searchText);

            const matchesCategory =
                selectedCategory === "" ||
                transaction.category === selectedCategory;

            const matchesType =
                selectedType === "" ||
                transaction.type === selectedType;

            const matchesStartDate =
                fromDate === "" || transaction.date >= fromDate;

            const matchesEndDate =
                toDate === "" || transaction.date <= toDate;

            return (
                matchesSearch &&
                matchesCategory &&
                matchesType &&
                matchesStartDate &&
                matchesEndDate
            );
        });
}

// =================================
// 7. Display Transactions
// =================================

function displayTransactions() {
    transactionList.innerHTML = "";

    const filteredTransactions = getFilteredTransactions();

    if (filteredTransactions.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.textContent = transactions.length === 0
            ? "No transactions yet."
            : "No matching transactions found.";

        row.appendChild(cell);
        transactionList.appendChild(row);
        return;
    }

    filteredTransactions.forEach(function (transaction) {
        const row = document.createElement("tr");

        const values = [
            transaction.description,
            transaction.category,
            transaction.date,
            transaction.type,
            "Rs. " + Number(transaction.amount).toLocaleString("en-PK")
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Action Buttons
        const actionCell = document.createElement("td");

        // Edit Button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.type = "button";
        editBtn.style.backgroundColor = "#6C5CE7";
        editBtn.style.marginRight = "5px";
        editBtn.style.marginBottom = "0";

        editBtn.addEventListener("click", function () {
            editTransaction(transaction.originalIndex);
        });

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.type = "button";
        deleteBtn.style.backgroundColor = "#E74C3C";
        deleteBtn.style.marginBottom = "0";

        deleteBtn.addEventListener("click", function () {
            deleteTransaction(transaction.originalIndex);
        });

        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });
}

// Search and Filter Event Listeners
searchTransaction.addEventListener("input", displayTransactions);
filterCategory.addEventListener("change", displayTransactions);
filterType.addEventListener("change", displayTransactions);
startDate.addEventListener("change", displayTransactions);
endDate.addEventListener("change", displayTransactions);

resetFilters.addEventListener("click", function () {
    searchTransaction.value = "";
    filterCategory.value = "";
    filterType.value = "";
    startDate.value = "";
    endDate.value = "";

    displayTransactions();
});

// =================================
// 8. Edit Transaction
// =================================

function editTransaction(index) {
    const transaction = transactions[index];

    editingIndex = index;

    transactionForm.hidden = false;
    addTransactionBtn.hidden = true;

    transactionForm.querySelector("h3").textContent =
        "Edit Transaction";

    transactionForm.querySelector('button[type="submit"]').textContent =
        "Update Transaction";

    description.value = transaction.description;
    date.value = transaction.date;
    amount.value = transaction.amount;

    type.value = transaction.type;
    updateCategories();

    // Keep older saved categories available
    if (
        !Array.from(category.options).some(function (option) {
            return option.value === transaction.category;
        })
    ) {
        const oldOption = document.createElement("option");
        oldOption.value = transaction.category;
        oldOption.textContent = transaction.category;
        category.appendChild(oldOption);
    }

    category.value = transaction.category;

    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// =================================
// 9. Delete Transaction
// =================================

function deleteTransaction(index) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (confirmDelete) {
        transactions.splice(index, 1);

        localStorage.setItem(
            "transactions",
            JSON.stringify(transactions)
        );

        updateDashboard();
    }
}

// =================================
// 10. Set Monthly Budget
// =================================

budgetForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const enteredBudget = Number(budgetAmount.value);

    if (!Number.isFinite(enteredBudget) || enteredBudget <= 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    monthlyBudget = enteredBudget;

    localStorage.setItem("monthlyBudget", monthlyBudget);

    alert("Monthly budget saved successfully!");

    updateDashboard();
});

// =================================
// 11. Update Budget and Reports
// =================================

function updateBudgetAndReports() {
    const now = new Date();

    const currentMonth =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0");

    let monthIncome = 0;
    let monthExpenses = 0;

    transactions.forEach(function (transaction) {
        if (transaction.date.slice(0, 7) === currentMonth) {
            if (transaction.type === "income") {
                monthIncome += transaction.amount;
            } else {
                monthExpenses += transaction.amount;
            }
        }
    });

    const remaining = monthlyBudget - monthExpenses;

    const percentage = monthlyBudget > 0
        ? (monthExpenses / monthlyBudget) * 100
        : 0;

    const progress = Math.min(percentage, 100);

    // Budget Cards
    totalBudgetDisplay.textContent =
        "Rs. " + monthlyBudget.toLocaleString("en-PK");

    totalSpentDisplay.textContent =
        "Rs. " + monthExpenses.toLocaleString("en-PK");

    budgetRemainingDisplay.textContent =
        "Rs. " + remaining.toLocaleString("en-PK");

    budgetPercentage.textContent =
        Math.round(percentage) + "%";

    budgetProgressBar.style.width = progress + "%";

    // Progress Bar Color
    if (percentage >= 100) {
        budgetProgressBar.style.backgroundColor = "#E74C3C";
    } else if (percentage >= 80) {
        budgetProgressBar.style.backgroundColor = "#F39C12";
    } else {
        budgetProgressBar.style.backgroundColor = "#6C5CE7";
    }

    // Smart Budget Notifications
    if (monthlyBudget === 0) {
        budgetContent.textContent =
            "Please set your monthly budget first.";
    } else if (percentage >= 100) {
        budgetContent.textContent =
            "Warning! You exceeded your budget by Rs. " +
            Math.abs(remaining).toLocaleString("en-PK");
    } else if (percentage >= 80) {
        budgetContent.textContent =
            "Warning! You have used " +
            Math.round(percentage) +
            "% of your monthly budget. Spend carefully!";
    } else {
        budgetContent.textContent =
            "Good job! You are managing your budget well.";
    }

    // Reports
    monthlyExpenses.textContent =
        "Rs. " + monthExpenses.toLocaleString("en-PK");

    monthlyIncome.textContent =
        "Rs. " + monthIncome.toLocaleString("en-PK");

    remainingBudget.textContent =
        "Rs. " + remaining.toLocaleString("en-PK");

    if (monthExpenses === 0) {
        reportContent.textContent =
            "No expenses recorded this month yet.";
    } else {
        reportContent.textContent =
            "You have spent Rs. " +
            monthExpenses.toLocaleString("en-PK") +
            " this month.";
    }

    updateCharts();
}

// =================================
// 12. Interactive Charts
// =================================

function updateCharts() {
    if (typeof Chart === "undefined") {
        return;
    }

    // Expense totals by category
    const categoryTotals = {};

    transactions.forEach(function (transaction) {
        if (transaction.type === "expense") {
            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                transaction.amount;
        }
    });

    const categoryNames = Object.keys(categoryTotals);
    const categoryAmounts = Object.values(categoryTotals);

    // Monthly income and expense totals
    const year = new Date().getFullYear();

    const monthNames = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const incomeByMonth = Array(12).fill(0);
    const expensesByMonth = Array(12).fill(0);

    transactions.forEach(function (transaction) {
        const transactionDate = new Date(transaction.date + "T00:00:00");

        if (transactionDate.getFullYear() === year) {
            const monthIndex = transactionDate.getMonth();

            if (transaction.type === "income") {
                incomeByMonth[monthIndex] += transaction.amount;
            } else {
                expensesByMonth[monthIndex] += transaction.amount;
            }
        }
    });

    // Create or update expense chart
    const expenseCanvas = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(expenseCanvas, {
        type: "doughnut",

        data: {
            labels: categoryNames,

            datasets: [{
                label: "Expenses",
                data: categoryAmounts
            }]
        },

        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });

    // Create or update monthly chart
    const monthlyCanvas = document.getElementById("monthlyChart");

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(monthlyCanvas, {
        type: "bar",

        data: {
            labels: monthNames,

            datasets: [
                {
                    label: "Income (Rs.)",
                    data: incomeByMonth
                },
                {
                    label: "Expenses (Rs.)",
                    data: expensesByMonth
                }
            ]
        },

        options: {
            responsive: true,

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// =================================
// 13. Export Transactions to CSV
// =================================

exportCSVBtn.addEventListener("click", function () {
    const records = getFilteredTransactions();

    if (records.length === 0) {
        alert("There are no transactions to export.");
        return;
    }

    const headings = [
        "Description",
        "Category",
        "Date",
        "Type",
        "Amount (PKR)"
    ];

    const rows = records.map(function (transaction) {
        return [
            transaction.description,
            transaction.category,
            transaction.date,
            transaction.type,
            transaction.amount
        ];
    });

    function escapeCSV(value) {
        return '"' + String(value).replace(/"/g, '""') + '"';
    }

    const csvContent = [
        headings,
        ...rows
    ].map(function (row) {
        return row.map(escapeCSV).join(",");
    }).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-tracker-transactions.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
});

// =================================
// 14. Dark and Light Mode
// =================================

function applyTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark-mode");
        themeToggle.textContent = "☀️ Light Mode";
    } else {
        document.body.classList.remove("dark-mode");
        themeToggle.textContent = "🌙 Dark Mode";
    }
}

let savedTheme = localStorage.getItem("theme") || "light";

applyTheme(savedTheme);

themeToggle.addEventListener("click", function () {
    savedTheme = savedTheme === "light" ? "dark" : "light";

    localStorage.setItem("theme", savedTheme);

    applyTheme(savedTheme);
});

// =================================
// 15. Update Dashboard
// =================================

function updateDashboard() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            income += Number(transaction.amount);
        } else {
            expenses += Number(transaction.amount);
        }
    });

    const balance = income - expenses;

    totalBalance.textContent =
        "Rs. " + balance.toLocaleString("en-PK");

    totalIncome.textContent =
        "Rs. " + income.toLocaleString("en-PK");

    totalExpenses.textContent =
        "Rs. " + expenses.toLocaleString("en-PK");

    displayTransactions();
    updateBudgetAndReports();
}

// =================================
// 16. Initial Dashboard
// =================================

if (monthlyBudget > 0) {
    budgetAmount.value = monthlyBudget;
}

updateDashboard();

console.log("Expense Tracker loaded successfully!");
