const langs=['ka','en','ru','it'];
const ogLocale={ka:'ka_GE',en:'en_US',ru:'ru_RU',it:'it_IT'};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const xmlEsc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');

export function cleanText(str,max=158){
 const s=String(str??'').replace(/\s+/g,' ').trim();
 if(s.length<=max)return s;
 const cut=s.slice(0,max-1);
 const i=cut.lastIndexOf(' ');
 return (i>80?cut.slice(0,i):cut)+'…';
}

const routeDescriptions={
 ka:{
  '/':'რომის აეროპორტის (FCO, CIA) კერძო ტრანსფერი და ერთდღიანი ტურები იტალიაში ქართულად. პირდაპირი ჯავშანი WhatsApp-ზე, ფიქსირებული ფასი და ქართულენოვანი გიდი.',
  '/tours':'ერთდღიანი ტურები და ექსკურსიები იტალიაში ქართულად — რომი, ვენეცია, ფლორენცია, კომოს ტბა, პოზიტანო, მილანი და პიზა. ინდივიდუალური მარშრუტები გოჩასთან ერთად.',
  '/services/car':'კერძო ტრანსფერი რომის Fiumicino (FCO) და Ciampino (CIA) აეროპორტებიდან და პორტიდან. დახვედრა ტაბლოთი, უფასო ლოდინი რეისზე და სწრაფი ჯავშანი WhatsApp-ში.',
  '/services':'Roma & Transfer-ის სერვისები იტალიაში: აეროპორტის კერძო ტრანსფერები რომში და ერთდღიანი ინდივიდუალური ტურები ქართულად.',
  '/blog':'სამოგზაურო ბლოგი იტალიაზე: პრაქტიკული რჩევები, რომის ფარული ადგილები, ფეხით სასეირნო მარშრუტები და ვენეციის გზამკვლევი ქართულად.',
  '/about':'გაიცანი Roma & Transfer და გოჩა — ქართულენოვანი გიდი და ტრანსფერის ორგანიზატორი რომში. ინდივიდუალური ტურები და კომფორტული მგზავრობა იტალიაში.',
  '/contact':'დაგვიკავშირდი WhatsApp-ზე ან ტელეფონით (+39 327 415 4620) რომის აეროპორტის ტრანსფერისა და იტალიის ერთდღიანი ტურების დასაჯავშნად.',
  '/destinations':'იტალიის საუკეთესო მიმართულებები ერთდღიანი ტურებისთვის: რომი, ვენეცია, ფლორენცია, კომოს ტბა, პოზიტანო, მილანი და პიზა.',
  '/saved':'შენი შენახული იტალიის ტურები და სამოგზაურო სტატიები Roma & Transfer-ზე.'
 },
 en:{
  '/':'Private Rome airport transfers (Fiumicino FCO & Ciampino CIA) and private day trips across Italy with a local host. Fixed pricing and direct WhatsApp booking.',
  '/tours':'Private one-day tours in Italy — Rome, Venice, Florence, Lake Como, Positano, Milan, and Pisa. Tailored itineraries with direct WhatsApp confirmation.',
  '/services/car':'Private airport transfers from Rome Fiumicino (FCO), Ciampino (CIA), and Civitavecchia port. Meet & greet at arrivals, free flight delay wait, direct WhatsApp booking.',
  '/services':'Roma & Transfer services in Italy: private Rome airport transfers and tailored one-day tours across Italy.',
  '/blog':'Italy travel journal: practical walking routes in Rome, Vatican tips, Venice guides, and hidden corners curated by a Rome local.',
  '/about':'Meet Roma & Transfer and Gocha — your local Rome host for private airport transfers and personalized day trips across Italy.',
  '/contact':'Contact Roma & Transfer directly on WhatsApp or phone (+39 327 415 4620) for private Rome airport transfers and Italy day tours.',
  '/destinations':'Top Italian destinations for private day trips: Rome, Venice, Florence, Lake Como, Positano, Milan, and Pisa.',
  '/saved':'Your saved Italy tours and travel stories on Roma & Transfer.'
 },
 ru:{
  '/':'Индивидуальный трансфер из аэропортов Рима (FCO, CIA) и однодневные туры по Италии. Фиксированная цена, встреча с табличкой и быстрая запись в WhatsApp.',
  '/tours':'Однодневные туры и экскурсии по Италии: Рим, Венеция, Флоренция, озеро Комо, Позитано, Милан и Пиза. Индивидуальные маршруты без посредников.',
  '/services/car':'Индивидуальный трансфер из аэропортов Фьюмичино (FCO), Чампино (CIA) и порта Чивитавеккья. Встреча в зале прилета и быстрая бронь через WhatsApp.',
  '/services':'Услуги Roma & Transfer в Италии: индивидуальные трансферы в Риме и однодневные авторские туры.',
  '/blog':'Блог о путешествиях по Италии: маршруты по Риму, советы по Ватикану и Венеции от местного гида.',
  '/about':'О Roma & Transfer и Гоче — ваш местный гид и организатор индивидуальных трансферов и экскурсий по Риму и Италии.',
  '/contact':'Свяжитесь с Roma & Transfer в WhatsApp или по телефону (+39 327 415 4620) для заказа трансфера в Риме и экскурсий.',
  '/destinations':'Лучшие направления Италии для однодневных поездок: Рим, Венеция, Флоренция, Комо, Позитано, Милан и Пиза.',
  '/saved':'Ваши сохраненные туры и статьи на Roma & Transfer.'
 },
 it:{
  '/':'Transfer privati dagli aeroporti di Roma (Fiumicino FCO, Ciampino CIA) e tour giornalieri in Italia. Prezzo fisso e prenotazione diretta su WhatsApp.',
  '/tours':'Tour giornalieri privati in Italia: Roma, Venezia, Firenze, Lago di Como, Positano, Milano e Pisa. Itinerari su misura.',
  '/services/car':'Transfer privato da Roma Fiumicino (FCO), Ciampino (CIA) e porto di Civitavecchia. Accoglienza in aeroporto, attesa gratuita per ritardi e prenotazione su WhatsApp.',
  '/services':'Servizi Roma & Transfer in Italia: transfer aeroportuali privati a Roma e tour giornalieri personalizzati.',
  '/blog':'Diario di viaggio in Italia: itinerari a piedi a Roma, consigli sul Vaticano e guide su Venezia.',
  '/about':'Scopri Roma & Transfer e Gocha — il tuo referente locale a Roma per transfer privati ed escursioni giornaliere in Italia.',
  '/contact':'Contatta Roma & Transfer su WhatsApp o telefono (+39 327 415 4620) per transfer aeroportuali a Roma e tour in Italia.',
  '/destinations':'Le migliori mete italiane per escursioni in giornata: Roma, Venezia, Firenze, Lago di Como, Positano, Milano e Pisa.',
  '/saved':'I tuoi tour e articoli salvati su Roma & Transfer.'
 }
};

export function pageDescription({path,lang,entry,service,data}){
 if(entry)return cleanText(entry.overview||entry.body,158);
 const table=routeDescriptions[lang]||routeDescriptions.ka;
 if(table[path])return table[path];
 if(service?.body)return cleanText(service.body,158);
 return cleanText(data.settings.about.split('\n')[0],158);
}

const langHref=(origin,path,code)=>code==='ka'?origin+path:origin+path+'?lang='+code;

export function seoTags({origin,path,lang,data,entry,service,title,rawTitle,descr,imageUrl,found}){
 const indexable=found&&path!=='/saved';
 const canonical=langHref(origin,path,lang);
 const ogType=path.startsWith('/blog/')?'article':'website';
 const parts=[];
 if(!indexable)parts.push(`<meta name="robots" content="${found?'noindex, follow':'noindex'}">`);
 else{
  parts.push(`<link rel="canonical" href="${esc(canonical)}">`);
  for(const code of langs)parts.push(`<link rel="alternate" hreflang="${code}" href="${esc(langHref(origin,path,code))}">`);
  parts.push(`<link rel="alternate" hreflang="x-default" href="${esc(origin+path)}">`);
 }
 parts.push(
  `<meta property="og:type" content="${ogType}">`,
  `<meta property="og:site_name" content="${esc(data.settings.brand)}">`,
  `<meta property="og:locale" content="${ogLocale[lang]||'ka_GE'}">`,
  `<meta property="og:url" content="${esc(canonical)}">`,
  `<meta property="og:title" content="${title}">`,
  `<meta property="og:description" content="${descr}">`,
  `<meta property="og:image" content="${esc(imageUrl)}">`,
  `<meta name="twitter:card" content="summary_large_image">`,
  `<meta name="twitter:title" content="${title}">`,
  `<meta name="twitter:description" content="${descr}">`,
  `<meta name="twitter:image" content="${esc(imageUrl)}">`
 );

 if(indexable){
  const s=data.settings;
  const orgId=origin+'/#organization';
  const sameAs=[s.facebook,s.instagram,s.tiktok].filter(Boolean);
  const graph=[
   {
    '@type':'TravelAgency',
    '@id':orgId,
    name:s.brand,
    url:origin+'/',
    logo:origin+'/img/favicon.png',
    image:origin+s.cover,
    telephone:s.whatsapp||undefined,
    address:{'@type':'PostalAddress',addressLocality:'Rome',addressCountry:'IT'},
    areaServed:{'@type':'Country',name:'Italy'},
    availableLanguage:['Georgian','English','Russian','Italian'],
    sameAs:sameAs.length?sameAs:undefined
   },
   {
    '@type':'WebSite',
    '@id':origin+'/#website',
    url:origin+'/',
    name:s.brand,
    inLanguage:lang,
    publisher:{'@id':orgId},
    potentialAction:{
     '@type':'SearchAction',
     target:origin+'/tours?group=all&q={search_term_string}',
     'query-input':'required name=search_term_string'
    }
   }
  ];

  if(path!=='/'){
   const crumbs=[{'@type':'ListItem',position:1,name:s.brand,item:langHref(origin,'/',lang)}];
   if(path.startsWith('/tours/')){
    crumbs.push({'@type':'ListItem',position:2,name:'Tours',item:langHref(origin,'/tours',lang)});
    crumbs.push({'@type':'ListItem',position:3,name:entry?.title||'',item:canonical});
   }else if(path.startsWith('/blog/')){
    crumbs.push({'@type':'ListItem',position:2,name:'Blog',item:langHref(origin,'/blog',lang)});
    crumbs.push({'@type':'ListItem',position:3,name:entry?.title||'',item:canonical});
   }else if(path.startsWith('/services/')){
    crumbs.push({'@type':'ListItem',position:2,name:s.servicesHeading,item:langHref(origin,'/services',lang)});
    crumbs.push({'@type':'ListItem',position:3,name:service?.title||'',item:canonical});
   }else{
    crumbs.push({'@type':'ListItem',position:2,name:rawTitle||title.split(' | ')[0],item:canonical});
   }
   graph.push({'@type':'BreadcrumbList',itemListElement:crumbs});
  }

  if(service?.icon==='car'){
   graph.push({
    '@type':'Service',
    name:service.title,
    serviceType:'Airport Transfer',
    description:cleanText(service.body,240),
    provider:{'@id':orgId},
    areaServed:['Roma Fiumicino (FCO)','Roma Ciampino (CIA)','Rome','Civitavecchia'],
    url:canonical
   });
  }

  if(entry&&path.startsWith('/tours/')){
   graph.push({
    '@type':'TouristTrip',
    name:entry.title,
    description:cleanText(entry.overview||entry.body,260),
    image:origin+entry.image,
    provider:{'@id':orgId},
    itinerary:{'@type':'Place',name:[entry.city,entry.region,'Italy'].filter(Boolean).join(', ')},
    url:canonical
   });
  }

  if(entry&&path.startsWith('/blog/')){
   graph.push({
    '@type':'BlogPosting',
    headline:entry.title,
    description:cleanText(entry.body,220),
    image:origin+entry.image,
    inLanguage:lang,
    author:{'@id':orgId},
    publisher:{'@id':orgId},
    mainEntityOfPage:canonical
   });
  }

  if(['/','/services','/about','/contact'].includes(path)&&data.faq?.length){
   graph.push({
    '@type':'FAQPage',
    mainEntity:data.faq.map(q=>({
     '@type':'Question',
     name:q.title,
     acceptedAnswer:{'@type':'Answer',text:cleanText(q.body,500)}
    }))
   });
  }

  const jsonLd=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return {head:parts.join(''),ldJson:`<script type="application/ld+json">${jsonLd}</script>`};
 }

 return {head:parts.join(''),ldJson:''};
}

export function robotsTxt(origin){
 return [
  'User-agent: *',
  'Allow: /',
  'Disallow: /admin',
  'Disallow: /api/',
  '',
  'User-agent: OAI-SearchBot',
  'Allow: /',
  '',
  'User-agent: ChatGPT-User',
  'Allow: /',
  '',
  'User-agent: PerplexityBot',
  'Allow: /',
  '',
  'User-agent: Claude-SearchBot',
  'Allow: /',
  '',
  'User-agent: Google-Extended',
  'Allow: /',
  '',
  'Sitemap: '+origin+'/sitemap.xml',
  ''
 ].join('\n');
}

export function sitemapXml(origin,pub){
 const paths=[
  ['/',1.0,'weekly'],
  ['/services/car',0.95,'weekly'],
  ['/tours',0.95,'weekly'],
  ['/services',0.8,'monthly'],
  ['/destinations',0.8,'weekly'],
  ['/blog',0.8,'weekly'],
  ['/about',0.7,'monthly'],
  ['/contact',0.8,'monthly'],
  ...pub.services.filter(x=>x.id!=='car'&&x.action!=='catalog').map(x=>['/services/'+x.id,0.8,'monthly']),
  ...pub.tours.map(t=>['/tours/'+t.id,0.85,'weekly']),
  ...pub.posts.map(p=>['/blog/'+p.id,0.75,'monthly'])
 ];
 const urls=paths.map(([p,prio,freq])=>{
  const alts=langs.map(code=>`    <xhtml:link rel="alternate" hreflang="${code}" href="${xmlEsc(langHref(origin,p,code))}"/>`).join('\n');
  const xdef=`    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEsc(origin+p)}"/>`;
  return `  <url>\n    <loc>${xmlEsc(origin+p)}</loc>\n${alts}\n${xdef}\n    <changefreq>${freq}</changefreq>\n    <priority>${prio.toFixed(2)}</priority>\n  </url>`;
 }).join('\n');
 return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export function llmsTxt(origin,pub){
 const s=pub.settings;
 const lines=[
  `# ${s.brand}`,
  '',
  '> Private Rome airport transfers (Fiumicino FCO & Ciampino CIA) and tailored one-day tours across Italy with Georgian, English, Russian, and Italian support.',
  '',
  '## Key Facts',
  `- Brand: ${s.brand}`,
  '- Base location: Rome, Italy',
  `- Primary phone / WhatsApp: ${s.whatsapp}`,
  ...(s.whatsapp2?[`- Secondary phone / WhatsApp: ${s.whatsapp2}`]:[]),
  '- Languages: Georgian (ka), English (en), Russian (ru), Italian (it)',
  '- Core services: Private airport transfers (FCO, CIA, Civitavecchia port) and private one-day tours across Italy',
  '',
  '## Primary Pages',
  `- [Home](${origin}/): Overview of transfers and one-day tours in Italy`,
  `- [Rome Airport Transfer](${origin}/services/car): Direct WhatsApp transfer booking for Fiumicino (FCO), Ciampino (CIA), Rome city centre, and Civitavecchia port`,
  `- [One-Day Tours](${origin}/tours): Full catalogue of ${pub.tours.length} private day trips across Italy`,
  `- [Travel Blog](${origin}/blog): Local guides and walking itineraries in Rome and Venice`,
  `- [About](${origin}/about): About Gocha and Roma & Transfer`,
  `- [Contact](${origin}/contact): Direct phone and WhatsApp contact`,
  '',
  '## One-Day Tours',
  ...pub.tours.map(t=>`- [${t.title}](${origin}/tours/${t.id}): ${t.city||t.region||'Italy'} (${t.days} day)`),
  '',
  '## Travel Journal',
  ...pub.posts.map(p=>`- [${p.title}](${origin}/blog/${p.id}): ${p.category}`),
  ''
 ];
 return lines.join('\n');
}
