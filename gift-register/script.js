const storageKeys = {
  inventory: 'giftRegisterInventory',
  transactions: 'giftRegisterTransactions',
  users: 'giftRegisterUsers',
  auth: 'giftRegisterAuth'
};

const seedInventory = [
  { id: 'INV-001', name: 'Branded Mug', category: 'Corporate Gifts', quantity: 35, reorderLevel: 10, unitCost: 6, supplier: 'BrandCraft', dateReceived: '2026-04-12', status: 'In Stock' },
  { id: 'INV-002', name: 'Notebook', category: 'Stationery', quantity: 80, reorderLevel: 20, unitCost: 3, supplier: 'Paper Hub', dateReceived: '2026-04-14', status: 'In Stock' },
  { id: 'INV-003', name: 'Water Bottle', category: 'Promotional', quantity: 9, reorderLevel: 12, unitCost: 8, supplier: 'AquaPrint', dateReceived: '2026-04-10', status: 'Low Stock' },
  { id: 'INV-004', name: 'T-Shirt', category: 'Apparel', quantity: 22, reorderLevel: 8, unitCost: 12, supplier: 'WearPro', dateReceived: '2026-04-16', status: 'In Stock' }
];

const seedTransactions = [
  { id: 'TRX-001', recipient: 'Corporate Client A', department: 'Sales', item: 'Branded Mug', quantity: 4, issuedBy: 'Admin User', dateIssued: '2026-04-18', purpose: 'Client appreciation', notes: 'VIP meeting' },
  { id: 'TRX-002', recipient: 'New Intern Cohort', department: 'HR', item: 'Notebook', quantity: 10, issuedBy: 'Intern User', dateIssued: '2026-04-19', purpose: 'Orientation', notes: 'Welcome pack' }
];

const seedUsers = [
  { id: 1, name: 'Admin User', email: 'admin@giftregister.com', role: 'Admin', status: 'Active', lastActive: 'Today' },
  { id: 2, name: 'Intern User', email: 'intern@giftregister.com', role: 'Intern', status: 'Active', lastActive: 'Today' }
];

let inventory = JSON.parse(localStorage.getItem(storageKeys.inventory)) || seedInventory;
let transactions = JSON.parse(localStorage.getItem(storageKeys.transactions)) || seedTransactions;
let users = JSON.parse(localStorage.getItem(storageKeys.users)) || seedUsers;
let currentUser = JSON.parse(localStorage.getItem(storageKeys.auth)) || null;

function saveAll() {
  localStorage.setItem(storageKeys.inventory, JSON.stringify(inventory));
  localStorage.setItem(storageKeys.transactions, JSON.stringify(transactions));
  localStorage.setItem(storageKeys.users, JSON.stringify(users));
  if (currentUser) localStorage.setItem(storageKeys.auth, JSON.stringify(currentUser));
  else localStorage.removeItem(storageKeys.auth);
}

function showNotice(message, type = 'success', targetId = 'globalNotice') {
  const el = document.getElementById(targetId);
  el.className = `notice ${type}`;
  el.textContent = message;
  setTimeout(() => {
    el.className = 'notice';
    el.textContent = '';
  }, 2600);
}

function login() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const matchedUser = users.find(user => user.email.toLowerCase() === email);
  if (!matchedUser) {
    showNotice('User not found. Use admin@giftregister.com or intern@giftregister.com', 'error', 'loginNotice');
    return;
  }
  currentUser = matchedUser;
  saveAll();
  initializeApp();
}

function logout() {
  currentUser = null;
  saveAll();
  document.getElementById('app').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
}

function initializeApp() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('currentUserName').textContent = currentUser.name;
  document.getElementById('currentUserRole').textContent = currentUser.role;
  renderAll();
}

function showView(viewName, button) {
  document.querySelectorAll('.view').forEach(view => view.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(viewName + 'View').classList.remove('hidden');
  if (button) button.classList.add('active');
  const titleMap = {
    dashboard: 'Dashboard',
    inventory: 'Inventory',
    transactions: 'Transactions',
    users: 'Users',
    reports: 'Reports'
  };
  document.getElementById('pageTitle').textContent = titleMap[viewName];
}

function renderAll() {
  saveAll();
  renderStats();
  renderRecentTransactions();
  renderLowStock();
  renderInventoryFilters();
  renderInventory();
  renderTransactionOptions();
  renderTransactions();
  renderUsers();
  renderReports();
}

function renderStats() {
  const totalItems = inventory.length;
  const availableStock = inventory.reduce((sum, item) => sum + Number(item.quantity), 0);
  const lowStock = inventory.filter(item => Number(item.quantity) <= Number(item.reorderLevel)).length;
  const issued = transactions.reduce((sum, trx) => sum + Number(trx.quantity), 0);
  document.getElementById('statItems').textContent = totalItems;
  document.getElementById('statStock').textContent = availableStock;
  document.getElementById('statLow').textContent = lowStock;
  document.getElementById('statIssued').textContent = issued;
}

function renderRecentTransactions() {
  const container = document.getElementById('recentTransactions');
  container.innerHTML = '';
  const items = transactions.slice(0, 5);
  if (!items.length) {
    container.innerHTML = '<p class="muted">No transactions recorded yet.</p>';
    return;
  }
  items.forEach(trx => {
    container.innerHTML += `
      <div class="list-item">
        <strong>${trx.item} → ${trx.recipient}</strong>
        <div class="muted">${trx.department} • ${trx.dateIssued} • ${trx.quantity} issued</div>
      </div>
    `;
  });
}

function renderLowStock() {
  const alerts = inventory.filter(item => Number(item.quantity) <= Number(item.reorderLevel));
  const container = document.getElementById('lowStockAlerts');
  container.innerHTML = '';
  if (!alerts.length) {
    container.innerHTML = '<p class="muted">No current low-stock alerts.</p>';
    return;
  }
  alerts.forEach(item => {
    container.innerHTML += `
      <div class="list-item">
        <strong>${item.name}</strong>
        <div class="muted">Only ${item.quantity} left. Reorder level is ${item.reorderLevel}.</div>
      </div>
    `;
  });
}

function renderInventoryFilters() {
  const select = document.getElementById('inventoryCategoryFilter');
  const categories = ['All', ...new Set(inventory.map(item => item.category))];
  const currentValue = select.value || 'All';
  select.innerHTML = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
  select.value = categories.includes(currentValue) ? currentValue : 'All';
}

function renderInventory() {
  const body = document.getElementById('inventoryTableBody');
  const search = document.getElementById('inventorySearch').value.trim().toLowerCase();
  const category = document.getElementById('inventoryCategoryFilter').value;
  const filtered = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search) || item.id.toLowerCase().includes(search);
    const matchesCategory = category === 'All' || item.category === category;
    return matchesSearch && matchesCategory;
  });

  body.innerHTML = '';
  filtered.forEach(item => {
    const statusClass = item.status === 'Low Stock' ? 'status-low' : 'status-ok';
    body.innerHTML += `
      <tr>
        <td>${item.id}</td>
        <td>${item.name}</td>
        <td>${item.category}</td>
        <td>${item.quantity}</td>
        <td><span class="status-pill ${statusClass}">${item.status}</span></td>
        <td>
          <div class="row-actions">
            <button class="action-issue" onclick="prefillTransaction(${JSON.stringify(item.name)})">Issue</button>
            ${currentUser.role === 'Admin' ? `<button class="action-delete" onclick="deleteInventory('${item.id}')">Delete</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  });
}

function prefillTransaction(itemName) {
  document.getElementById('trxItem').value = itemName;
  showView('transactions', document.querySelector('[data-view="transactions"]'));
}

function addInventoryItem() {
  const name = document.getElementById('itemName').value.trim();
  const category = document.getElementById('itemCategory').value.trim();
  const quantity = Number(document.getElementById('itemQuantity').value);
  const reorderLevel = Number(document.getElementById('itemReorder').value);
  const unitCost = Number(document.getElementById('itemUnitCost').value);
  const supplier = document.getElementById('itemSupplier').value.trim();
  const dateReceived = document.getElementById('itemDate').value;

  if (!name || !category || !supplier) {
    showNotice('Please complete the inventory form first.', 'error');
    return;
  }

  const item = {
    id: `INV-${String(inventory.length + 1).padStart(3, '0')}`,
    name, category, quantity, reorderLevel, unitCost, supplier, dateReceived,
    status: quantity <= reorderLevel ? 'Low Stock' : 'In Stock'
  };

  inventory.unshift(item);
  document.getElementById('itemName').value = '';
  document.getElementById('itemCategory').value = 'Corporate Gifts';
  document.getElementById('itemQuantity').value = 0;
  document.getElementById('itemReorder').value = 0;
  document.getElementById('itemUnitCost').value = 0;
  document.getElementById('itemSupplier').value = '';
  document.getElementById('itemDate').value = '';
  renderAll();
  showNotice('Inventory item added successfully.');
}

function deleteInventory(id) {
  if (currentUser.role !== 'Admin') {
    showNotice('Only admins can delete inventory.', 'error');
    return;
  }
  inventory = inventory.filter(item => item.id !== id);
  renderAll();
  showNotice('Inventory item deleted successfully.');
}

function renderTransactionOptions() {
  const select = document.getElementById('trxItem');
  select.innerHTML = inventory.map(item => `<option value="${item.name}">${item.name}</option>`).join('');
}

function addTransaction() {
  const recipient = document.getElementById('trxRecipient').value.trim();
  const department = document.getElementById('trxDepartment').value.trim();
  const itemName = document.getElementById('trxItem').value;
  const quantity = Number(document.getElementById('trxQuantity').value);
  const dateIssued = document.getElementById('trxDate').value;
  const purpose = document.getElementById('trxPurpose').value.trim();
  const notes = document.getElementById('trxNotes').value.trim();

  if (!recipient || !itemName || !dateIssued) {
    showNotice('Please complete the transaction form first.', 'error');
    return;
  }

  const item = inventory.find(entry => entry.name === itemName);
  if (!item) {
    showNotice('Selected item was not found in inventory.', 'error');
    return;
  }
  if (quantity > item.quantity) {
    showNotice('Not enough stock available.', 'error');
    return;
  }

  item.quantity -= quantity;
  item.status = item.quantity <= item.reorderLevel ? 'Low Stock' : 'In Stock';

  transactions.unshift({
    id: `TRX-${String(transactions.length + 1).padStart(3, '0')}`,
    recipient, department, item: itemName, quantity, issuedBy: currentUser.name, dateIssued, purpose, notes
  });

  document.getElementById('trxRecipient').value = '';
  document.getElementById('trxDepartment').value = '';
  document.getElementById('trxQuantity').value = 1;
  document.getElementById('trxDate').value = '';
  document.getElementById('trxPurpose').value = '';
  document.getElementById('trxNotes').value = '';
  renderAll();
  showNotice('Transaction recorded successfully.');
}

function renderTransactions() {
  const body = document.getElementById('transactionsTableBody');
  body.innerHTML = '';
  transactions.forEach(trx => {
    body.innerHTML += `
      <tr>
        <td>${trx.id}</td>
        <td>${trx.recipient}</td>
        <td>${trx.item}</td>
        <td>${trx.quantity}</td>
        <td>${trx.issuedBy}</td>
        <td>${trx.dateIssued}</td>
      </tr>
    `;
  });
}

function addUser() {
  if (currentUser.role !== 'Admin') {
    showNotice('Only admins can add users.', 'error');
    return;
  }

  const name = document.getElementById('userName').value.trim();
  const email = document.getElementById('userEmail').value.trim();
  const role = document.getElementById('userRole').value;

  if (!name || !email) {
    showNotice('Please complete the user form first.', 'error');
    return;
  }

  users.unshift({
    id: users.length + 1,
    name, email, role,
    status: 'Active',
    lastActive: 'Just now'
  });

  document.getElementById('userName').value = '';
  document.getElementById('userEmail').value = '';
  document.getElementById('userRole').value = 'Intern';
  renderAll();
  showNotice('User added successfully.');
}

function renderUsers() {
  const body = document.getElementById('usersTableBody');
  body.innerHTML = '';
  users.forEach(user => {
    body.innerHTML += `
      <tr>
        <td>${user.name}</td>
        <td>${user.email}</td>
        <td><span class="role-badge">${user.role}</span></td>
        <td>${user.status}</td>
        <td>${user.lastActive}</td>
      </tr>
    `;
  });
}

function renderReports() {
  const issuedMap = {};
  transactions.forEach(trx => {
    issuedMap[trx.item] = (issuedMap[trx.item] || 0) + Number(trx.quantity);
  });

  const mostIssuedList = document.getElementById('mostIssuedList');
  mostIssuedList.innerHTML = '';
  Object.entries(issuedMap).sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([item, qty]) => {
    mostIssuedList.innerHTML += `<div class="list-item"><strong>${item}</strong><div class="muted">${qty} issued</div></div>`;
  });
  if (!mostIssuedList.innerHTML) mostIssuedList.innerHTML = '<p class="muted">No issue data available yet.</p>';

  const lowStockReport = document.getElementById('lowStockReport');
  lowStockReport.innerHTML = '';
  const lowItems = inventory.filter(item => Number(item.quantity) <= Number(item.reorderLevel));
  lowItems.forEach(item => {
    lowStockReport.innerHTML += `<div class="list-item"><strong>${item.name}</strong><div class="muted">${item.quantity} remaining</div></div>`;
  });
  if (!lowStockReport.innerHTML) lowStockReport.innerHTML = '<p class="muted">No low stock items right now.</p>';

  const totalStock = inventory.reduce((sum, item) => sum + Number(item.quantity), 0);
  document.getElementById('systemSnapshot').innerHTML = `
    <div class="list-item"><strong>Total users</strong><div class="muted">${users.length}</div></div>
    <div class="list-item"><strong>Total transactions</strong><div class="muted">${transactions.length}</div></div>
    <div class="list-item"><strong>Total inventory units</strong><div class="muted">${totalStock}</div></div>
    <div class="list-item"><strong>Admins</strong><div class="muted">${users.filter(user => user.role === 'Admin').length}</div></div>
  `;
}

function exportCSV(type) {
  const data = type === 'inventory' ? inventory : transactions;
  if (!data.length) {
    showNotice(`No ${type} data to export.`, 'error');
    return;
  }
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(header => JSON.stringify(row[header] ?? '')).join(','));
  const csv = [headers.join(','), ...rows].join('\\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${type}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showNotice(`${type} exported successfully.`);
}

if (currentUser) initializeApp();
