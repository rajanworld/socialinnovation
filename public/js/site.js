/* Social Innovation Network — site behaviour (menu, scroll effects, forms) */

/* ------------------------------------------------------------------
   FORMS
   Every form on the site is sent to the address below as JSON.
   It works with Web3Forms (https://web3forms.com) out of the box:
   paste the access key between the quotes and the forms go live.
   While the key is empty, forms show a "not connected yet" notice.
------------------------------------------------------------------- */
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const FORM_ACCESS_KEY = 'b72dbead-2fd8-418f-bc76-9e39d2235bed';

document.documentElement.classList.add('js');

// Header: solid background after scrolling, mobile menu toggle
const header = document.getElementById('site-header');
const toggle = document.querySelector('.nav-toggle');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });
toggle.addEventListener('click', () => {
  const open = header.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
});

// Fade sections in as they scroll into view
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Background videos play by themselves, smoothly, and never show a play button.
// 1. The still image shows first while the whole clip downloads, so it can't stop and start on slow internet.
// 2. Clips further down the page wait until the visitor scrolls near them, and pause when out of sight.
// 3. Browsers that block background video (iPhone or Mac Low Power Mode) get the same clip as a moving
//    image. Safari can show the clip itself that way; anything else uses the .webp copy.
// Visitors who ask their device for reduced motion or data saving keep the still image.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
document.querySelectorAll('video[data-bg]').forEach((v) => {
  if (v.controls) { if (calm) { v.removeAttribute('autoplay'); v.pause(); } return; }
  const file = v.querySelector('source').getAttribute('src');
  const swap = (tries) => {
    const img = new Image();
    img.className = v.className;
    img.alt = '';
    img.src = v.poster;
    v.replaceWith(img);
    const next = () => {
      if (!tries.length) return;
      const test = new Image();
      test.onload = () => { img.src = test.src; };
      test.onerror = next;
      test.src = tries.shift();
    };
    next();
  };
  if (calm) return swap([]);
  v.muted = true;
  // The leaner copy looks the same; used where the browser supports it (Safari, most phones)
  const lean = v.dataset.smooth && v.canPlayType('video/mp4; codecs="hvc1"') ? v.dataset.smooth : file;
  let ready = false;
  let visible = false;
  const play = () => {
    if (!ready || !visible || document.hidden || !v.isConnected || !v.paused) return;
    const p = v.play();
    if (p) p.catch((err) => { if (err.name === 'NotAllowedError') swap([v.src, lean, file.replace('.mp4', '.webp')]); });
  };
  const load = async () => {
    try {
      const res = await fetch(lean);
      if (!res.ok) throw new Error(String(res.status));
      v.src = URL.createObjectURL(await res.blob());
    } catch { v.src = file; }
    ready = true;
    play();
  };
  const near = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { near.disconnect(); load(); } }, { rootMargin: '600px' });
  const seen = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) play(); else v.pause(); });
  near.observe(v);
  seen.observe(v);
  window.addEventListener('pageshow', play);
  document.addEventListener('visibilitychange', play);
});

// Pop-up forms: a link with data-dialog="id" opens the <dialog> with that id
document.querySelectorAll('[data-dialog]').forEach((link) => {
  const dialog = document.getElementById(link.dataset.dialog);
  if (!dialog || !dialog.showModal) return;
  link.addEventListener('click', (ev) => { ev.preventDefault(); dialog.showModal(); });
  dialog.querySelector('.dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (ev) => { if (ev.target === dialog) dialog.close(); });
});

// Forms
document.querySelectorAll('form[data-form]').forEach((form) => {
  const status = form.querySelector('.form__status');
  form.insertAdjacentHTML('beforeend', '<input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const say = (msg, error) => { status.textContent = msg; status.classList.toggle('is-error', !!error); };
    if (!FORM_ACCESS_KEY) return say('This form is not connected yet. Please check back soon.', true);
    const data = Object.fromEntries(new FormData(form));
    data.access_key = FORM_ACCESS_KEY;
    data.subject = `SIN website: ${form.dataset.form}`;
    data.from_name = 'Social Innovation Network website';
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    say('Sending…');
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      say(form.dataset.success || 'Thanks for submitting!');
    } catch {
      say('Sorry, something went wrong. Please try again.', true);
    } finally {
      button.disabled = false;
    }
  });
});
