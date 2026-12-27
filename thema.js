// Staat in de kop, zodat de gekozen kleuren er zijn voordat de pagina verschijnt. Zonder keuze volgt de site het systeem.
(function () {
  var keuze = /(?:^|; )thema=(licht|donker)/.exec(document.cookie);
  if (keuze) document.documentElement.dataset.thema = keuze[1];

  // Engelse voorpagina: wie de browser op Nederlands heeft staan gaat naar /nl. Een eerdere klik op EN of NL gaat voor.
  // Met een # in het adres blijft de pagina staan, want die ankers heten in het Nederlands anders.
  if (!document.currentScript.hasAttribute('data-taalkeuze') || location.hash) return;
  var taal = /(?:^|; )taal=(en|nl)/.exec(document.cookie);
  if ((taal ? taal[1] : navigator.language || '').slice(0, 2).toLowerCase() === 'nl') {
    location.replace(location.pathname.replace(/\/(index\.html)?$/, '/nl') + location.search);
  }
})();
