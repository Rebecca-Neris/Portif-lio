/* home.js: monta a Home a partir de data/content.pt.json. */
(function () {
  'use strict';
  var App = window.App;
  var h = App.h;
  var main = document.getElementById('main');

  function caseUrl(id, present) {
    return 'case.html?id=' + encodeURIComponent(id) + (present ? '&present=1' : '');
  }

  function hero(c) {
    var home = c.home;
    return h('div', { class: 'wrap' },
      h('section', { class: 'hero' },
        h('div', { class: 'hero-copy' },
          h('p', { class: 'eyebrow' }, home.eyebrow[0], h('br'), home.eyebrow[1]),
          h('h1', { class: 'h-xl' }, 'Rebecca', h('br'), 'Neris'),
          h('p', { class: 'lead' }, home.bioShort),
          h('a', { class: 'link-down', href: '#projetos' }, c.ui.seeHow, h('span', { 'aria-hidden': 'true' }, '↓'))
        ),
        h('div', { class: 'hero-photo' }, App.photoSlot(home.heroPhoto))
      )
    );
  }

  function band(c) {
    var pillars = h('div', { class: 'pillars' });
    c.home.pillars.forEach(function (name, i) {
      pillars.appendChild(h('div', null,
        h('p', { class: 'n' }, '0' + (i + 1)),
        h('p', { class: 't' }, name)
      ));
    });
    return h('section', { class: 'band', 'aria-label': 'Posicionamento' },
      h('div', { class: 'wrap' },
        h('div', { class: 'bar' }),
        h('blockquote', null, '“' + c.person.phrase + '”'),
        pillars
      )
    );
  }

  function featured(c, project) {
    if (!project) return null;
    return h('div', { class: 'wrap' },
      h('section', { class: 'section featured', 'aria-labelledby': 'feat-title' },
        h('div', { class: 'media' }, App.photoSlot(project.photos[0])),
        h('div', { class: 'copy' },
          h('p', { class: 'eyebrow red' }, c.ui.featured),
          h('h2', { class: 'h-lg', id: 'feat-title' }, project.title),
          h('p', { class: 'kicker' }, project.kicker),
          h('p', { class: 'lead' }, project.featuredText || project.intro),
          h('div', { class: 'btn-row' },
            h('a', { class: 'btn', href: caseUrl(project.id) }, c.ui.readFull),
            h('a', { class: 'btn outline', href: caseUrl(project.id, true) }, App.icon('screen'), c.ui.presentation)
          )
        )
      )
    );
  }

  function card(c, p) {
    var soon = p.status === 'soon';
    var photo = soon
      ? h('div', { class: 'photo-slot ratio-4-3', 'aria-hidden': 'true' }, h('span', { class: 'slot-format' }, 'Imagem a definir'))
      : App.photoSlot(p.photos[0]);
    var title = soon
      ? h('h3', null, p.title)
      : h('h3', null, h('a', { href: caseUrl(p.id) }, p.title));
    var foot = soon
      ? h('div', { class: 'foot' }, h('span', null, c.ui.comingSoon))
      : h('div', { class: 'foot' },
          h('span', null, c.ui.viewProject + ' →'),
          h('span', { role: 'img', 'aria-label': c.ui.presentation }, App.icon('screen'))
        );
    return h('article', { class: 'card' + (soon ? ' soon' : ''), 'data-filter': p.filterKey },
      photo,
      h('div', { class: 'body' },
        h('p', { class: 'cat' }, p.category),
        title,
        h('p', { class: 'desc' }, p.summary),
        foot
      )
    );
  }

  function projects(c) {
    var filters = h('div', { class: 'filters', role: 'group', 'aria-label': c.ui.filterGroup });
    var grid = h('div', { class: 'cards' });
    var status = h('p', { class: 'sr', role: 'status', 'aria-live': 'polite' });

    var buttons = [{ key: 'all', label: c.ui.all }].concat(c.home.filters);
    var chipEls = buttons.map(function (f, i) {
      var b = h('button', { type: 'button', class: 'chip', 'aria-pressed': i === 0 ? 'true' : 'false', 'data-key': f.key }, f.label);
      b.addEventListener('click', function () { apply(f.key); });
      filters.appendChild(b);
      return b;
    });

    c.projects.forEach(function (p) { grid.appendChild(card(c, p)); });

    function apply(key) {
      var shown = 0;
      chipEls.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-key') === key ? 'true' : 'false'); });
      Array.prototype.forEach.call(grid.children, function (el) {
        var ok = key === 'all' || el.getAttribute('data-filter') === key;
        el.hidden = !ok;
        if (ok) shown++;
      });
      status.textContent = shown + (shown === 1 ? ' projeto' : ' projetos');
    }

    return h('section', { class: 'projects-sec section', id: 'projetos', 'aria-labelledby': 'proj-title' },
      h('div', { class: 'wrap' },
        h('h2', { class: 'h-lg', id: 'proj-title' }, c.home.projectsTitle),
        h('p', { class: 'lead' }, c.home.projectsIntro),
        filters, status, grid
      )
    );
  }

  function chain(c) {
    var ch = c.home.chain;
    var list = h('ol', { class: 'chain' });
    ch.steps.forEach(function (s, i) {
      list.appendChild(h('li', { class: s.highlight ? 'hl' : null },
        h('div', { class: 'node' }, String(i + 1)),
        h('div', { class: 'thumb' }, App.photoSlot(s.photo, { compact: true })),
        h('div', null,
          h('p', { class: 'name' }, s.name),
          h('p', { class: 'cap' }, s.caption)
        )
      ));
    });
    return h('div', { class: 'wrap' },
      h('section', { class: 'section chain-sec', 'aria-labelledby': 'chain-title' },
        h('h2', { class: 'h-lg', id: 'chain-title' }, ch.title),
        h('p', { class: 'lead' }, ch.intro),
        list
      )
    );
  }

  function teaser(c) {
    var t = c.home.aboutTeaser;
    var tl = h('div', { class: 'vtl' });
    c.about.education.items.forEach(function (it) {
      tl.appendChild(h('div', null,
        h('p', { class: 'yr' + (it.status === 'ongoing' ? ' future' : '') },
          it.status === 'ongoing' ? App.statusLabel(c.ui, it) : it.year),
        h('p', { class: 'tt' }, it.title),
        h('p', { class: 'inst' }, it.institution)
      ));
    });
    return h('section', { class: 'about-teaser section', id: 'sobre', 'aria-labelledby': 'teaser-title' },
      h('div', { class: 'wrap' },
        h('div', { class: 'grid' },
          h('div', { class: 'l' },
            h('h2', { class: 'h-lg', id: 'teaser-title' }, t.title),
            h('p', { class: 'lead' }, t.text),
            h('a', { class: 'btn', href: 'about.html' }, t.button)
          ),
          h('div', { class: 'r' },
            h('p', { class: 'eyebrow', style: 'margin-bottom:20px' }, t.timelineTitle),
            tl
          )
        )
      )
    );
  }

  App.load().then(function (c) {
    document.title = c.meta.siteTitle;
    App.renderHeader(c, 'home');
    main.textContent = '';
    var feat = c.projects.filter(function (p) { return p.id === c.home.featuredId; })[0];
    main.appendChild(hero(c));
    main.appendChild(band(c));
    main.appendChild(featured(c, feat));
    main.appendChild(projects(c));
    main.appendChild(chain(c));
    main.appendChild(teaser(c));
    if (window.location.hash) {
      var el = document.getElementById(window.location.hash.slice(1));
      if (el) el.scrollIntoView();
    }
  }).catch(function (e) { App.fail(main, e); });
})();
