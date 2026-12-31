/* Shared script for every page. */

/* Where waitlist addresses are sent: the "action" address in the Brevo form's embed code
   (https://....sibforms.com/serve/...). While this is empty the form is switched off
   and says so, so that nobody believes they signed up when nothing was saved. */
var WAITLIST_URL = 'https://f5dbd6c7.sibforms.com/serve/MUIFAJmFKWHWbLmF50VvF0Ua3VdZbLENxhxUnjEMADSRDztlqvD2nSKYAfa_aLRERKQsKLs0umnlhVlbrI12GcR1_VHE9bXgwZIsEhVqWCQGxsMQ5mdd139vufSjMjIpJ8UiBMHn8WGNLUBUIVgOt0wP5NY0iWDUUwVC_7rUSSx7w9Un1OCDyQKmo2u3rcXOIw3UQTOBMHtjj_w-bA==';
/* True when Brevo sends an email that has to be confirmed before the address counts. */
var WAITLIST_CONFIRM = true;

(function () {
  var SV = document.documentElement.lang === 'sv';
  function say(en, sv) { return SV ? sv : en; }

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
      btn.textContent = say('Opening soon', 'Öppnar snart');
      status.textContent = say('The waitlist opens soon. No addresses are collected yet.', 'Väntelistan öppnar snart. Inga adresser samlas in än.');
      return;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = new FormData();
      data.append('EMAIL', form.querySelector('input').value);
      data.append('email_address_check', ''); /* Brevo's trap for bots, must be empty */
      data.append('locale', 'en');
      btn.disabled = true;
      status.textContent = say('Adding you…', 'Lägger till dig…');
      fetch(WAITLIST_URL + '?isAjax=1', { method: 'POST', body: data })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          /* Brevo answers "success" without a message when it takes the sender for a bot and drops the address. */
          if (!d.success || !d.message) throw new Error('not saved');
          form.hidden = true;
          status.textContent = WAITLIST_CONFIRM
            ? say('Almost there. Open the email we just sent you and click the link to confirm. If you cannot find it, look in your spam folder.', 'Nästan klart. Öppna mejlet vi just skickade och klicka på länken för att bekräfta. Hittar du det inte, titta i skräpposten.')
            : say('Thank you. You are on the list.', 'Tack. Du står på listan.');
        })
        .catch(function () { btn.disabled = false; status.textContent = say('That did not work, and your address was not saved. Please try again.', 'Det gick inte, och din adress sparades inte. Försök igen.'); });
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

  /* Home: a marked line becomes a note. Without script, or with reduced motion, the finished picture shows. */
  var demo = document.querySelector('.demo'), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (demo) (function () {
    var button = document.querySelector('.demo-play');
    if (calm || !demo.animate) { button.hidden = true; return; }
    var tool = demo.querySelector('.demo-pen'), paper = demo.querySelector('.demo-paper'), marks = demo.querySelectorAll('mark');
    var line = demo.querySelector('.doc-line'), text = demo.querySelector('.doc-text'), ref = demo.querySelector('.doc-ref');
    var words = text.textContent.split(' '), running = [], chip;
    text.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.textContent = w;
      text.appendChild(s);
      if (i < words.length - 1) text.appendChild(document.createTextNode(' '));
    });
    function run(el, frames, start, length, easing) {
      running.push(el.animate(frames, { delay: start, duration: length, easing: easing || 'ease', fill: 'both' }));
    }
    function at(x, y, lift) { return 'translate(' + x + 'px,' + (y - lift) + 'px) rotate(38deg)'; }
    function play(hold) {
      running.forEach(function (a) { a.cancel(); });
      running = [];
      if (chip) chip.remove();
      var p = paper.getBoundingClientRect(), d = demo.getBoundingClientRect(), t = 350, path = [], last;
      /* the pen's tip sits at 0.3% / 82% of its picture */
      var ox = tool.offsetWidth * 0.003, oy = tool.offsetHeight * 0.82;
      marks.forEach(function (m) {
        var b = m.getBoundingClientRect(), y = b.top - p.top + b.height * 0.5 - oy, x = b.left - p.left - ox, length = 350 + b.width * 1.3;
        path.push([t - 200, at(x, y, 14)], [t, at(x, y, 0)], [t + length, at(x + b.width, y, 0)], [t + length + 120, at(x + b.width, y, 14)]);
        run(m, [{ backgroundSize: '0% 84%' }, { backgroundSize: '100% 84%' }], t, length, 'linear');
        t += length + 380;
        last = b;
      });
      var end = path[path.length - 1][0] + 250;
      path.push([end, path[path.length - 1][1]]);
      run(tool, path.map(function (k, i) {
        return { offset: Math.max(0, k[0]) / end, transform: k[1], opacity: i === 0 || i === path.length - 1 ? 0 : 1 };
      }), 0, end, 'linear');
      /* the words travel to the document */
      var l = line.getBoundingClientRect();
      chip = document.createElement('span');
      chip.className = 'demo-chip';
      chip.setAttribute('aria-hidden', 'true');
      chip.textContent = marks[0].textContent.replace(/-$/, '') + '…';
      demo.appendChild(chip);
      var x0 = Math.max(12, last.left - d.left), y0 = last.top - d.top, x1 = l.left - d.left + 22, y1 = l.top - d.top;
      run(chip, [
        { transform: 'translate(' + x0 + 'px,' + y0 + 'px)', opacity: 0 },
        { transform: 'translate(' + x0 + 'px,' + (y0 - 10) + 'px)', opacity: 1, offset: 0.2 },
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px)', opacity: 1, offset: 0.85 },
        { transform: 'translate(' + x1 + 'px,' + y1 + 'px)', opacity: 0 }
      ], end - 250, 800, 'ease-in-out');
      run(line, [{ opacity: 0 }, { opacity: 1 }], end + 380, 150);
      Array.prototype.forEach.call(text.children, function (s, i) { run(s, [{ opacity: 0 }, { opacity: 1 }], end + 450 + i * 35, 160); });
      run(ref, [{ opacity: 0 }, { opacity: 1 }], end + 550 + words.length * 35, 250);
      if (hold) running.forEach(function (a) { a.pause(); });
    }
    play(true);
    button.addEventListener('click', function () { play(false); });
    new IntersectionObserver(function (e, watch) {
      if (e.some(function (x) { return x.isIntersecting; })) { watch.disconnect(); play(false); }
    }, { threshold: 0.6 }).observe(paper);
  })();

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
