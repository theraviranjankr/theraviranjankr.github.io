/* Blog media syntax for posts.txt: images, links, click-to-load YouTube.
   ![caption](https://example.com/photo.jpg) or ![caption](images/my-photo.jpg)
   [link text](https://example.com)  bare https://example.com auto-links
   [video](https://www.youtube.com/watch?v=XXXX) on its own line
   Raw HTML is escaped. Only http/https and safe relative URLs allowed. */
(function () {
'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function safeUrl(raw,allowRelative){
var url=String(raw||'').trim();
if(!url||/[\s<>"'\\]/.test(url))return null;
if(/^https?:\/\//i.test(url)){try{var u=new URL(url);return(u.protocol==='http:'||u.protocol==='https:')?u.href:null;}catch(e){return null;}}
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
function imageHtml(caption,rawUrl){var src=safeUrl(rawUrl,true);if(!src)return esc(caption||'');
return '<a class="post-img-link" href="'+esc(src)+'" target="_blank" rel="noopener noreferrer"><img class="post-img" src="'+esc(src)+'" alt="'+esc(caption||'')+'" loading="lazy" decoding="async"></a>';}
function linkHtml(label,rawUrl){var href=safeUrl(rawUrl,true);if(!href)return esc(label);
var ext=/^https?:\/\//i.test(href);
return '<a href="'+esc(href)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(label)+'</a>';}
function inline(text){
var re=/!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<]+)/g;
var out='',last=0,m;
while((m=re.exec(text))!==null){out+=esc(text.slice(last,m.index));
if(m[1]!==undefined){out+=imageHtml(m[1],m[2]);last=re.lastIndex;}
else if(m[3]!==undefined){out+=linkHtml(m[3],m[4]);last=re.lastIndex;}
else{var url=m[5],trail='';
while(/[.,;:!?]$/.test(url)){trail=url.slice(-1)+trail;url=url.slice(0,-1);}
while(/[)\]]$/.test(url)&&url.split('(').length<=url.split(')').length){trail=url.slice(-1)+trail;url=url.slice(0,-1);}
out+=linkHtml(url,url)+esc(trail);last=m.index+m[5].length;}}
return out+esc(text.slice(last));}
function videoHtml(id){return '<div class="video-embed" data-video-id="'+esc(id)+'">'+'<button type="button" class="video-load" aria-label="Load YouTube video / YouTube-Video laden">'+'<span class="video-play" aria-hidden="true">&#9654;</span>'+'<span>Load YouTube video / YouTube-Video laden</span>'+'<small>Click to load from youtube-nocookie.com - only then is data sent to YouTube/Google. / Klicken zum Laden von youtube-nocookie.com - erst dann werden Daten an YouTube/Google gesendet.</small>'+'</button></div>';}
function renderBody(body){return String(body||'').split(/\n\s*\n/).map(function(para){
var p=para.trim();if(!p)return '';
var vid=p.match(/^\[video\]\(([^)\s]+)\)$/i);
if(vid&&youtubeId(vid[1]))return videoHtml(youtubeId(vid[1]));
var img=p.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
if(img&&safeUrl(img[2],true))return '<figure class="post-figure">'+imageHtml(img[1],img[2])+(img[1].trim()?'<figcaption>'+esc(img[1].trim())+'</figcaption>':'')+'</figure>';
return '<p>'+p.split('\n').map(function(line){return inline(line.trim());}).join('<br>')+'</p>';}).join('');}
function strip(body){return String(body||'').replace(/^\s*\[video\]\([^)]+\)\s*$/gim,' ').replace(/!\[([^\]]*)\]\([^)]+\)/g,' $1 ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();}
function firstImage(body){var m=String(body||'').match(/!\[([^\]]*)\]\(([^)\s]+)\)/);if(!m)return null;var src=safeUrl(m[2],true);return src?{src:src,alt:m[1]||''}:null;}
document.addEventListener('click',function(e){
var btn=e.target.closest?e.target.closest('.video-load'):null;if(!btn)return;
var box=btn.closest('.video-embed'),id=box&&box.getAttribute('data-video-id');
if(!id||!/^[A-Za-z0-9_-]{6,20}$/.test(id))return;
var f=document.createElement('iframe');
f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
f.title='YouTube video player';f.loading='lazy';
f.referrerPolicy='strict-origin-when-cross-origin';
f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
f.allowFullscreen=true;box.textContent='';box.appendChild(f);});
window.BlogMedia={esc:esc,safeUrl:safeUrl,youtubeId:youtubeId,renderBody:renderBody,strip:strip,firstImage:firstImage};
})();
