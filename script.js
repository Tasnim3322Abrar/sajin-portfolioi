const $ = s => document.querySelectorAll(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const head = document.getElementById('head');
const pupils = document.getElementById('pupils');
const mouth = document.getElementById('mouth');

// Head follows mouse or finger
function look(e) {
  if (calm) return;
  const r = head.getBoundingClientRect();
  const clamp = v => Math.max(-1, Math.min(1, v));
  const x = clamp((e.clientX - r.left - r.width / 2) / 400);
  const y = clamp((e.clientY - r.top - r.height / 2) / 400);
  head.style.transform = `rotateY(${x * 28}deg) rotateX(${-y * 20}deg)`;
  $('#head [data-d]').forEach(p =>
    p.style.transform = `translate(${x * p.dataset.d}px, ${y * p.dataset.d}px)`);
  pupils.style.transform = `translate(${x * 8}px, ${y * 5}px)`;
}
addEventListener('pointermove', look);
addEventListener('pointerdown', look);

// Click for a big smile
head.addEventListener('click', () => {
  mouth.setAttribute('d', 'M128 237q22 30 44-2');
  setTimeout(() => mouth.setAttribute('d', 'M130 240q20 9 40-2'), 1200);
});

// Typing effect
const words = ['Tasnim Abrar Sajin', 'a student', 'a developer', 'an ML enthusiast'];
const typed = document.getElementById('typed');
let w = 0, c = words[0].length, del = true;
function type() {
  c += del ? -1 : 1;
  typed.textContent = words[w].slice(0, c);
  let wait = del ? 60 : 110;
  if (!del && c === words[w].length) { del = true; wait = 1500; }
  else if (del && c === 0) { del = false; w = (w + 1) % words.length; }
  setTimeout(type, wait);
}
if (!calm) setTimeout(type, 2000);

// Skill filter
$('[data-f]').forEach(b => b.onclick = () => {
  $('[data-f]').forEach(x => x.classList.toggle('on', x === b));
  $('.chips li').forEach(li => li.classList.toggle('off',
    b.dataset.f !== 'all' && !li.dataset.c.split(' ').includes(b.dataset.f)));
});

// 3D tilt on project cards
$('.tilt').forEach(card => {
  card.onpointermove = e => {
    if (calm) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
  };
  card.onpointerleave = () => card.style.transform = '';
});

// Reveal sections on scroll
const io = new IntersectionObserver(list => list.forEach(i => {
  if (i.isIntersecting) { i.target.classList.remove('hide'); io.unobserve(i.target); }
}), { threshold: .1 });
$('.reveal').forEach(s => { s.classList.add('hide'); io.observe(s); });

// Phone menu
const menu = document.getElementById('menu');
const links = document.getElementById('links');
const setMenu = open => {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
};
menu.onclick = () => setMenu(!links.classList.contains('open'));
$('#links a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Light and dark mode
const root = document.documentElement;
const theme = document.getElementById('theme');
theme.onclick = () => {
  const flip = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.theme = root.dataset.theme; } catch (e) {}
  };
  if (!document.startViewTransition || calm) return flip();
  const r = theme.getBoundingClientRect();
  root.style.setProperty('--tx', r.left + r.width / 2 + 'px');
  root.style.setProperty('--ty', r.top + r.height / 2 + 'px');
  document.startViewTransition(flip);
};

// Education line fills as you scroll, and each step lights up
const line = document.querySelector('.timeline');
function fill() {
  const r = line.getBoundingClientRect();
  const atEnd = innerHeight + scrollY >= document.body.scrollHeight - 5;
  const done = atEnd ? r.height : Math.max(0, Math.min(r.height, innerHeight * .7 - r.top));
  line.style.setProperty('--fill', done + 'px');
  $('.timeline li').forEach(li => li.classList.toggle('lit', li.offsetTop + 28 <= done));
}
addEventListener('scroll', fill, { passive: true });
addEventListener('resize', fill);
fill();

// Constellation that connects to your pointer
const cv = document.getElementById('stars'), ctx = cv.getContext('2d');
let dots = [], mx = -999, my = -999, seen = true;
function size() {
  cv.width = cv.offsetWidth; cv.height = cv.offsetHeight;
  dots = Array.from({ length: Math.min(90, cv.width / 14) }, () => ({
    x: Math.random() * cv.width, y: Math.random() * cv.height,
    vx: Math.random() - .5, vy: Math.random() - .5 }));
}
function link(a, x, y, max) {
  const d = Math.hypot(a.x - x, a.y - y);
  if (d > max) return;
  ctx.globalAlpha = 1 - d / max;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x, y); ctx.stroke();
}
function draw() {
  if (seen) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = ctx.strokeStyle = getComputedStyle(root).getPropertyValue('--accent').trim();
    dots.forEach((a, i) => {
      a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > cv.width) a.vx *= -1;
      if (a.y < 0 || a.y > cv.height) a.vy *= -1;
      ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(a.x, a.y, 2.5, 0, 7); ctx.fill();
      dots.slice(i + 1).forEach(b => link(a, b.x, b.y, 100));
      link(a, mx, my, 180);
    });
  }
  if (!calm) requestAnimationFrame(draw);
}
addEventListener('pointermove', e => {
  const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
});
addEventListener('resize', () => { if (cv.offsetWidth !== cv.width) size(); });
new IntersectionObserver(e => seen = e[0].isIntersecting).observe(cv);
size(); draw();

// Scroll progress bar
const bar = document.getElementById('progress');
addEventListener('scroll', () =>
  bar.style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight)})`, { passive: true });

// Glow that follows the pointer across cards
$('article, .timeline li, .term, .chips li, dl div').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', e.clientX - r.left + 'px');
  c.style.setProperty('--my', e.clientY - r.top + 'px');
}));

// Terminal
const answers = {
  help: 'Try: about, skills, projects, education, hire, clear',
  about: 'CSE student at the University of Asia Pacific who likes building intelligent systems.',
  skills: 'Python, JavaScript, Java, C, HTML, CSS, machine learning, data structures.',
  projects: 'ASLoj online judge and the UAP CSE website.',
  education: 'BSc in CSE, University of Asia Pacific. CGPA 3.69 / 4.0.',
  hire: 'Great choice! Write to tasnimabrar2000@gmail.com'
};
const log = document.getElementById('log'), cmd = document.getElementById('cmd');
let timer;
function run(text) {
  const key = text.trim().toLowerCase();
  if (!key) return;
  clearInterval(timer);
  if (key === 'clear') return log.textContent = '';
  const out = Object.hasOwn(answers, key) ? answers[key] : 'Unknown command. Type help.';
  let n = 0;
  timer = setInterval(() => {
    log.textContent = `$ ${key}\n${out.slice(0, ++n)}`;
    if (n >= out.length) clearInterval(timer);
  }, 15);
}
cmd.onkeydown = e => { if (e.key === 'Enter') { run(cmd.value); cmd.value = ''; } };
$('.cmds button').forEach(b => b.onclick = () => run(b.textContent));

// Comment form: emails each comment to you through FormSubmit
const form = document.getElementById('comment');
const note = document.getElementById('status');
form.onsubmit = async e => {
  e.preventDefault();
  const send = form.querySelector('button');
  const data = Object.fromEntries(new FormData(form));
  send.disabled = true;
  note.textContent = 'Sending…';
  try {
    const res = await fetch('https://formsubmit.co/ajax/tasnimabrar2000@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...data, _subject: 'New portfolio comment' })
    });
    const out = await res.json();
    if (!res.ok || String(out.success) !== 'true') throw new Error();
    form.reset();
    note.textContent = 'Comment sent. Thank you!';
  } catch (err) {
    note.textContent = 'Your comment was not sent. Please email tasnimabrar2000@gmail.com instead.';
  }
  send.disabled = false;
};
