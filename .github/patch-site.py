# One-time patch for the math/TOC/photography/code/prev-next round.
# Applied by .github/workflows/apply-patch.yml, then both files remove themselves.
import os, re, sys

def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()

def write(path, text):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)

def rep(path, old, new, count=1, required=True):
    text = read(path)
    if old not in text:
        if required:
            print('NOT FOUND in %s: %r' % (path, old[:120]))
        print('skip (not found) %s: %r' % (path, old[:80]))
        return
    write(path, text.replace(old, new, count))
    print('patched', path)

def regex_rep(path, pattern, repl, count=1, required=True, flags=0):
    text = read(path)
    new, n = re.subn(pattern, repl, text, count=count, flags=flags)
    if n == 0:
        if required:
            sys.exit('REGEX NOT FOUND in %s: %r' % (path, pattern[:120]))
        print('skip regex %s: %r' % (path, pattern[:80]))
        return
    write(path, new)
    print('regex patched', path, n)

def append(path, text):
    cur = read(path)
    if text.strip()[:60] in cur:
        print('already appended', path)
        return
    write(path, cur.rstrip() + '\n' + text)
    print('appended', path)

# 1) Font size must apply once, to the innermost .post-body only.
rep('blog-media.js',
    "document.querySelectorAll('.post-body').forEach(function(el){el.style.fontSize=FONT_STEPS[step]+'%';});",
    "document.querySelectorAll('.post-body').forEach(function(el){if(!el.querySelector('.post-body'))el.style.fontSize=FONT_STEPS[step]+'%';});")

# 2) posts.txt parsing: keep ## headings and # comments inside code fences.
OLD_FILTER = r"txt=txt.split('\n').filter(function(l){return l.trim()[0]!=='#'}).join('\n');"
NEW_FILTER = r"txt=(function(){var f=false;return txt.split('\n').filter(function(l){var t=l.trim();if(t.slice(0,3)==='```'){f=!f;return true}return f||t[0]!=='#'||t[1]==='#'}).join('\n')})();"
rep('post.html', OLD_FILTER, NEW_FILTER)
rep('blog.html', OLD_FILTER, NEW_FILTER)
regex_rep('blog-enhance.js', r"\.filter\(function\(l\)\{return l\.trim\(\)\[0\]!=='#'\}\)",
          r".filter(function(l){var t=l.trim();return t[0]!=='#'||t[1]==='#'})", count=0, required=False)

# 3) Article page: render whole body at once (TOC/code/math), prev/next cards.
rep('post.html', 'var posts=parsePosts(txt);post=', 'var posts=parsePosts(txt);window.__allPosts=posts;post=')
regex_rep('post.html',
          r"post\.paras\.map\(function\(p\)\{return window\.BlogMedia\?BlogMedia\.renderBody\(p\):'<p>'\+esc\(p\)\.replace\(/\\n/g,'<br>'\)\+'</p>'\}\)\.join\(''\)",
          r"(window.BlogMedia?BlogMedia.renderBody(post.paras.join('\n\n')):post.paras.map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join(''))")
PREV_NEXT = '''function prevNextHtml(){
var all=window.__allPosts||[];
var idx=-1;
for(var i=0;i<all.length;i++){if(post&&all[i].slug===post.slug){idx=i;break}}
if(idx===-1||all.length<2)return '';
var de=(document.documentElement.lang||'en').indexOf('de')===0;
var older=all[idx+1],newer=all[idx-1];
function card(p,label,cls){
if(!p)return '<span></span>';
return '<a class="prev-next-card '+cls+'" href="posts/'+esc(p.slug)+'.html">'
+'<span class="prev-next-label">'+label+'</span>'
+'<span class="prev-next-title">'+esc(p.title)+'</span>'
+(p.date?'<span class="prev-next-date">'+esc(p.date)+'</span>':'')+'</a>';}
return '<nav class="prev-next" aria-label="'+(de?'Weitere Beiträge':'More posts')+'">'
+card(older,de?'\u2190 Vorheriger Beitrag':'\u2190 Previous post','prev')
+card(newer,de?'Nächster Beitrag \u2192':'Next post \u2192','next')+'</nav>';}
'''
rep('post.html', 'function render(){', PREV_NEXT + 'function render(){')
rep('post.html', "+'</div><div class=\"share\">","+'</div>'+prevNextHtml()+'<div class=\"share\">")

# 4) Search excerpts: strip math/code markers too (both copies in the file).
rep('blog-enhance.js', ".replace(/[#>*`_~-]/g, ' ')",
    r".replace(/\\\$/g,' ').replace(/[#>*`_~$-]/g, ' ')", count=10)

# 5) Footer: Photography link (nav stays uncrowded on mobile).


# 6) Skip-to-content link (added by header.js on every page).
append('header.js', '''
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
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();})();
''')
append('header.css', '''
/* Skip link, visible keyboard focus, clean printing. */
.skip-link{position:absolute;left:16px;top:-60px;z-index:1400;padding:10px 16px;border-radius:0 0 12px 12px;background:var(--acc,#54d9a5);color:var(--on,#06130c);font-weight:700;text-decoration:none;transition:top .15s ease}
.skip-link:focus{top:0}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:2px solid var(--acc,#54d9a5);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.skip-link{transition:none}}
@media print{nav.site-header,footer,.skip-link{display:none!important}body{background:#fff;color:#000}}
''')

rep('footer.js', "+'<a href=\"blog.html\">Blog</a>'",
    "+'<a href=\"blog.html\">Blog</a>'\n+'<a href=\"photography.html\" data-en=\"Photography\" data-de=\"Fotografie\">Photography</a>'")
# 7) Service worker: new cache version, photography assets, fresh photos.txt.
regex_rep('sw.js', r'rk-v\d+', 'rk-v4', required=False)
rep('sw.js', "'/blog.html',", "'/blog.html','/photography.html','/photos.txt',", required=False)
regex_rep('sw.js', r"url\.pathname\.endsWith\('/posts\.txt'\)",
          r"(url.pathname.endsWith('/posts.txt')||url.pathname.endsWith('/photos.txt'))", required=False)

# 8) Generation workflow: photography in sitemap, readable RSS/excerpts.
WF = '.github/workflows/update-sitemap.yml'
rep(WF, "(BASE + '/blog.html', today, 'weekly', '0.9')]",
    "(BASE + '/blog.html', today, 'weekly', '0.9'), (BASE + '/photography.html', today, 'monthly', '0.7')]")
regex_rep(WF, r"(- 'post\.html')", r"\1\n      - 'photography.html'", required=False)
HELPERS = '''def clean_lines(lines):
    # Keep ## headings and # lines inside code fences; drop instruction comments.
    if isinstance(lines, str):
        lines = lines.splitlines()
    out, fence = [], False
    for l in lines:
        t = l.strip()
        if t.startswith('```'):
            fence = not fence
            out.append(l)
            continue
        if not t:
            continue
        if not fence and t.startswith('#') and not t.startswith('##'):
            continue
        out.append(l)
    return out

def clean_paras(paras):
    # Readable plain text for RSS/excerpts: no ##, $$, $ or code fences.
    out, fence = [], False
    for l in paras:
        t = l.strip()
        if t.startswith('```'):
            fence = not fence
            continue
        if fence:
            out.append(l)
            continue
        if t == '$$':
            continue
        if t.startswith('$$') and t.endswith('$$') and len(t) > 4:
            t = t[2:-2].strip()
        t = re.sub(r'^##\\s+', '', t)
        t = re.sub(r'!\\[([^\\]]*)\\]\\([^)]*\\)', r'\\1', t)
        t = re.sub(r'\\[video\\]\\([^)]*\\)', '', t, flags=re.I)
        t = re.sub(r'\\[([^\\]]+)\\]\\([^)]*\\)', r'\\1', t)
        t = re.sub(r'`([^`]+)`', r'\\1', t)
        t = t.replace('\\\\$', '\\u0001')
        t = re.sub(r'\\$\\$([^$]+)\\$\\$', r'\\1', t)
        t = re.sub(r'\\$([^$]+)\\$', r'\\1', t)
        t = t.replace('\\u0001', '$')
        if t:
            out.append(t)
    return out

'''
rep(WF, 'def slugify', HELPERS + 'def slugify')
regex_rep(WF, r"lines = \[l for l in (.+?) if [^\n]*startswith\(['\"]#['\"]\)[^\n]*\]",
          r'lines = clean_lines(\1)')
rep(WF, 'paras = lines[2:]', 'paras = clean_paras(lines[2:])')

# 9) Datenschutz: article text-size preference + self-hosted KaTeX fonts.
rep('datenschutz.html',
    'language (German/English) and appearance (light/dark) preferences',
    'language (German/English), appearance (light/dark) and article text size preferences')
regex_rep('datenschutz.html',
          r'Sprach- \(Deutsch/Englisch\) und Darstellungseinstellung\w*',
          'Sprach- (Deutsch/Englisch), Darstellungs- (hell/dunkel) und Schriftgrößen-Einstellungen für Artikel')
rep('datenschutz.html', '(fonts/archivo.woff2); otherwise',
    '(fonts/archivo.woff2) and the KaTeX fonts for equations in blog articles are also self-hosted '
    '(vendor/katex/fonts, loaded only on article pages that contain equations); otherwise', required=False)
regex_rep('datenschutz.html', r'\(fonts/archivo\.woff2\), ansonsten',
          '(fonts/archivo.woff2) und die KaTeX-Schriftarten für Formeln in Blogartikeln ebenfalls lokal '
          '(vendor/katex/fonts, nur auf Artikelseiten mit Formeln geladen), ansonsten', required=False)

# 10) posts.txt instructions: headings, math, code.
POSTS_HELP = '''#
#   Section heading (own line, blank line before and after):
#   ## My section title
#   With 3 or more headings the article automatically shows a
#   "Contents" box linking to each section.
#
#   Math equations (LaTeX syntax, rendered with self-hosted KaTeX):
#   Inline, inside a sentence:  The energy is $E = mc^2$ here.
#   Display, on its own lines:
#   $$
#   \\int_0^1 x^2 \\, dx = \\frac{1}{3}
#   $$
#   A single $ for prices stays text ("$5 and $10" is not math).
#   Write \\$ if you ever need a literal dollar sign before math.
#
#   Code block with syntax colours and a copy button:
#   ```python
#   def hello(name):
#       print("Hello", name)  # comments inside code are kept
#   ```
#   Use ```javascript, ```java, ```bash, ```html, ```css etc. as needed.
#   Inline code inside a sentence: use `print()` like this.
'''
rep('posts.txt', '#   Blank line = new paragraph.',
    '#   Blank line = new paragraph.\n' + POSTS_HELP.rstrip())

# 11) Photography list + upload folder.
write('photos.txt', '''# Photography gallery - one photo per line:
#   filename | caption | place / date (optional)
#
# 1. Upload the image file to the images/photography/ folder
#    (GitHub: open that folder -> Add file -> Upload files).
#    WebP or JPG both work; roughly 1600px wide is plenty.
# 2. Add one line below per photo, for example:
#   sunset.webp | Sunset over the Neckar | Heidelberg, June 2026
#   station.jpg | Night train
# 3. Commit. The photo appears on photography.html automatically,
#    in the order listed here. Lines starting with # are ignored.
#
# No photos are listed yet, so the page shows "Photos coming soon".
''')
write('images/photography/.gitkeep',
      'Upload gallery photos into this folder, then list them in photos.txt (see that file).\n')

# 12) README documentation.
append('README.md', '''
## Blog syntax (posts.txt)

Besides images, links and click-to-load YouTube embeds, posts support:

- **Section headings** - a line starting with `## ` becomes a heading with an
  anchor link. With 3 or more headings the article automatically shows a
  Contents / Inhalt box (smooth scrolling, active section highlighted).
- **Math equations** - inline `$E = mc^2$` inside a sentence, or display math
  with `$$` on its own lines around the LaTeX. Rendering uses self-hosted
  KaTeX (`vendor/katex/`, no CDN); its CSS/JS/fonts load only on article
  pages that actually contain math. A lone price like `$5 and $10` stays
  plain text; write `\\$` for a literal dollar sign before math.
  Update KaTeX later via Actions -> "Vendor KaTeX" -> Run workflow.
- **Code blocks** - fenced blocks such as ```` ```python ```` ... ```` ``` ````
  render with syntax colours and a copy button (python, javascript, java,
  c, bash, html, css, json and more). Inline code uses single backticks:
  `` `print()` ``. Raw HTML is always escaped.
- **Previous / next post** cards appear automatically at the end of each
  article, following the order in `posts.txt` (newest first).
- Article pages also have a reading progress bar, an A- / A+ text-size
  toggle (remembered in localStorage), a back-to-top button, a
  skip-to-content link, visible keyboard focus and a print stylesheet.

Blog previews, search and the RSS feed strip the `##`, `$` and code-fence
syntax and keep readable text.

## Photography page

`photography.html` is driven by `photos.txt`, like the blog:

1. Upload image files (WebP/JPG, about 1600px wide) to `images/photography/`.
2. Add one line per photo to `photos.txt`:
   `filename | caption | place / date (optional)`
3. Commit - the gallery updates automatically, with a lightbox for
   full-size viewing. Until photos are listed it shows "Photos coming soon".
''')

# 13) Remove the one-time patch machinery.
for p in ('.github/patch-site.py', '.github/workflows/apply-patch.yml'):
    if os.path.exists(p):
        os.remove(p)
print('patch complete')
rep('posts.txt', '# TEMPLATE:', POSTS_HELP + '# TEMPLATE:')
rep('sw.js', 'rk-pwa-v2', 'rk-pwa-v3')
rep('sw.js', '(posts\\.txt|feed\\.xml', '(posts\\.txt|photos\\.txt|feed\\.xml')



