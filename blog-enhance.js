/* Blog search (blog.html) + related posts (post.html and posts/*.html).
   Both read posts.txt, so future posts work automatically with no
   format change. Search filters by title and full text; related posts
   are ranked by shared keywords in title and body. */
(function () {
  'use strict';

  function isDE() {
    return (document.documentElement.lang || '').toLowerCase().indexOf('de') === 0;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function slugify(title) {
    return norm(title).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function stripMd(s) {
    return String(s)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[#>*`_~-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function readingMinutes(body) {
    var words = stripMd(body).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }
  function metaLine(post) {
    var read = isDE() ? 'Min. Lesezeit' : 'min read';
    return esc(post.date) + ' · ' + readingMinutes(post.body) + ' ' + read;
  }

  function parsePosts(text) {
    return text.split(/^===$/m).map(function (block) {
      var lines = block.replace(/^\s+/, '').split('\n');
      var title = '', date = '', bodyStart = 0;
      for (var i = 0; i < Math.min(lines.length, 6); i++) {
        var m = lines[i].match(/^(title|date):\s*(.*)$/i);
        if (m) {
          if (m[1].toLowerCase() === 'title') title = m[2].trim();
          else date = m[2].trim();
          bodyStart = i + 1;
        } else if (lines[i].trim() === '' || lines[i].trim().charAt(0) === '#') {
          bodyStart = i + 1;
        } else break;
      }
      if (!title) return null;
      var body = lines.slice(bodyStart).join('\n').trim();
      return { title: title, date: date, body: body, slug: slugify(title) };
    }).filter(Boolean);
  }

  var STOP = {};
  ('the and for with that this from are was were has have had not but you your our can will would ' +
   'der die das und ist ein eine einen einem einer den dem des mit von zu im am an auf fur als auch ' +
   'ich wir sie es sich nicht noch nur schon mehr sehr beim vom zur zum uber nach vor durch gegen ohne um ' +
   'how why what when where which who whom into onto than then them they their there these those been being ' +
   'about after before because between during each other some such only over under again once here all any').split(' ')
    .forEach(function (w) { STOP[w] = true; });

  function tokens(s) {
    var out = {}, list = norm(s).match(/[a-z0-9]{3,}/g) || [];
    list.forEach(function (w) { if (!STOP[w]) out[w] = (out[w] || 0) + 1; });
    return out;
  }

  function injectStyles() {
    if (document.getElementById('blog-enhance-style')) return;
    var style = document.createElement('style');
    style.id = 'blog-enhance-style';
    style.textContent =
      '.blog-search{margin:0 0 26px}' +
      '.blog-search label{display:block;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--mut,#a8b5aa);margin-bottom:8px}' +
      '.blog-search-row{display:flex;gap:8px;align-items:stretch}' +
      '.blog-search input[type=search]{flex:1;min-width:0;padding:11px 14px;border-radius:10px;border:1px solid var(--line,#2b352c);background:var(--card,#171c19);color:var(--txt,#e9eee9);font:inherit}' +
      '.blog-search input[type=search]:focus-visible{outline:2px solid var(--acc,#54d9a5);outline-offset:2px}' +
      '.blog-search button{padding:11px 16px;border-radius:10px;border:1px solid var(--line,#2b352c);background:transparent;color:inherit;font:inherit;cursor:pointer}' +
      '.blog-search button:hover,.blog-search button:focus-visible{border-color:var(--acc,#54d9a5)}' +
      '.blog-search-status{margin:10px 0 0;color:var(--mut,#a8b5aa);font-size:.9rem}' +
      '.search-result{border:1px solid var(--line,#2b352c);background:var(--card,#171c19);border-radius:14px;padding:18px 20px;margin:0 0 14px}' +
      '.search-result h3{margin:0 0 6px;font-size:1.15rem}' +
      '.search-result a{color:inherit;text-decoration:none}' +
      '.search-result a:hover,.search-result a:focus-visible{color:var(--acc,#54d9a5)}' +
      '.search-result .meta,.related-card .meta{color:var(--mut,#a8b5aa);font-size:.85rem;margin:0 0 8px}' +
      '.search-result p{margin:0;color:var(--mut,#a8b5aa);line-height:1.6}' +
      '.related-posts{margin:44px 0 8px}' +
      '.related-posts h2{margin:0 0 16px}' +
      '.related-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}' +
      '.related-card{display:block;border:1px solid var(--line,#2b352c);background:var(--card,#171c19);border-radius:14px;padding:18px 20px;color:inherit;text-decoration:none}' +
      '.related-card:hover,.related-card:focus-visible{border-color:var(--acc,#54d9a5)}' +
      '.related-card h3{margin:0 0 6px;font-size:1.05rem;line-height:1.4}' +
      '@media (max-width:640px){.related-grid{grid-template-columns:1fr}}';
    document.head.appendChild(style);
  }

  function parsePosts(text) { return text.split(/^===$/m).map(function (block) { var lines = block.split('\n'); var i = 0; while (i < lines.length && (lines[i].trim() === '' || lines[i].trim().charAt(0) === '#')) i++; if (i >= lines.length) return null; var title = lines[i].trim(); var date = (lines[i + 1] || '').trim(); var body = lines.slice(i + 2).join('\n').trim(); if (!title || !body) return null; return { title: title, date: date, body: body, slug: slugify(title) }; }).filter(Boolean); } function loadPosts() {
    return fetch('/posts.txt').then(function (r) {
      if (!r.ok) throw new Error('posts.txt ' + r.status);
      return r.text();
    }).then(parsePosts);
  }

  /* ---------- Search on blog.html ---------- */
  function initSearch(posts) {
    var container = document.getElementById('posts');
    if (!container || document.getElementById('blog-search')) return;
    injectStyles();

    var wrap = document.createElement('div');
    wrap.className = 'blog-search';
    wrap.id = 'blog-search';
    wrap.innerHTML =
      '<label for="blog-search-input"></label>' +
      '<div class="blog-search-row">' +
      '<input id="blog-search-input" type="search" autocomplete="off">' +
      '<button type="button" id="blog-search-clear" hidden></button>' +
      '</div>' +
      '<p class="blog-search-status" id="blog-search-status" role="status" aria-live="polite"></p>';
    container.parentNode.insertBefore(wrap, container);

    var input = wrap.querySelector('input');
    var clear = wrap.querySelector('button');
    var label = wrap.querySelector('label');
    var status = wrap.querySelector('.blog-search-status');
    var snapshot = '';
    var searching = false;

    function remember() {
      if (!searching && container.innerHTML.trim()) snapshot = container.innerHTML;
    }
    remember();
    new MutationObserver(remember).observe(container, { childList: true, subtree: true });

    function texts() {
      if (isDE()) return {
        label: 'Beiträge durchsuchen',
        placeholder: 'Titel oder Text durchsuchen …',
        clear: 'Löschen',
        none: function (q) { return 'Keine Beiträge gefunden für „' + q + '“.'; },
        count: function (n) { return n + (n === 1 ? ' Beitrag gefunden' : ' Beiträge gefunden'); }
      };
      return {
        label: 'Search posts',
        placeholder: 'Search by title or text …',
        clear: 'Clear',
        none: function (q) { return 'No posts found for “' + q + '”.'; },
        count: function (n) { return n + (n === 1 ? ' post found' : ' posts found'); }
      };
    }

    function excerpt(post, terms) {
      var plain = stripMd(post.body);
      var lower = norm(plain);
      var at = -1;
      terms.forEach(function (t) {
        var i = lower.indexOf(t);
        if (i !== -1 && (at === -1 || i < at)) at = i;
      });
      if (at <= 60) return plain.slice(0, 180) + (plain.length > 180 ? '…' : '');
      return '…' + plain.slice(at - 60, at + 140) + '…';
    }

    function render() {
      var t = texts();
      label.textContent = t.label;
      input.placeholder = t.placeholder;
      input.setAttribute('aria-label', t.label);
      clear.textContent = t.clear;
      var q = input.value.trim();
      clear.hidden = !q;
      if (!q) {
        var wasSearching = searching; searching = false;
        if (wasSearching && snapshot) container.innerHTML = snapshot;
        status.textContent = '';
        return;
      }
      searching = true;
      var terms = norm(q).split(/\s+/).filter(Boolean);
      var hits = posts.filter(function (post) {
        var hay = norm(post.title + ' ' + post.date + ' ' + stripMd(post.body));
        return terms.every(function (term) { return hay.indexOf(term) !== -1; });
      });
      if (!hits.length) {
        container.innerHTML = '';
        status.textContent = t.none(q);
        return;
      }
      status.textContent = t.count(hits.length);
      container.innerHTML = hits.map(function (post) {
        return '<article class="search-result"><h3><a href="/posts/' + post.slug + '.html">' +
          esc(post.title) + '</a></h3><p class="meta">' + metaLine(post) + '</p><p>' +
          esc(excerpt(post, terms)) + '</p></article>';
      }).join('');
    }

    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) { input.value = ''; render(); }
    });
    clear.addEventListener('click', function () {
      input.value = '';
      render();
      input.focus();
    });
    new MutationObserver(render).observe(document.documentElement,
      { attributes: true, attributeFilter: ['lang'] });
    render();
  }

  /* ---------- Related posts on article pages ---------- */
  function currentSlug() {
    if (window.__POST_SLUG__) return window.__POST_SLUG__;
    var m = window.location.pathname.match(/\/posts\/([^/]+)\.html$/);
    if (m) return decodeURIComponent(m[1]);
    var p = new URLSearchParams(window.location.search).get('p');
    return p || null;
  }

  function initRelated(posts) {
    var slug = currentSlug();
    if (!slug || document.getElementById('related-posts')) return;
    var current = null;
    posts.forEach(function (p) { if (p.slug === slug) current = p; });
    if (!current) return;
    injectStyles();

    var curTitle = tokens(current.title);
    var curBody = tokens(current.body);
    var scored = posts.filter(function (p) { return p.slug !== slug; }).map(function (p, i) {
      var titleT = tokens(p.title), bodyT = tokens(p.body), score = 0;
      Object.keys(curTitle).forEach(function (w) {
        if (titleT[w]) score += 6;
        if (bodyT[w]) score += 2;
      });
      Object.keys(curBody).forEach(function (w) {
        if (titleT[w]) score += 3;
        if (bodyT[w]) score += Math.min(3, bodyT[w]);
      });
      return { post: p, score: score, order: i };
    }).sort(function (a, b) {
      return b.score - a.score || a.order - b.order;
    }).slice(0, 2);
    if (!scored.length) return;

    var section = document.createElement('section');
    section.className = 'related-posts';
    section.id = 'related-posts';
    section.setAttribute('aria-labelledby', 'related-posts-heading');

    function render() {
      section.innerHTML = '<h2 id="related-posts-heading">' +
        (isDE() ? 'Ähnliche Beiträge' : 'Related posts') + '</h2>' +
        '<div class="related-grid">' + scored.map(function (s) {
          return '<a class="related-card" href="/posts/' + s.post.slug + '.html">' +
            '<h3>' + esc(s.post.title) + '</h3>' +
            '<p class="meta">' + metaLine(s.post) + '</p></a>';
        }).join('') + '</div>';
    }
    render();

    var anchor = document.querySelector('#giscus, .giscus, #comments, .comments');
    if (!anchor) {
      var heads = document.querySelectorAll('h2, h3');
      for (var i = 0; i < heads.length; i++) {
        if (/^(comments|kommentare)$/i.test(heads[i].textContent.trim())) { anchor = heads[i]; break; }
      }
    }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
    else {
      var main = document.querySelector('main') || document.body;
      main.appendChild(section);
    }
    new MutationObserver(render).observe(document.documentElement,
      { attributes: true, attributeFilter: ['lang'] });
  }

  function init() {
    var onBlog = !!document.getElementById('posts');
    var onPost = !!currentSlug();
    if (!onBlog && !onPost) return;
    loadPosts().then(function (posts) {
      if (onBlog) initSearch(posts);
      if (onPost) initRelated(posts);
    }).catch(function () { /* search/related are progressive enhancement */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
