// Verstopt spel: speel de letters van de naam weg. Laadt pas na een klik op de roze plaat in het logo (site.js).
// De eerste treffer slaat de inkt van een letter, de tweede ook de drukkleuren erachter.
window.speel = function (kop) {
  var nl = document.documentElement.lang === 'nl', stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROZE = '#FF4896', BLAUW = '#1E52D6';
  var stijl = getComputedStyle(document.documentElement), papier = stijl.getPropertyValue('--papier').trim(), inkt = stijl.getPropertyValue('--inkt').trim();

  var venster = document.createElement('dialog'), doek = document.createElement('canvas'), sluit = document.createElement('button');
  venster.className = 'spel';
  venster.setAttribute('aria-label', nl ? 'Spel: speel mijn naam weg' : 'Game: play my name away');
  doek.tabIndex = 0;
  doek.autofocus = true;
  doek.setAttribute('role', 'img');
  doek.setAttribute('aria-label', nl ? 'Speel met muis, vinger of pijltjes. Spatie start, Escape stopt.' : 'Play with mouse, finger or arrow keys. Space starts, Escape stops.');
  sluit.type = 'button';
  sluit.textContent = '×';
  sluit.setAttribute('aria-label', nl ? 'Stop het spel' : 'Stop the game');
  venster.append(doek, sluit);
  document.body.append(venster);

  var pen = doek.getContext('2d'), regels = ['JOB VAN', 'DOESELAAR'], letters = [];
  var B, H, maat, plank = { x: 0, y: 0, b: 0, h: 12 }, bal = { x: 0, y: 0, vx: 0, vy: 0, r: 9 };
  var los = false, treffers = 0, pijl = 0, vaart = 0, doel = null, vorige = 0, beeld = 0;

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
  // De plank glijdt naar muis of vinger; met de pijltjes trekt hij op. Ook in een breed venster nooit sneller dan 950 px per seconde
  function schuif(dt) {
    if (pijl) { doel = null; vaart = Math.min(950, Math.max(480, B * 0.9), vaart + 2200 * dt); plank.x += pijl * vaart * dt; }
    else if (doel !== null) plank.x += (doel - plank.x) * (1 - Math.exp(-dt / 0.04));
    klem();
  }
  function klem() { plank.x = Math.max(plank.b / 2, Math.min(B - plank.b / 2, plank.x)); }
  function opPlank() { los = false; bal.x = plank.x; bal.y = plank.y - bal.r - 1; }
  function tempo() { return Math.max(360, Math.min(620, H * 0.65)) * Math.min(1.6, 1 + treffers * 0.015); }
  function schiet(hoek) { var v = tempo(); bal.vx = Math.sin(hoek) * v; bal.vy = -Math.cos(hoek) * v; }
  function start() { if (!los) { los = true; schiet(0.35); } }

  function stap(dt) {
    bal.x += bal.vx * dt; bal.y += bal.vy * dt;
    if (bal.x < bal.r) { bal.x = bal.r; bal.vx = Math.abs(bal.vx); }
    if (bal.x > B - bal.r) { bal.x = B - bal.r; bal.vx = -Math.abs(bal.vx); }
    if (bal.y < bal.r) { bal.y = bal.r; bal.vy = Math.abs(bal.vy); }
    if (bal.y > H + 40) return opPlank();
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
    pen.font = maat + 'px Anton'; pen.textAlign = 'left';
    var af = maat * 0.035;
    [[ROZE, -af, af, 1], [BLAUW, af, -af, 1], [inkt, 0, 0, 2]].forEach(function (laag) {
      pen.fillStyle = laag[0];
      letters.forEach(function (l) { if (l.over >= laag[3]) pen.fillText(l.teken, l.x + laag[1], l.y + l.h + laag[2]); });
    });
    pen.fillStyle = BLAUW; pen.fillRect(plank.x - plank.b / 2, plank.y, plank.b, plank.h);
    pen.fillStyle = ROZE; pen.beginPath(); pen.arc(bal.x, bal.y, bal.r, 0, 7); pen.fill();
    pen.fillStyle = papier; pen.beginPath(); pen.arc(bal.x, bal.y, 2.5, 0, 7); pen.fill();
    if (!los && !treffers) {
      pen.fillStyle = inkt; pen.textAlign = 'center'; pen.font = "15px 'IBM Plex Mono', monospace";
      pen.fillText(nl ? 'klik, tik of spatie om te beginnen' : 'click, tap or space to start', B / 2, plank.y - 48);
    }
  }

  function ronde(nu) {
    var dt = Math.min(0.034, (nu - (vorige || nu)) / 1000);
    vorige = nu;
    schuif(dt);
    if (!los) opPlank();
    else for (var n = Math.ceil(tempo() * dt / 5), i = 0; i < n && los; i++) stap(dt / n);
    teken();
    if (letters.some(function (l) { return l.over; })) beeld = requestAnimationFrame(ronde);
    else { venster.close(); opnieuwDrukken(); }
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
    if (kant) { if (e.type === 'keydown' && pijl !== kant) vaart = 250; pijl = e.type === 'keydown' ? kant : pijl === kant ? 0 : pijl; e.preventDefault(); }
    else if (e.key === ' ' && e.target !== sluit) { if (e.type === 'keydown') start(); e.preventDefault(); }
  }
  venster.addEventListener('keydown', toets);
  venster.addEventListener('keyup', toets);
  doek.addEventListener('pointermove', function (e) { doel = e.clientX; });
  doek.addEventListener('pointerdown', function (e) { doel = e.clientX; start(); });
  sluit.addEventListener('click', function () { venster.close(); });
  addEventListener('resize', indeling);
  venster.addEventListener('close', function () {
    cancelAnimationFrame(beeld);
    removeEventListener('resize', indeling);
    venster.remove();
  });

  venster.showModal();
  indeling();
  beeld = requestAnimationFrame(ronde);
};
