'use strict';
const menu = document.querySelector('.menu-btn');
const navigation = document.querySelector('.nav-links');
function closeMenu() { navigation.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => { const open = navigation.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && navigation.classList.contains('open')) { closeMenu(); menu.focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.navbar')) closeMenu(); });
document.getElementById('year').textContent = new Date().getFullYear();
const cards = [...document.querySelectorAll('[data-category]')];
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
  cards.forEach(card => { card.hidden = button.dataset.filter !== 'all' && !card.dataset.category.split(' ').includes(button.dataset.filter); });
  document.getElementById('filter-status').textContent = `${cards.filter(c => !c.hidden).length} conditions shown`;
}));
const form = document.getElementById('appointment-form');
const date = document.getElementById('date');
const phone = document.getElementById('phone');
const nameInput = document.getElementById('name');
const review = document.getElementById('booking-review');
function lahoreToday() { const parts = new Intl.DateTimeFormat('en', {timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()); const part = type => parts.find(p => p.type === type).value; return `${part('year')}-${part('month')}-${part('day')}`; }
date.min = lahoreToday();
form.addEventListener('input', event => { event.target.setCustomValidity?.(''); review.hidden = true; });
form.addEventListener('change', () => { review.hidden = true; });
form.addEventListener('submit', event => {
  event.preventDefault(); date.min = lahoreToday();
  const digits = phone.value.replace(/\D/g, '');
  nameInput.setCustomValidity(nameInput.value.trim() ? '' : 'Please enter the patient name.');
  phone.setCustomValidity(/^\+?[\d\s()-]+$/.test(phone.value.trim()) && digits.length >= 10 && digits.length <= 15 ? '' : 'Enter a valid contact number with 10 to 15 digits.');
  date.setCustomValidity(date.value >= date.min ? '' : 'Choose today or a future date in Lahore.');
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const fields = [['Patient',data.get('name').trim()],['Contact phone',phone.value.trim()],['Preferred date (Lahore)',date.value],['Visit type',data.get('visit')],['Reason',data.get('reason')],['Message',data.get('message').trim() || 'Not provided']];
  const summary = document.getElementById('booking-summary'); summary.replaceChildren();
  fields.forEach(([key,value]) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = key; dd.textContent = value; summary.append(dt,dd); });
  const message = 'Appointment request — Movement Disorders Clinic Lahore\nDr Danish Bhatti, MD, FAAN\n\n' + fields.map(([k,v]) => `${k}: ${v}`).join('\n') + '\n\nPlease confirm availability, timing and consultation fee.';
  const request = {
    id: `REQ-${Date.now().toString().slice(-6)}`,
    name: data.get('name').trim(),
    phone: phone.value.trim(),
    date: date.value,
    visit: data.get('visit'),
    reason: data.get('reason'),
    message: data.get('message').trim(),
    status: 'new',
    createdAt: new Date().toISOString()
  };
  const requests = JSON.parse(localStorage.getItem('movementClinicAppointments') || '[]');
  requests.unshift(request);
  localStorage.setItem('movementClinicAppointments', JSON.stringify(requests));
  document.getElementById('send-request').href = 'https://wa.me/923087912740?text=' + encodeURIComponent(message);
  document.getElementById('email-request').href = 'mailto:info@movementcliniclahore.com?subject=Appointment%20request&body=' + encodeURIComponent(message);
  review.hidden = false; review.focus({preventScroll:true}); review.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',block:'center'});
});
document.getElementById('edit-request').addEventListener('click', () => { review.hidden = true; nameInput.focus(); });
