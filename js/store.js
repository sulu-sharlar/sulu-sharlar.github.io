/* Sulu Sharlar — слой данных.
   Каталог, цены, тексты, заказы (CRM) и вход в админку хранятся на собственном сервере сайта.
   Если сервер недоступен, сайт берёт данные из data/site.json (или из последней сохранённой копии).
*/
window.Store = (function () {
  'use strict';

  var API = 'https://sulu-api.tamerlankajrolla2.workers.dev';
  var LS_DATA = 'ss_data2', LS_TOK = 'ss_token2';

  function ls(k, v) {
    try {
      if (v === undefined) { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; }
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
      return v;
    } catch (e) { return null; }
  }
  var token = ls(LS_TOK) || null;
  function authed() { return !!(token && token.token && token.exp > Date.now()); }

  function req(path, opt) {
    opt = opt || {};
    var h = {};
    if (opt.auth && authed()) h.Authorization = 'Bearer ' + token.token;
    var body = opt.body;
    if (body !== undefined && !(body instanceof Blob) && typeof body !== 'string') body = JSON.stringify(body);
    if (body !== undefined) h['Content-Type'] = opt.type || 'application/json';
    return fetch(API + path, { method: opt.method || 'GET', headers: h, cache: 'no-store', body: body, keepalive: !!opt.keepalive })
      .then(function (r) {
        return r.text().then(function (t) {
          var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = t; }
          if (!r.ok) {
            var msg = (d && d.error) || ('ошибка ' + r.status);
            if (r.status === 401 && opt.auth) { logout(); msg = 'вход истёк — войдите снова'; if (Store.onLogout) Store.onLogout(); }
            var e2 = new Error(msg); e2.status = r.status; throw e2;
          }
          return d;
        });
      });
  }

  function fromFile() {
    var p = location.pathname.replace(/[^/]*$/, '');
    return fetch(p + 'data/site.json?v=' + Date.now()).then(function (r) {
      if (!r.ok) throw new Error('site.json не найден');
      return r.json();
    });
  }

  function arr(x) { return Array.isArray(x) ? x : []; }
  function normalize(d) {
    d = d || {};
    d.settings = d.settings || {};
    d.hero = d.hero || {}; d.hero.photos = arr(d.hero.photos);
    d.promo = d.promo || {}; d.promo.on = d.promo.on !== false; d.promo.items = arr(d.promo.items);
    d.groups = arr(d.groups);
    var gid = d.groups.map(function (g) { return g.id; });
    d.items = arr(d.items).map(function (x, i) {
      x.id = x.id || ('i' + Date.now().toString(36) + i); x.name = x.name || ''; x.desc = x.desc || '';
      x.price = +x.price || 0; x.on = x.on !== false; x.img = x.img || '';
      x.colors = arr(x.colors).length ? x.colors : ['#f6c9d4', '#ffffff', '#d9b26b'];
      x.grps = arr(x.grps).filter(function (g) { return gid.indexOf(g) >= 0; });
      if (!x.grps.length) x.grps = gid.indexOf(x.grp) >= 0 ? [x.grp] : (gid.length ? [gid[0]] : []);
      x.grp = x.grps[0] || x.grp;
      return x;
    });
    d.course = d.course || {}; d.course.on = d.course.on !== false;
    d.sections = d.sections || {}; ['marq', 'why', 'decor', 'reviews'].forEach(function (k) { d.sections[k] = !!d.sections[k]; });
    d.reviews = arr(d.reviews).filter(function (r) { return r && r.text; });
    d.faq = arr(d.faq).filter(function (f) { return f && f.q; });
    d.rev = +d.rev || 1;
    return d;
  }

  var cache = null;
  function load(force) {
    if (cache && !force) return Promise.resolve(cache);
    return req('/data').then(function (d) {
      if (d && d.settings) { ls(LS_DATA, d); return normalize(d); }
      return fromFile().then(normalize);
    }).catch(function () {
      var local = ls(LS_DATA);
      return local && local.settings ? normalize(local) : fromFile().then(normalize);
    }).then(function (d) { cache = d; return d; });
  }
  function save(d) {
    cache = normalize(d);
    return req('/data', { method: 'PUT', auth: true, body: JSON.stringify(cache) }).then(function () { ls(LS_DATA, cache); return true; });
  }
  function reset() { return fromFile().then(normalize).then(function (d) { return save(d).then(function () { return cache; }); }); }
  function history() { return req('/data/hist', { auth: true }); }
  function restore(id) { return req('/data/restore', { method: 'POST', auth: true, body: { id: id } }).then(function (r) { cache = normalize(r.data); ls(LS_DATA, cache); return cache; }); }

  /* заказы */
  function createOrder(o) { return req('/order', { method: 'POST', body: o, keepalive: true }).then(function (r) { return r || true; }).catch(function () { return false; }); }
  function orders(limit) { return req('/orders?limit=' + (limit || 1000), { auth: true }); }
  function addOrder(o) { return req('/orders', { method: 'POST', auth: true, body: o }); }
  function patchOrder(id, b) { return req('/orders/' + id, { method: 'PATCH', auth: true, body: b }); }
  function delOrder(id) { return req('/orders/' + id, { method: 'DELETE', auth: true }); }

  /* фото: сжимаем на телефоне до 1400px и загружаем на сервер */
  function upload(file, max) {
    max = max || 1400;
    return new Promise(function (ok, bad) {
      if (!file || !/^image\//.test(file.type)) return bad(new Error('выберите фото'));
      var img = new Image(), u = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) {
          if (!b) return bad(new Error('не удалось обработать фото'));
          req('/img', { method: 'POST', auth: true, body: b, type: 'image/jpeg' }).then(function (r) { ok(r.url); }, bad);
        }, 'image/jpeg', .85);
      };
      img.onerror = function () { URL.revokeObjectURL(u); bad(new Error('этот формат фото не открывается, попробуйте JPG')); };
      img.src = u;
    });
  }

  /* Telegram */
  function tg() { return req('/tg', { auth: true }); }
  function tgLink() { return req('/tg/link', { method: 'POST', auth: true, body: {} }); }
  function tgOff(chat) { return req('/tg', { method: 'DELETE', auth: true, body: { chat: chat } }); }
  function tgTest() { return req('/tg/test', { method: 'POST', auth: true, body: {} }); }

  function login(pass) {
    return req('/login', { method: 'POST', body: { password: pass } }).then(function (d) {
      token = { token: d.token, exp: d.exp }; ls(LS_TOK, token); return token;
    });
  }
  function logout() { token = null; ls(LS_TOK, null); }
  function changePassword(pw) { return req('/password', { method: 'POST', auth: true, body: { password: pw } }); }

  return {
    load: load, save: save, reset: reset, fromFile: fromFile, normalize: normalize, history: history, restore: restore,
    createOrder: createOrder, orders: orders, addOrder: addOrder, patchOrder: patchOrder, delOrder: delOrder, upload: upload,
    tg: tg, tgLink: tgLink, tgOff: tgOff, tgTest: tgTest,
    login: login, logout: logout, authed: authed, changePassword: changePassword,
    api: API
  };
})();
