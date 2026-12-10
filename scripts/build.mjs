// Build-time only: Markdown + metadata -> ordinary HTML. No browser framework.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read = name => fs.readFile(path.join(root, name), 'utf8');
const write = async (name, body) => { await fs.mkdir(path.dirname(path.join(root, name)), {recursive:true}); await fs.writeFile(path.join(root, name), body); };
const fill = (template, data) => template.replace(/\{\{([A-Z_]+)\}\}/g, (_, key) => {
  if (!(key in data)) throw new Error(`Missing template value: ${key}`);
  return data[key];
});
const articles = JSON.parse(await read('content/articles.json'));
const seen = new Set(), ids = new Set();
const warnings = [];
function localPath(value) {
  if (typeof value !== 'string' || value.includes('\\') || value.startsWith('/') || value.split('/').includes('..')) throw new Error(`Invalid local path: ${value}`);
  return path.join(root, value);
}
for (const a of articles) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) || seen.has(a.slug)) throw new Error(`Invalid or duplicate slug: ${a.slug}`);
  if (!/^\d{3,}$/.test(a.id) || ids.has(a.id)) throw new Error(`Invalid or duplicate id: ${a.id}`);
  seen.add(a.slug); ids.add(a.id);
  if (!a.title || !Array.isArray(a.categories) || !a.categories.every(x=>typeof x==='string') || typeof a.featured !== 'boolean') throw new Error(`Incomplete metadata: ${a.slug}`);
  if (a.date != null && (!/^\d{4}-\d{2}-\d{2}$/.test(a.date) || !Number.isFinite(Date.parse(a.date)) || new Date(a.date).toISOString().slice(0,10)!==a.date)) throw new Error(`Invalid date: ${a.slug}`);
  a.markdown = await fs.readFile(localPath(a.source), 'utf8');
  if (!a.markdown.trim()) throw new Error(`正文待补充: ${a.source}`);
  a.hasCover = false;
  if (a.cover) {
    try { await fs.access(localPath(a.cover)); a.hasCover = true; }
    catch { warnings.push(`封面待补充：${a.cover}；使用文字排版。`); }
  }
}
function dateHTML(a) {
  if (!a.date) return '<span class="date-pending">日期待补充</span>';
  return `<time datetime="${a.date}">${a.date.replaceAll('-', '.')}</time>`;
}
const cats = a => esc(a.categories.join(' / '));
const articleURL = (a, prefix) => `${prefix}writings/${a.slug}/index.html`;
function feature(a, prefix) {
  return `<article class="writing-feature${a.hasCover?' has-cover':''}">
    <div class="feature-main"><p class="writing-label">精选文章 / ${esc(a.id)}</p>
    <h3><a href="${articleURL(a,prefix)}">${esc(a.title)}</a></h3>
    ${a.subtitle?`<p class="feature-subtitle">${esc(a.subtitle)}</p>`:''}
    <div class="writing-meta">${dateHTML(a)}<span>${cats(a)}</span></div></div>
    <div class="feature-side">${a.hasCover?`<a href="${articleURL(a,prefix)}" tabindex="-1" aria-hidden="true"><img class="feature-cover" src="${prefix}${esc(a.cover)}" alt="" loading="lazy" width="768" height="1024"></a>`:`<div class="excerpt"><span class="writing-label">原文摘录</span><p>${esc(a.excerpt || a.subtitle || a.title)}</p></div>`}
    <a class="writing-read" href="${articleURL(a,prefix)}">阅读手稿 <span aria-hidden="true">↗</span></a></div>
  </article>`;
}
function row(a, prefix) {
  return `<article class="writing-row${a.hasCover?' has-cover':''}"><span class="writing-label row-number">${esc(a.id)}</span>
  <div class="row-copy"><h3><a href="${articleURL(a,prefix)}">${esc(a.title)}</a></h3><div class="writing-meta">${dateHTML(a)}<span>${cats(a)}</span></div>${a.excerpt?`<p class="row-excerpt">${esc(a.excerpt)}</p>`:''}</div>
  ${a.hasCover?`<a class="row-cover" href="${articleURL(a,prefix)}" tabindex="-1" aria-hidden="true"><img src="${prefix}${esc(a.cover)}" alt="" loading="lazy" width="768" height="1024"></a>`:''}
  <a class="row-arrow" href="${articleURL(a,prefix)}" aria-label="阅读：${esc(a.title)}">↗</a></article>`;
}
const ordered = [...articles.filter(a=>a.featured), ...articles.filter(a=>!a.featured)];
const listHTML = (items, prefix) => items.map(a=>a.featured?feature(a,prefix):row(a,prefix)).join('\n');

function surface(a, prefix) {
 return `<div class="exhibit-surface" data-surface="${a.slug}">${a.hasCover?`<img src="${prefix}${esc(a.cover)}" alt="" draggable="false" width="768" height="1024">`:`<div class="exhibit-type"><span>MAO / WRITINGS</span><strong>${esc(a.title)}</strong><small>${esc(a.subtitle)}</small><i>${esc(a.id)} / 手稿</i></div>`}</div>`;
}
function exhibit(a, prefix='../') {
 return `<a class="exhibit" href="${articleURL(a,prefix)}" data-exhibit="${a.slug}">${surface(a,prefix)}<div class="exhibit-caption"><span>${esc(a.id)} / ${a.featured?'精选手稿':'文字档案'}</span><h2>${esc(a.title)} <b>↗</b></h2><div class="writing-meta">${dateHTML(a)}<span>${cats(a)}</span></div></div></a>`;
}
function shelf(current) {
 return ordered.map(a=>`<a href="../${a.slug}/index.html" data-exhibit="${a.slug}" ${a.slug===current.slug?'aria-current="page"':''}>${surface(a,'../../')}<span><small>${esc(a.id)}</small>${esc(a.title)}</span></a>`).join('');
}
// Source paths resolve relative to the Markdown file, then relative to its generated page.
// This keeps links under /xiaomianyang/ as well as a local preview prefix.
function contentURL(url, article) {
  if (/^(https?:|mailto:)/i.test(url) || url.startsWith('#')) return url;
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith('//') || url.includes('\\')) throw new Error(`Unsupported URL in ${article.source}: ${url}`);
  const [, pathname, suffix=''] = url.match(/^([^?#]*)(.*)$/);
  const resolved = path.posix.normalize(pathname.startsWith('/') ? pathname.slice(1) : path.posix.join(path.posix.dirname(article.source), pathname));
  if (resolved==='..' || resolved.startsWith('../')) throw new Error(`URL leaves site: ${url}`);
  const linked = articles.find(a=>a.source===resolved);
  return linked ? `../${linked.slug}/index.html${suffix}` : `../../${resolved}${suffix}`;
}
function renderMarkdown(a) {
  const headings=[];
  const md = new Marked({gfm:true, breaks:false, renderer:{
    // Raw HTML is shown as text, keeping documents from injecting page scripts.
    html({text}) { return esc(text); },
    heading({tokens,depth}) {
      const label = this.parser.parseInline(tokens);
      const id = `section-${headings.length+1}`;
      headings.push({depth,label,id});
      return `<h${depth} id="${id}">${label}</h${depth}>\n`;
    },
    link({href,title,tokens}) { return `<a href="${esc(contentURL(href,a))}"${title?` title="${esc(title)}"`:''}>${this.parser.parseInline(tokens)}</a>`; },
    image({href,title,text}) { return `<img src="${esc(contentURL(href,a))}" alt="${esc(text)}"${title?` title="${esc(title)}"`:''} loading="lazy" decoding="async">`; }
  }});
  const tokens = md.lexer(a.markdown);
  // The existing Markdown title is displayed once in the manuscript header.
  let first=tokens.findIndex(t=>t.type!=='space'), subtitle='';
  if (tokens[first]?.type==='heading' && tokens[first].depth===1) {
    if (tokens[first].text!==a.title) throw new Error(`Markdown title differs from metadata: ${a.source}`);
    tokens.splice(first,1);
  }
  first=tokens.findIndex(t=>t.type!=='space');
  if (a.subtitle && tokens[first]?.type==='paragraph' && tokens[first].text.replace(/^[*_—\s]+|[*_\s]+$/g,'')===a.subtitle) {
    // Preserve the original subtitle's punctuation and emphasis.
    subtitle=md.parser([tokens.splice(first,1)[0]]);
  } else if(a.subtitle) subtitle=`<p>${esc(a.subtitle)}</p>`;
  const body=md.parser(tokens);
  const tocItems=headings.filter(h=>h.depth===2 || h.depth===3);
  const toc=tocItems.length?`<details class="article-toc" open><summary>篇内目录 <span>CONTENTS</span></summary><nav aria-label="文章章节">${tocItems.map(h=>`<a class="toc-depth-${h.depth}" href="#${h.id}">${h.label}</a>`).join('')}</nav></details>`:'<p class="margin-note">WRITING / '+esc(a.id)+'<br>一份创作者手稿</p>';
  return {body,subtitle:subtitle?`<div class="manuscript-subtitle">${subtitle}</div>`:'',toc};
}

const archiveTemplate=await read('templates/archive.html');
await write('writings/index.html', fill(archiveTemplate,{COUNT:String(articles.length).padStart(2,'0'),EXHIBITS:ordered.map(a=>exhibit(a)).join('')}));
const articleTemplate=await read('templates/article.html');
for(const a of articles) {
  const rendered=renderMarkdown(a);
  await write(`writings/${a.slug}/index.html`, fill(articleTemplate,{
    SHELF:shelf(a), TITLE:esc(a.title), DESCRIPTION:esc(a.excerpt || a.subtitle || a.title), ID:esc(a.id),DATE:dateHTML(a),CATEGORIES:cats(a),
    SUBTITLE:rendered.subtitle, BODY:rendered.body, TOC:rendered.toc, SOURCE:esc(a.source),
    COVER:a.hasCover?`<figure class="manuscript-cover"><img src="../../${esc(a.cover)}" alt="${esc(a.coverAlt || a.title)}" width="768" height="1024" decoding="async"><figcaption>封面 / ${esc(a.title)}</figcaption></figure>`:''
  }));
}
await write('index.html',fill(await read('templates/home.html'),{WRITINGS:ordered.map(a=>exhibit(a,'./')).join(''),COUNT:String(articles.length).padStart(2,'0')}));
// Only files generated by this script are removed if an article is removed/renamed.
const manifestPath='writings/generated.json';
let previous=[];try{previous=JSON.parse(await read(manifestPath));}catch{}
for(const slug of previous) {
  if(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !seen.has(slug)) await fs.unlink(path.join(root,'writings',slug,'index.html')).catch(()=>{});
}
await write(manifestPath,JSON.stringify(articles.map(a=>a.slug),null,2)+'\n');
console.log(`Generated homepage, archive and ${articles.length} complete articles.`);
warnings.forEach(w=>console.warn(w));
