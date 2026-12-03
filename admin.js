'use strict';
const storeKey = 'movementClinicAppointments';
const statusLabels = {new:'New', confirmed:'Confirmed', completed:'Completed', cancelled:'Cancelled'};
let requests = JSON.parse(localStorage.getItem(storeKey) || '[]');
let selectedId = null;
const $ = id => document.getElementById(id);
const usersKey = 'movementClinicUsers';
const roleLabels = {admin: 'Admin', patient: 'Patient', doctor: 'Doctor'};
const demoUsers = Object.entries(roleLabels).map(([role, label]) => ({
  name: `Demo ${label}`,
  role
}));

function loadUsers() {
  return JSON.parse(localStorage.getItem(usersKey) || 'null') ?? demoUsers;
}

function renderUsers() {
  const rows = loadUsers().map(user => {
    const row = document.createElement('tr');
    row.insertCell().textContent = user.name;
    row.insertCell().textContent = roleLabels[user.role];
    return row;
  });
  $('users-body').replaceChildren(...rows);
}

$('user-name').addEventListener('input', event => event.target.setCustomValidity(''));
$('user-form').addEventListener('submit', event => {
  event.preventDefault();
  const nameInput = $('user-name');
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.setCustomValidity('Enter a name.');
    nameInput.reportValidity();
    return;
  }
  const role = $('user-role').value;
  const users = loadUsers();
  users.push({name, role});
  try {
    localStorage.setItem(usersKey, JSON.stringify(users));
  } catch {
    $('user-feedback').textContent = 'Could not save the user in this browser.';
    return;
  }
  renderUsers();
  event.currentTarget.reset();
  $('user-feedback').textContent = `${name} added as ${roleLabels[role]}.`;
  nameInput.focus();
});

window.addEventListener('storage', event => {
  if (event.key === usersKey || event.key === null) renderUsers();
});
renderUsers();
function save() { localStorage.setItem(storeKey, JSON.stringify(requests)); }
function formatDate(value) { if (!value) return '—'; return new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(`${value}T00:00:00`)); }
function formatReceived(value) { return new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(value)); }
function render() {
  const search = $('search').value.toLowerCase().trim(), status = $('status-filter').value, dateFilter = $('date-filter').value;
  const today = new Date().toISOString().slice(0,10);
  const visible = requests.filter(item => {
    const haystack = `${item.name} ${item.phone} ${item.id} ${item.reason}`.toLowerCase();
    return (!search || haystack.includes(search)) && (status === 'all' || item.status === status) && (dateFilter === 'all' || (dateFilter === 'upcoming' ? item.date >= today : item.date < today));
  });
  $('appointments-body').innerHTML = visible.map(item => `<tr><td><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.phone)} · ${item.id}</small></td><td>${formatDate(item.date)}<small>${escapeHtml(item.visit || '')}</small></td><td>${escapeHtml(item.reason || '—')}</td><td><span class="status status-${item.status}">${statusLabels[item.status] || item.status}</span></td><td>${formatReceived(item.createdAt)}</td><td><button class="more-btn" data-id="${item.id}">View</button></td></tr>`).join('');
  $('empty-state').hidden = visible.length !== 0;
  $('total-count').textContent = requests.length; $('new-count').textContent = requests.filter(x=>x.status==='new').length; $('confirmed-count').textContent = requests.filter(x=>x.status==='confirmed').length;
  const month = new Date().toISOString().slice(0,7); $('month-count').textContent = requests.filter(x=>x.date.startsWith(month)).length;
  document.querySelectorAll('.more-btn').forEach(btn => btn.addEventListener('click', () => openDetails(btn.dataset.id)));
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char])); }
function openDetails(id) { const item = requests.find(x => x.id === id); if (!item) return; selectedId = id; $('dialog-name').textContent = item.name; $('dialog-id').textContent = `${item.id} · ${statusLabels[item.status] || item.status}`; $('dialog-details').innerHTML = [['Phone',item.phone],['Preferred date',formatDate(item.date)],['Visit type',item.visit],['Reason',item.reason],['Message',item.message || 'Not provided'],['Received',formatReceived(item.createdAt)]].map(([k,v])=>`<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join(''); $('details-dialog').showModal(); }
document.querySelectorAll('[data-dialog-status]').forEach(button => button.addEventListener('click', () => { const item = requests.find(x => x.id === selectedId); if (!item) return; item.status = button.dataset.dialogStatus; save(); $('details-dialog').close(); render(); }));
['search','status-filter','date-filter'].forEach(id => $(id).addEventListener('input', render));
$('close-dialog').addEventListener('click', () => $('details-dialog').close());
$('dismiss-notice').addEventListener('click', e => e.currentTarget.closest('.notice').remove());
$('menu-toggle').addEventListener('click', () => $('sidebar').classList.toggle('open'));
$('export-csv').addEventListener('click', () => { const columns = ['id','name','phone','date','visit','reason','status','message','createdAt']; const csv = [columns.join(','), ...requests.map(item => columns.map(key => `"${String(item[key] ?? '').replaceAll('"','""')}"`).join(','))].join('\n'); const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); link.download = 'movement-clinic-appointments.csv'; link.click(); URL.revokeObjectURL(link.href); });
render();
