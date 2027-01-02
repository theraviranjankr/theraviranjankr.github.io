/* Journal search (blog.html) + related posts (post.html and posts/*.html).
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
      .replace(/\[(video|tweet|pdf)\]\([^)]*\)/g, ' ')      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\\\$/g,' ').replace(/[#>*`_~$-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function readingMinutes(body) {
    var words = stripMd(body).split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 200));
  }
  function metaLine(post) {
    var read = isDE() ? 'Min. Lesezeit' : 'min read';
    return esc(post.author || 'Raviranjan Kumar') + ' · ' + esc(window.BlogMedia&&BlogMedia.formatDate?BlogMedia.formatDate(post.date,isDE()?'de':'en'):post.date) + ' · ' + readingMinutes(post.body) + ' ' + read;
  }

  function parsePosts(text) { if (window.BlogMedia && BlogMedia.parsePosts) return BlogMedia.parsePosts(text).filter(BlogMedia.isPublished);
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
      '.blog-year-filter{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
      '.blog-year-filter button{padding:7px 13px;border-radius:999px;font-size:.9rem;cursor:pointer}' +
      '.blog-year-filter button[aria-pressed="true"]{background:var(--acc,#54d9a5);border-color:var(--acc,#54d9a5);color:var(--on,#06130c);font-weight:700}' +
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

  function parsePosts(text) { if (window.BlogMedia && BlogMedia.parsePosts) return BlogMedia.parsePosts(text).filter(BlogMedia.isPublished); return text.split(/^===$/m).map(function (block) { var lines = block.split('\n'); var i = 0; while (i < lines.length && (lines[i].trim() === '' || lines[i].trim().charAt(0) === '#')) i++; if (i >= lines.length) return null; var title = lines[i].trim(); var date = (lines[i + 1] || '').trim(); var body = lines.slice(i + 2).join('\n').trim(); if (!title || !body) return null; return { title: title, date: date, body: body, slug: slugify(title) }; }).filter(Boolean); } function loadPosts() {
    return fetch('/posts.txt').then(function (r) {
      if (!r.ok) throw new Error('posts.txt ' + r.status);
      return r.text();
    }).then(parsePosts);
  }

  /* ---------- Search on blog.html ---------- */
  function initSearch(posts) {
    var container = document.getElementById('posts');
    if (!container) return; let wrap = document.getElementById('blog-search');
    injectStyles();

    if (!wrap) { wrap = document.createElement('div');
    wrap.className = 'blog-search';
    wrap.id = 'blog-search';
    wrap.innerHTML =
      '<label for="blog-search-input"></label>' +
      '<div class="blog-search-row">' +
      '<input id="blog-search-input" type="search" autocomplete="off">' +
      '<button type="button" id="blog-search-clear" hidden></button>' +
      '</div>' +
      '<div class="blog-year-filter" role="group"></div>' +
      '<p class="blog-search-status" id="blog-search-status" role="status" aria-live="polite"></p>';
    container.parentNode.insertBefore(wrap, container); }

    var input = wrap.querySelector('input');
    var clear = wrap.querySelector('#blog-search-clear');
    var label = wrap.querySelector('label');
    var status = wrap.querySelector('.blog-search-status');
    // Results go in their own container; the original list is only hidden,
    // never replaced, so its live nodes (reveal state, handlers) stay intact.
    var results = document.createElement('div');
    results.id = 'blog-search-results';
    results.hidden = true;
    container.parentNode.insertBefore(results, container.nextSibling);
    var searching = false;
    var yearFilter = wrap.querySelector('.blog-year-filter');
    var year = '';

    function texts() {
      if (isDE()) return {
        label: 'Journal durchsuchen',
        placeholder: 'Titel, Text, Tags oder Autor durchsuchen …',
        clear: 'Löschen',
        allYears: 'Alle Jahre',
        filterYear: 'Nach Jahr filtern',
        none: function (q) { return 'Keine Journaleinträge gefunden für „' + q + '“.'; },
        count: function (n) { return n + (n === 1 ? ' Journaleintrag gefunden' : ' Journaleinträge gefunden'); }
      };
      return {
        label: 'Search the journal',
        placeholder: 'Search title, text, tags or author …',
        clear: 'Clear',
        allYears: 'All years',
        filterYear: 'Filter by year',
        none: function (q) { return 'No journal entries found for “' + q + '”.'; },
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

    var yearsKey = '';
    function postYear(p) {
      var m = String(p.date || '').match(/\d{4}/);
      return m ? m[0] : '';
    }
    function buildYears(t) {
      var years = [];
      posts.forEach(function (p) {
        var y = postYear(p);
        if (y && years.indexOf(y) === -1) years.push(y);
      });
      years.sort().reverse();
      if (year && years.indexOf(year) === -1) year = '';
      yearFilter.setAttribute('aria-label', t.filterYear);
      var key = t.allYears + '|' + years.join(',');
      if (key !== yearsKey) {
        yearsKey = key;
        yearFilter.innerHTML = '';
        [''].concat(years).forEach(function (y) {
          var b = document.createElement('button');
          b.type = 'button';
          b.dataset.year = y;
          b.textContent = y || t.allYears;
          b.addEventListener('click', function () { year = y; render(); });
          yearFilter.appendChild(b);
        });
      }
      yearFilter.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.year === year));
      });
    }
    function render() {
      var t = texts();
      label.textContent = t.label;
      input.placeholder = t.placeholder;
      input.setAttribute('aria-label', t.label);
      clear.textContent = t.clear;
      buildYears(t);
      var q = input.value.trim();
      clear.hidden = !input.value;
      if (!q && !year) {
        var wasSearching = searching; searching = false;
        results.hidden = true;
        results.innerHTML = '';
        container.hidden = false;
        if (wasSearching) {
          container.querySelectorAll('.reveal').forEach(function (el) {
            el.classList.add('in');
          });
        }
        status.textContent = '';
        return;
      }
      searching = true;
      container.hidden = true;
      results.hidden = false;
      var terms = norm(q).split(/\s+/).filter(Boolean);
      var activeTag = ''; try { activeTag = new URLSearchParams(location.search).get('tag') || ''; } catch (e) {}
      var hits = posts.filter(function (post) {
        var hay = norm(post.title + ' ' + post.date + ' ' + (post.author || '') + ' ' + (post.tags || []).join(' ') + ' ' + stripMd(post.body));
        return (!year || postYear(post) === year) && (!activeTag || (post.tags || []).some(function (x) { return x.toLowerCase() === activeTag.toLowerCase(); })) && terms.every(function (term) { return hay.indexOf(term) !== -1; });
      });
      if (!hits.length) {
        results.innerHTML = '';
        status.textContent = t.none(q && year ? q + ' (' + year + ')' : (q || year));
        return;
      }
      if (window.BlogMedia) hits = BlogMedia.sortPosts(hits);
      status.textContent = t.count(hits.length);
      results.innerHTML = hits.map(function (post) {
        return '<article class="search-result">' + (window.BlogMedia ? BlogMedia.stickyHtml(post) : '') + '<h3><a href="/posts/' + post.slug + '.html">' +
          esc(post.title) + '</a></h3><p class="meta">' + metaLine(post) + '</p>' + '<p>' +
          esc(excerpt(post, terms)) + '</p></article>';
      }).join('');
    }

    input.addEventListener('input', render);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.tag-chip')) setTimeout(render, 0); });
    input.addEventListener('search', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && input.value) {
        e.preventDefault();
        input.value = '';
        render();
      }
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

  /* ---------- Related journal entries on article pages ---------- */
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

    function render() { if (!section.isConnected) place(); section.innerHTML = '<h2 id="related-posts-heading">' +
        (isDE() ? 'Ähnliche Journaleinträge' : 'Related journal entries') + '</h2>' +
        '<div class="related-grid">' + scored.map(function (s) {
          return '<a class="related-card" href="/posts/' + s.post.slug + '.html">' +
            '<h3>' + esc(isDE()?(s.post.titleDe||s.post.deTitle||s.post.title_de||s.post.title):(s.post.titleEn||s.post.enTitle||s.post.title_en||s.post.title)) + '</h3>' +
            '<p class="meta">' + metaLine(s.post) + '</p></a>';
        }).join('') + '</div>';
    }
    render();

    function place() {  var anchor = document.querySelector('#giscus, .giscus, #comments, .comments');
    if (!anchor) {
      var heads = document.querySelectorAll('h2, h3');
      for (var i = 0; i < heads.length; i++) {
        if (/^(comments|kommentare)$/i.test(heads[i].textContent.trim())) { anchor = heads[i]; break; }
      }
    }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
    else {
      var main = document.querySelector('main') || document.body;
      main.appendChild(section); } } place();
    new MutationObserver(render).observe(document.documentElement,
      { attributes: true, attributeFilter: ['lang'] });
  }

  function fixMarkdown(){var root=document.querySelector('main')||document.body;var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentElement;if(!p||p.closest('code,pre,script,style,textarea'))return NodeFilter.FILTER_REJECT;return n.nodeValue.indexOf('*')>-1?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(function(n){var html=n.nodeValue.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');if(html!==n.nodeValue){var s=document.createElement('span');s.innerHTML=html;n.parentNode.replaceChild(s,n);}});} function init() { fixMarkdown();
    var onBlog = !!document.getElementById('posts');
    var onPost = !!currentSlug();
    fixMarkdown();let fm=0;let fmi=setInterval(()=>{fixMarkdown();if(++fm>8)clearInterval(fmi)},700); if (!onBlog && !onPost) return;
    loadPosts().then(function (posts) {
      if (onBlog) initSearch(posts);
      if (onPost) initRelated(posts);
    }).catch(function () { /* search/related are progressive enhancement */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
/* QA: render leftover **bold** / *italic* markdown in article text. */
(function(){
'use strict';
function fix(){
  var root=document.querySelector('main'); if(!root)return;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  var nodes=[]; var node;
  while((node=walker.nextNode())){
    if(node.nodeValue.indexOf('*')===-1)continue;
    if(node.parentElement&&node.parentElement.closest('code,pre,script,style,textarea'))continue;
    nodes.push(node);
  }
  nodes.forEach(function(text){
    var html=text.nodeValue.replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g,'<em>$1</em>');
    if(html===text.nodeValue)return;
    var span=document.createElement('span'); span.innerHTML=html;
    text.parentNode.replaceChild(span,text);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix); else fix();
setTimeout(fix,600);
})();
