/* Sulu Sharlar — фото по умолчанию из Instagram студии.
   Используются, только если в админке своё фото не загружено. */
(function () {
  function IGM(c, q) {
    var u = 'https://wsrv.nl/?url=' + encodeURIComponent('https://www.instagram.com/p/' + c + '/media/?size=l');
    if (q) { var x = q[0] * 540, y = q[1] * 540; u += '&cx=' + x + '&cy=' + y + '&cw=540&ch=470&precrop'; }
    return u + '&w=640&h=560&fit=cover&a=attention&output=jpg&q=82&maxage=1y';
  }
  window.SS_PICS = {
    items: {
      v1: IGM('DgFNnjYjugG'), v2: IGM('DgMjzpWObo2'), v3: IGM('DepCFp5jva2', [0, 1]), b1: IGM('DepCFp5jva2', [0, 0]), b2: IGM('Deo9lKZDiSb', [1, 0]), b3: IGM('DepCFp5jva2', [1, 0]),
      l1: IGM('Deo9lKZDiSb', [0, 0]), l2: IGM('Deo9lKZDiSb', [0, 1]), l3: IGM('Deo9lKZDiSb', [1, 1]), g1: IGM('Df6xHx4OUuW'), p1: IGM('DgFHfQ8DraD'), p2: IGM('Df6xENMOqbr'), p3: IGM('Df6xENMOqbr')
    },
    promo: [IGM('Df6xHx4OUuW'), IGM('DgFNnjYjugG'), IGM('DgFHfQ8DraD')],
    hero: [IGM('DepCFp5jva2', [0, 0]), IGM('DepCFp5jva2', [0, 1])]
  };
})();
