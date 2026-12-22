/* case.js: página de case (modelo único, 8 blocos) + modo apresentação. */
(function () {
  'use strict';
  var App = window.App;
  var h = App.h;
  var main = document.getElementById('main');

  function findPhoto(project, id) {
    var list = project.photos || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function block(project, b, i) {
    var content = h('div', { class: 'content' });
    (b.paragraphs || []).forEach(function (t) { content.appendChild(h('p', null, App.rich(t))); });
    if (b.list && b.list.length) {
      var ul = h('ul', { class: 'bullets' });
      b.list.forEach(function (t) { ul.appendChild(h('li', null, App.rich(t))); });
      content.appendChild(ul);
    }
    if (b.note) content.appendChild(h('p', { class: 'note' }, App.rich(b.note)));

    var photo = b.photo ? findPhoto(project, b.photo) : null;
    var grid = h('div', { class: 'grid' },
      h('div', { class: 'head' },
        h('p', { class: 'num' }, (i + 1 < 10 ? '0' : '') + (i + 1)),
        h('h2', null, b.title)
      ),
      content,
      photo ? h('div', { class: 'side' }, App.photoSlot(photo)) : null
    );
    return h('section', { class: 'block', 'data-slide': '', 'data-title': b.title, 'aria-labelledby': 'b-' + b.key },
      h('div', { class: 'wrap' }, grid));
  }

  function hero(c, project) {
    var ui = c.ui;
    var hasPending = JSON.stringify(project.blocks).indexOf('[A APROFUNDAR') !== -1 ||
      JSON.stringify(project.blocks).indexOf('[DADO NÃO INFORMADO') !== -1;
    var copy = h('div', { class: 'copy' },
      h('a', { class: 'back', href: 'index.html#projetos' }, '← ' + ui.backHome),
      h('p', { class: 'eyebrow' }, project.kicker),
      h('h1', null, project.title),
      h('p', { class: 'lead' }, project.intro)
    );
    if (project.link) {
      copy.appendChild(h('a', { class: 'ext', href: project.link.url, target: '_blank', rel: 'noopener' }, project.link.label + ' ↗'));
    }
    var toolbar = h('div', { class: 'case-toolbar' },
      h('button', { type: 'button', class: 'btn', id: 'start-present' }, App.icon('screen'), ui.presentation)
    );
    if (hasPending) toolbar.appendChild(h('p', { class: 'pending-note' }, ui.pendingNote));
    copy.appendChild(toolbar);

    return h('section', { class: 'case-hero', 'data-slide': '', 'data-title': project.title },
      h('div', { class: 'wrap' },
        h('div', { class: 'grid' },
          copy,
          h('div', { class: 'media' }, App.photoSlot(project.photos[0]))
        )
      )
    );
  }

  function others(c, current) {
    var ul = h('ul');
    c.projects.forEach(function (p) {
      if (p.id === current.id || p.status !== 'active') return;
      ul.appendChild(h('li', null, h('a', { href: 'case.html?id=' + encodeURIComponent(p.id) }, p.title)));
    });
    if (!ul.children.length) return null;
    return h('section', { class: 'others section', 'aria-labelledby': 'others-title' },
      h('div', { class: 'wrap' },
        h('h2', { class: 'h-md', id: 'others-title' }, c.ui.othersTitle),
        ul
      )
    );
  }

  App.load().then(function (c) {
    App.renderHeader(c, 'projects');
    var id = App.params().get('id');
    var project = c.projects.filter(function (p) { return p.id === id && p.status === 'active'; })[0];
    main.textContent = '';
    if (!project) {
      document.title = 'Projeto não encontrado | ' + c.person.name;
      main.appendChild(h('div', { class: 'wrap section' },
        h('p', { class: 'lead' }, c.ui.notFound),
        h('p', null, h('a', { href: 'index.html#projetos' }, '← ' + c.ui.backHome))
      ));
      return;
    }
    document.title = project.title + ' | ' + c.person.name;

    var heroEl = hero(c, project);
    main.appendChild(heroEl);
    var blockEls = project.blocks.map(function (b, i) {
      var el = block(project, b, i);
      main.appendChild(el);
      return el;
    });
    // Corrige ids dos títulos para aria-labelledby.
    blockEls.forEach(function (el, i) {
      var t = el.querySelector('h2');
      if (t) t.id = 'b-' + project.blocks[i].key;
    });
    var oth = others(c, project);
    if (oth) main.appendChild(oth);

    function present() {
      var slides = [heroEl].concat(blockEls).map(function (el) {
        return { title: el.getAttribute('data-title'), node: el };
      });
      App.openPresentation(slides, { label: c.ui.presentation + ': ' + project.title });
    }
    document.getElementById('start-present').addEventListener('click', present);
    if (App.params().get('present') === '1') present();
  }).catch(function (e) { App.fail(main, e); });
})();
