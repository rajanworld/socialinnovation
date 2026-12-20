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

// Background videos play by themselves and never show a play button.
// Some browsers block that (iPhone Low Power Mode, Safari's "Never Auto-Play"). In that case the video
// is swapped for a moving image with the same name (.webp next to the .mp4), which is never blocked.
// Visitors who ask their device for reduced motion or data saving get the still image instead.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
document.querySelectorAll('video[data-bg]').forEach((v) => {
  if (v.controls) { if (calm) { v.removeAttribute('autoplay'); v.pause(); } return; }
  const swap = (moving) => {
    if (!v.isConnected) return;
    const img = new Image();
    img.className = v.className;
    img.alt = '';
    img.src = v.poster;
    v.replaceWith(img);
    if (!moving) return;
    const loop = new Image();
    loop.onload = () => { img.src = loop.src; };
    loop.src = v.querySelector('source').getAttribute('src').replace('.mp4', '.webp');
  };
  if (calm) return swap(false);
  v.muted = true;
  const start = () => {
    const p = v.play();
    if (p) p.catch((err) => { if (err.name === 'NotAllowedError') swap(true); });
  };
  start();
  // Coming back to the page: carry on if the browser paused it
  const resume = () => { if (!document.hidden && v.isConnected && v.paused) start(); };
  window.addEventListener('pageshow', resume);
  document.addEventListener('visibilitychange', resume);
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
