// Alles wat beweegt of reageert op de site. Zonder dit bestand blijft alle tekst leesbaar.
(function () {
  var id = function (x) { return document.getElementById(x); };
  var alle = function (x) { return Array.prototype.slice.call(document.querySelectorAll(x)); };

  // Mailadres pas opbouwen als iemand de link gebruikt, zodat spambots het niet vinden
  var mail = id('mail');
  if (mail) ['pointerenter', 'pointerdown', 'focus'].forEach(function (e) {
    mail.addEventListener(e, function () {
      var adres = ['info', ['vandoeselaar', 'com'].join('.')].join(String.fromCharCode(64));
      mail.href = 'mailto:' + adres;
      mail.textContent = adres;
    }, { once: true });
  });

  // Woord in de contactkop: blijft wisselen zolang hij in beeld is. Staat stil bij prefers-reduced-motion
  var woord = id('woord');
  if (woord && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var lijst = woord.dataset.woorden.split(','), n = 0, klok = 0;
    new IntersectionObserver(function (e) {
      clearInterval(klok);
      if (e[e.length - 1].isIntersecting) klok = setInterval(function () {
        woord.textContent = lijst[++n % lijst.length];
      }, 1400);
    }).observe(woord);
  }

  // Gekozen taal onthouden; thema.js gebruikt hem op de voorpagina
  alle('.kopknoppen a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () {
      document.cookie = 'taal=' + a.hreflang + '; path=/; max-age=31536000; SameSite=Lax';
    });
  });

  // De roze plaat in het logo start een verstopt spel. Dat laadt pas na een klik
  var plaat = id('plaat'), hier = document.currentScript.src;
  if (plaat && window.HTMLDialogElement) {
    plaat.hidden = false;
    plaat.addEventListener('click', function () {
      if (window.speel) return window.speel(id('naam'));
      if (id('spel')) return;
      var s = document.createElement('script');
      s.id = 'spel';
      s.src = new URL('spel.js' + new URL(hier).search, hier).href;
      s.onload = function () { window.speel(id('naam')); };
      s.onerror = function () { s.remove(); };
      document.head.append(s);
    });
  }

  // Tweede deel van het spel: gaat verder nadat het beestje een link volgde, of start direct met #monster
  var reis = null;
  try { reis = JSON.parse(sessionStorage.getItem('monster')); sessionStorage.removeItem('monster'); } catch (e) { /* geen opslag, dan geen spel */ }
  if (window.HTMLDialogElement && (reis || location.hash === '#monster')) {
    var m = document.createElement('script');
    m.src = new URL('monster.js' + new URL(hier).search, hier).href;
    m.onload = function () { window.monster(reis || {}); };
    document.head.append(m);
  }

  // Video's: YouTube laadt pas na een klik. Zonder JavaScript is het een gewone link
  alle('a[data-video]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.video + '?autoplay=1';
      f.title = a.querySelector('img').alt;
      f.allow = 'autoplay; fullscreen';
      f.allowFullscreen = true;
      a.replaceWith(f);
      f.focus();
    });
  });

  // Privacypagina: bezoeken vanaf dit apparaat niet meetellen. Umami kijkt zelf naar umami.disabled
  var tel = id('tellen');
  if (tel) try {
    var uit = function () { return localStorage.getItem('umami.disabled'); };
    var meld = function () { tel.textContent = uit() ? tel.dataset.uit : tel.dataset.aan; };
    tel.addEventListener('click', function () {
      if (uit()) localStorage.removeItem('umami.disabled'); else localStorage.setItem('umami.disabled', '1');
      meld();
    });
    meld();
    tel.hidden = false;
  } catch (e) { /* opslag staat uit in deze browser */ }

  // Filters in het archief
  var knoppen = alle('[data-filter]');
  knoppen.forEach(function (k) {
    k.addEventListener('click', function () {
      knoppen.forEach(function (x) {
        var aan = x === k;
        x.setAttribute('aria-pressed', aan);
        x.style.background = aan ? 'var(--inkt)' : 'transparent';
        x.style.color = aan ? 'var(--papier)' : 'var(--inkt)';
      });
      alle('[data-soort]').forEach(function (r) {
        r.style.display = k.dataset.filter === 'Everything' || r.dataset.soort === k.dataset.filter ? 'grid' : 'none';
      });
    });
  });

  // Licht/donker-knop: toont waar je naartoe schakelt.
  var thema = id('thema');
  if (thema) {
    var wortel = document.documentElement, systeem = matchMedia('(prefers-color-scheme: dark)');
    var donker = function () { return wortel.dataset.thema ? wortel.dataset.thema === 'donker' : systeem.matches; };
    var toon = function () {
      var nl = wortel.lang === 'nl', woord = donker() ? (nl ? 'licht' : 'light') : (nl ? 'donker' : 'dark');
      thema.title = woord + (nl ? ' thema' : ' mode');
      thema.setAttribute('aria-label', thema.title);
    };
    thema.addEventListener('click', function () {
      var keuze = donker() ? 'licht' : 'donker', eigen = /(^|\.)vandoeselaar\.com$/.test(location.hostname);
      wortel.dataset.thema = keuze;
      document.cookie = 'thema=' + keuze + '; path=/; max-age=31536000; SameSite=Lax' + (eigen ? '; domain=vandoeselaar.com; Secure' : '');
      toon();
    });
    systeem.addEventListener('change', toon);
    toon();
    thema.hidden = false;
  }
})();

function onderStroom(kop) {
  // De drukkleuren achter de naam trillen zolang muis of vinger erover beweegt en doven daarna binnen een seconde uit
  var stil = window.matchMedia('(prefers-reduced-motion: reduce)'), rust = kop.style.textShadow;
  var lading = 0, bezig = 0, vorige = 0, uitslag = 4;
  function beeld(nu) {
    bezig = requestAnimationFrame(beeld);
    if (nu - vorige < 75) return;
    lading -= vorige ? (nu - vorige) / 1000 : 0; vorige = nu;
    if (lading <= 0) { cancelAnimationFrame(bezig); bezig = vorige = 0; kop.style.textShadow = rust; return; }
    var u = function (v) { return (v + (Math.random() * 2 - 1) * uitslag * lading).toFixed(1) + 'px'; };
    kop.style.textShadow = u(-4) + ' ' + u(4) + ' 0 #FF4896, ' + u(4) + ' ' + u(-4) + ' 0 #1E52D6';
  }
  function raak() {
    if (stil.matches) return;
    uitslag = Math.min(6, Math.max(3, parseFloat(getComputedStyle(kop).fontSize) / 40));
    lading = 1;
    if (!bezig) bezig = requestAnimationFrame(beeld);
  }
  // touchmove blijft ook komen als de vinger de pagina scrolt; pointermove niet
  var soorten = ['pointermove', 'pointerdown', 'touchstart', 'touchmove'];
  soorten.forEach(function (s) { kop.addEventListener(s, raak, { passive: true }); });
  return function () { cancelAnimationFrame(bezig); soorten.forEach(function (s) { kop.removeEventListener(s, raak); }); };
}

(function () {
  var naam = document.getElementById('naam');
  if (naam) onderStroom(naam);
})();
