<?xml version="1.0" encoding="UTF-8"?>
<!-- Human-readable view of feed.xml. Browsers apply this stylesheet;
     RSS readers ignore it and parse feed.xml as normal RSS 2.0. -->
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title><xsl:value-of select="rss/channel/title"/> - RSS Feed</title>
<style>
body{margin:0;background:#0d100e;color:#e9eee9;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.65}
main{max-width:820px;margin:0 auto;padding:2.5rem 1.25rem 4rem}
a{color:#54d9a5;text-decoration:none;font-weight:600}
a:hover{text-decoration:underline}
h1{font-size:2.1rem;line-height:1.2;margin:.4rem 0 .6rem;color:#f2f5f2}
.sub{color:#bcc8bf;font-weight:500;margin:0 0 1.4rem}
.note{background:#171c19;border:1px solid #2b352c;border-radius:14px;padding:1rem 1.2rem;margin:0 0 1.8rem}
.note strong{color:#f2f5f2}
code{display:block;margin-top:.55rem;padding:.65rem .8rem;background:#0a0d0b;border:1px solid #2b352c;border-radius:9px;color:#7ee8b7;font-size:.95rem;word-break:break-all;user-select:all}
article{background:#171c19;border:1px solid #2b352c;border-radius:14px;padding:1.15rem 1.3rem;margin:0 0 1rem}
article h2{font-size:1.25rem;line-height:1.35;margin:0 0 .35rem}
article h2 a{color:#f2f5f2}
article h2 a:hover{color:#54d9a5}
.meta{color:#bcc8bf;font-size:.9rem;font-weight:500;margin:0 0 .5rem}
article p{color:#c9d4cb;margin:0}
.back{font-weight:700}
</style>
</head>
<body>
<main>
<p><a class="back" href="https://theraviranjankr.github.io/blog.html">Back to the journal</a></p>
<h1><xsl:value-of select="rss/channel/title"/></h1>
<p class="sub"><xsl:value-of select="rss/channel/description"/></p>
<div class="note">
<strong>This is an RSS feed.</strong> Copy this feed URL into your RSS reader to subscribe to new posts:
<code>https://theraviranjankr.github.io/feed.xml</code>
</div>
<xsl:for-each select="rss/channel/item">
<article>
<h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
<p class="meta"><xsl:value-of select="pubDate"/><xsl:if test="category"> - <xsl:value-of select="category"/></xsl:if></p>
<p><xsl:value-of select="description"/></p>
</article>
</xsl:for-each>
</main>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
