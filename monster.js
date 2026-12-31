// Verstopt spel, deel twee: de roze bal is een beestje geworden en zoekt over de pagina een weg naar de footer.
// Tekst en foto's zijn drilpudding: je landt erop en kunt je er met pijltje omlaag langzaam doorheen persen.
// De blauwe vloeren zijn hard en hebben elk één gat. Geel, blauw en raster zitten achter je aan.
// Start vanuit spel.js (derde leven), met #monster achter het adres, of na een gevolgde link (site.js, sessionStorage).
(function () {
  var ROZE = '#FF4896', BLAUW = '#1E52D6', GEEL = '#FFD91A', ZWART = '#17130D', WIT = '#FFFDF6';
  var BLOKKEN = 'header a,header button,.pad li,h1,h2,h3,h4,h5,p,li,dt,dd,td,th,blockquote,pre,figcaption,.foto,img,video,.band,a.a-5,footer';
  var HEEL = '.foto,img,video,.band,pre,button,footer';

  function ogen(pen, afstand, y, r, kijk, dicht) {
    [-1, 1].forEach(function (k) {
      if (dicht) { pen.fillStyle = ZWART; pen.fillRect(k * afstand - r, y - 1, r * 2, 2.5); return; }
      pen.fillStyle = WIT; pen.beginPath(); pen.arc(k * afstand, y, r, 0, 7); pen.fill();
      pen.fillStyle = ZWART; pen.beginPath(); pen.arc(k * afstand + kijk.x * r * 0.35, y + kijk.y * r * 0.35, r * 0.58, 0, 7); pen.fill();
      pen.fillStyle = WIT; pen.beginPath(); pen.arc(k * afstand + kijk.x * r * 0.35 - r * 0.2, y + kijk.y * r * 0.35 - r * 0.22, r * 0.18, 0, 7); pen.fill();
    });
  }

  // x en y zijn het midden van de voetjes. plat > 0 is ingedeukt, < 0 is uitgerekt
  function beestje(pen, x, y, maat, o) {
    var b = maat * (1 + o.plat) / 2, h = maat * 0.92 * (1 - o.plat), loop = o.loop || 0, i;
    pen.save();
    pen.translate(x, y);
    pen.fillStyle = ROZE;
    pen.beginPath();
    pen.moveTo(-b, -h * 0.2);
    pen.bezierCurveTo(-b * 1.08, -h * 0.75, -b * 0.62, -h, 0, -h);
    pen.bezierCurveTo(b * 0.62, -h, b * 1.08, -h * 0.75, b, -h * 0.2);
    // Drie voetjes die om de beurt optillen
    for (i = 0; i < 3; i++) {
      var rechts = b - i * b * 2 / 3, links = rechts - b * 2 / 3, til = Math.max(0, Math.sin(loop + i * 2.1)) * (o.loopt ? h * 0.14 : 0);
      pen.quadraticCurveTo(rechts, -til, (rechts + links) / 2, -til);
      pen.quadraticCurveTo(links, -til, links, -h * 0.2);
    }
    pen.fill();
    pen.fillStyle = 'rgba(200,20,90,.35)';
    [-1, 1].forEach(function (k) { pen.beginPath(); pen.ellipse(k * b * 0.68 + o.kijk.x * 2, -h * 0.4, maat * 0.08, maat * 0.05, 0, 0, 7); pen.fill(); });
    pen.translate(o.kijk.x * maat * 0.08, 0);
    ogen(pen, maat * 0.19, -h * 0.6, maat * 0.14, o.kijk, o.dicht);
    pen.strokeStyle = ZWART; pen.lineWidth = 1.6; pen.lineCap = 'round';
    pen.beginPath();
    if (o.bang) pen.ellipse(0, -h * 0.33, maat * 0.05, maat * 0.07, 0, 0, 7); else pen.arc(0, -h * 0.4, maat * 0.07, 0.3, 2.84);
    pen.stroke();
    pen.restore();
  }

  function jager(pen, j, x, y, tijd, papier, inkt, kijk) {
    var r = j.r, i;
    pen.save();
    pen.translate(x, y);
    pen.save();
    pen.rotate(j.soort === 'blauw' ? -0.52 + Math.sin(tijd * 3) * 0.2 : j.soort === 'geel' ? tijd * 1.5 : 0);
    if (j.soort === 'blauw') { pen.fillStyle = BLAUW; pen.fillRect(-r * 0.88, -r * 0.88, r * 1.76, r * 1.76); }
    else if (j.soort === 'geel') {
      pen.fillStyle = GEEL; pen.beginPath();
      for (i = 0; i < 20; i++) { var s = r * (i % 2 ? 0.86 : 1.12), h = i * Math.PI / 10; pen.lineTo(Math.cos(h) * s, Math.sin(h) * s); }
      pen.fill();
    } else {
      pen.beginPath(); pen.arc(0, 0, r, 0, 7); pen.clip();
      pen.globalAlpha = 0.8; pen.fillStyle = papier; pen.fillRect(-r, -r, r * 2, r * 2); pen.globalAlpha = 1;
      pen.rotate(0.785); pen.fillStyle = inkt;
      for (var a = -r; a <= r; a += 7) for (var b = -r; b <= r; b += 7) { pen.beginPath(); pen.arc(a, b, 1.9, 0, 7); pen.fill(); }
    }
    pen.restore();
    ogen(pen, r * 0.36, -r * 0.08, r * 0.25, kijk, !j.wakker);
    // Boze wenkbrauwen
    if (j.wakker) {
      pen.strokeStyle = ZWART; pen.lineWidth = 3; pen.lineCap = 'round'; pen.beginPath();
      pen.moveTo(-r * 0.66, -r * 0.48); pen.lineTo(-r * 0.14, -r * 0.27); pen.moveTo(r * 0.66, -r * 0.48); pen.lineTo(r * 0.14, -r * 0.27); pen.stroke();
    }
    pen.restore();
  }

  function monster(begin) {
    if (document.querySelector('.monster')) return;
    begin = begin || {};
    var nl = document.documentElement.lang === 'nl', stijl = getComputedStyle(document.documentElement);
    var papier = stijl.getPropertyValue('--papier').trim() || WIT, inkt = stijl.getPropertyValue('--inkt').trim() || ZWART;
    var venster = document.createElement('dialog'), doek = document.createElement('canvas'), sluit = document.createElement('button');
    var uitleg = nl ? 'Breng het roze beestje naar de footer. Pijltjes: lopen, springen en door de tekst zakken. Enter volgt een link, Escape stopt.'
      : 'Bring the pink creature to the footer. Arrow keys walk, jump and sink through text. Enter follows a link, Escape stops.';
    venster.className = 'spel monster';
    venster.setAttribute('aria-label', nl ? 'Spel: naar de footer' : 'Game: down to the footer');
    doek.tabIndex = 0; doek.autofocus = true;
    doek.setAttribute('role', 'img'); doek.setAttribute('aria-label', uitleg);
    sluit.type = 'button'; sluit.textContent = '×';
    sluit.setAttribute('aria-label', nl ? 'Stop het spel' : 'Stop the game');
    venster.append(doek, sluit);
    document.body.append(venster);

    var pen = doek.getContext('2d'), B, H, breed, maat, smal, blokken = [], vloeren = [], links = [], voet = null;
    var gaten = [], toetsen = {}, vinger = null, tik = null, vorige = 0, beeld = 0, meet = 0, camera = 0;
    var tijd = begin.tijd || 0, duur, klaar, gewonnen, link, d, jagers;
    var raakt = matchMedia('(pointer: coarse)').matches;

    // De pagina opmeten: elk blok tekst en elke foto wordt een vorm in het doolhof
    function opmeten() {
      var gezien = [], sx = scrollX, sy = scrollY;
      B = innerWidth; H = innerHeight; breed = document.documentElement.clientWidth;
      smal = B < 600;
      maat = smal ? 26 : 38;
      var schaal = window.devicePixelRatio || 1;
      if (doek.width !== Math.round(B * schaal) || doek.height !== Math.round(H * schaal)) { doek.width = Math.round(B * schaal); doek.height = Math.round(H * schaal); }
      pen.setTransform(schaal, 0, 0, schaal, 0, 0);
      blokken = [];
      function erbij(r) {
        var l = Math.max(0, r.left + sx), re = Math.min(breed, r.right + sx);
        if (re - l > 8 && r.height > 8) blokken.push({ l: l, r: re, t: r.top + sy, b: r.bottom + sy });
      }
      Array.prototype.forEach.call(document.querySelectorAll(BLOKKEN), function (e) {
        if (venster.contains(e) || gezien.some(function (g) { return g.contains(e); })) return;
        if (/^(LI|TD|TH|DD|BLOCKQUOTE)$/.test(e.tagName) && e.querySelector('h1,h2,h3,h4,p,ul,ol,img,table,pre,.foto')) return;
        if (e.checkVisibility && !e.checkVisibility()) return;
        gezien.push(e);
        if (e.tagName === 'FOOTER') { voet = e.getBoundingClientRect().top + sy; return; }
        if (e.matches(HEEL)) return erbij(e.getBoundingClientRect());
        var bereik = document.createRange();
        bereik.selectNodeContents(e);
        if (!/^H\d$/.test(e.tagName)) return erbij(bereik.getBoundingClientRect());
        // Koppen per regel, zodat elke regel een eigen richel is
        var regels = [];
        Array.prototype.forEach.call(bereik.getClientRects(), function (r) {
          var w = regels[regels.length - 1];
          if (w && Math.abs(w.top - r.top) < 6) { w.left = Math.min(w.left, r.left); w.right = Math.max(w.right, r.right); }
          else regels.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height });
        });
        regels.forEach(erbij);
      });
      if (voet === null) voet = document.documentElement.scrollHeight - 40;
      vloerenLeggen();
      if (smal) ruimteMaken();
      links = [];
      Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
        // Alleen echte pagina's van deze site; geen downloads, foto's, ankers of taalkeuze
        if (a.origin !== location.origin || a.hash || a.pathname === location.pathname || a.closest('.kopknoppen,.skip,footer')) return;
        if (/\.(?!html$)\w+$/.test(a.pathname) || /^\/tinkering\/(download|wp-content)\//.test(a.pathname)) return;
        Array.prototype.forEach.call(a.getClientRects(), function (r) {
          if (r.width > 4 && r.height > 4) links.push({ a: a, l: r.left + sx, r: r.right + sx, t: r.top + sy, b: r.bottom + sy });
        });
      });
    }

    // Op een smal scherm staat alles dicht op elkaar. Kort elk blok van onderen in, zodat het beestje boven het volgende past
    function ruimteMaken() {
      var nodig = maat + 10, oud = blokken.map(function (s) { return s.b; });
      blokken.forEach(function (s, i) {
        blokken.forEach(function (o, n) {
          if (n !== i && o.t >= oud[i] - 4 && o.t - oud[i] < nodig && o.l < s.r && o.r > s.l) s.b = Math.min(s.b, Math.max(s.t + 8, o.t - nodig));
        });
      });
    }

    // Harde vloeren in de witruimte, ongeveer elke halve pagina, zodat je niet langs de kantlijn omlaag valt
    function vloerenLeggen() {
      var op = blokken.slice().sort(function (a, b) { return a.t - b.t; }), onder = 0, laatste = 0, n = 0;
      vloeren = [];
      op.concat({ t: voet, b: voet }).forEach(function (s) {
        if (s.t - onder >= 12 && s.t - laatste > 430 && onder > 0 && voet - onder > 200) {
          var y = Math.round(onder + (s.t - onder) * 0.6), gat = Math.max(90, maat * 2.8);
          if (gaten[n] === undefined) gaten[n] = Math.random();
          var l = 20 + gaten[n] * (breed - gat - 40);
          vloeren.push({ t: y, l: l, r: l + gat });
          laatste = y; n++;
        }
        onder = Math.max(onder, s.b);
      });
    }

    function opnieuw() {
      duur = 0; klaar = null; gewonnen = false; link = null; camera = 0;
      d = { x: Math.max(maat, Math.min(breed - maat, begin.x || breed * 0.5)), y: -30, vx: 0, vy: 0, plat: 0, kant: 1, loop: 0, grond: false, hard: false, binnen: [], zwem: 0 };
      scrollTo({ top: 0, behavior: 'instant' });
      var logo = document.querySelector('.svg-1'), p = logo && logo.getBoundingClientRect(), k = p ? p.width / 400 : 0;
      jagers = [['geel', 300, 130, 24, 1.5], ['blauw', 203, 100, 25, 3], ['raster', 200, 75, 30, 4.5]].map(function (j, i) {
        // Op de voorpagina worden ze wakker in het logo, elders komen ze van boven
        var x = p ? p.left + scrollX + j[1] * k : breed * (0.2 + i * 0.3), y = p ? p.top + scrollY + 205 * k + (i - 1) * 60 : -80;
        return { soort: j[0], x: x, y: y, v: j[2], r: j[3] * (smal ? 0.8 : 1), na: j[4], wakker: false, sinds: 0, fase: i * 2 };
      });
      doek.setAttribute('aria-label', uitleg);
    }

    function einde(gehaald) {
      klaar = 0; gewonnen = gehaald;
      doek.setAttribute('aria-label', gehaald ? (nl ? 'Gehaald! Jouw tijd: ' : 'Made it! Your time: ') + klok() : nl ? 'Game over. Spatie begint opnieuw.' : 'Game over. Space starts again.');
    }
    function verder() { if (klaar > 0.7) { if (gewonnen) venster.close(); else { tijd = begin.tijd || 0; opnieuw(); } } }
    function klok() {
      var t = Math.floor(tijd * 10), s = Math.floor(t / 10) % 60;
      return Math.floor(t / 600) + ':' + (s < 10 ? '0' : '') + s + (nl ? ',' : '.') + t % 10;
    }
    function volg() {
      if (!link || klaar !== null) return;
      var naar = link.a.href;
      try { sessionStorage.setItem('monster', JSON.stringify({ tijd: tijd })); } catch (e) { return; }
      venster.close();
      location.assign(naar);
    }

    function raak(s, x, y) { var w = maat * 0.4; return x + w > s.l && x - w < s.r && y > s.t + 0.5 && y - maat * 0.8 < s.b; }

    function beweeg(dt) {
      var kant = (toetsen.ArrowRight ? 1 : 0) - (toetsen.ArrowLeft ? 1 : 0), op = toetsen.ArrowUp || toetsen[' '], neer = toetsen.ArrowDown;
      if (vinger) {
        var dx = vinger.x + scrollX - d.x, dy = vinger.y + scrollY - (d.y - maat / 2);
        if (Math.abs(dx) > 16) kant = dx > 0 ? 1 : -1;
        if (dy < -80) op = true;
        if (dy > 60 && Math.abs(dx) < 70) neer = true;
      }
      if (kant) d.kant = kant;
      var w = maat * 0.4, dicht = blokken.filter(function (s) { return s.b > d.y - 200 && s.t < d.y + 200; });
      d.binnen = dicht.filter(function (s) { return raak(s, d.x, d.y); });
      d.zwem = Math.max(0, d.zwem - dt);
      d.vx += (kant * (d.binnen.length && !d.grond ? 170 : 270) - d.vx) * (1 - Math.exp(-dt / 0.07));

      if (op && (d.grond || d.binnen.length && !d.zwem)) { d.vy = d.grond ? -590 : -330; d.grond = d.hard = false; d.zwem = 0.3; d.plat = -0.25; }
      else if (neer && d.grond && !d.hard) { d.y += 2; d.grond = false; d.vy = 60; d.binnen = dicht.filter(function (s) { return raak(s, d.x, d.y); }); }

      // Opzij: een nieuw blok houdt tegen, een laag randje stapt hij op. Op een harde vloer loop je overal langs
      var nx = Math.max(w, Math.min(breed - w, d.x + d.vx * dt));
      if (!d.hard) dicht.forEach(function (s) {
        if (d.binnen.indexOf(s) >= 0 || !raak(s, nx, d.y)) return;
        if (d.vy >= 0 && d.y - s.t < 14) { d.y = s.t; return; }
        nx = d.x; d.vx = 0;
      });
      d.x = nx;

      d.vy = Math.min(640, d.vy + 1600 * dt);
      if (d.binnen.length && d.vy > 0) d.vy = Math.min(d.vy, neer ? 210 : 120);
      var ny = d.y + d.vy * dt, was = d.grond, landt = null, hard = false;
      if (d.vy >= 0) {
        // Op een smal scherm zak je met omlaag in één keer door, zonder op elke alinea te stoppen
        if (!(smal && neer)) dicht.forEach(function (s) {
          if (d.binnen.indexOf(s) < 0 && d.x + w > s.l && d.x - w < s.r && d.y <= s.t + 0.5 && ny >= s.t && (landt === null || s.t < landt)) { landt = s.t; hard = false; }
        });
        vloeren.forEach(function (v) {
          if ((d.x < v.l || d.x > v.r) && d.y <= v.t + 0.5 && ny >= v.t && (landt === null || v.t <= landt)) { landt = v.t; hard = true; }
        });
      }
      if (landt !== null) { if (!was) d.plat = Math.min(0.35, d.vy / 1500); d.y = landt; d.vy = 0; d.grond = true; d.hard = hard; }
      else { d.y = ny; d.grond = d.hard = false; }
      var rust = d.grond ? 0 : d.binnen.length ? 0.12 : -Math.min(0.18, Math.abs(d.vy) / 3500);
      d.plat += (rust - d.plat) * (1 - Math.exp(-dt / 0.09));
      if (kant) d.loop += dt * 16;

      link = null;
      var beste = 1e9;
      links.forEach(function (s) {
        if (d.x + w + 4 < s.l || d.x - w - 4 > s.r || d.y + 10 < s.t || d.y - maat > s.b) return;
        var ver = Math.abs((s.l + s.r) / 2 - d.x) + Math.abs((s.t + s.b) / 2 - d.y);
        if (ver < beste) { beste = ver; link = s; }
      });
      if (d.y >= voet - 1) { d.y = voet; einde(true); }
    }

    function jaag(dt) {
      var mx = d.x, my = d.y - maat / 2;
      jagers.forEach(function (j) {
        j.wakker = duur > j.na;
        if (!j.wakker) return;
        var ver = Math.hypot(mx - j.x, my - j.y), x = mx, y = my;
        // Te ver achter? Dan duikt hij weer op: geel van boven, blauw van onderen en raster van opzij
        j.sinds += dt;
        if (ver > Math.max(420, H * 0.7) && j.sinds > 3) {
          j.sinds = 0;
          j.x = j.soort === 'raster' ? (d.x > breed / 2 ? -30 : breed + 30) : breed * (0.1 + Math.random() * 0.8);
          j.y = scrollY + (j.soort === 'geel' ? -40 : j.soort === 'blauw' ? H + 40 : H * 0.65);
          return;
        }
        // Geel komt recht op je af, blauw snijdt je de pas af, raster zwalkt
        if (j.soort === 'blauw' && ver > 170) { x += d.kant * 130; y += 150; }
        if (j.soort === 'raster') { x += Math.sin(duur * 1.7) * Math.min(160, ver * 0.6); y += Math.cos(duur * 1.3) * Math.min(90, ver * 0.4); }
        var a = Math.atan2(y - j.y, x - j.x), v = j.v + Math.min(50, duur * 0.6);
        var dx = Math.cos(a) * v, dy = Math.sin(a) * v;
        jagers.forEach(function (k) {
          var s = Math.hypot(j.x - k.x, j.y - k.y);
          if (k !== j && k.wakker && s < 80) { dx += (j.x - k.x) / (s || 1) * 60; dy += (j.y - k.y) / (s || 1) * 60; }
        });
        j.x += dx * dt; j.y += dy * dt;
        if (Math.hypot(mx - j.x, my - j.y) < j.r * 0.8 + maat * 0.34) einde(false);
      });
    }

    function teken() {
      var sy = scrollY, sx = scrollX;
      pen.clearRect(0, 0, B, H);
      pen.textAlign = 'left';
      vloeren.forEach(function (v) {
        var y = v.t - sy;
        if (y < -10 || y > H + 10) return;
        pen.fillStyle = BLAUW; pen.fillRect(0, y, v.l - sx, 7); pen.fillRect(v.r - sx, y, B - v.r + sx, 7);
      });
      if (link && klaar === null) {
        pen.strokeStyle = ROZE; pen.lineWidth = 3; pen.setLineDash([7, 5]);
        pen.strokeRect(link.l - sx - 4, link.t - sy - 3, link.r - link.l + 8, link.b - link.t + 6);
        pen.setLineDash([]);
      }
      var dreigt = 1e9;
      jagers.forEach(function (j) {
        var a = Math.atan2(d.y - j.y, d.x - j.x);
        dreigt = Math.min(dreigt, j.wakker ? Math.hypot(d.x - j.x, d.y - j.y) : 1e9);
        jager(pen, j, j.x - sx, j.y - sy + Math.sin(duur * 4 + j.fase) * 3, duur, papier, inkt, { x: Math.cos(a), y: Math.sin(a) });
      });
      beestje(pen, d.x - sx, d.y - sy, maat, {
        plat: d.plat + (d.grond ? Math.sin(duur * 5) * 0.025 : 0), loop: d.loop, loopt: Math.abs(d.vx) > 30, dicht: duur % 3.1 < 0.12,
        bang: dreigt < 170, kijk: { x: Math.abs(d.vx) > 30 ? d.kant : 0, y: d.grond ? 0 : d.vy > 0 ? 0.8 : -0.8 }
      });
      if (link && klaar === null) wolkje(raakt ? (nl ? 'tik: volg link' : 'tap: follow link') : (nl ? 'enter: volg link' : 'enter: follow link'), d.x - sx, d.y - sy - maat - 24);
      else if (duur < 6 && klaar === null) wolkje(raakt ? (nl ? 'hou vast waar ik heen moet' : 'hold where I should go') : (nl ? '← → ↑, en ↓ door de tekst' : '← → ↑, and ↓ through text'), d.x - sx, d.y - sy - maat - 24);

      pen.font = "18px 'IBM Plex Mono', monospace";
      pen.fillStyle = papier; pen.fillRect(12, 14, pen.measureText(klok()).width + 16, 30);
      pen.fillStyle = inkt; pen.fillText(klok(), 20, 36);
      if (klaar !== null) slot();
    }
    function wolkje(tekst, x, y) {
      pen.font = "14px 'IBM Plex Mono', monospace"; pen.textAlign = 'center';
      var b = pen.measureText(tekst).width + 20;
      x = Math.max(b / 2 + 6, Math.min(B - b / 2 - 6, x)); y = Math.max(60, y);
      pen.fillStyle = inkt; pen.fillRect(x - b / 2, y - 15, b, 26);
      pen.fillStyle = papier; pen.fillText(tekst, x, y + 3);
      pen.textAlign = 'left';
    }
    function slot() {
      var groot = Math.min(B * (gewonnen ? 0.24 : 0.18), H * 0.3), af = groot * 0.035, y = H / 2 + groot * 0.3;
      pen.globalAlpha = 0.93; pen.fillStyle = papier; pen.fillRect(0, y - groot * 1.2, B, groot * 1.2 + 90); pen.globalAlpha = 1;
      pen.textAlign = 'center'; pen.font = groot + 'px Anton';
      [[ROZE, -af, af], [BLAUW, af, -af], [inkt, 0, 0]].forEach(function (laag) { pen.fillStyle = laag[0]; pen.fillText(gewonnen ? klok() : 'GAME OVER', B / 2 + laag[1], y + laag[2]); });
      pen.font = (B < 420 ? 13 : 15) + "px 'IBM Plex Mono', monospace";
      pen.fillText(gewonnen ? (nl ? 'veilig in de footer! klik, tik of spatie' : 'safe in the footer! click, tap or space') : (nl ? 'klik, tik of spatie om opnieuw te spelen' : 'click, tap or space to play again'), B / 2, y + 52);
    }

    function ronde(nu) {
      var dt = Math.min(0.034, (nu - (vorige || nu)) / 1000);
      vorige = nu;
      if (klaar === null) {
        duur += dt; tijd += dt;
        beweeg(dt);
        if (klaar === null) jaag(dt);
        var doel = Math.max(0, Math.min(document.documentElement.scrollHeight - H, d.y - H * 0.42));
        camera += (doel - camera) * (1 - Math.exp(-dt / 0.16));
        scrollTo({ top: camera, behavior: 'instant' });
      } else klaar += dt;
      monster.stand = { x: d.x, y: d.y, hard: d.hard, grond: d.grond, vloeren: vloeren, voet: voet, klaar: klaar, gewonnen: gewonnen, link: link };
      teken();
      beeld = requestAnimationFrame(ronde);
    }

    function toets(e) {
      var neer = e.type === 'keydown';
      if (e.target === sluit && (e.key === ' ' || e.key === 'Enter')) return;
      if (!/^(Arrow(Left|Right|Up|Down)| |Enter)$/.test(e.key)) return;
      e.preventDefault();
      if (klaar !== null) { toetsen = {}; if (neer && !e.repeat && e.key[0] !== 'A') verder(); return; }
      if (e.key === 'Enter') { if (neer && !e.repeat) volg(); return; }
      toetsen[e.key] = neer;
    }
    venster.addEventListener('keydown', toets);
    venster.addEventListener('keyup', toets);
    doek.addEventListener('blur', function () { toetsen = {}; });
    doek.addEventListener('pointerdown', function (e) {
      if (klaar !== null) return verder();
      vinger = { x: e.clientX, y: e.clientY };
      tik = Date.now();
      doek.setPointerCapture(e.pointerId);
    });
    doek.addEventListener('pointermove', function (e) { if (vinger) vinger = { x: e.clientX, y: e.clientY }; });
    doek.addEventListener('pointerup', function (e) {
      // Een korte tik op het beestje of op de link zelf volgt de link
      var x = e.clientX + scrollX, y = e.clientY + scrollY;
      vinger = null;
      if (link && Date.now() - tik < 300 && (Math.hypot(x - d.x, y - d.y + maat) < 80 || x > link.l && x < link.r && y > link.t && y < link.b)) volg();
    });
    doek.addEventListener('pointercancel', function () { vinger = null; });
    sluit.addEventListener('click', function () { venster.close(); });
    // Foto's die later laden verschuiven de pagina
    function straks() { clearTimeout(meet); meet = setTimeout(opmeten, 120); }
    var kijker = new ResizeObserver(straks);
    addEventListener('resize', straks);
    venster.addEventListener('close', function () {
      cancelAnimationFrame(beeld); clearTimeout(meet); kijker.disconnect();
      removeEventListener('resize', straks);
      venster.remove();
    });

    venster.showModal();
    opmeten();
    opnieuw();
    kijker.observe(document.body);
    beeld = requestAnimationFrame(ronde);
  }
  monster.beestje = beestje;
  window.monster = monster;
})();
