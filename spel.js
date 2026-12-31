// Verstopt spel: speel de letters van de naam weg. Laadt pas na een klik op de roze plaat in het logo (site.js).
// De eerste treffer slaat de inkt van een letter, de tweede ook de drukkleuren erachter.
var spelbron = document.currentScript && document.currentScript.src;
window.speel = function (kop) {
  var nl = document.documentElement.lang === 'nl', stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROZE = '#FF4896', BLAUW = '#1E52D6';
  var stijl = getComputedStyle(document.documentElement), papier = stijl.getPropertyValue('--papier').trim(), inkt = stijl.getPropertyValue('--inkt').trim();

  var uitleg = nl ? 'Speel met muis, vinger of pijltjes. Je hebt drie levens. Spatie start, Escape stopt.' : 'Play with mouse, finger or arrow keys. You have three lives. Space starts, Escape stops.';
  var venster = document.createElement('dialog'), doek = document.createElement('canvas'), sluit = document.createElement('button');
  venster.className = 'spel';
  venster.setAttribute('aria-label', nl ? 'Spel: speel mijn naam weg' : 'Game: play my name away');
  doek.tabIndex = 0;
  doek.autofocus = true;
  doek.setAttribute('role', 'img');
  doek.setAttribute('aria-label', uitleg);
  sluit.type = 'button';
  sluit.textContent = '×';
  sluit.setAttribute('aria-label', nl ? 'Stop het spel' : 'Stop the game');
  venster.append(doek, sluit);
  document.body.append(venster);

  var pen = doek.getContext('2d'), regels = ['JOB VAN', 'DOESELAAR'], letters = [];
  var B, H, maat, plank = { x: 0, y: 0, b: 0, h: 12 }, bal = { x: 0, y: 0, vx: 0, vy: 0, r: 9 };
  var los = false, treffers = 0, pijlen = [], vast = 0, vaart = 0, levens = 3, doel = null, vorige = 0, beeld = 0;
  // De klok loopt vanaf de eerste start, ook als de bal kwijt is. klaar telt de seconden sinds het einde, gewonnen of verloren
  var tijd = 0, loopt = false, klaar = null;
  // Bij het derde leven wordt de bal een beestje dat van de plank springt; monster.js neemt het dan over
  var beest = null;

  regels.forEach(function (regel, r) {
    regel.split('').forEach(function (teken, i) { if (teken !== ' ') letters.push({ teken: teken, r: r, i: i, over: 2 }); });
  });

  function indeling() {
    var schaal = window.devicePixelRatio || 1, deel = B ? plank.x / B : 0.5;
    B = innerWidth; H = innerHeight;
    doek.width = B * schaal; doek.height = H * schaal;
    pen.setTransform(schaal, 0, 0, schaal, 0, 0);
    pen.font = '100px Anton';
    maat = Math.min(100 * B * 0.86 / pen.measureText(regels[1]).width, H * 0.2);
    pen.font = maat + 'px Anton';
    var hoog = pen.measureText('E').actualBoundingBoxAscent, links = (B - pen.measureText(regels[1]).width) / 2, boven = Math.max(72, H * 0.13);
    letters.forEach(function (l) {
      l.x = links + pen.measureText(regels[l.r].slice(0, l.i)).width;
      l.b = pen.measureText(l.teken).width;
      l.h = hoog;
      l.y = boven + l.r * hoog * 1.14;
    });
    plank.b = Math.min(200, Math.max(90, B * 0.16));
    plank.y = H - Math.max(56, H * 0.12);
    plank.x = deel * B; doel = null;
    klem();
    if (!los) opPlank(); else { bal.x = Math.min(bal.x, B - bal.r); bal.y = Math.min(bal.y, plank.y - bal.r); }
  }
  // De plank glijdt naar muis of vinger. Met de pijltjes loopt de gewenste snelheid op zolang je vasthoudt (240 tot 800 px per seconde)
  // en volgt de plank die met een vloeiende aanloop en uitloop. vaart is negatief naar links
  function schuif(dt) {
    var pijl = pijlen.length ? pijlen[pijlen.length - 1] : 0;
    if (pijl) { doel = null; vast += dt; } else vast = 0;
    if (doel !== null) { vaart = 0; plank.x += (doel - plank.x) * (1 - Math.exp(-dt / 0.04)); }
    else {
      vaart += (pijl * Math.min(800, Math.max(480, B * 0.7), 240 + 1600 * vast) - vaart) * (1 - Math.exp(-dt / 0.05));
      plank.x += vaart * dt;
    }
    klem();
  }
  function klem() { plank.x = Math.max(plank.b / 2, Math.min(B - plank.b / 2, plank.x)); }
  function opPlank() { los = false; bal.x = plank.x; bal.y = plank.y - bal.r - 1; }
  function tempo() { return Math.max(360, Math.min(620, H * 0.65)) * Math.min(1.6, 1 + treffers * 0.015); }
  function schiet(hoek) { var v = tempo(); bal.vx = Math.sin(hoek) * v; bal.vy = -Math.cos(hoek) * v; }
  function start() {
    // Even wachten, zodat een late klik of spatie de eindtijd niet meteen wegklikt
    if (klaar !== null) { if (klaar > 0.6) { if (levens) venster.close(); else opnieuw(); } return; }
    // Willekeurig naar links of rechts, nooit recht omhoog
    if (beest) return;
    if (!los && levens === 1 && window.monster) { beest = { t: 0, x: bal.x, y: plank.y, kant: plank.x < B / 2 ? 1 : -1, vy: 0, plat: 0.3 }; loopt = true; return; }
    if (!los) { los = loopt = true; schiet((Math.random() < 0.5 ? -1 : 1) * (0.15 + Math.random() * 0.5)); }
  }
  function opnieuw() {
    letters.forEach(function (l) { l.over = 2; });
    treffers = tijd = 0; levens = 3; loopt = false; klaar = null;
    doek.setAttribute('aria-label', uitleg);
    opPlank();
  }
  function haalMonster() {
    if (window.monster || !spelbron) return;
    var s = document.createElement('script');
    s.src = new URL('monster.js' + new URL(spelbron).search, spelbron).href;
    document.head.append(s);
  }
  // Eerst even verbaasd kijken, dan met een boogje van de plank af en de site in vallen
  function ontsnap(dt) {
    var was = beest.t;
    beest.t += dt;
    if (beest.t < 1) { beest.x = plank.x; beest.plat = beest.t < 0.8 ? 0.3 * Math.exp(-beest.t * 4) * Math.cos(beest.t * 22) : 0.3; return; }
    if (was < 1) beest.vy = -720;
    beest.vy += 1600 * dt; beest.y += beest.vy * dt;
    beest.x = Math.max(24, Math.min(B - 24, beest.x + beest.kant * (plank.b / 2 + 60) * dt));
    beest.plat = -0.12;
    if (beest.y > H + 60) { venster.close(); window.monster({ tijd: tijd, x: beest.x }); }
  }
  function einde(tekst) { klaar = 0; doek.setAttribute('aria-label', tekst); }
  function klok() {
    var t = Math.floor(tijd * 10), s = Math.floor(t / 10) % 60;
    return Math.floor(t / 600) + ':' + (s < 10 ? '0' : '') + s + (nl ? ',' : '.') + t % 10;
  }

  function stap(dt) {
    bal.x += bal.vx * dt; bal.y += bal.vy * dt;
    if (bal.x < bal.r) { bal.x = bal.r; bal.vx = Math.abs(bal.vx); }
    if (bal.x > B - bal.r) { bal.x = B - bal.r; bal.vx = -Math.abs(bal.vx); }
    if (bal.y < bal.r) { bal.y = bal.r; bal.vy = Math.abs(bal.vy); }
    if (bal.y > H + 40) {
      if (!--levens) einde(nl ? 'Game over. Spatie begint opnieuw.' : 'Game over. Space starts again.');
      if (levens === 1) haalMonster();
      return opPlank();
    }
    // Hoe verder van het midden van de plank, hoe schuiner de bal wegkaatst
    var naast = (bal.x - plank.x) / (plank.b / 2 + bal.r);
    if (bal.vy > 0 && Math.abs(naast) <= 1 && bal.y + bal.r >= plank.y && bal.y < plank.y + plank.h) {
      bal.y = plank.y - bal.r;
      schiet(naast * 1.05);
    }
    for (var i = 0; i < letters.length; i++) {
      var l = letters[i];
      if (!l.over) continue;
      var dx = bal.x - Math.max(l.x, Math.min(l.x + l.b, bal.x)), dy = bal.y - Math.max(l.y, Math.min(l.y + l.h, bal.y));
      if (dx * dx + dy * dy > bal.r * bal.r) continue;
      // Terug langs de kant met de minste overlap
      var opzij = Math.min(bal.x + bal.r - l.x, l.x + l.b - bal.x + bal.r), hoogte = Math.min(bal.y + bal.r - l.y, l.y + l.h - bal.y + bal.r);
      if (opzij < hoogte) bal.vx = Math.abs(bal.vx) * (bal.x < l.x + l.b / 2 ? -1 : 1);
      else bal.vy = Math.abs(bal.vy) * (bal.y < l.y + l.h / 2 ? -1 : 1);
      l.over--; treffers++;
      break;
    }
  }

  function teken() {
    pen.fillStyle = papier; pen.fillRect(0, 0, B, H);
    if (klaar !== null) return slot();
    pen.textAlign = 'left';
    pen.fillStyle = inkt; pen.font = "18px 'IBM Plex Mono', monospace";
    pen.fillText(klok(), 20, 36);
    // Levens als balletjes naast de klok; een verloren leven blijft als randje staan
    for (var n = 0; n < 3; n++) {
      pen.beginPath(); pen.arc(120 + n * 20, 30, 6, 0, 7);
      if (n < levens) { pen.fillStyle = ROZE; pen.fill(); }
      else { pen.strokeStyle = inkt; pen.stroke(); }
    }
    pen.font = maat + 'px Anton';
    var af = maat * 0.035;
    [[ROZE, -af, af, 1], [BLAUW, af, -af, 1], [inkt, 0, 0, 2]].forEach(function (laag) {
      pen.fillStyle = laag[0];
      letters.forEach(function (l) { if (l.over >= laag[3]) pen.fillText(l.teken, l.x + laag[1], l.y + l.h + laag[2]); });
    });
    pen.fillStyle = BLAUW; pen.fillRect(plank.x - plank.b / 2, plank.y, plank.b, plank.h);
    if (beest) window.monster.beestje(pen, beest.x, beest.y, 18 + 20 * Math.min(1, beest.t * 3), {
      plat: beest.plat, dicht: beest.t > 0.45 && beest.t < 0.57, kijk: { x: beest.t < 0.3 ? 0 : beest.t < 0.6 ? -beest.kant : beest.kant, y: beest.vy > 0 ? 0.8 : 0 }
    });
    else {
      pen.fillStyle = ROZE; pen.beginPath(); pen.arc(bal.x, bal.y, bal.r, 0, 7); pen.fill();
      pen.fillStyle = papier; pen.beginPath(); pen.arc(bal.x, bal.y, 2.5, 0, 7); pen.fill();
    }
    if (!los && !treffers) {
      pen.fillStyle = inkt; pen.textAlign = 'center'; pen.font = "15px 'IBM Plex Mono', monospace";
      pen.fillText(nl ? 'klik, tik of spatie om te beginnen' : 'click, tap or space to start', B / 2, plank.y - 48);
    }
  }

  // De eindtijd of game over, in dezelfde drukkleuren als de naam
  function slot() {
    var groot = Math.min(B * (levens ? 0.28 : 0.2), H * 0.35), af = groot * 0.035;
    pen.textAlign = 'center'; pen.font = groot + 'px Anton';
    [[ROZE, -af, af], [BLAUW, af, -af], [inkt, 0, 0]].forEach(function (laag) {
      pen.fillStyle = laag[0]; pen.fillText(levens ? klok() : 'GAME OVER', B / 2 + laag[1], H / 2 + groot * 0.3 + laag[2]);
    });
    pen.font = "15px 'IBM Plex Mono', monospace";
    pen.fillText((nl ? 'klik, tik of spatie om ' : 'click, tap or space to ') + (levens ? nl ? 'te sluiten' : 'close' : nl ? 'opnieuw te spelen' : 'play again'), B / 2, H / 2 + groot * 0.3 + 56);
  }

  function ronde(nu) {
    var dt = Math.min(0.034, (nu - (vorige || nu)) / 1000);
    vorige = nu;
    if (klaar !== null) klaar += dt; else if (loopt) tijd += dt;
    schuif(dt);
    if (beest) ontsnap(dt);
    if (!venster.open) return;
    if (!los) opPlank();
    else if (klaar === null) for (var n = Math.ceil(tempo() * dt / 5), i = 0; i < n && los; i++) stap(dt / n);
    if (klaar === null && !letters.some(function (l) { return l.over; })) einde((nl ? 'Klaar. Jouw tijd: ' : 'Done. Your time: ') + klok());
    teken();
    beeld = requestAnimationFrame(ronde);
  }

  // De naam komt kleur voor kleur terug, zoals van de pers
  function opnieuwDrukken() {
    if (stil || !kop.animate) return;
    var s = getComputedStyle(kop), af = '-4px 4px 0 ', op = '4px -4px 0 ', weg = 'transparent';
    var fase = function (t, kleur, a, b) { return { offset: t, color: kleur, textShadow: af + a + ', ' + op + b, easing: 'step-end' }; };
    kop.animate([fase(0, weg, weg, weg), fase(0.25, weg, ROZE, weg), fase(0.5, weg, ROZE, BLAUW), fase(0.75, s.color, ROZE, BLAUW), fase(1, s.color, ROZE, BLAUW)], 1600);
  }

  function toets(e) {
    var kant = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (e.repeat && e.key === ' ') e.preventDefault();
    else if (kant) {
      // De laatst ingedrukte pijl telt; laat je die los, dan geldt de andere weer
      if (!e.repeat) { pijlen = pijlen.filter(function (k) { return k !== kant; }); vast = 0; if (e.type === 'keydown') pijlen.push(kant); }
      e.preventDefault();
    }
    else if (e.key === ' ' && e.target !== sluit) { if (e.type === 'keydown') start(); e.preventDefault(); }
  }
  venster.addEventListener('keydown', toets);
  venster.addEventListener('keyup', toets);
  doek.addEventListener('pointermove', function (e) { doel = e.clientX; });
  doek.addEventListener('pointerdown', function (e) { doel = e.clientX; start(); });
  doek.addEventListener('blur', function () { pijlen = []; });
  sluit.addEventListener('click', function () { venster.close(); });
  addEventListener('resize', indeling);
  venster.addEventListener('close', function () {
    cancelAnimationFrame(beeld);
    removeEventListener('resize', indeling);
    venster.remove();
    if (klaar !== null && levens) opnieuwDrukken();
  });

  venster.showModal();
  indeling();
  beeld = requestAnimationFrame(ronde);
};
