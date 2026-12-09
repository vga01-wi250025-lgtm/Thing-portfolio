const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

const today = new Date();
const dateString = d => {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const checkin = document.getElementById('checkin');
const checkout = document.getElementById('checkout');
checkin.min = dateString(today);
const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
checkin.value = dateString(today);
checkout.min = dateString(tomorrow);
checkout.value = dateString(tomorrow);
checkin.addEventListener('change', () => {
  const next = new Date(checkin.value + 'T12:00:00');
  next.setDate(next.getDate() + 1);
  checkout.min = dateString(next);
  if (checkout.value <= checkin.value) checkout.value = dateString(next);
});
document.getElementById('availability').addEventListener('click', () => {
  if (!checkin.value || !checkout.value || checkout.value <= checkin.value) {
    alert('Please select a valid check-in and check-out date.');
    return;
  }
  alert(`Thank you! Your request: ${checkin.value} to ${checkout.value}, ${document.getElementById('guests').value}. Connect this button to your booking service to accept reservations.`);
});
