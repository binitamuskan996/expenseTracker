const expenseForm = document.getElementById('expenseForm');
const expenseList = document.getElementById('expenseList');

expenseForm.addEventListener('submit', onSubmit);

function onSubmit(e) {
  e.preventDefault();

  const amount = document.getElementById('amount').value.trim();
  const description = document.getElementById('description').value.trim();
  const category = document.getElementById('category').value;

  if (!amount || !description || !category) return;

  const id = Date.now().toString(); // unique id as string
  const expense = { id, amount, description, category };

  // Save to localStorage
  localStorage.setItem(id, JSON.stringify(expense));

  // Show in UI
  appendExpenseToList(expense);

  expenseForm.reset();
}

function appendExpenseToList(expense) {
  // li with data-id so we can remove/edit it later
  const li = document.createElement('li');
  li.className = 'list-group-item d-flex justify-content-between align-items-center';
  li.dataset.id = expense.id;
  li.innerHTML = `
    <div>
      <strong>${expense.amount}</strong> - ${escapeHtml(expense.description)} <em>(${escapeHtml(expense.category)})</em>
    </div>
    <div>
      <button class="btn btn-sm btn-danger me-2 btn-delete">Delete</button>
      <button class="btn btn-sm btn-warning btn-edit">Edit</button>
    </div>
  `;

  // attach listeners to the buttons inside this li
  li.querySelector('.btn-delete').addEventListener('click', () => deleteExpense(expense.id, li));
  li.querySelector('.btn-edit').addEventListener('click', () => editExpense(expense.id, li));

  expenseList.appendChild(li);
}

function deleteExpense(id, liElement) {
  // remove from localStorage
  localStorage.removeItem(id);
  // remove from DOM
  if (liElement && liElement.remove) liElement.remove();
}

function editExpense(id, liElement) {
  const raw = localStorage.getItem(id);
  if (!raw) {
    // item not found (maybe already deleted)
    if (liElement) liElement.remove();
    return;
  }

  const expense = JSON.parse(raw);

  // Prefill form fields with expense values
  document.getElementById('amount').value = expense.amount;
  document.getElementById('description').value = expense.description;
  document.getElementById('category').value = expense.category;

  // Remove existing entry so when user submits edited version we create a new one
  localStorage.removeItem(id);
  if (liElement && liElement.remove) liElement.remove();
}

/* --- small helper: escape text to avoid accidental HTML injection --- */
function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
