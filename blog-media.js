/* Journal syntax for posts.txt: images, links, click-to-load YouTube,
   ## section headings (+ table of contents from 3 headings),
   inline math $...$, display math $$...$$ on its own lines (self-hosted
   KaTeX in vendor/katex/, loaded only when an article contains math),
   fenced code blocks ```python ... ``` and inline `code`.
   Raw HTML is escaped. Only http/https and safe relative URLs allowed. */
(function () {
'use strict';
var scriptBase = '';
try {
  var cs = document.currentScript;
  if (cs && cs.src) scriptBase = cs.src.replace(/[^/]*$/, '');
} catch (e) {}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function safeUrl(raw,allowRelative){
var url=String(raw||'').trim();
if(!url||/[\s<>"'\\]/.test(url))return null;
if(/^https?:\/\//i.test(url)){try{var u=new URL(url);return (u.protocol==='http:'||u.protocol==='https:')?u.href:null;}catch(e){return null;}}
if(!allowRelative)return null;
if(/^\/\//.test(url)||/^[a-z][a-z0-9+.-]*:/i.test(url))return null;
if(!/^(\.?\/|\/)?[A-Za-z0-9._~%\/-]+(\?[A-Za-z0-9._~%&=+\/-]*)?(#[A-Za-z0-9._~%\/-]*)?$/.test(url))return null;
if(url.split('/').indexOf('..')!==-1)return null;
return url;}
function youtubeId(raw){var url=safeUrl(raw,false);if(!url)return null;
try{var u=new URL(url),host=u.hostname.replace(/^www\./,'').replace(/^m\./,''),id=null;
if(host==='youtu.be')id=u.pathname.split('/')[1];
else if(host==='youtube.com'||host==='youtube-nocookie.com'){
if(u.pathname==='/watch')id=u.searchParams.get('v');
else{var m=u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/);if(m)id=m[1];}}
return id&&/^[A-Za-z0-9_-]{6,20}$/.test(id)?id:null;}catch(e){return null;}}
function imageHtml(caption,rawUrl,alt){var src=safeUrl(rawUrl,true);if(!src)return esc(caption||'');
return '<a class="post-img-link" href="'+esc(src)+'" target="_blank" rel="noopener noreferrer"><img class="post-img" src="'+esc(src)+'" alt="'+esc(alt||caption||'')+'" loading="lazy" decoding="async"></a>';}
function linkHtml(label,rawUrl){var href=safeUrl(rawUrl,true);if(!href)return esc(label);
var ext=/^https?:\/\//i.test(href);
return '<a href="'+esc(href)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+'</a>';}
function lang(){return (document.documentElement.lang||'en').toLowerCase().indexOf('de')===0?'de':'en';}
function t(en,de){return lang()==='de'?de:en;}
function mathHtml(tex,display){
var fallback=display?'$$'+tex+'$$':'$'+tex+'$';
return '<span class="math '+(display?'math-display':'math-inline')+'" data-math="'+esc(tex)+'" data-display="'+(display?'1':'0')+'">'+esc(fallback)+'</span>';}
function inline(text){
var held=[];
function hold(html){held.push(html);return '\uE000'+(held.length-1)+'\uE001';}
var s=String(text);
s=s.replace(/`([^`\n]+)`/g,function(m,c){return hold('<code class="inline-code">'+esc(c)+'</code>');});
s=s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)/g,function(m,alt,imgUrl,label,href){
return hold(alt!==undefined?imageHtml(alt,imgUrl):linkHtml(label,href));});
s=s.replace(/\\\$/g,function(){return hold('$');});
s=s.replace(/\$\$([^\n]+?)\$\$/g,function(m,tex){return hold(mathHtml(tex.trim(),true));});
/* Inline math needs a paired $ on the same line, no space inside the
   delimiters and no digit after the closing $ (so "$5 and $10" stays text). */
s=s.replace(/\$(?!\s)([^$\n]*?[^\s$])\$(?!\d)/g,function(m,tex){return hold(mathHtml(tex,false));});
s=esc(s);
s=s.replace(/https?:\/\/[^\s<]+/g,function(url){
var trail='';
while(/[.,;:!?]$/.test(url)){trail=url.slice(-1)+trail;url=url.slice(0,-1);}
if(/\)$/.test(url)&&url.indexOf('(')===-1){trail=')'+trail;url=url.slice(0,-1);}
return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+url+'</a>'+trail;});
s=s.replace(/\n/g,'<br>');
s=s.replace(/\uE000(\d+)\uE001/g,function(m,i){return held[+i]||'';});
return s;}
var KEYWORDS={
python:'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case',
javascript:'async await break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof let new null return static super switch this throw true try typeof var void while yield of',
java:'abstract boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null var record sealed permits',
c:'auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while bool true false NULL',
bash:'case do done elif else esac fi for function if in select then until while echo exit return local export source set shift',
css:'important media supports keyframes from to',
generic:'if else for while return function class new import from export const let var def print true false null None True False'};
var BUILTINS='print len range str int float bool list dict set tuple type isinstance enumerate zip map filter sum min max abs round open input super self console Math JSON document window Promise Array Object String Number Boolean parseInt parseFloat setTimeout fetch require module exports printf scanf malloc free strlen strcpy System String Integer Double Boolean List Map Set ArrayList HashMap Math Objects';
function wordSet(str){var o={};str.split(' ').forEach(function(w){o[w]=1;});return o;}
var BUILTIN_SET=wordSet(BUILTINS);
function highlightHtml(code){
var out='',last=0,m;
var re=/<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>/g;
while((m=re.exec(code))!==null){
out+=esc(code.slice(last,m.index));
var tag=m[0];
if(tag.indexOf('<!--')===0){out+='<span class="tok-com">'+esc(tag)+'</span>';}
else{
var tm=tag.match(/^<(\/?)([A-Za-z][\w-]*)([\s\S]*?)(\/?)>$/);
if(tm){
var attrs=tm[3].replace(/([A-Za-z-]+)(\s*=\s*)("[^"]*"|'[^']*')/g,function(a,name,eq,val){
return '<span class="tok-attr">'+esc(name)+'</span>'+esc(eq)+'<span class="tok-str">'+esc(val)+'</span>';});
/* attrs already escaped piecewise; escape any leftover raw text between attributes */
out+='<span class="tok-tag">&lt;'+esc(tm[1])+esc(tm[2])+'</span>'+attrs+'<span class="tok-tag">'+esc(tm[4])+'&gt;</span>';
}else out+=esc(tag);}
last=re.lastIndex;}
out+=esc(code.slice(last));
return out;}
function highlight(code,language){
var langKey=(language||'').toLowerCase();
var alias={py:'python',js:'javascript',ts:'javascript',typescript:'javascript',jsx:'javascript',tsx:'javascript',sh:'bash',shell:'bash',zsh:'bash',cpp:'c','c++':'c',cs:'java',csharp:'java',go:'java',rust:'java',php:'javascript',html:'html',xml:'html',htm:'html',json:'javascript',yaml:'bash',yml:'bash',toml:'bash',sql:'generic'};
var fam=alias[langKey]||(KEYWORDS[langKey]?langKey:'generic');
if(fam==='html')return highlightHtml(code);
var kw=wordSet(KEYWORDS[fam]||KEYWORDS.generic);
var comment=fam==='python'||fam==='bash'?'#[^\\n]*':'\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/';
if(fam==='css')comment='\\/\\*[\\s\\S]*?\\*\\/';
    var q=String.fromCharCode(39),dq=String.fromCharCode(34),bt=String.fromCharCode(96);
    var strPat=dq+dq+dq+'[\\s\\S]*?'+dq+dq+dq+'|'+q+q+q+'[\\s\\S]*?'+q+q+q+'|'+dq+'(?:\\\\.|[^'+dq+'\\\\])*'+dq+'|'+q+'(?:\\\\.|[^'+q+'\\\\])*'+q+'|'+bt+'(?:\\\\.|[^'+bt+'\\\\])*'+bt;
    var re=new RegExp('('+comment+')|('+strPat+')|(\\b0[xX][0-9a-fA-F]+\\b|\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)|(@[A-Za-z_][\\w.]*)|(\\b[A-Za-z_$][\\w$]*)','g');
var out='',last=0,m;
while((m=re.exec(code))!==null){
out+=esc(code.slice(last,m.index));
if(m[1])out+='<span class="tok-com">'+esc(m[1])+'</span>';
else if(m[2])out+='<span class="tok-str">'+esc(m[2])+'</span>';
else if(m[3])out+='<span class="tok-num">'+esc(m[3])+'</span>';
else if(m[4])out+='<span class="tok-dec">'+esc(m[4])+'</span>';
else if(m[5]){
var w=m[5],rest=code.slice(re.lastIndex);
if(kw[w])out+='<span class="tok-kw">'+esc(w)+'</span>';
else if(BUILTIN_SET[w])out+='<span class="tok-builtin">'+esc(w)+'</span>';
else if(/^\s*\(/.test(rest))out+='<span class="tok-fn">'+esc(w)+'</span>';
else if(fam==='css'&&/^\s*:/.test(rest))out+='<span class="tok-attr">'+esc(w)+'</span>';
else if(/^[A-Z]/.test(w))out+='<span class="tok-type">'+esc(w)+'</span>';
else out+=esc(w);}
last=re.lastIndex;}
out+=esc(code.slice(last));
return out;}
function codeHtml(code,language){
var label=(language||'text').toLowerCase();
return '<div class="code-block"><div class="code-head"><span class="code-lang">'+esc(label)+'</span>'
+'<button type="button" class="code-copy" aria-label="'+esc(t('Copy code','Code kopieren'))+'">'+esc(t('Copy','Kopieren'))+'</button></div>'
+'<pre tabindex="0"><code class="language-'+esc(label)+'">'+highlight(code.replace(/\n+$/,''),label)+'</code></pre></div>';}
function pdfCard(raw){
var u=safeUrl(raw,true);if(!u||/^http:\/\//i.test(u))return null;
var ext=/^https:\/\//i.test(u);
var name=u.split(/[?#]/)[0].split('/').pop()||'document.pdf';
try{name=decodeURIComponent(name)}catch(e){}
var host='';if(ext){try{host=new URL(u).hostname}catch(e){}}
var noteEn=ext?'Nothing is loaded from '+(host||'the external site')+' until you click.':'Nothing is loaded until you click.';
var noteDe=ext?'Es wird nichts von '+(host||'der externen Website')+' geladen, bis du klickst.':'Es wird nichts geladen, bis du klickst.';
var eu=esc(u);
return '<div class="pdf-card" data-pdf-url="'+eu+'"><span class="pdf-card-title" data-en="PDF document" data-de="PDF-Dokument">'+t('PDF document','PDF-Dokument')+'</span><span class="pdf-card-name">'+esc(name)+'</span><span class="pdf-card-note" data-en="'+esc(noteEn)+'" data-de="'+esc(noteDe)+'">'+t(noteEn,noteDe)+'</span><button type="button" class="pdf-load" data-en="Load PDF viewer" data-de="PDF-Viewer laden">'+t('Load PDF viewer','PDF-Viewer laden')+'</button><span class="pdf-actions"><a class="pdf-open" href="'+eu+'" target="_blank" rel="noopener noreferrer" data-en="Open PDF" data-de="PDF öffnen">'+t('Open PDF','PDF öffnen')+'</a><a class="pdf-download" href="'+eu+'" download data-en="Download PDF" data-de="PDF herunterladen">'+t('Download PDF','PDF herunterladen')+'</a></span></div>';
}
function parseDateISO(s){
s=String(s||'').trim();var m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
function iso(y,mo,d){return y+'-'+('0'+mo).slice(-2)+'-'+('0'+d).slice(-2)}
if(m)return iso(m[1],m[2],m[3]);
m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(m)return iso(m[3],m[2],m[1]);
m=s.match(/^(\d{1,2})\.?\s+([A-Za-zÄÖÜäöüß]+)\s+(\d{4})$/);
if(m){var months={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,october:10,november:11,december:12,januar:1,februar:2,'märz':3,maerz:3,mai:5,juni:6,juli:7,oktober:10,dezember:12};var mo=months[m[2].toLowerCase()];if(mo)return iso(m[3],mo,m[1])}
return '';
}
function berlinToday(){
try{var parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());var o={};parts.forEach(function(x){o[x.type]=x.value});if(o.year&&o.month&&o.day)return o.year+'-'+o.month+'-'+o.day}catch(e){}
var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
}
function isPublished(p){return !!p&&!p.draft&&!p.privatePost&&!p.password&&(!p.dateISO||p.dateISO<=berlinToday())}
function sortPosts(list){return (list||[]).slice().sort(function(a,b){return (b.sticky?1:0)-(a.sticky?1:0)})}
function stickyHtml(p){return p&&p.sticky?'<span class="sticky-badge" data-en="📌 Pinned" data-de="📌 Angeheftet">'+t('📌 Pinned','📌 Angeheftet')+'</span>':''}
function parsePosts(txt){
var fenced=false;
var clean=String(txt||'').split(/\r?\n/).filter(function(l){var s=l.trim();if(s.slice(0,3)==='###'){fenced=!fenced;return true}return fenced?true:s.charAt(0)!=='#'||s.charAt(1)==='#'}).join('\n');
return clean.split(/^\s*===\s*$/m).map(function(block){
var lines=block.split('\n');
while(lines.length&&!lines[0].trim())lines.shift();
while(lines.length&&!lines[lines.length-1].trim())lines.pop();
if(lines.length<2)return null;
var title=lines[0].trim().replace(/^Title:\s*/i,'');
var dateRaw=lines[1].trim().replace(/^Date:\s*/i,'');
var hasDate=!!parseDateISO(dateRaw)||/^Date:/i.test(lines[1].trim());
var date=hasDate?dateRaw:'';
var i=hasDate?2:1,tags=[],draft=false,sticky=false,privatePost=false,password='',author='Raviranjan Kumar';
while(i<lines.length){var m=lines[i].trim().match(/^(Tags|Draft|Sticky|Author|Private|Password):\s*(.*)$/i);if(!m)break;var key=m[1].toLowerCase(),val=m[2].trim(),yes=/^(yes|true|ja|1)$/i.test(val);if(key==='tags'){tags=val.split(',').map(function(x){return x.trim().replace(/["<>]/g,'')}).filter(Boolean)}else if(key==='draft'){draft=yes}else if(key==='sticky'){sticky=yes}else if(key==='private'){privatePost=yes}else if(key==='author'){author=val||author}else if(key==='password'){password=val}i++}
var seen={},uniq=[];tags.forEach(function(x){var k=x.toLowerCase();if(!seen[k]){seen[k]=1;uniq.push(x)}});
var body=lines.slice(i).join('\n').trim();
if(!title||!body)return null;
var p={title:title,date:date,slug:slugify(title),tags:uniq,draft:draft,sticky:sticky,privatePost:privatePost,password:password,author:author,dateISO:parseDateISO(date),body:body,paras:body.split(/\n\s*\n/).map(function(x){return x.trim()}).filter(Boolean)};
p.published=isPublished(p);return p;
}).filter(Boolean);
}
function tagHtml(p){
if(!p||!p.tags||!p.tags.length)return '';
return '<span class="post-tags">'+p.tags.map(function(x){return '<a class="post-tag" href="blog.html?tag='+encodeURIComponent(x)+'">'+esc(x)+'</a>'}).join('')+'</span>';
}
function mediaLine(line){var pd=line.match(/^\[pdf\]\(([^)\s]+)\)$/i);if(pd)return pdfCard(pd[1]);var tw=line.match(/^\[tweet\]\(https:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,25})(?:[?#][^)\s]*)?\)$/i);if(tw){var tweetUrl='https://x.com/'+tw[1]+'/status/'+tw[2];return '<div class="tweet-card" data-tweet-url="'+esc(tweetUrl)+'"><p class="tweet-card-title" data-en="Post on X" data-de="Beitrag auf X">'+esc(t('Post on X','Beitrag auf X'))+'</p><p class="tweet-card-text"><span>@'+esc(tw[1])+'</span> · <span data-en="Nothing is loaded from X until you click." data-de="Es wird nichts von X geladen, bis du klickst.">'+esc(t('Nothing is loaded from X until you click.','Es wird nichts von X geladen, bis du klickst.'))+'</span></p><button type="button" class="tweet-load" data-en="Load post from X" data-de="Beitrag von X laden">'+esc(t('Load post from X','Beitrag von X laden'))+'</button><p class="tweet-fallback"><a href="'+esc(tweetUrl)+'" target="_blank" rel="noopener noreferrer" data-en="View on X" data-de="Auf X ansehen">'+esc(t('View on X','Auf X ansehen'))+'</a></p></div>';}
var img=line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
if(img)return '<figure class="post-figure">'+imageHtml(img[1],img[2],img[3])+(img[1]?'<figcaption>'+esc(img[1])+'</figcaption>':'')+'</figure>';
var vid=line.match(/^\[video\]\(([^)\s]+)\)$/i);
if(vid){
var id=youtubeId(vid[1]);
if(id)return '<figure class="post-figure video-figure"><button type="button" class="video-facade" data-youtube-id="'+esc(id)+'" aria-label="'+esc(t('Load and play YouTube video','YouTube-Video laden und abspielen'))+'"><span class="video-play" aria-hidden="true">&#9654;</span><span>'+esc(t('Load YouTube video','YouTube-Video laden'))+'</span></button><figcaption>'+esc(t('Video loads from YouTube only after a click.','Das Video wird erst nach einem Klick von YouTube geladen.'))+'</figcaption></figure>';
var src=safeUrl(vid[1],true);
if(src&&/\.(mp4|webm)(\?.*)?$/i.test(src))return '<figure class="post-figure"><video class="post-video" controls preload="metadata" src="'+esc(src)+'"></video></figure>';}
return null;}
function slugify(text){
return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
.replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'section';}
function plainInline(text){
return String(text)
.replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1')
.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
.replace(/`([^`]+)`/g,'$1')
.replace(/\\\$/g,'$')
.replace(/\$\$([^$]+)\$\$/g,'$1')
.replace(/\$([^$\n]+)\$/g,'$1')
.trim();}
function renderBody(body){
var lines=String(body==null?'':body).split('\n');
var blocks=[],headings=[],usedIds={},i=0;
function isSpecial(line){
var s=line.trim();
return /^```/.test(s)||/^##\s+/.test(s)||/^\$\$/.test(s)||!!mediaLine(s);}
while(i<lines.length){
var line=lines[i],trim=line.trim();
if(!trim){i++;continue;}
var fence=trim.match(/^```\s*([A-Za-z0-9_+.-]*)\s*$/);
if(fence){
var codeLines=[];i++;
while(i<lines.length&&!/^```\s*$/.test(lines[i].trim())){codeLines.push(lines[i]);i++;}
i++;
blocks.push(codeHtml(codeLines.join('\n'),fence[1]||'text'));
continue;}
var heading=trim.match(/^##\s+(.+)$/);
if(heading){
var hText=plainInline(heading[1]);
var base=slugify(hText),id=base,n=2;
while(usedIds[id]){id=base+'-'+n;n++;}
usedIds[id]=1;
headings.push({id:id,text:hText});
blocks.push('<h2 class="post-heading" id="'+esc(id)+'">'+inline(heading[1].trim())+'</h2>');
i++;continue;}
if(/^\$\$/.test(trim)){
var tex='';
if(/\$\$\s*$/.test(trim)&&trim.length>4){tex=trim.replace(/^\$\$/,'').replace(/\$\$$/,'').trim();i++;}
else{
var texLines=[];var first=trim.replace(/^\$\$/,'').trim();if(first)texLines.push(first);i++;
while(i<lines.length&&lines[i].indexOf('$$')===-1){texLines.push(lines[i]);i++;}
if(i<lines.length){var last=lines[i].replace(/\$\$[\s\S]*$/,'').trim();if(last)texLines.push(last);i++;}
tex=texLines.join('\n').trim();}
blocks.push('<div class="math-display-wrap">'+mathHtml(tex,true)+'</div>');
continue;}
var media=mediaLine(trim);
if(media){blocks.push(media);i++;continue;}
var para=[line];i++;
while(i<lines.length&&lines[i].trim()&&!isSpecial(lines[i])){para.push(lines[i]);i++;}
blocks.push('<p>'+inline(para.join('\n'))+'</p>');}
var toc='';
if(headings.length>=3){
toc='<nav class="post-toc" aria-label="'+esc(t('Contents','Inhalt'))+'"><p class="post-toc-title">'+esc(t('Contents','Inhalt'))+'</p><ol>'
+headings.map(function(h){return '<li><a href="#'+esc(h.id)+'">'+esc(h.text)+'</a></li>';}).join('')
+'</ol></nav>';}
var tools='<div class="article-tools" role="group" aria-label="'+esc(t('Article text size','Schriftgröße des Artikels'))+'">'
+'<span class="article-tools-label">'+esc(t('Text size','Schriftgröße'))+'</span>'
+'<button type="button" class="font-size-btn" data-font-step="-1" aria-label="'+esc(t('Decrease article text size','Schriftgröße des Artikels verkleinern'))+'">A-</button>'
+'<button type="button" class="font-size-btn" data-font-step="1" aria-label="'+esc(t('Increase article text size','Schriftgröße des Artikels vergrößern'))+'">A+</button></div>';
setTimeout(enhanceArticle,0);
return tools+toc+'<div class="post-body">'+blocks.join('')+'</div>';}
function strip(body){
return String(body==null?'':body)
.replace(/```[^\n]*\n[\s\S]*?(?:```|$)/g,' ')
.replace(/\$\$([\s\S]*?)\$\$/g,' $1 ')
.replace(/^##\s+/gm,'')
.replace(/!\[([^\]]*)\]\([^)]*\)/g,'$1')
.replace(/\[(?:video|tweet|pdf)\]\([^)]*\)/gi,' ')
.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
.replace(/`([^`]+)`/g,'$1')
.replace(/\\\$/g,'$')
.replace(/\$([^$\n]+)\$/g,'$1')
.replace(/\s+/g,' ')
.trim();}
function firstImage(body){
var m=String(body==null?'':body).match(/!\[[^\]]*\]\(([^)\s]+)\)/);
return m?safeUrl(m[1],true):null;}
/* --- KaTeX, loaded lazily and only when math is present --- */
var katexPromise=null;
function loadKaTeX(){
if(window.katex)return Promise.resolve(window.katex);
if(katexPromise)return katexPromise;
katexPromise=new Promise(function(resolve,reject){
var css=document.createElement('link');
css.rel='stylesheet';css.href=scriptBase+'vendor/katex/katex.min.css';
document.head.appendChild(css);
var js=document.createElement('script');
js.src=scriptBase+'vendor/katex/katex.min.js';js.defer=true;
js.onload=function(){resolve(window.katex);};
js.onerror=function(){katexPromise=null;reject(new Error('KaTeX failed to load'));};
document.head.appendChild(js);});
return katexPromise;}
function renderMath(){
var nodes=document.querySelectorAll('.math[data-math]:not([data-rendered])');
if(!nodes.length)return;
loadKaTeX().then(function(katex){
if(!katex)return;
Array.prototype.forEach.call(nodes,function(node){
try{
katex.render(node.getAttribute('data-math')||'',node,{
displayMode:node.getAttribute('data-display')==='1',
throwOnError:true,trust:false,strict:false});
node.setAttribute('data-rendered','1');
}catch(e){node.classList.add('math-error');}});
}).catch(function(){});}
/* --- Article reading tools: progress, font size, back to top, TOC spy --- */
var articleEl=null,tocObserver=null,scrollBound=false;
var FONT_STEPS=[90,100,110,120,130];
function fontStep(){
var v=parseInt(localStorage.getItem('article-font-step')||'1',10);
return isNaN(v)?1:Math.max(0,Math.min(FONT_STEPS.length-1,v));}
function applyFontStep(){
var step=fontStep();
document.querySelectorAll('.post-body').forEach(function(el){if(!el.querySelector('.post-body'))el.style.fontSize=FONT_STEPS[step]+'%';});
document.querySelectorAll('.font-size-btn').forEach(function(btn){
var dir=+btn.getAttribute('data-font-step');
btn.disabled=(dir<0&&step===0)||(dir>0&&step===FONT_STEPS.length-1);});}
function ensureChrome(){
if(!document.querySelector('.reading-progress')){
var bar=document.createElement('div');
bar.className='reading-progress';bar.setAttribute('aria-hidden','true');
bar.innerHTML='<span></span>';document.body.appendChild(bar);}
if(!document.querySelector('.back-to-top')){
var btn=document.createElement('button');
btn.type='button';btn.className='back-to-top';btn.textContent='\u2191';
btn.setAttribute('aria-label',t('Back to top','Nach oben'));
btn.addEventListener('click',function(){
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});});
document.body.appendChild(btn);}
if(!scrollBound){
scrollBound=true;
var ticking=false;
window.addEventListener('scroll',function(){
if(ticking)return;ticking=true;
requestAnimationFrame(function(){ticking=false;updateProgress();});
},{passive:true});
window.addEventListener('resize',updateProgress);}}
function updateProgress(){
var fill=document.querySelector('.reading-progress span');
var topBtn=document.querySelector('.back-to-top');
if(topBtn)topBtn.classList.toggle('visible',window.scrollY>600);
if(!fill||!articleEl)return;
var rect=articleEl.getBoundingClientRect();
var total=rect.height-window.innerHeight;
var done=total>0?Math.max(0,Math.min(1,-rect.top/total)):(rect.top<=0?1:0);
fill.style.transform='scaleX('+done+')';}
function updateLabels(){
var toc=document.querySelector('.post-toc');
if(toc){toc.setAttribute('aria-label',t('Contents','Inhalt'));
var title=toc.querySelector('.post-toc-title');if(title)title.textContent=t('Contents','Inhalt');}
document.querySelectorAll('.code-copy').forEach(function(btn){
if(!btn.classList.contains('copied'))btn.textContent=t('Copy','Kopieren');
btn.setAttribute('aria-label',t('Copy code','Code kopieren'));});
var tools=document.querySelector('.article-tools');
if(tools){tools.setAttribute('aria-label',t('Article text size','Schriftgröße des Artikels'));
var label=tools.querySelector('.article-tools-label');if(label)label.textContent=t('Text size','Schriftgröße');}
document.querySelectorAll('.font-size-btn').forEach(function(btn){
btn.setAttribute('aria-label',+btn.getAttribute('data-font-step')<0
?t('Decrease article text size','Schriftgröße des Artikels verkleinern')
:t('Increase article text size','Schriftgröße des Artikels vergrößern'));});
var topBtn=document.querySelector('.back-to-top');
if(topBtn)topBtn.setAttribute('aria-label',t('Back to top','Nach oben'));}
function enhanceArticle(){
var body=document.querySelector('.post-body');
if(!body)return;
articleEl=body.closest('article')||body;
ensureChrome();
applyFontStep();
updateLabels();
renderMath();
updateProgress();
if(tocObserver)tocObserver.disconnect();
var links=document.querySelectorAll('.post-toc a');
if(links.length&&'IntersectionObserver' in window){
var byId={};
links.forEach(function(a){byId[a.getAttribute('href').slice(1)]=a;});
tocObserver=new IntersectionObserver(function(entries){
entries.forEach(function(entry){
if(entry.isIntersecting){
links.forEach(function(a){a.classList.remove('active');a.removeAttribute('aria-current');});
var a=byId[entry.target.id];
if(a){a.classList.add('active');a.setAttribute('aria-current','true');}}});
},{rootMargin:'-15% 0px -70% 0px'});
document.querySelectorAll('.post-heading[id]').forEach(function(h){tocObserver.observe(h);});}}
document.addEventListener('click',function(ev){
var copyBtn=ev.target.closest?ev.target.closest('.code-copy'):null;
if(copyBtn){
var block=copyBtn.closest('.code-block');
var code=block?block.querySelector('code'):null;
if(!code)return;
var done=function(){
copyBtn.textContent=t('Copied','Kopiert');copyBtn.classList.add('copied');
setTimeout(function(){copyBtn.classList.remove('copied');copyBtn.textContent=t('Copy','Kopieren');},1600);};
if(navigator.clipboard&&navigator.clipboard.writeText){
navigator.clipboard.writeText(code.textContent).then(done).catch(function(){});}
else{
var ta=document.createElement('textarea');ta.value=code.textContent;
ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);
ta.select();try{document.execCommand('copy');done();}catch(e){}
ta.remove();}
return;}
var fontBtn=ev.target.closest?ev.target.closest('.font-size-btn'):null;
if(fontBtn&&!fontBtn.disabled){
var next=Math.max(0,Math.min(FONT_STEPS.length-1,fontStep()+(+fontBtn.getAttribute('data-font-step'))));
try{localStorage.setItem('article-font-step',String(next));}catch(e){}
applyFontStep();
return;}
var tweetBtn=ev.target.closest?ev.target.closest('.tweet-load'):null;if(tweetBtn){var card=tweetBtn.closest('.tweet-card');if(!card)return;var tweetUrl=card.getAttribute('data-tweet-url');if(!/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/\d{1,25}$/.test(tweetUrl||''))return;var fallback=card.querySelector('.tweet-fallback');var settled=false;tweetBtn.disabled=true;tweetBtn.textContent=t('Loading…','Lädt…');var frame=document.createElement('iframe');frame.className='tweet-frame';frame.title=t('Post on X','Beitrag auf X');frame.loading='lazy';frame.setAttribute('allowfullscreen','');frame.src='https://platform.twitter.com/embed/Tweet.html?id='+encodeURIComponent(tweetUrl.split('/status/')[1])+'&dnt=true&theme='+(document.body.classList.contains('light')?'light':'dark');var failTweet=function(){if(settled)return;settled=true;frame.remove();tweetBtn.disabled=false;tweetBtn.textContent=t('Load post from X','Beitrag von X laden');var msg=card.querySelector('.tweet-error');if(!msg){msg=document.createElement('p');msg.className='tweet-error';msg.setAttribute('role','alert');card.insertBefore(msg,fallback);}msg.textContent=t('The X embed could not be loaded. Use the link below.','Die X-Einbettung konnte nicht geladen werden. Nutze den Link unten.');};frame.onload=function(){if(settled)return;settled=true;tweetBtn.remove();var title=card.querySelector('.tweet-card-title');if(title)title.remove();var text=card.querySelector('.tweet-card-text');if(text)text.remove();var err=card.querySelector('.tweet-error');if(err)err.remove();};frame.onerror=failTweet;card.insertBefore(frame,fallback);setTimeout(function(){if(!settled)failTweet();},15000);return;}var pdfBtn=ev.target.closest?ev.target.closest('.pdf-load'):null;
if(pdfBtn){var pdfCardEl=pdfBtn.closest('.pdf-card');if(!pdfCardEl||pdfBtn.disabled)return;var pdfUrl=pdfCardEl.getAttribute('data-pdf-url');if(!pdfUrl)return;pdfBtn.disabled=true;pdfBtn.textContent=t('Loading PDF…','PDF wird geladen…');var pdfFrame=document.createElement('iframe');pdfFrame.className='pdf-frame';pdfFrame.title=t('PDF document','PDF-Dokument');pdfFrame.src=pdfUrl;var pdfSettled=false;var failPdf=function(){if(pdfSettled)return;pdfSettled=true;pdfFrame.remove();pdfBtn.disabled=false;pdfBtn.textContent=t('Load PDF viewer','PDF-Viewer laden');if(!pdfCardEl.querySelector('.pdf-error')){var pdfMsg=document.createElement('p');pdfMsg.className='pdf-error';pdfMsg.setAttribute('role','alert');pdfMsg.textContent=t('The PDF viewer could not be loaded. Use the open or download link below.','Der PDF-Viewer konnte nicht geladen werden. Nutze den Öffnen- oder Download-Link unten.');pdfCardEl.insertBefore(pdfMsg,pdfBtn)}};pdfFrame.onload=function(){if(pdfSettled)return;pdfSettled=true;var pdfErr=pdfCardEl.querySelector('.pdf-error');if(pdfErr)pdfErr.remove();pdfBtn.remove()};pdfFrame.onerror=failPdf;pdfCardEl.insertBefore(pdfFrame,pdfBtn);setTimeout(failPdf,15000);return}
var facade=ev.target.closest?ev.target.closest('.video-facade'):null;
if(facade){
var id=facade.getAttribute('data-youtube-id');
if(!id||!/^[A-Za-z0-9_-]{6,20}$/.test(id))return;
var iframe=document.createElement('iframe');
iframe.className='post-video';
iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
iframe.title=t('YouTube video','YouTube-Video');
iframe.setAttribute('allow','accelerometer; autoplay; encrypted-media; picture-in-picture');
iframe.setAttribute('allowfullscreen','');
facade.replaceWith(iframe);}});
new MutationObserver(function(){updateLabels();})
.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
/* Markdown tables in posts.txt: | Head | Head | then |---|---| then rows. */
function tableCells(line){return line.trim().replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim();});}
function isTableSep(line){return /^\|?[\s:|-]+\|?$/.test(line.trim())&&line.indexOf('-')>-1&&line.indexOf('|')>-1;}
var renderBodyNoTables=renderBody;
renderBody=function(body){
  var lines=String(body||'').split(/\r?\n/),out=[],tables=[];
  for(var i=0;i<lines.length;){
    if(lines[i].indexOf('|')>-1&&i+1<lines.length&&isTableSep(lines[i+1])){
      var head=tableCells(lines[i]),rows=[];i+=2;
      while(i<lines.length&&lines[i].trim()&&lines[i].indexOf('|')>-1){rows.push(tableCells(lines[i++]));}
      tables.push('<div class="table-wrap" tabindex="0" role="region" aria-label="Table"><table class="post-table"><thead><tr>'+head.map(function(c){return '<th scope="col">'+inline(c)+'</th>';}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+head.map(function(h,j){return '<td>'+inline(r[j]||'')+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>');
      out.push('','@@TABLE'+(tables.length-1)+'@@','');
    }else{out.push(lines[i++]);}
  }
  var html=renderBodyNoTables(out.join('\n'));
  tables.forEach(function(h,j){html=html.replace(new RegExp('<p>@@TABLE'+j+'@@</p>|@@TABLE'+j+'@@'),h);});
  return html;
};
/* Excerpts/plain text must never leak image, link or table syntax. */
var stripRaw=strip;
strip=function(s){return stripRaw(String(s||'').replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/^\s*\|.*\|\s*$/gm,' ')).replace(/\s+/g,' ').trim();};
/* Localized dates: DE "1. Januar 2027", EN "1 January 2027". */
function formatDate(value,lang){
  var months={january:0,januar:0,february:1,februar:1,march:2,'märz':2,maerz:2,april:3,may:4,mai:4,june:5,juni:5,july:6,juli:6,august:7,september:8,october:9,oktober:9,november:10,december:11,dezember:11};
  var s=String(value||'').trim(),d=null,m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if(m)d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12));
  else if((m=s.match(/^(\d{1,2})\.?\s+([A-Za-zÄÖÜäöü]+)\s+(\d{4})$/))&&months[m[2].toLowerCase()]!=null)d=new Date(Date.UTC(+m[3],months[m[2].toLowerCase()],+m[1],12));
  else if((m=s.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/))&&months[m[1].toLowerCase()]!=null)d=new Date(Date.UTC(+m[3],months[m[1].toLowerCase()],+m[2],12));
  if(!d||isNaN(d))return s;
  try{return new Intl.DateTimeFormat(lang==='de'?'de-DE':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(d);}catch(e){return s;}
}
window.BlogMedia={formatDate:formatDate,esc:esc,safeUrl:safeUrl,youtubeId:youtubeId,renderBody:renderBody,strip:strip,plainText:strip,firstImage:firstImage,parsePosts:parsePosts,isPublished:isPublished,parseDateISO:parseDateISO,berlinToday:berlinToday,tagHtml:tagHtml,slugify:slugify,sortPosts:sortPosts,stickyHtml:stickyHtml};
})();

/* Static posts use <base href=../>, so hash links must be handled here. */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('.post-toc a[href^="#"],a.skip-link[href^="#"]'):null;if(!a)return;var id=a.getAttribute('href').slice(1);var el=document.getElementById(id);if(!el)return;e.preventDefault();var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});if(el.id==='main'&&el.focus)el.focus({preventScroll:true});try{history.replaceState(null,'','#'+id);}catch(_){}});

/* Preview text: drop heading markers, keep prices like $5 and $10. */
(function(){if(!window.BlogMedia||!window.BlogMedia.strip)return;var origStrip=window.BlogMedia.strip;var clean=function(body){var s=String(body||'').replace(/\$(\d)/g,'\uE010$1');return origStrip(s).replace(/(^|\s)##\s+/g,'$1').replace(/\uE010/g,'$');};window.BlogMedia.strip=clean;window.BlogMedia.plainText=clean;})();

/* Static posts use <base href=../>: point hash links at this page. */
(function(){var rewriteHashLinks=function(){document.querySelectorAll('.post-toc a[href^="#"],a.skip-link[href^="#"]').forEach(function(a){a.setAttribute('href',location.pathname+location.search+a.getAttribute('href'));});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',rewriteHashLinks);rewriteHashLinks();new MutationObserver(rewriteHashLinks).observe(document.documentElement,{childList:true,subtree:true});})();
