/* Shared script for every page. */

/* Where waitlist addresses are sent. While this is empty the form is switched off
   and says so, so that nobody believes they signed up when nothing was saved. */
var WAITLIST_URL = '';
/* The name the form service expects for the address ("EMAIL" for Brevo). */
var WAITLIST_FIELD = 'EMAIL';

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
      data.append(WAITLIST_FIELD, form.querySelector('input').value);
      btn.disabled = true;
      status.textContent = 'Adding you…';
      fetch(WAITLIST_URL, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () { form.hidden = true; status.textContent = 'Thank you. You are on the list.'; })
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
