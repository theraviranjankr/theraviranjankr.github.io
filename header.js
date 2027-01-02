/* Shared site header - homepage design, fixed at top on every page.
   Keeps each page's own EN/DE and dark/light toggle buttons (moved, not recreated)
   so their existing handlers, persistence and page re-renders keep working. */
(function(){
function labels(){
var lang=localStorage.getItem('lang')||'en';
document.querySelectorAll('nav.site-header [data-en],#rk-maint [data-en]').forEach(function(el){el.textContent=el.getAttribute('data-'+lang)});
var nav=document.querySelector('nav.site-header');
if(nav)nav.setAttribute('aria-label',lang==='de'?'Hauptnavigation':'Main');var tb=document.getElementById('themeBtn');if(tb&&['Light','Dark','Hell','Dunkel'].indexOf(tb.textContent.trim())!==-1){var th=localStorage.getItem('theme')||document.documentElement.getAttribute('data-theme')||'dark';tb.textContent=th==='dark'?(lang==='de'?'Hell':'Light'):(lang==='de'?'Dunkel':'Dark');}
}
function systemStyle(){if(document.getElementById('rk-system'))return;var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();var groups={'index.html':['#2fd48c','#0b7a4b'],'blog.html':['#2fd48c','#0b7a4b'],'post.html':['#2fd48c','#0b7a4b'],'impressum.html':['#7dd3fc','#1d4ed8'],'datenschutz.html':['#7dd3fc','#1d4ed8'],'copyright.html':['#7dd3fc','#1d4ed8'],'recommendations.html':['#ff6fa5','#be185d'],'photography.html':['#fbbf24','#b45309'],'projects.html':['#22d3ee','#0369a1'],'now.html':['#2dd4bf','#0f766e'],'notes.html':['#a78bfa','#6d28d9'],'german.html':['#818cf8','#4338ca'],'subscribe.html':['#2fd48c','#0b7a4b']};var acc=groups[page]||(location.pathname.indexOf('/posts/')>-1?groups['blog.html']:['#2fd48c','#0b7a4b']);var s=document.createElement('style');s.id='rk-system';s.textContent='body{--acc:'+acc[0]+'!important}body.light{--acc:'+acc[1]+'!important}main{max-width:1040px!important;margin-left:auto!important;margin-right:auto!important}h1{font-size:clamp(2rem,5vw,2.6rem)!important;line-height:1.15!important}h2{font-size:1.5rem!important;line-height:1.25!important}h3{font-size:1.1rem!important;line-height:1.35!important}.card{border-radius:16px!important}a,button,.btn,.pill,.tag{transition:color .15s ease,background-color .15s ease,border-color .15s ease,transform .15s ease}a:hover,button:hover,.btn:hover,.pill:hover{filter:brightness(1.12)}a:active,button:active,.btn:active,.pill:active,.card:active{transform:scale(.98)}a:focus-visible,button:focus-visible,summary:focus-visible{outline:2px solid var(--acc)!important;outline-offset:2px}.site-header a[aria-current="page"],footer a[aria-current="page"]{color:var(--acc)!important;font-weight:800;text-decoration:underline;text-underline-offset:4px}img{max-width:100%;height:auto}table{display:block;max-width:100%;overflow-x:auto}html,body{overflow-x:hidden}body{font-size:16px}nav.site-header .hlinks{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:14px!important;max-width:1040px!important;margin:0 auto!important}nav.site-header{height:auto!important;min-height:64px!important;overflow:visible!important}nav.site-header .hmore{display:block!important}nav.site-header .hmore>summary{display:flex!important;min-height:44px!important;align-items:center!important;cursor:pointer!important}nav.site-header .htoggles button{min-height:44px!important}nav.site-header .htoggles{display:flex!important;gap:8px!important;margin-left:auto!important}@media(max-width:700px){main{padding:96px 16px 48px!important}h1{font-size:2rem!important}.site-header a,.site-header button,.site-header summary,footer a,footer button{min-height:44px;display:inline-flex;align-items:center}footer{padding:20px 16px 32px!important}.card{padding:18px!important}}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}';document.head.appendChild(s);}
  function maintenance(){try{if(sessionStorage.getItem('rk-maint-dismissed'))return}catch(e){}fetch('/site-settings.txt',{cache:'no-cache'}).then(function(r){return r.text()}).then(function(t){var on=t.split(/\n/).some(function(l){return /^\s*Maintenance:\s*on\s*$/i.test(l)});if(!on||document.getElementById('rk-maint'))return;var lang=localStorage.getItem('lang')||'en';var b=document.createElement('div');b.id='rk-maint';b.setAttribute('role','status');b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:2000;display:flex;gap:8px;align-items:center;justify-content:center;padding:4px 12px;background:#92400e;color:#fff7ed;font:600 .9rem/1.4 system-ui,sans-serif;text-align:center';var s=document.createElement('span');s.setAttribute('data-en','Maintenance until 10 January 2027 — site may be slow, shift layout, or mix old/new design until 10 January 2027; reload once');s.setAttribute('data-de','Wartungsarbeiten — die Seite kann langsam sein oder sich ändern');s.textContent=lang==='de'?s.getAttribute('data-de'):s.getAttribute('data-en');var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label',lang==='de'?'Hinweis schließen':'Dismiss');x.style.cssText='min-width:44px;min-height:44px;border:0;background:transparent;color:inherit;font-size:1.3rem;cursor:pointer';var nav=document.querySelector('nav.site-header');x.onclick=function(){b.remove();if(nav)nav.style.top='';document.body.style.paddingTop='';try{sessionStorage.setItem('rk-maint-dismissed','1')}catch(e){}};b.appendChild(s);b.appendChild(x);document.body.appendChild(b);var h=b.offsetHeight;if(nav)nav.style.top=h+'px';document.body.style.paddingTop=h+'px';}).catch(function(){});}
function ensureMore(){var nav=document.querySelector('nav');if(!nav||nav.querySelector('.hmore'))return;var box=nav.querySelector('.hlinks')||nav;var d=document.createElement('details');d.className='hmore';d.style.cssText='position:relative;display:inline-block';d.innerHTML='<summary style="cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:0 10px;font-weight:700">More</summary><span style="position:absolute;right:0;top:48px;background:var(--card,#111);border:1px solid var(--line,#333);border-radius:12px;padding:8px;display:grid;min-width:180px;z-index:2200"><a href="/now.html">Now</a><a href="/notes.html">Notes</a><a href="/german.html">German Hub</a><a href="/subscribe.html">Subscribe</a></span>';box.appendChild(d);if(!nav.querySelector('[data-rk-lang]')){var lb=document.createElement('button');lb.textContent=(localStorage.getItem('lang')==='de'?'EN':'DE');lb.setAttribute('data-rk-lang','1');lb.style.cssText='min-height:44px;min-width:44px;border-radius:999px;margin-left:6px;cursor:pointer';lb.onclick=function(){localStorage.setItem('lang',localStorage.getItem('lang')==='de'?'en':'de');location.reload()};box.appendChild(lb)}if(!nav.querySelector('[data-rk-theme]')){var tb=document.createElement('button');tb.textContent=document.body.classList.contains('light')?'Dark':'Light';tb.setAttribute('data-rk-theme','1');tb.style.cssText='min-height:44px;border-radius:999px;margin-left:6px;padding:0 12px;cursor:pointer';tb.onclick=function(){var l=document.body.classList.toggle('light');localStorage.setItem('theme',l?'light':'dark');tb.textContent=l?'Dark':'Light'};box.appendChild(tb)}}
function notifications(){ensureMore();var nav=document.querySelector('nav.site-header');if(!nav||document.getElementById('rk-bell'))return;var lang=localStorage.getItem('lang')||'en';var wrap=document.createElement('span');wrap.style.cssText='position:relative;display:inline-flex;margin-left:8px';var btn=document.createElement('button');btn.id='rk-bell';btn.type='button';btn.setAttribute('aria-label',lang==='de'?'Benachrichtigungen':'Notifications');btn.setAttribute('aria-expanded','false');btn.innerHTML='🔔<span id="rk-badge" style="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:999px;background:#dc2626;color:#fff;font:700 11px/18px system-ui;text-align:center;padding:0 4px;display:none"></span>';btn.style.cssText='position:relative;min-width:44px;min-height:44px;border:1px solid var(--line,#334155);border-radius:999px;background:transparent;color:inherit;cursor:pointer;font-size:1.05rem';var panel=document.createElement('div');panel.hidden=true;panel.style.cssText='position:absolute;right:0;top:52px;width:min(340px,90vw);max-height:70vh;overflow:auto;background:var(--card,#111a2b);color:var(--fg,#e6edf3);border:1px solid var(--line,#334155);border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:14px;z-index:2100;text-align:left';wrap.appendChild(btn);wrap.appendChild(panel);(nav.querySelector('.htoggles')||nav.querySelector('.hlinks')||nav).appendChild(wrap);var items=[{id:'project-2027',icon:'🛠',en:'Project update: portfolio themes, recommendations and German Hub',de:'Projekt-Update: Portfolio-Themen, Empfehlungen und German Hub',href:'/projects.html',date:'2027-01-01'}];function seen(){try{return JSON.parse(localStorage.getItem('rk-notif-seen')||'[]')}catch(e){return[]}}function render(){var s=seen();var unread=items.filter(function(i){return s.indexOf(i.id)<0}).length;var badge=btn.querySelector('#rk-badge');badge.textContent=unread;badge.style.display=unread?'block':'none';panel.innerHTML='<strong>'+(lang==='de'?'Benachrichtigungen':'Notifications')+'</strong>'+items.map(function(i){return '<a href="'+i.href+'" style="display:block;padding:10px 8px;border-radius:10px;color:inherit;text-decoration:none;min-height:44px"><span aria-hidden="true">'+i.icon+'</span> '+(lang==='de'?i.de:i.en)+'<br><small style="opacity:.75">'+i.date+'</small></a>'}).join('');}btn.onclick=function(){panel.hidden=!panel.hidden;btn.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden){try{localStorage.setItem('rk-notif-seen',JSON.stringify(items.map(function(i){return i.id})))}catch(e){}render();}};document.addEventListener('click',function(e){if(!wrap.contains(e.target)){panel.hidden=true;btn.setAttribute('aria-expanded','false')}});function add(item){if(item&&item.id&&!items.some(function(i){return i.id===item.id})){items.unshift(item);render();}}render();fetch('/feed.xml').then(function(r){return r.text()}).then(function(t){var m=t.match(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>[\s\S]*?<link>([\s\S]*?)<\/link>[\s\S]*?<pubDate>([\s\S]*?)<\/pubDate>/);if(m)add({id:'journal-'+m[2],icon:'📰',en:'Latest Journal post: '+m[1],de:'Neuester Journal-Beitrag: '+m[1],href:m[2],date:new Date(m[3]).toISOString().slice(0,10)});}).catch(function(){});fetch('/photos.txt').then(function(r){return r.text()}).then(function(t){var lines=t.trim().split(/\n/).filter(function(l){return l&&l[0]!=='#'&&l[0]!=='['});var p=lines[lines.length-1].split('|').map(function(s){return s.trim()});add({id:'photo-'+p[0],icon:'📷',en:'Latest photo: '+p[1],de:'Neuestes Foto: '+p[1],href:'/photography.html',date:p[2]||''});}).catch(function(){});fetch('/recommendations.txt').then(function(r){return r.text()}).then(function(t){var lines=t.split(/\n/).filter(function(l){return l.indexOf('|')>-1&&l[0]!=='#'&&l[0]!=='['});var p=lines[0].split('|').map(function(s){return s.trim()});add({id:'rec-'+p[0],icon:'⭐',en:'Recommendation: '+p[0],de:'Empfehlung: '+p[0],href:'/recommendations.html',date:''});}).catch(function(){});fetch('/telegram.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){var a=(d.channels&&d.channels.theraviranjankr1)||[];if(a[0])add({id:'tg-'+(a[0].id||a[0].link),icon:'🇩🇪',en:'German Hub Telegram post '+(a[0].date||''),de:'German-Hub-Telegram-Beitrag '+(a[0].date||''),href:'/german.html',date:a[0].date||''});}).catch(function(){});}
function apply() { systemStyle(); setTimeout(maintenance,0); setTimeout(notifications,0);
var old=document.querySelector('nav');
if(old&&old.classList.contains('site-header'))return;
var langBtn=document.getElementById('langBtn');
var themeBtn=document.getElementById('themeBtn');
var page=location.pathname.split('/').pop()||'index.html';
function active(p){return page===p?' class="active" aria-current="page"':''}
var nav=document.createElement('nav');
nav.className='site-header';
nav.setAttribute('aria-label','Main');
nav.innerHTML='<a class="brand" href="/index.html" aria-label="Raviranjan Kumar - home">RK</a>'
+'<div class="hlinks">'
+'<a href="/index.html"'+active('index.html')+' data-en="Home" data-de="Startseite">Home</a>'
+'<a href="/projects.html"'+active('projects.html')+' data-en="Projects" data-de="Projekte">Projects</a>'
+'<a href="/photography.html"'+active('photography.html')+' data-en="Photography" data-de="Fotografie">Photography</a>'
+'<a href="/recommendations.html"'+active('recommendations.html')+' data-en="Recommendations" data-de="Empfehlungen">Recommendations</a>'
+'<a href="/blog.html"'+(page==='blog.html'||(page==='post.html'||location.pathname.indexOf('/posts/')!==-1)?' class="active" aria-current="page"':'')+'>Journal</a>'
'<details class="hmore"><summary class="' + (['now.html','notes.html','german.html','photography.html','impressum.html','datenschutz.html','recommendations.html','subscribe.html'].indexOf(page)>-1?'active':'') + '" data-en="More" data-de="Mehr">More</summary><div class="hmenu"><a href="/now.html"'+active('now.html')+' data-en="Now" data-de="Jetzt">Now</a><a href="/notes.html"'+active('notes.html')+' data-en="Notes" data-de="Notizen">Notes</a><a href="/german.html"'+active('german.html')+' data-en="German Hub" data-de="Deutsch-Hub">German Hub</a><a href="/subscribe.html"'+active('subscribe.html')+' data-en="Subscribe" data-de="Abonnieren">Subscribe</a></div></details>'
+'</div><div class="htoggles"></div>';
if(old){old.parentNode.replaceChild(nav,old);}else{document.body.insertBefore(nav,document.body.firstChild);}
var box=nav.querySelector('.htoggles');document.addEventListener('click',function(e){var d=nav.querySelector('.hmore');if(d&&d.open&&!d.contains(e.target))d.open=false;});document.addEventListener('keydown',function(e){var d=nav.querySelector('.hmore');if(e.key==='Escape'&&d&&d.open){d.open=false;d.querySelector('summary').focus();}});
if(!langBtn){
  langBtn=document.createElement('button');
  langBtn.id='langBtn';
  langBtn.type='button';
  langBtn.className='pill';
  langBtn.setAttribute('aria-label','Switch language');
  var curL=localStorage.getItem('lang')||'en';
  langBtn.textContent=curL==='de'?'EN':'DE';
  langBtn.onclick=function(){
    var next=(localStorage.getItem('lang')||'en')==='de'?'en':'de';
    if(typeof window.applyLang==='function'){window.applyLang(next);}
    else{document.documentElement.lang=next;try{localStorage.setItem('lang',next);}catch(e){}document.querySelectorAll('[data-en]').forEach(function(el){el.textContent=el.getAttribute('data-'+next);});}
    langBtn.textContent=next==='de'?'EN':'DE';
    labels();
  };
}
if(!themeBtn){
  themeBtn=document.createElement('button');
  themeBtn.id='themeBtn';
  themeBtn.type='button';
  themeBtn.className='pill';
  themeBtn.setAttribute('aria-label','Toggle theme');
  var curT=localStorage.getItem('theme')||'dark';
  themeBtn.textContent=curT==='dark'?((localStorage.getItem('lang')==='de')?'Hell':'Light'):((localStorage.getItem('lang')==='de')?'Dunkel':'Dark');
  themeBtn.onclick=function(){
    var next=(localStorage.getItem('theme')||'dark')==='dark'?'light':'dark';
    if(typeof window.applyTheme==='function'){window.applyTheme(next);}
    else{document.documentElement.dataset.theme=next;document.body.classList.toggle('light',next==='light');try{localStorage.setItem('theme',next);}catch(e){}}
    themeBtn.textContent=next==='dark'?((localStorage.getItem('lang')==='de')?'Hell':'Light'):((localStorage.getItem('lang')==='de')?'Dunkel':'Dark');
  };
}
box.appendChild(langBtn);
box.appendChild(themeBtn);
labels();
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',apply)}else{apply()}
document.addEventListener('click',function(e){if(e.target&&e.target.id==='langBtn'){setTimeout(labels,60)}});
})();

/* Skip-to-content link for keyboard users. */
(function(){function add(){
if(document.querySelector('.skip-link'))return;
var main=document.querySelector('main');
if(main&&!main.id)main.id='main';
if(main)main.setAttribute('tabindex','-1');
var a=document.createElement('a');
a.className='skip-link';a.href='#main';
function label(){a.textContent=(document.documentElement.lang||'en').indexOf('de')===0?'Zum Inhalt springen':'Skip to content';}
label();
document.body.insertBefore(a,document.body.firstChild);
new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();document.addEventListener('click',function(e){document.querySelectorAll('details.hmore[open]').forEach(function(d){if(!d.contains(e.target))d.removeAttribute('open');});});document.addEventListener('keydown',function(e){if(e.key==='Escape')document.querySelectorAll('details.hmore[open]').forEach(function(d){d.removeAttribute('open');});});})();
/* Mobile hamburger: three-line button, panel under the header (styles in header.css). */
(function(){
function init(){
var nav=document.querySelector('nav.site-header');
if(!nav||nav.querySelector('.hburger'))return;
var links=nav.querySelector('.hlinks');
if(!links)return;
if(!links.id)links.id='siteNavLinks';
var btn=document.createElement('button');
btn.type='button';btn.className='hburger';
btn.setAttribute('aria-expanded','false');
btn.setAttribute('aria-controls',links.id);
btn.innerHTML='<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
function label(){
var de=false;try{de=(localStorage.getItem('lang')||document.documentElement.lang||'en')==='de';}catch(e){}
var open=nav.classList.contains('menu-open');
btn.setAttribute('aria-label',de?(open?'Menü schließen':'Menü öffnen'):(open?'Close menu':'Open menu'));
}
function setOpen(open){
nav.classList.toggle('menu-open',open);
btn.setAttribute('aria-expanded',open?'true':'false');
label();
}
btn.addEventListener('click',function(){setOpen(!nav.classList.contains('menu-open'));});
document.addEventListener('click',function(e){if(nav.classList.contains('menu-open')&&!nav.contains(e.target))setOpen(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('menu-open')){setOpen(false);btn.focus();}});
links.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false);});
window.addEventListener('resize',function(){if(window.innerWidth>900&&nav.classList.contains('menu-open'))setOpen(false);});
var langBtn=document.getElementById('langBtn');
if(langBtn)langBtn.addEventListener('click',function(){setTimeout(label,0);});
nav.appendChild(btn);
nav.classList.add('has-burger');
label();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* Side drawer: backdrop, scroll lock, and canonical header for pages with hardcoded nav markup (e.g. photography), which the builder above skips. */
(function(){
function canonical(nav){
if(!nav||nav.querySelector('.hlinks'))return nav;
var langBtn=document.getElementById('langBtn');
var themeBtn=document.getElementById('themeBtn');
var page=location.pathname.split('/').pop()||'index.html';
function active(p){return page===p?' class="active" aria-current="page"':'';}
nav.classList.add('site-header');
nav.setAttribute('aria-label','Main');
nav.innerHTML='<a class="brand" href="/index.html" aria-label="Raviranjan Kumar - home">RK</a>'
+'<div class="hlinks" id="siteNavLinks">'
+'<a href="/index.html"'+active('index.html')+' data-en="Home" data-de="Startseite">Home</a>'
+'<a href="/projects.html"'+active('projects.html')+' data-en="Projects" data-de="Projekte">Projects</a>'
+'<a href="/photography.html"'+active('photography.html')+' data-en="Photography" data-de="Fotografie">Photography</a>'
+'<a href="/recommendations.html"'+active('recommendations.html')+' data-en="Recommendations" data-de="Empfehlungen">Recommendations</a>'
+'<a href="/blog.html"'+active('blog.html')+' data-en="Journal" data-de="Journal">Journal</a>'

+'<details class="hmore"><summary class="'+(['now.html','notes.html','german.html','photography.html','impressum.html','datenschutz.html','recommendations.html','subscribe.html'].indexOf(page)>-1?'active':'')+'" data-en="More" data-de="Mehr">More</summary><div class="hmenu">'
+'<a href="/now.html"'+active('now.html')+' data-en="Now" data-de="Jetzt">Now</a>'
+'<a href="/notes.html"'+active('notes.html')+' data-en="Notes" data-de="Notizen">Notes</a>'
+'<a href="/german.html"'+active('german.html')+' data-en="German Hub" data-de="Deutsch-Hub">German Hub</a>'
+'<a href="/subscribe.html"'+active('subscribe.html')+' data-en="Subscribe" data-de="Abonnieren">Subscribe</a>'
+'</div></details></div><div class="htoggles"></div>';
var box=nav.querySelector('.htoggles');
if(langBtn)box.appendChild(langBtn);
if(themeBtn)box.appendChild(themeBtn);
var lang='en';try{lang=localStorage.getItem('lang')||'en';}catch(e){}
nav.querySelectorAll('[data-en]').forEach(function(el){el.textContent=el.getAttribute('data-'+lang)||el.textContent;});
if(lang==='de')nav.setAttribute('aria-label','Hauptnavigation');
var d=nav.querySelector('.hmore');
document.addEventListener('click',function(e){if(d&&d.open&&!d.contains(e.target))d.open=false;});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d&&d.open){d.open=false;d.querySelector('summary').focus();}});
return nav;
}
function init(){
var nav=canonical(document.querySelector('nav.site-header')||document.querySelector('body>nav'));
if(!nav)return;
var links=nav.querySelector('.hlinks');
if(!links)return;
if(!links.id)links.id='siteNavLinks';
var backdrop=document.querySelector('.hbackdrop');
if(!backdrop){backdrop=document.createElement('div');backdrop.className='hbackdrop';backdrop.setAttribute('aria-hidden','true');document.body.appendChild(backdrop);}
function sync(){document.body.classList.toggle('menu-locked',nav.classList.contains('menu-open'));}
new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['class']});
sync();
backdrop.addEventListener('click',function(){nav.classList.remove('menu-open');var b=nav.querySelector('.hburger');if(b){b.setAttribute('aria-expanded','false');b.focus();}});
if(nav.querySelector('.hburger'))return;
var btn=document.createElement('button');
btn.type='button';btn.className='hburger';
btn.setAttribute('aria-expanded','false');
btn.setAttribute('aria-controls',links.id);
btn.innerHTML='<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
function label(){var de=false;try{de=(localStorage.getItem('lang')||document.documentElement.lang||'en')==='de';}catch(e){}var open=nav.classList.contains('menu-open');btn.setAttribute('aria-label',de?(open?'Menü schließen':'Menü öffnen'):(open?'Close menu':'Open menu'));}
function setOpen(open){nav.classList.toggle('menu-open',open);btn.setAttribute('aria-expanded',open?'true':'false');label();}
btn.addEventListener('click',function(){setOpen(!nav.classList.contains('menu-open'));});
document.addEventListener('click',function(e){if(nav.classList.contains('menu-open')&&!nav.contains(e.target))setOpen(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('menu-open')){setOpen(false);btn.focus();}});
links.addEventListener('click',function(e){if(e.target.closest('a'))setOpen(false);});
window.addEventListener('resize',function(){if(window.innerWidth>900&&nav.classList.contains('menu-open'))setOpen(false);});
var langBtn=document.getElementById('langBtn');
if(langBtn)langBtn.addEventListener('click',function(){setTimeout(label,0);});
nav.appendChild(btn);
nav.classList.add('has-burger');
label();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* Theme sync: some pages set html[data-theme] only (photography), others toggle body.light. Keep both in step with the stored theme so Light/Dark works identically everywhere. */
(function(){
function syncTheme(){
var t=null;try{t=localStorage.getItem('theme');}catch(e){}
if(!t)t=document.documentElement.getAttribute('data-theme');
if(t){document.body.classList.toggle('light',t==='light');document.documentElement.setAttribute('data-theme',t);}
}
function init(){
syncTheme();
var btn=document.getElementById('themeBtn');
if(btn)btn.addEventListener('click',function(){setTimeout(syncTheme,0);});
new MutationObserver(function(){var t=document.documentElement.getAttribute('data-theme');if(t)document.body.classList.toggle('light',t==='light');}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* More disclosure: keep aria-expanded in sync with the native details toggle (desktop dropdown and mobile drawer row). The summary is not a link, and its click is kept from bubbling to the drawer's link-close handler, so tapping More expands/collapses without closing the drawer; tapping a More item link still closes it. */
(function(){
function initMore(){
document.querySelectorAll('nav.site-header .hmore,.hmore').forEach(function(d){
if(d.dataset.moreAria)return;
d.dataset.moreAria='1';
var s=d.querySelector(':scope > summary');
if(!s)return;
var menu=d.querySelector(':scope > .hmenu,:scope > .hmore-menu');
if(menu&&!menu.id)menu.id='hmoreMenu';
if(menu)s.setAttribute('aria-controls',menu.id);
function sync(){s.setAttribute('aria-expanded',d.open?'true':'false');}
sync();
d.addEventListener('toggle',sync);
s.setAttribute('aria-haspopup','true');s.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();d.open=!d.open;sync();});s.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();d.open=true;sync();var f=d.querySelector('.hmenu a,.hmore-menu a');if(f)f.focus();}});document.addEventListener('click',function(e){if(d.open&&!d.contains(e.target)){d.open=false;sync();}});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.open){d.open=false;sync();s.focus();}});
});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initMore);else initMore();
})();
/* v20270102c: Aurora waves, guaranteed header controls, rich maintenance banner. */
(function(){
'use strict';
function isDe(){try{return (localStorage.getItem('lang')||document.documentElement.lang||'en').toLowerCase().indexOf('de')===0;}catch(e){return false;}}
function mountAurora(){
  if(!document.body||document.querySelector('.aurora'))return;
  var old=document.getElementById('cyber-bg'); if(old)old.remove();
  var a=document.createElement('div'); a.className='aurora'; a.setAttribute('aria-hidden','true');
  a.innerHTML='<i></i><i></i><i></i>';
  document.body.insertBefore(a,document.body.firstChild);
  function pause(){document.documentElement.classList.toggle('aurora-paused',document.hidden);}
  document.addEventListener('visibilitychange',pause); pause();
}
function makeLang(){
  var b=document.createElement('button'); b.id='langBtn'; b.type='button'; b.className='htoggle';
  b.textContent=isDe()?'EN':'DE'; b.setAttribute('aria-label',isDe()?'Switch to English':'Auf Deutsch umschalten');
  b.addEventListener('click',function(){try{localStorage.setItem('lang',isDe()?'en':'de');}catch(e){} location.reload();});
  return b;
}
function makeTheme(){
  var b=document.createElement('button'); b.id='themeBtn'; b.type='button'; b.className='htoggle';
  function label(){var light=document.body.classList.contains('light')||document.documentElement.getAttribute('data-theme')==='light'; b.textContent=light?'Dark':'Light'; b.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');}
  b.addEventListener('click',function(){var light=!(document.body.classList.contains('light')||document.documentElement.getAttribute('data-theme')==='light'); document.body.classList.toggle('light',light); document.documentElement.setAttribute('data-theme',light?'light':'dark'); try{localStorage.setItem('theme',light?'light':'dark');}catch(e){} label();});
  label(); return b;
}
function ensureControls(){
  var nav=document.querySelector('nav.site-header'); if(!nav)return;
  var box=nav.querySelector('.htoggles');
  if(!box){box=document.createElement('div'); box.className='htoggles'; var burger=nav.querySelector('.hburger'); if(burger)nav.insertBefore(box,burger); else nav.appendChild(box);}
  var bell=document.getElementById('rk-bell');
  if(bell){
    bell.classList.add('notify-btn');
    var wrap=bell.parentElement;
    if(wrap&&wrap!==box){wrap.classList.add('notify-wrap'); wrap.style.marginLeft='0'; if(wrap.parentElement!==box)box.insertBefore(wrap,box.firstChild);}
  }
  var lang=document.getElementById('langBtn')||makeLang();
  var theme=document.getElementById('themeBtn')||makeTheme();
  box.appendChild(lang); box.appendChild(theme);
}
function syncMaintH(){
  var bar=document.getElementById('rk-maint');
  if(bar)document.documentElement.style.setProperty('--maint-h',bar.offsetHeight+'px');
  else document.documentElement.style.removeProperty('--maint-h');
}
function enhanceBanner(){
  var bar=document.getElementById('rk-maint');
  if(!bar||bar.dataset.rich){syncMaintH(); return;}
  bar.dataset.rich='1';
  var de=isDe();
  var links='<span class="maint-links">'+(de?'In der Zwischenzeit: ':'Meanwhile, visit ')+'<a href="/blog.html">Journal</a> \u00b7 <a href="/photography.html">'+(de?'Fotografie':'Photography')+'</a> \u00b7 <a href="/german.html">German Hub</a></span>';
  bar.innerHTML='<div class="maint-inner"><div class="maint-text">'
    +'<span class="maint-title">'+(de?'\ud83d\udee0 Wartung bis 10. Januar 2027':'\ud83d\udee0 Maintenance until 10 January 2027')+'</span> '
    +'<span class="maint-sub">'+(de?'Wartung bis 10. Januar 2027: Ich aktualisiere Kopfbereich, Hintergrund und Fu\u00dfzeile. Die Seite bleibt nutzbar, kann aber langsam laden, das Layout kann sich verschieben und bis zur Cache-Aktualisierung kann ein Mix aus altem und neuem Design erscheinen.':'I am updating the header, background and footer. Maintenance runs until 10 January 2027. The site stays usable, but pages may load slowly, shift layout, or show old and new design side by side until caches refresh. Suggestion: reload once; Journal, Photography and the German Hub remain available.')+'</span> '
    +links
    +'<details><summary>'+(de?'Was zu erwarten ist':'What to expect')+'</summary><div class="maint-details"><ul>'
    +'<li>'+(de?'Die Wartung ist bis 10. Januar 2027 geplant; nach diesem Datum schaltet sich das Banner automatisch ueber das dokumentierte Einstellungsdatum aus.':'Maintenance is scheduled until 10 January 2027; after that date the banner switches off automatically from the documented settings date.')+'</li>'
    +'<li>'+(de?'Sieht etwas kaputt aus, hilft meist ein Neuladen der Seite.':'If something looks broken, reloading the page usually helps.')+'</li>'
    +'<li>'+(de?'Schlie\u00dfen blendet das Banner nur f\u00fcr diese Sitzung aus.':'Dismissing hides this banner for this session only.')+'</li>'
    +'</ul></div></details></div>'
    +'<button type="button" class="maint-close" aria-label="'+(de?'Banner schlie\u00dfen':'Dismiss maintenance banner')+'">\u00d7</button></div>';
  var close=bar.querySelector('.maint-close');
  if(close)close.addEventListener('click',function(){try{sessionStorage.setItem('rk-maint-dismissed','1');}catch(e){} bar.remove(); syncMaintH();});
  var details=bar.querySelector('details');
  if(details)details.addEventListener('toggle',function(){requestAnimationFrame(syncMaintH);});
  requestAnimationFrame(syncMaintH);
}
function init(){
  mountAurora(); ensureControls(); enhanceBanner();
  setTimeout(function(){ensureControls(); enhanceBanner();},0);
  setTimeout(function(){ensureControls(); enhanceBanner();},350);
  setTimeout(function(){ensureControls(); enhanceBanner();},1300);
  if(window.MutationObserver&&document.body){
    new MutationObserver(function(){enhanceBanner();}).observe(document.body,{childList:true});
  }
  window.addEventListener('resize',syncMaintH);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init); else init();
})();
/* QA patch: dedupe controls, banner height sync, labels, duplicate back-to-top. */
(function(){
'use strict';
function de(){try{return (localStorage.getItem('lang')||'en')==='de';}catch(e){return false;}}
function dedupe(selector,keepId){
  var items=[].slice.call(document.querySelectorAll(selector));
  if(items.length<2)return;
  var keep=items.filter(function(x){return x.id===keepId;})[0]||items[0];
  items.forEach(function(x){if(x!==keep)x.remove();});
}
function fix(){
  dedupe('#langBtn,.rk-lang','langBtn');
  dedupe('#themeBtn,.rk-theme','themeBtn');
  dedupe('.hburger,.rk-burger','');
  if(document.getElementById('rk-bell'))document.querySelectorAll('.rk-bell').forEach(function(x){x.remove();});
  var more=document.querySelector('nav.site-header .hmore summary');
  if(more)more.textContent=de()?'Mehr':'More';
  var theme=document.getElementById('themeBtn');
  if(theme&&de())theme.textContent=(document.body.classList.contains('light')||document.documentElement.getAttribute('data-theme')==='light')?'Dunkel':'Hell';
  var bar=document.getElementById('rk-maint');
  var nav=document.querySelector('nav.site-header');
  if(bar&&nav){
    var h=bar.offsetHeight;
    if(h>0){document.documentElement.style.setProperty('--maint-h',h+'px'); nav.style.top=h+'px';}
  }
  var tops=[].slice.call(document.querySelectorAll('a[href="#top"]'));
  if(tops.length>1)tops.forEach(function(a){if(!a.closest('footer'))a.remove();});
}
var n=0; var timer=setInterval(function(){fix(); if(++n>40)clearInterval(timer);},400);
window.addEventListener('resize',fix);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix); else fix();
})();
/* Maintenance off must win over cached settings. */
(function(){fetch('/site-settings.txt?build=20270102j',{cache:'no-store'}).then(function(r){return r.text();}).then(function(t){if(/Maintenance:\s*off/i.test(t)){var bar=document.getElementById('rk-maint'); if(bar)bar.remove(); var nav=document.querySelector('nav.site-header'); if(nav)nav.style.top='0px'; document.documentElement.style.removeProperty('--maint-h');}}).catch(function(){});})();
/* Maintenance-Until: banner auto-off after the documented date in site-settings.txt. */
(function(){function off(){var bar=document.getElementById("rk-maint");if(bar)bar.remove();document.documentElement.style.setProperty("--maint-h","0px");if(document.body)document.body.classList.remove("has-maint");}fetch("/site-settings.txt?build=20270102j",{cache:"no-store"}).then(function(r){return r.text();}).then(function(t){var m=t.match(/^\s*Maintenance-Until:\s*(\d{4}-\d{2}-\d{2})\s*$/im);if(!m)return;var end=new Date(m[1]+"T23:59:59");if(Date.now()>end.getTime()){off();setTimeout(off,800);setTimeout(off,2200);}}).catch(function(){});})();
