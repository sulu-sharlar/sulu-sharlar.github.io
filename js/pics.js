/* Sulu Sharlar — фото по умолчанию из Instagram студии (оригиналы 1080px, отдельные фото без надписей).
   Используются, только если в админке своё фото не загружено. */
(function () {
  function IG(c, w, h, q) {
    return 'https://wsrv.nl/?url=' + encodeURIComponent('https://www.instagram.com/p/' + c + '/media/?size=l') +
      '&w=' + w + '&h=' + h + '&fit=cover&output=webp&q=' + (q || 85) + '&il&maxage=1y';
  }
  function card(c) { return IG(c, 760, 600); }
  /* старые коллажи-акции (раздел «Акции» скрыт, оставлены как есть) */
  function promo(c) { return IG(c, 900, 700, 82); }
  window.SS_PICS = {
    items: {
      v1: card('Dbu5vbFOkaQ'), v2: card('DapkwWdjjdq'), v3: card('DacoWguE7yl'),
      b1: card('DKeGUbGMwCy'), b2: card('DHntK5nM_50'), b3: card('DYCbIqUjIaI'),
      l1: card('DapiLQ0DtSP'), l2: card('Dacn3b1jnH7'), l3: card('DFch_1wix8d'),
      g1: card('Dacofpkk63Q'), g2: card('DKeGWiXM_iD'),
      p1: card('DZpguCsMUZN'), p2: card('Deo5lvpu1MG'), p3: card('DTE0vj_iJ4D')
    },
    groups: {
      vypiska: card('Dbu5vbFOkaQ'), vyp_girl: card('Dbu5vbFOkaQ'), vyp_boy: card('DapkwWdjjdq'), women: card('DapiLQ0DtSP'), men: card('DKsAcytomdA'), boys: card('DUDOq0MjCfw'),
      girls: card('DE7H1B4uu8c'), decor: card('DTE0vj_iJ4D'), gender: card('Dacofpkk63Q')
    },
    promo: [promo('Df6xHx4OUuW'), promo('DgFNnjYjugG'), promo('DgFHfQ8DraD')],
    hero: [IG('DacoWguE7yl', 900, 1100, 86), IG('DapkwWdjjdq', 700, 820, 85)]
  };
})();
