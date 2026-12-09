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
    items: {},
    groups: {},
    promo: [],
    /* 09.12.2026: фото наборов, категорий и акций теперь свои (img/sets), старые из Instagram убраны */
    hero: [IG('DacoWguE7yl', 900, 1100, 86), IG('DapkwWdjjdq', 700, 820, 85)]
  };
})();
