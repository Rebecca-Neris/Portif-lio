/* about.js: página Sobre mim (formato de apresentação) + modo apresentação. */
(function () {
  'use strict';
  var App = window.App;
  var h = App.h;
  var main = document.getElementById('main');

  function bullets(items) {
    var ul = h('ul', { class: 'bullets' });
    items.forEach(function (t) { ul.appendChild(h('li', null, App.rich(t))); });
    return ul;
  }

  function tags(items) {
    var ul = h('ul', { class: 'tags' });
    items.forEach(function (t) { ul.appendChild(h('li', null, t)); });
    return ul;
  }

  function section(id, title, cls, inner) {
    var attrs = { class: 'a-sec ' + (cls || ''), 'data-slide': '', 'data-title': title, 'aria-labelledby': id + '-t' };
    if (id) attrs.id = id;
    return h('section', attrs, h('div', { class: 'wrap' }, inner));
  }

  /* ---------- seções ---------- */
  function bio(c) {
    var b = c.about.bio;
    var copy = h('div', { class: 'copy' }, h('h2', { class: 'h-lg', id: 'bio-t' }, b.title));
    b.paragraphs.forEach(function (t) { copy.appendChild(h('p', { class: 'lead' }, t)); });
    copy.appendChild(h('p', { class: 'bio-phrase' }, '“' + c.person.phrase + '”'));
    copy.appendChild(h('p', { class: 'mini-title' }, c.about.bio.valuesTitle));
    copy.appendChild(tags(b.values));
    copy.appendChild(h('p', { class: 'mini-title' }, 'Perfil'));
    copy.appendChild(tags(b.traits));
    return section('bio', b.title, '', h('div', { class: 'bio-grid' }, copy, h('div', { class: 'media' }, App.photoSlot(b.photo))));
  }

  function education(c) {
    var e = c.about.education;
    var list = h('div', { class: 'edu-list' });
    e.items.forEach(function (it) {
      var t = h('div', { class: 't' },
        h('p', { class: 'yr' + (it.status === 'ongoing' ? ' future' : '') },
          (it.status === 'done' ? it.year + ' · ' : '') + App.statusLabel(c.ui, it)),
        h('h3', null, it.title),
        h('p', { class: 'inst' }, it.institution)
      );
      if (it.details && it.details.length) t.appendChild(bullets(it.details));
      list.appendChild(h('div', { class: 'edu-item' }, t, it.photo ? h('div', { class: 'm' }, App.photoSlot(it.photo)) : null));
    });
    var inner = h('div', null,
      h('h2', { class: 'h-lg', id: 'edu-t' }, e.title),
      h('p', { class: 'lead sub' }, e.intro),
      list,
      h('div', { class: 'diff' },
        h('p', { class: 'mini-title', style: 'margin-top:0' }, e.differentialTitle),
        tags(e.differential)
      )
    );
    return section('formacao', e.title, '', inner);
  }

  function groupBlock(g) {
    return h('div', { class: 'grp ' + g.kind },
      h('h4', null, h('span', { class: 'k' }), g.label),
      bullets(g.items)
    );
  }

  function experience(c) {
    var ex = c.about.experience;
    var tl = h('div', { class: 'tl', role: 'tablist', 'aria-label': ex.title });
    var panels = [];
    ex.items.forEach(function (it, i) {
      tl.appendChild(h('button', {
        type: 'button', class: 'tl-node', role: 'tab', 'data-target': it.id,
        'aria-selected': i === 0 ? 'true' : 'false', tabindex: i === 0 ? '0' : '-1'
      },
        h('span', { class: 'dot' }, String(i + 1)),
        h('span', { class: 'co' }, it.company),
        h('span', { class: 'when' }, it.short)
      ));
      var g = h('div', { class: 'g' });
      it.groups.forEach(function (grp) { g.appendChild(groupBlock(grp)); });
      if (it.note) g.appendChild(h('p', { class: 'note' }, it.note));
      var ph = h('div', { class: 'ph' });
      (it.photos || []).forEach(function (p) { ph.appendChild(App.photoSlot(p)); });
      var panel = h('div', { class: 'exp-panel', role: 'tabpanel', 'data-id': it.id },
        h('h3', null, it.company),
        h('p', { class: 'role' }, it.role),
        h('p', { class: 'period' }, it.period),
        h('div', { class: 'exp-cols' }, g, ph)
      );
      panel.hidden = i !== 0;
      panels.push(panel);
    });
    var inner = h('div', { class: 'exp-wrap' },
      h('h2', { class: 'h-lg', id: 'exp-t' }, ex.title),
      h('p', { class: 'lead sub' }, ex.intro),
      tl,
      panels
    );
    return section('experiencias', ex.title, '', inner);
  }

  function results(c) {
    var r = c.about.results;
    var grid = h('div', { class: 'res-grid' });
    r.items.forEach(function (it) {
      grid.appendChild(h('div', { class: 'res-item' }, h('h3', null, it.title), h('p', null, it.desc)));
    });
    return section('contribuicoes', r.title, '', h('div', null,
      h('h2', { class: 'h-lg', id: 'contribuicoes-t' }, r.title),
      h('p', { class: 'lead sub' }, r.intro),
      grid
    ));
  }

  function skills(c) {
    var s = c.about.skills;
    var grid = h('div', { class: 'skills-grid' });
    s.groups.forEach(function (g) {
      grid.appendChild(h('div', { class: 'skill-card' }, h('h3', null, g.title), bullets(g.items)));
    });
    grid.appendChild(h('div', { class: 'skill-card' }, h('h3', null, s.toolsTitle), bullets(s.tools)));
    return section('competencias', s.title, '', h('div', null,
      h('h2', { class: 'h-lg', id: 'competencias-t' }, s.title), h('div', { style: 'height:28px' }), grid));
  }

  function courses(c) {
    var k = c.about.courses;
    var courseList = h('ul', { class: 'simple-list' });
    k.items.forEach(function (it) {
      courseList.appendChild(h('li', null,
        h('span', null, it.name, it.org ? h('span', { class: 'sm' }, ' · ') : null, it.org ? h('span', { class: 'sm' }, App.rich(it.org)) : null),
        h('span', { class: 'sm' }, App.rich(it.year))
      ));
    });
    var langs = h('ul', { class: 'simple-list' });
    k.languages.forEach(function (l) {
      langs.appendChild(h('li', null, h('span', null, l.name), h('span', { class: 'sm' }, l.level)));
    });
    return section('cursos', k.title + ' e ' + k.languagesTitle.toLowerCase(), '', h('div', null,
      h('div', { class: 'two-col' },
        h('div', null, h('h2', { class: 'h-lg', id: 'cursos-t' }, k.title), h('div', { style: 'height:20px' }), courseList),
        h('div', null, h('h2', { class: 'h-lg' }, k.languagesTitle), h('div', { style: 'height:20px' }), langs)
      )
    ));
  }

  function vision(c) {
    var v = c.about.vision;
    var inner = h('div', null, h('h2', { class: 'h-lg', id: 'visao-t' }, v.title), h('div', { style: 'height:20px' }));
    v.paragraphs.forEach(function (t) { inner.appendChild(h('p', { class: 'lead', style: 'margin-bottom:16px' }, t)); });
    inner.appendChild(h('div', { style: 'height:12px' }));
    inner.appendChild(tags(v.highlights));
    inner.appendChild(h('p', { class: 'mini-title', style: 'margin-top:24px;color:#D8C9AA' }, v.pillarsTitle));
    inner.appendChild(tags(c.home.pillars));
    return section('visao', v.title, 'dark-sec', inner);
  }

  function goals(c) {
    var g = c.about.goals;
    return section('objetivos', g.title, '', h('div', null,
      h('h2', { class: 'h-lg', id: 'objetivos-t' }, g.title),
      h('p', { class: 'lead sub' }, g.text),
      bullets(g.items),
      h('p', { class: 'note', style: 'margin-top:24px' }, g.note)
    ));
  }

  function science(c) {
    var s = c.about.science;
    var pubs = h('ul', { class: 'pub-list' });
    s.publications.forEach(function (p) {
      pubs.appendChild(h('li', null, h('strong', null, p.topic), h('br'), h('span', { class: 'sm' }, App.rich(p.pending))));
    });
    var contact = h('ul', { class: 'contact-list' },
      h('li', null, s.linkedinLabel + ': ', h('a', { href: c.person.linkedin, target: '_blank', rel: 'noopener' }, 'linkedin.com/in/rebecca-neris')),
      h('li', null, s.emailLabel + ': ', c.person.email
        ? h('a', { href: 'mailto:' + c.person.email }, c.person.email)
        : App.rich(c.ui.emailPending)),
      h('li', null, s.lattesLabel + ': ', h('a', { href: c.person.lattes, target: '_blank', rel: 'noopener' }, 'abrir no Lattes'))
    );
    var inner = h('div', { id: 'contato' },
      h('h2', { class: 'h-lg', id: 'ciencia-t' }, s.title),
      h('p', { class: 'lead sub' }, s.text),
      h('div', { class: 'two-col' },
        h('div', null, h('p', { class: 'mini-title' }, 'Artigos'), pubs),
        h('div', null, h('p', { class: 'mini-title' }, s.contactTitle), contact)
      )
    );
    return section('ciencia', s.title, '', inner);
  }

  App.load().then(function (c) {
    document.title = c.about.title + ' | ' + c.person.name;
    App.renderHeader(c, 'about');
    main.textContent = '';

    var heroEl = h('section', { class: 'about-hero', 'data-slide': '', 'data-title': c.about.title },
      h('div', { class: 'wrap' },
        h('p', { class: 'eyebrow' }, c.person.title),
        h('h1', { class: 'h-xl', style: 'margin:20px 0 24px' }, c.about.title),
        h('p', { class: 'lead' }, c.about.intro),
        h('div', { class: 'case-toolbar' },
          h('button', { type: 'button', class: 'btn', id: 'start-present' }, App.icon('screen'), c.ui.presentation),
          App.hasPending(JSON.stringify(c.about)) ? h('p', { class: 'pending-note' }, c.ui.pendingNote) : null
        )
      )
    );
    main.appendChild(heroEl);

    var secs = [bio(c), education(c), experience(c), results(c), skills(c), courses(c), vision(c), goals(c), science(c)];
    secs.forEach(function (s) { main.appendChild(s); });

    var slides = [heroEl].concat(secs).map(function (el) {
      return { title: el.getAttribute('data-title'), node: el };
    });
    function present() { App.openPresentation(slides, { label: c.ui.presentation + ': ' + c.about.title }); }
    document.getElementById('start-present').addEventListener('click', present);
    if (App.params().get('present') === '1') present();

    if (window.location.hash) {
      var el = document.getElementById(window.location.hash.slice(1));
      if (el) el.scrollIntoView();
    }
  }).catch(function (e) { App.fail(main, e); });
})();
