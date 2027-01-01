// Shefali's Makeover Studio: interactions
const WHATSAPP = '919179545146';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = reduceMotion ? 'auto' : 'smooth';

$('#year').textContent = new Date().getFullYear();

/* ---------- Navigation ---------- */
const navToggle = $('.nav-toggle');
const dropNav = $('#drop-nav');
const setNav = open => {
  dropNav.inert = !open;
  dropNav.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', open);
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
navToggle.addEventListener('click', () => setNav(dropNav.inert));
document.addEventListener('click', e => { if (!e.target.closest('.site-header')) setNav(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

$$('a[href^="#"]').forEach(link => link.addEventListener('click', e => {
  const target = $(link.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  setNav(false);
  scrollTo({ top: target.id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY - 66, behavior: smooth });
}));

/* ---------- Soft reveals ---------- */
if (!reduceMotion) {
  const groups = ['.intro-grid > *', '.services-head > *', '.service-card', '.bridal-copy > *', '.portfolio-head > *', '.portfolio-item', '.proof-grid > *', '.about-grid > *', '.timeline div', '.contact-inner > *'];
  const show = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    show.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  groups.forEach(sel => $$(sel).forEach((el, i) => {
    el.classList.add('soft');
    el.style.setProperty('--wait', `${(i % 4) * 90}ms`);
    show.observe(el);
  }));
}

/* ---------- Whisper: a small card that tilts in ---------- */
const whisper = $('#whisper');
let whisperTimer;
const say = text => {
  clearTimeout(whisperTimer);
  if (whisper.matches(':popover-open')) whisper.hidePopover();
  $('p', whisper).textContent = text;
  whisper.showPopover();
  whisperTimer = setTimeout(() => whisper.hidePopover(), 4200);
};

/* ---------- Booking card ---------- */
const planner = $('#planner');
const plan = $('#plan');
const done = $('#planner-done');
const hint = $('#planner-hint');
const next = $('#plan-next');
const dateInput = $('#p-date');

const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const phoneDigits = v => v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');

$$('[data-plan]').forEach(el => el.addEventListener('click', e => {
  e.preventDefault();
  setNav(false);
  if (el.dataset.plan) plan.elements.service.value = el.dataset.plan;
  dateInput.min = isoDay(new Date());
  hint.textContent = '';
  plan.hidden = false;
  done.hidden = true;
  planner.showModal();
  planner.scrollTop = 0;
}));
[planner, $('#viewer')].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
plan.addEventListener('input', e => { hint.textContent = ''; e.target.removeAttribute('aria-invalid'); });

const problem = () => {
  const { service, date, name, phone } = Object.fromEntries(new FormData(plan));
  if (!service) return ['service', 'Choose a service.'];
  if (!date || date < dateInput.min) return ['date', 'Choose a date from today onwards.'];
  if (name.trim().length < 2) return ['name', 'Add your name.'];
  if (!/^[6-9]\d{9}$/.test(phoneDigits(phone))) return ['phone', 'Enter a 10-digit mobile number.'];
  return null;
};

const petals = () => {
  if (reduceMotion) return;
  for (let i = 0; i < 26; i += 1) {
    const petal = document.createElement('i');
    petal.className = 'petal';
    petal.style.cssText = `left:${Math.random() * 100}%;--size:${9 + Math.random() * 11}px;background:${['#c88f91', '#e8c5b9', '#732f3d', '#f1d9cf'][i % 4]}`;
    planner.append(petal);
    petal.animate([
      { transform: 'translate(0,-40px) rotate(0) rotateY(0)', opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.75 },
      { transform: `translate(${(Math.random() - 0.5) * 180}px,${planner.clientHeight + 40}px) rotate(${Math.random() * 540}deg) rotateY(540deg)`, opacity: 0 },
    ], { duration: 2600 + Math.random() * 2200, delay: Math.random() * 700, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'both' }).finished.then(() => petal.remove(), () => petal.remove());
  }
};

plan.addEventListener('submit', async e => {
  e.preventDefault();
  const issue = problem();
  if (issue) {
    hint.textContent = issue[1];
    plan.elements[issue[0]].setAttribute('aria-invalid', 'true');
    plan.elements[issue[0]].focus();
    planner.classList.remove('is-nudged');
    void planner.offsetWidth;
    planner.classList.add('is-nudged');
    return;
  }

  next.classList.add('is-busy');
  await new Promise(resolve => setTimeout(resolve, 1400));
  next.classList.remove('is-busy');
  if (!planner.open) return;

  const { service, date, part, name, phone } = Object.fromEntries(new FormData(plan));
  const day = new Date(`${date}T12:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#done-title').textContent = `Lovely, ${name.trim().split(/\s+/)[0]}.`;
  $('#done-text').textContent = `${service}, ${day}, ${part.toLowerCase()}. Send it to the studio and the team will confirm your time.`;
  $('#done-wa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `Hi Shefali's Makeover Studio, I'd like to book an appointment.\nService: ${service}\nDate: ${day}, ${part}\nName: ${name.trim()}\nPhone: ${phoneDigits(phone)}`)}`;
  plan.hidden = true;
  done.hidden = false;
  planner.scrollTop = 0;
  $('#done-title').focus({ preventScroll: true });
  petals();
  say('Your request is ready to send');
});

/* ---------- Gallery ---------- */
const viewer = $('#viewer');
const viewerImg = $('#viewer-img');
const shots = $$('.portfolio-item').map(item => ({
  name: $('figcaption', item).textContent,
  src: item.style.getPropertyValue('--bg').match(/url\(["']?(.+?)["']?\)/)[1].replace(/~mv2\.(jpe?g)$/, '~mv2.$1/v1/fit/w_1400,h_1400,q_85/view.$1'),
}));
let shot = 0;
const showShot = (i, dir = 0) => {
  shot = (i + shots.length) % shots.length;
  viewerImg.src = shots[shot].src;
  viewerImg.alt = shots[shot].name;
  $('#viewer-name').textContent = `${shots[shot].name} · ${shot + 1} of ${shots.length}`;
  if (!reduceMotion) viewerImg.animate([{ opacity: 0, transform: `translateX(${dir * 50}px) scale(1.06)` }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
};
$$('.view').forEach((button, i) => button.addEventListener('click', () => { showShot(i); viewer.showModal(); }));
$('#viewer-prev').addEventListener('click', () => showShot(shot - 1, -1));
$('#viewer-next').addEventListener('click', () => showShot(shot + 1, 1));
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') showShot(shot - 1, -1);
  if (e.key === 'ArrowRight') showShot(shot + 1, 1);
});
let touchX = null;
viewer.addEventListener('pointerdown', e => { touchX = e.clientX; });
viewer.addEventListener('pointerup', e => {
  const moved = touchX === null ? 0 : e.clientX - touchX;
  touchX = null;
  if (Math.abs(moved) > 50) showShot(shot - Math.sign(moved), -Math.sign(moved));
});
