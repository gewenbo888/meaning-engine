// Keep index.html directly usable. Vercel serves only the generated public files.
import {readFileSync, writeFileSync, mkdirSync, copyFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));

const root = 'https://meaning.psyverse.fun/';
const common = {
  en: {
    url:root, lang:'en', locale:'en_US', name:'Meaning Engine',
    title:'Meaning Engine · Explore life stories and personal values | Psyverse',
    description:'Use five reflection exercises to map memories, explore values and compare three readings of a family story. Entries stay in your browser.',
    sections:['Narrative builder','Value mapping','Pattern detection','Narrative score','After Dinner through three lenses']
  },
  zh: {
    url:root+'zh', lang:'zh-CN', locale:'zh_CN', name:'意义引擎',
    title:'意义引擎 · 人生叙事与个人价值探索 | Meaning Engine · Psyverse',
    description:'用五个练习回看一段经历，辨认个人价值、发现重复模式，了解叙事分数如何计算。从生物学、社会学和哲学重读《晚饭以后》。草稿只在浏览器中暂存。',
    sections:['叙事构建器','价值映射','模式检测','叙事分数','从三个视角读《晚饭以后》']
  }
};
const anchors = ['narrative','values','patterns','score','after-dinner'];
const escapeAttr = str => str.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function head(language) {
  const t=common[language], other=language==='zh'?common.en:common.zh;
  const publisher={'@type':'Organization',name:'Psyverse',url:'https://psyverse.fun/'};
  const graph={'@context':'https://schema.org','@graph':[
    {'@type':'WebSite','@id':root+'#website',url:root,name:'Meaning Engine',alternateName:'意义引擎',inLanguage:['en','zh-CN'],publisher},
    {'@type':'WebPage','@id':t.url+'#page',url:t.url,name:t.title,description:t.description,inLanguage:t.lang,
      isPartOf:{'@id':root+'#website'},mainEntity:{'@id':root+'#app'},image:root+'og.png',
      hasPart:t.sections.map((name,i)=>({'@type':'WebPageElement',name,url:t.url+'#'+anchors[i]}))},
    {'@type':'WebApplication','@id':root+'#app',name:t.name,alternateName:other.name,url:root,
      description:t.description,inLanguage:['en','zh-CN'],applicationCategory:'EducationalApplication',
      operatingSystem:'Web browser',featureList:t.sections,author:{'@type':'Person',name:'Gewenbo'},publisher}
  ]};
  return [
    '<title>'+t.title+'</title>',
    '<meta name="description" content="'+t.description+'">',
    '<meta name="author" content="Gewenbo">',
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta name="theme-color" content="#1a1410">',
    '<link rel="canonical" href="'+t.url+'">',
    '<link rel="alternate" hreflang="en" href="'+root+'">',
    '<link rel="alternate" hreflang="zh-CN" href="'+root+'zh">',
    '<link rel="alternate" hreflang="x-default" href="'+root+'">',
    '<link rel="alternate" type="text/plain" href="/llms.txt" title="Meaning Engine · 意义引擎">',
    ...Object.entries({
      'og:title':t.title,'og:description':t.description,'og:url':t.url,'og:site_name':'Psyverse',
      'og:type':'website','og:locale':t.locale,'og:locale:alternate':other.locale,'og:image':root+'og.png',
      'og:image:width':'1200','og:image:height':'630','og:image:alt':'Meaning Engine · 意义引擎',
      'twitter:card':'summary_large_image','twitter:title':t.title,'twitter:description':t.description,
      'twitter:image':root+'og.png','twitter:image:alt':'Meaning Engine · 意义引擎'
    }).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+escapeAttr(v)+'">'),
    '<script type="application/ld+json">'+JSON.stringify(graph)+'</script>',
    '<script type="application/json" id="languages">'+JSON.stringify(common)+'</script>'
  ].join('\n');
}
const file=readFileSync('index.html','utf8');
const metadata=/<!-- Localized metadata -->[\s\S]*?<!-- End localized metadata -->/;
function localize(html,language) {
  return html.replace(metadata,'<!-- Localized metadata -->\n'+head(language)+'\n<!-- End localized metadata -->');
}
const en=localize(file,'en');
if(process.argv.includes('--sync')) writeFileSync('index.html',en);
else assert.equal(file===en,true,'Run node scripts/build.mjs --sync to refresh English metadata');
const translated = /<([a-z0-9]+)([^<>]*?) data-zh="([^"]*)">([\s\S]*?)<\/\1>/g;
let count=0;
const zh=localize(en,'zh')
  .replace('<html lang="en">','<html lang="zh-CN">')
  .replace('<body>','<body class="zh">')
  .replace('href="/zh" lang="zh-CN" hreflang="zh-CN">中文</a>','href="/" lang="en" hreflang="en">EN</a>')
  .replaceAll('https://sovereignty.psyverse.fun/?lang=en#choice','https://sovereignty.psyverse.fun/?lang=zh#choice')
  .replace(translated,(_,tag,attrs,cn,english)=>{
    count++;
    assert(!english.includes('data-zh='),'Nested translated elements are not supported');
    return '<'+tag+attrs+' data-en="'+escapeAttr(english)+'">'+cn+'</'+tag+'>';
  });
assert.equal(count,(en.match(/ data-zh="/g) || []).length);
assert(count>50 && !zh.includes(' data-zh="'));
const sitemap = readFileSync('sitemap.xml','utf8');
const guide = readFileSync('llms.txt','utf8');
assert(readFileSync('robots.txt','utf8').includes('Sitemap: '+root+'sitemap.xml'));
for(const [lang,page] of Object.entries({en,zh})){
  const {url}=common[lang];
  assert(page.includes('<link rel="canonical" href="'+url+'">'));
  assert(sitemap.includes('<loc>'+url+'</loc>') && guide.includes('('+url+')'));
  assert(page.includes('https://sovereignty.psyverse.fun/?lang='+lang+'#choice'));
  for(const id of [...anchors,'method','privacy'])assert(page.includes('id="'+id+'"'));
  assert(!/<(?:h1|h2)[^>]*>\s*<\/(?:h1|h2)>/.test(page));
}
mkdirSync('dist',{recursive:true});
writeFileSync('dist/index.html',en);
writeFileSync('dist/zh.html',zh);
for(const f of ['og.png','robots.txt','sitemap.xml','llms.txt'])copyFileSync(f,'dist/'+f);
console.log('Two localized pages with '+count+' translated elements, plus images and discovery files.');
