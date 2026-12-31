/* Shared script for every page. */

/* Where waitlist addresses are sent: the "action" address in the Brevo form's embed code
   (https://....sibforms.com/serve/...). While this is empty the form is switched off
   and says so, so that nobody believes they signed up when nothing was saved. */
var WAITLIST_URL = 'https://f5dbd6c7.sibforms.com/serve/MUIFAJmFKWHWbLmF50VvF0Ua3VdZbLENxhxUnjEMADSRDztlqvD2nSKYAfa_aLRERKQsKLs0umnlhVlbrI12GcR1_VHE9bXgwZIsEhVqWCQGxsMQ5mdd139vufSjMjIpJ8UiBMHn8WGNLUBUIVgOt0wP5NY0iWDUUwVC_7rUSSx7w9Un1OCDyQKmo2u3rcXOIw3UQTOBMHtjj_w-bA==';
/* True when Brevo sends an email that has to be confirmed before the address counts. */
var WAITLIST_CONFIRM = true;

/* Old addresses such as /pen.html still work. Show them as /pen. */
if (location.hostname === 'marqit.se' && /\.html$/.test(location.pathname)) {
  history.replaceState(null, '', location.pathname.replace(/(index)?\.html$/, '') + location.search + location.hash);
}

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

  /* The ink: a picked tip colour follows the visitor from page to page until the tab is closed */
  var INK = { y: '#FFDD00', p: '#FF8CC6', g: '#5FE08B', b: '#7DB8FF' }, swatches = document.querySelectorAll('.sw button');
  function ink(k) {
    if (!INK[k]) return;
    document.documentElement.style.setProperty('--c', INK[k]);
    document.querySelectorAll('img.ink').forEach(function (i) { i.src = i.src.replace(/-[ypgb]\.webp$/, '-' + k + '.webp'); });
    swatches.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); });
  }
  swatches.forEach(function (b) {
    b.addEventListener('click', function () {
      ink(b.dataset.k);
      try { sessionStorage.setItem('ink', b.dataset.k); } catch (e) { /* storage is off: the colour stays on this page */ }
    });
  });
  try { ink(sessionStorage.getItem('ink')); } catch (e) { /* storage is off: yellow */ }

  /* Home: a marked line becomes a note, as you scroll. Without script, or with reduced motion, the finished picture shows. */
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sheet = document.querySelector('.sheet');
  if (sheet) (function () {
    var mark = sheet.querySelector('mark'), tool = document.getElementById('dp'), note = document.getElementById('dn');
    function draw() {
      var box = sheet.getBoundingClientRect(), r = mark.getClientRects(), h = window.innerHeight, whole = 0, i;
      var p = calm ? 1 : Math.max(0, Math.min(1, (h * 0.8 - r[0].top) / (h * 0.3)));
      for (i = 0; i < r.length; i++) whole += r[i].width;
      var left = p * whole;
      for (i = 0; i < r.length - 1 && left > r[i].width; i++) left -= r[i].width;
      mark.style.backgroundSize = p * 100 + '% 84%';
      note.classList.toggle('off', p < 0.99);
      /* the pen's tip sits at 0.3% / 50% of its picture */
      var x = r[i].left - box.left + Math.min(left, r[i].width) - tool.offsetWidth * 0.003;
      var y = r[i].top - box.top + r[i].height * 0.55 - tool.offsetHeight * 0.5 - (p > 0 && p < 1 ? 0 : 10);
      /* lean the pen upright enough to stay clear of the note beside the page */
      var room = Math.max(0, box.width + 4 - x) / tool.offsetWidth;
      var lean = Math.max(62, Math.min(88, Math.acos(Math.min(1, room)) * 57.3));
      tool.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + lean + 'deg)';
    }
    window.addEventListener('scroll', function () { requestAnimationFrame(draw); }, { passive: true });
    window.addEventListener('resize', draw);
    window.addEventListener('load', draw);
    if (document.fonts) document.fonts.ready.then(draw);
    draw();
  })();

  /* Home: the old way gets crossed out */
  var old = document.getElementById('old');
  if (old && !calm && 'IntersectionObserver' in window) {
    old.classList.add('wait');
    new IntersectionObserver(function (e, watch) {
      if (e.some(function (x) { return x.isIntersecting; })) { watch.disconnect(); old.classList.remove('wait'); }
    }, { threshold: 0.45 }).observe(old);
  }
})();
