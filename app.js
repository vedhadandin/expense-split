// Common navigation
function navigate(path) {
  window.location.href = path;
}

// LocalStorage helpers
function getExpenses() {
  const raw = localStorage.getItem('expenses');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to parse expenses from storage', e);
    return [];
  }
}

function saveExpenses(expenses) {
  localStorage.setItem('expenses', JSON.stringify(expenses));
}

// Compute helpers
function getTotalAmount(expenses) {
  return expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

function getMaxPeopleCount(expenses) {
  return expenses.reduce((max, e) => {
    const people = Number(e.people) || 0;
    return people > max ? people : max;
  }, 0);
}

// Dashboard loader
function loadDashboard() {
  const expenses = getExpenses();
  const totalInfoEl = document.getElementById('totalInfo');

  if (!expenses.length) {
    totalInfoEl.textContent = "No expenses added yet. Click 'Add Expense' to get started.";
    return;
  }

  const total = getTotalAmount(expenses);
  const people = getMaxPeopleCount(expenses);
  const perPerson = people > 0 ? total / people : 0;

  totalInfoEl.innerHTML =
    `Total spent: ₹${total.toFixed(2)}<br>` +
    `Max people in a group: ${people}<br>` +
    `Approx share per person: ₹${perPerson.toFixed(2)}`;
}

// Add expense from form
function addExpenseFromForm() {
  const titleEl = document.getElementById('title');
  const amountEl = document.getElementById('amount');
  const peopleEl = document.getElementById('people');

  const title = titleEl.value.trim();
  const amount = Number(amountEl.value);
  const people = parseInt(peopleEl.value, 10);

  if (!title || isNaN(amount) || isNaN(people) || people <= 0) {
    alert('Please enter valid title, amount and people count.');
    return;
  }

  const expenses = getExpenses();
  const sharePerPerson = amount / people;

  expenses.push({
    title,
    amount,
    people,
    sharePerPerson
  });

  saveExpenses(expenses);
  alert('Expense added successfully!');
  navigate('index.html');
}

// Summary page logic
let currentPerPerson = 0;
let peopleCount = 0;

function loadSummary() {
  const expenses = getExpenses();
  const summaryTextEl = document.getElementById('summaryText');
  const expenseListEl = document.getElementById('expenseList');

  if (!expenses.length) {
    summaryTextEl.textContent = 'No expenses to show.';
    expenseListEl.textContent = 'No expenses yet.';
    return;
  }

  const total = getTotalAmount(expenses);
  peopleCount = getMaxPeopleCount(expenses);
  currentPerPerson = peopleCount > 0 ? total / peopleCount : 0;

  summaryTextEl.innerHTML =
    `Original total: ₹${total.toFixed(2)}<br>` +
    `People in group: ${peopleCount}<br>` +
    `Each person should pay: ₹${currentPerPerson.toFixed(2)}<br><br>` +
    `You can update the total amount below if something changes.`;

  // Render expense list
  if (!expenses.length) {
    expenseListEl.textContent = 'No expenses yet.';
  } else {
    expenseListEl.innerHTML = '';
    expenses.forEach(e => {
      const div = document.createElement('div');
      div.className = 'expense-item';
      div.innerHTML = `
        <div>
          <div class="title">${e.title}</div>
          <div class="meta">₹${Number(e.amount).toFixed(2)} for ${e.people} people</div>
        </div>
        <div class="meta">₹${Number(e.sharePerPerson).toFixed(2)}/person</div>
      `;
      expenseListEl.appendChild(div);
    });
  }
}

function updateTotal() {
  const input = document.getElementById('updatedTotal');
  const val = Number(input.value);

  if (isNaN(val) || val <= 0) {
    alert('Enter a valid updated total amount.');
    return;
  }

  if (peopleCount <= 0) {
    alert('No people count found to split the bill.');
    return;
  }

  currentPerPerson = val / peopleCount;

  const summaryTextEl = document.getElementById('summaryText');
  summaryTextEl.innerHTML =
    `Updated total: ₹${val.toFixed(2)}<br>` +
    `People in group: ${peopleCount}<br>` +
    `New share per person: ₹${currentPerPerson.toFixed(2)}`;

  alert('Total updated successfully!');
}

// Browser notification
function sendShareNotification() {
  if (peopleCount <= 0 || !currentPerPerson) {
    alert('No data to notify. Add expenses first.');
    return;
  }

  const message = `Each person should pay ₹${currentPerPerson.toFixed(2)}.`;

  if (!('Notification' in window)) {
    alert(message);
    return;
  }

  if (Notification.permission === 'granted') {
    new Notification('Expense Splitter', { body: message });
    alert('Notification sent! (If you allowed notifications for this site)');
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        new Notification('Expense Splitter', { body: message });
      } else {
        alert(message);
      }
    });
  } else {
    alert(message);
  }
}
