/* Shared script for every page. */

/* Where waitlist addresses are sent: the "action" address in the Brevo form's embed code
   (https://....sibforms.com/serve/...). While this is empty the form is switched off
   and says so, so that nobody believes they signed up when nothing was saved. */
var WAITLIST_URL = 'https://f5dbd6c7.sibforms.com/serve/MUIFAJmFKWHWbLmF50VvF0Ua3VdZbLENxhxUnjEMADSRDztlqvD2nSKYAfa_aLRERKQsKLs0umnlhVlbrI12GcR1_VHE9bXgwZIsEhVqWCQGxsMQ5mdd139vufSjMjIpJ8UiBMHn8WGNLUBUIVgOt0wP5NY0iWDUUwVC_7rUSSx7w9Un1OCDyQKmo2u3rcXOIw3UQTOBMHtjj_w-bA==';
/* True when Brevo sends an email that has to be confirmed before the address counts. */
var WAITLIST_CONFIRM = true;

(function () {
  /* Phone menu */
  var menuBtn = document.querySelector('.menu-btn'), links = document.querySelector('.nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  }
  menuBtn.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* Waitlist form */
  document.querySelectorAll('.form').forEach(function (form) {
    var status = form.parentNode.querySelector('.form-status'), btn = form.querySelector('button');
    if (!WAITLIST_URL) {
      form.querySelector('input').disabled = true;
      btn.disabled = true;
      btn.textContent = 'Opening soon';
      status.textContent = 'The waitlist opens soon. No addresses are collected yet.';
      return;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData();
      data.append('EMAIL', form.querySelector('input').value);
      data.append('email_address_check', ''); /* Brevo's trap for bots, must be empty */
      data.append('locale', 'en');
      btn.disabled = true;
      status.textContent = 'Adding you…';
      fetch(WAITLIST_URL + '?isAjax=1', { method: 'POST', body: data })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          /* Brevo answers "success" without a message when it takes the sender for a bot and drops the address. */
          if (!d.success || !d.message) throw new Error('not saved');
          form.hidden = true;
          status.textContent = WAITLIST_CONFIRM ? 'Almost there. Open the email we just sent you and click the link to confirm. If you cannot find it, look in your spam folder.' : 'Thank you. You are on the list.';
        })
        .catch(function () { btn.disabled = false; status.textContent = 'That did not work, and your address was not saved. Please try again.'; });
    });
  });

  /* Product pictures */
  var main = document.querySelector('.buy-main img'), thumbs = document.querySelectorAll('.thumbs button');
  thumbs.forEach(function (b) {
    b.addEventListener('click', function () {
      main.src = b.querySelector('img').src;
      main.alt = b.getAttribute('aria-label');
      thumbs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
    });
  });

  /* Reading bar, and the home page's scroll effects */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.querySelector('.bar div'), pen = document.getElementById('pen');
  var hero = document.querySelector('.hero .wrap'), stage = document.querySelector('.statement'), line = stage && stage.querySelector('p');
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function tick() {
    var y = window.scrollY, h = window.innerHeight, r;
    bar.style.width = clamp(y / Math.max(1, document.documentElement.scrollHeight - h)) * 100 + '%';
    if (reduce || !hero) return;
    var p = clamp(y / 700);
    pen.style.transform = 'translate(' + -150 * p + 'px,' + 170 * p + 'px) rotate(' + -48 * p + 'deg) scale(' + (1 - 0.12 * p) + ')';
    r = hero.getBoundingClientRect();
    var a = clamp(-r.top / (r.height * 0.8));
    hero.style.opacity = 1 - a;
    r = stage.getBoundingClientRect();
    var t = clamp((h - r.top) / (r.height + h));
    line.style.opacity = t < 0.34 ? t / 0.34 : t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    line.style.transform = 'translateY(' + (t < 0.34 ? 80 * (1 - t / 0.34) : 0) + 'px)';
  }
  window.addEventListener('scroll', function () { requestAnimationFrame(tick); }, { passive: true });
  window.addEventListener('resize', tick);
  tick();
})();
