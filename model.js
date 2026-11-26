// Bryła wiaty i cena bez Three.js, żeby dało się to sprawdzić testem w Node.
// Wymiary w metrach. Przód (z = +dl/2) jest niski, tył wyższy o dl * tan(kąt).
(function () {
  const MAX_PRZESLO = 3.5; // największy rozstaw słupów w rzędzie
  const MAX_ROZSTAW_KROKWI = 0.8;

  // shortcut: przykładowe stawki, nie prawdziwy cennik; podmienić na cennik producenta przed wdrożeniem.
  const CENNIK = { bazowa: 2500, za_m2_dachu: 650, za_slup: 400, za_stopien: 40 };

  function uklad({ szer, dl, wys, kat }) {
    if (!(szer > 0 && dl > 0 && wys > 0) || !(kat >= 0 && kat < 45)) {
      throw new RangeError(`Złe wymiary: ${JSON.stringify({ szer, dl, wys, kat })}`);
    }
    const rad = (kat * Math.PI) / 180;
    const rzad = (n, od, krok) => Array.from({ length: n }, (_, i) => od + i * krok);
    const przesla = Math.ceil(szer / MAX_PRZESLO);
    const krokwie = Math.ceil(szer / MAX_ROZSTAW_KROKWI) + 1;
    const dlDachu = dl / Math.cos(rad);
    return {
      rad,
      wysPrzod: wys,
      wysTyl: wys + dl * Math.tan(rad),
      slupyX: rzad(przesla + 1, -szer / 2, szer / przesla), // jeden rząd; drugi jest z tyłu
      krokwieX: rzad(krokwie, -szer / 2, szer / (krokwie - 1)),
      dlDachu,
      poleDachu: szer * dlDachu,
    };
  }

  function cena(p) {
    const u = uklad(p);
    const suma = CENNIK.bazowa + u.poleDachu * CENNIK.za_m2_dachu
      + 2 * u.slupyX.length * CENNIK.za_slup + p.kat * CENNIK.za_stopien;
    return Math.round(suma / 10) * 10;
  }

  const api = { uklad, cena, CENNIK };
  if (typeof module === "object") module.exports = api; // Node (testy)
  else window.Pergola = api; // przeglądarka
})();
