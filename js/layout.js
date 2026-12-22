/* layout.js: utilitários compartilhados, header, caixas de foto e modo apresentação. */
(function () {
  'use strict';

  var App = (window.App = {});
  var PENDING = /\[(A APROFUNDAR|DADO NÃO INFORMADO|A CONFIRMAR)([^\]]*)\]/g;
  var RATIO_LABEL = {
    '4-3': 'horizontal 4:3',
    '5-4': 'horizontal 5:4',
    '16-9': 'horizontal 16:9',
    '4-5': 'vertical 4:5',
    '1-1': 'quadrada 1:1'
  };

  /* ---------- DOM helpers ---------- */
  App.append = function (el, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) { App.append(el, c); });
    } else if (typeof child === 'string' || typeof child === 'number') {
      el.appendChild(document.createTextNode(String(child)));
    } else {
      el.appendChild(child);
    }
  };

  App.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) App.append(el, arguments[i]);
    return el;
  };
  var h = App.h;

  /* Texto com marcadores [A APROFUNDAR ...] destacados em vermelho. */
  App.rich = function (text) {
    var frag = document.createDocumentFragment();
    var str = String(text == null ? '' : text);
    var last = 0;
    var m;
    PENDING.lastIndex = 0;
    while ((m = PENDING.exec(str)) !== null) {
      if (m.index > last) frag.appendChild(document.createTextNode(str.slice(last, m.index)));
      frag.appendChild(h('span', { class: 'pending', text: m[0] }));
      last = m.index + m[0].length;
    }
    if (last < str.length) frag.appendChild(document.createTextNode(str.slice(last)));
    return frag;
  };

  App.hasPending = function (text) {
    PENDING.lastIndex = 0;
    return PENDING.test(String(text || ''));
  };

  /* Ícones estáticos (constantes, sem dados de usuário). */
  var ICONS = {
    linkedin: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M8 10v7M8 7.2v.1M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"></path></svg>',
    mail: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3.5 6.5 8.5 6.5 8.5-6.5"></path></svg>',
    screen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"></rect><path d="M8 20h8M12 16v4"></path></svg>'
  };
  App.icon = function (name) {
    var s = document.createElement('span');
    s.style.display = 'inline-flex';
    s.innerHTML = ICONS[name] || '';
    return s;
  };

  /* ---------- Conteúdo ---------- */
  App.load = function () {
    return fetch('data/content.pt.json', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (c) {
        App.content = c;
        return c;
      });
  };

  App.fail = function (root, err) {
    if (window.console) console.error(err);
    var msg = 'Não foi possível carregar o conteúdo do site. Se você abriu o arquivo direto do computador, publique a pasta no Netlify ou abra por um servidor local.';
    root.textContent = '';
    root.appendChild(h('p', { class: 'load-error', role: 'alert', text: msg }));
  };

  App.params = function () {
    return new URLSearchParams(window.location.search);
  };

  /* ---------- Header ---------- */
  App.toast = function (text) {
    var t = document.getElementById('toast');
    if (!t) {
      t = h('div', { id: 'toast', class: 'toast', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.hidden = false;
    clearTimeout(App._toastTimer);
    App._toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  };

  App.renderHeader = function (c, active) {
    var host = document.getElementById('site-header');
    if (!host) return;
    var ui = c.ui;
    var p = c.person;
    host.textContent = '';
    host.className = 'site-header';

    var emailLink = p.email
      ? h('a', { class: 'icon-link', href: 'mailto:' + p.email, 'aria-label': 'E-mail' }, App.icon('mail'))
      : h('a', { class: 'icon-link', href: 'about.html#contato', 'aria-label': ui.emailAria }, App.icon('mail'));

    var pt = h('button', { type: 'button', 'aria-pressed': 'true' }, 'PT');
    var en = h('button', {
      type: 'button',
      'aria-pressed': 'false',
      onclick: function () { App.toast(ui.langSoon); }
    }, 'EN');

    var inner = h('div', { class: 'wrap' },
      h('a', { class: 'brand', href: 'index.html' }, p.name),
      h('nav', { class: 'main-nav', 'aria-label': 'Principal' },
        h('a', { href: 'index.html#projetos', 'aria-current': active === 'projects' ? 'page' : null }, ui.navProjects),
        h('a', { href: 'about.html', 'aria-current': active === 'about' ? 'page' : null }, ui.navAbout)
      ),
      h('div', { class: 'header-tools' },
        h('a', { class: 'icon-link', href: p.linkedin, target: '_blank', rel: 'noopener', 'aria-label': 'LinkedIn' }, App.icon('linkedin')),
        emailLink,
        h('div', { class: 'lang', role: 'group', 'aria-label': ui.langGroup }, pt, en)
      )
    );
    host.appendChild(inner);
  };

  /* ---------- Caixas de foto ---------- */
  App.photoSlot = function (photo, opts) {
    opts = opts || {};
    var ratio = photo.ratio || '4-3';
    var cls = 'ratio-' + ratio;
    if (photo.src) {
      var img = h('img', { src: photo.src, alt: photo.alt || photo.label || '', loading: 'lazy' });
      var wrap = h('div', { class: 'ph-wrap ' + cls }, img);
      wrap.addEventListener('click', function () { App.zoom(photo.src, photo.alt || photo.label || ''); });
      var fig = h('figure', { class: 'photo' }, wrap);
      if (photo.caption) fig.appendChild(h('figcaption', null, photo.caption));
      return fig;
    }
    return h('div', { class: 'photo-slot ' + cls + (opts.compact ? ' compact' : ''), 'data-slot': photo.id, role: 'img', 'aria-label': 'Espaço reservado para foto ' + photo.id + ': ' + (photo.label || '') },
      h('span', { class: 'slot-id' }, photo.id),
      h('span', { class: 'slot-label' }, photo.label || ''),
      h('span', { class: 'slot-format' }, 'Formato sugerido: ' + (RATIO_LABEL[ratio] || ratio))
    );
  };

  App.zoom = function (src, alt) {
    var z = h('div', { class: 'zoom', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Foto ampliada', tabindex: '-1' },
      h('img', { src: src, alt: alt }));
    function close() {
      z.remove();
      document.removeEventListener('keydown', onKey, true);
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
    }
    z.addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(z);
    z.focus();
  };

  App.statusLabel = function (ui, item) {
    var base = item.status === 'done' ? ui.statusDone : ui.statusOngoing;
    return base + (item.forecast ? ' · ' + ui.forecast + ' ' + (item.yearLabel || item.year) : '');
  };

  /* ---------- Modo apresentação ---------- */
  /* slides: [{ title: string, node: Element }]. Cada slide é clonado; só o ativo fica em display. */
  App.openPresentation = function (slides, opts) {
    opts = opts || {};
    var ui = (App.content && App.content.ui) || {};
    var index = Math.max(0, Math.min(opts.start || 0, slides.length - 1));
    var opener = document.activeElement;

    var scroll = h('div', { class: 'pscroll', id: 'pscroll', tabindex: '-1' });
    var slideEls = slides.map(function (s) {
      var clone = s.node.cloneNode(true);
      Array.prototype.forEach.call(clone.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
      var el = h('section', { class: 'pslide', 'aria-label': s.title });
      el.appendChild(clone);
      scroll.appendChild(el);
      return el;
    });

    var dots = slides.map(function (s, i) {
      return h('button', {
        type: 'button', class: 'p-dot',
        'aria-label': ui.slideOf + ' ' + (i + 1) + ': ' + s.title,
        onclick: function () { go(i); }
      });
    });
    var count = h('div', { class: 'p-count', 'aria-live': 'polite' });

    var closeBtn = h('button', { type: 'button', class: 'p-close', onclick: close }, (ui.close || 'Fechar') + ' ✕');
    var prevBtn = h('button', { type: 'button', class: 'p-nav p-prev', 'aria-label': ui.prev || 'Anterior', onclick: function () { go(index - 1); } }, '‹');
    var nextBtn = h('button', { type: 'button', class: 'p-nav p-next', 'aria-label': ui.next || 'Próximo', onclick: function () { go(index + 1); } }, '›');
    var bar = h('div', { class: 'p-bar' }, h('div', { class: 'p-dots' }, dots), count);

    var root = h('div', { class: 'present', role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.label || ui.presentation || 'Modo apresentação' },
      closeBtn, prevBtn, nextBtn, scroll, bar);

    function go(i) {
      if (i < 0 || i > slides.length - 1) return;
      index = i;
      slideEls.forEach(function (el, k) { el.classList.toggle('active', k === index); });
      dots.forEach(function (d, k) {
        if (k === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === slides.length - 1;
      prevBtn.style.opacity = prevBtn.disabled ? '0.35' : '';
      nextBtn.style.opacity = nextBtn.disabled ? '0.35' : '';
      count.textContent = (index + 1) + ' / ' + slides.length + ' · ' + slides[index].title;
      scroll.scrollTop = 0;
    }

    function onKey(e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
    }

    function close() {
      document.removeEventListener('keydown', onKey);
      root.remove();
      document.body.classList.remove('no-scroll');
      App._present = null;
      if (opener && opener.focus) opener.focus();
      if (opts.onClose) opts.onClose();
    }

    document.addEventListener('keydown', onKey);
    document.body.appendChild(root);
    document.body.classList.add('no-scroll');
    App._present = { close: close, go: go };
    go(index);
    closeBtn.focus();
    return App._present;
  };

  /* Alternar abas da linha do tempo (delegação: funciona também nos slides clonados). */
  document.addEventListener('click', function (e) {
    var node = e.target.closest ? e.target.closest('.tl-node') : null;
    if (!node) return;
    var wrap = node.closest('.exp-wrap');
    if (!wrap) return;
    var target = node.getAttribute('data-target');
    Array.prototype.forEach.call(wrap.querySelectorAll('.tl-node'), function (n) {
      n.setAttribute('aria-selected', n === node ? 'true' : 'false');
      n.setAttribute('tabindex', n === node ? '0' : '-1');
    });
    Array.prototype.forEach.call(wrap.querySelectorAll('.exp-panel'), function (p) {
      p.hidden = p.getAttribute('data-id') !== target;
    });
  });

  /* Setas no tablist da linha do tempo. */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var node = e.target.closest ? e.target.closest('.tl-node') : null;
    if (!node) return;
    var all = Array.prototype.slice.call(node.parentNode.querySelectorAll('.tl-node'));
    var i = all.indexOf(node) + (e.key === 'ArrowRight' ? 1 : -1);
    if (i < 0 || i >= all.length) return;
    e.stopPropagation();
    e.preventDefault();
    all[i].focus();
    all[i].click();
  }, true);
})();
