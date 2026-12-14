
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const paths={
 heart:'M20 5C17 2 13 4 12 6 10 3 6 3 4 5 0 9 4 15 12 21 20 15 24 9 20 5Z',
 menu:'M4 6h16M4 12h16M4 18h16',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 16l6 6',
 filter:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6M12 7v.5',
 home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3Z',compare:'M3 4h7v16H3zM14 4h7v16h-7z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 star:'M12 2l2.8 6.7L22 10l-5.3 5 .9 7L12 18.5 5.7 22l1.5-7-5-5 7-1.3Z',
 up:'M6 18 18 6M6 6h12v12',down:'M2 5l8 9 5-5 7 9m-8 0h8v-8',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 close:'M5 5l14 14M19 5 5 19',sort:'M7 3v18l-4-4M17 21V3l4 4',fit:'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6',
 layers:'M2 8l10-6 10 6-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 building:'M4 21V3h10v18M14 9h6v12M2 21h20M8 7h2M8 11h2M8 15h2',
 bed:'M2 5v15M22 20v-6H2M6 14V9h5v5M11 10h8q3 0 3 4',
 size:'M3 3h18v18H3zM8 16l8-8M8 12v4h4m0-8h4v4',
 lift:'M3 2h18v20H3zM9 17V7l-3 3M15 7v10l3-3',photo:'M3 5h18v15H3zM3 17l5-5 4 4 3-3 6 6M16 9h.1',
 tree:'M12 2 5 11h3l-5 6h18l-5-6h3ZM12 17v5',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
 hide:'M3 3l18 18M10 5q7-2 12 7l-3 4M6 6l-4 6q6 10 14 6M10 10a3 3 0 0 0 4 4',
 share:'M12 16V2l-5 5m5-5 5 5M5 11H3v10h18V11h-2',
};
function icon(k,n=18){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const money=v=>Math.round(v).toLocaleString('es-ES',{useGrouping:'always'})+' €';
const floorLabel=v=>v===0?'Bajo':v===.5?'Entresuelo':v+'ª planta';
const dist=x=>'≈ '+(Math.max(.1,x.km).toFixed(1)).replace('.',',')+' km';
const normalized=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
const link=(url,label,cl='')=>`<a class="${cl}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${icon('up',15)}</a>`;
const btn=(a,t,c='',id='',title='')=>`<button type="button" class="${c}" data-act="${a}" data-id="${id}" ${title?`aria-label="${esc(title)}" title="${esc(title)}"`:''}>${t}</button>`;
const host=url=>new URL(url).hostname.replace(/^www\./,'').split('.')[0];
const meta=CASA_META, modal=$('modal'),mobile=matchMedia('(max-width:760px)');
let current='best',onlyList=false,mobileMap=false,visible=[],filters={},dialogView='',toastTimeout,previousFocus;
function read(key){
 try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))return new Set(a.map(String))}catch{}
 return new Set();
}
const saved=read('casaZgzFavs'),hidden=read('czHidden'),compare=read('czCompare');
function toggle(set,key,id){
 if(set.has(id))set.delete(id);else set.add(id);
 try{localStorage.setItem(key,JSON.stringify([...set]))}catch{notify('El navegador impide guardar los cambios de forma permanente.')}
}
function notify(text){
 const t=$('toast');(modal.open?modal:document.body).append(t);t.textContent=text;t.hidden=false;
 clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.hidden=true,3200);
}
const condition={'Obra nueva':25,'Reforma integral':24,'Seminuevo':23,'Reformado':21,'Reforma parcial':17,'Buen estado':14};
function evaluate(x){
 x.km=geo.distance(x.coords);x.ppm=x.price/x.size;
 x.points={
  'Ubicación':(x.nearby?12:20)+(x.precision==='Zona'?0:Math.max(0,10-Math.round(3*x.km))),
  'Estado':condition[x.state]||0,
  'Precio':Math.max(0,Math.min(10,Math.round((260000-x.price)/11000)))+Math.max(0,Math.min(10,Math.round((4400-x.ppm)/240))),
  'Luz y orientación':x.inside?0:(x.outside?5:0)+(x.light?3:0)+(/Sur|Suroeste|Sureste|Este/i.test(x.orientation||'')?2:0),
  'Distribución':(x.size>=75?6:x.size>=60?5:x.size>=50?3:2)+(x.beds>=2?4:1),
  'Extras':Math.min(5,(x.terrace?2:x.balcony?1:0)+(x.garage?2:0)+(x.storage?1:0)+(x.pool?2:x.community?1:0))
 };
 x.score=Object.values(x.points).reduce((a,b)=>a+b,0);
 x.search=normalized([x.name,x.zone,x.tags,x.promo&&meta.promos[x.promo].name].filter(Boolean).join(' '));
 x.pics=[...(x.previews||[])];x.index=0;
}
const all=CASA_LISTINGS.filter(x=>x.lift===true&&x.price>0&&x.price<=250000);
all.forEach(evaluate);
const byId=id=>all.find(x=>x.id===id);
const tabs={best:['Para ti','star'],reno:['Reformadas','home'],new:['Obra nueva','building'],res:['Residenciales','tree'],recent:['Novedades','time'],drop:['Rebajas','down'],all:['Todas','grid'],pending:['Pendientes','info'],saved:['Favoritos','heart']};
const titles={saved:'Tus favoritos',compare:'Comparar viviendas',hidden:'Viviendas ocultas',pending:'Pendientes de confirmar',new:'Obra nueva',reno:'Viviendas reformadas',drop:'Bajadas de precio',recent:'Últimas incorporaciones',res:'Zonas residenciales'};
const checks={lift:'Ascensor',outside:'Exterior',terrace:'Terraza',garage:'Garaje incluido',pool:'Piscina',storage:'Trastero',direct:'Solo ficha directa',saved:'Favoritos',final:'Hasta 250.000 € con gastos estimados',photo:'Con vista previa',certificate:'Reformada o parcial',priority:'Zona prioritaria'};
const fields={budget:'Precio máximo (€)',size:'Superficie mínima (m²)',beds:'Dormitorios mín.',floor:'Planta mínima',km:'Aconcagua (km máx.)',zone:'Zona',state:'Estado'};
const isReno=x=>x.state.startsWith('Reform');
const noLimit='Sin límite';
function include(x,f=filters){
 if(current==='hidden'&&!hidden.has(x.id))return false;
 if(current==='saved'?!saved.has(x.id):current==='compare'?!compare.has(x.id):current!=='hidden'&&hidden.has(x.id))return false;
 if(!['saved','compare','hidden'].includes(current)&&!!x.pending!==(current==='pending'))return false;
 if(current==='new'&&!x.promo||current==='reno'&&!isReno(x)||current==='res'&&!x.community&&!x.pool||current==='recent'&&!x.added||current==='drop'&&!(x.previous>x.price))return false;
 if(!normalized($('q').value.trim()).split(/\s+/).every(word=>x.search.includes(word)))return false;
 if(f.budget&&x.price>+f.budget||f.size&&x.size<+f.size||f.beds&&x.beds<+f.beds||f.floor&&x.floor<+f.floor||f.km&&x.km>+f.km||f.zone&&x.zone!==f.zone||f.state&&x.state!==f.state)return false;
 return Object.keys(checks).every(k=>!f[k]||({direct:x.verification==='Ficha directa',saved:saved.has(x.id),priority:!x.nearby,final:total(x)<=250000,photo:x.pics.length>0,certificate:isReno(x)}[k]??x[k]));
}
function heart(x){return btn('fav',icon('heart',20),'heart circle'+(saved.has(x.id)?' on':''),x.id,saved.has(x.id)?'Quitar de favoritos':'Guardar en favoritos')}
function media(x){
 const i=x.index,pic=x.pics[i],n=x.pics.length+1;
 const tag=x.pending?'Por confirmar':x.promo&&pic&&!pic.private?'Render de la promoción':x.previous>x.price?'↓ '+money(x.previous-x.price):x.state;
 const source=pic?.url||x.url;
 return `<div class="media" data-ref="${x.id}">
 <button class="slide" data-act="${pic?'zoom':'locate'}" data-id="${x.id}" aria-label="${pic?'Ampliar foto':'Ver zona en el mapa'}">
 <canvas data-point="${JSON.stringify(x.coords)}"></canvas>${pic?`<img loading="lazy" decoding="async" alt="Vista previa de ${esc(x.name)}" src="${esc(pic.src)}">`:''}</button>
 <span class="over ${x.pending?'':x.previous>x.price?'green':x.promo?'blue':''}">${tag}</span>${heart(x)}
 ${n>1?btn('prev',icon('prev'),'circle arrow prev',x.id,'Anterior')+btn('next',icon('next'),'circle arrow next',x.id,pic&&n===2?'Ver plano de zona':'Siguiente')+`<span class="dots">${Array.from({length:Math.min(n,16)},(_,j)=>`<b class="${i===j?'on':''}"></b>`).join('')}</span>`:''}
 ${link(source,icon('photo',14)+(pic?host(source):x.photos?x.photos+' imágenes':'Ver galería'),'gallery')}</div>`;
}
function card(x){
 const extras=[x.previous>x.price?x.state:'',x.outside?'Exterior':x.inside?'Interior':'',x.terrace?'Terraza':x.balcony?'Balcón':'',x.garage?'Garaje':x.garageCost?'Garaje opcional':'',x.pool?'Piscina':x.storage?'Trastero':''].filter(Boolean);
 return `<article class="card" id="p${x.id}" data-key="${x.id}">${media(x)}<div class="content">
 <div class="price"><strong>${money(x.price)}</strong>${btn('score',icon('star',14)+x.score+'/100','score',x.id,'Ver puntuación de '+x.name)}</div>
 ${btn('detail',esc(x.name),'name plain',x.id)}
 <div class="area">${x.zone} · ${dist(x)} de Aconcagua</div>
 <div class="features"><span>${icon('size',16)}${x.size} m²</span><span>${icon('bed',17)}${x.beds} hab.</span><span>${icon('lift',16)}${floorLabel(x.floor)} · Ascensor</span></div>
 <div class="caption">${money(x.ppm)}/m²${extras.length?' · '+extras.join(' · '):''}${x.usable&&x.promo?' · '+String(x.usable).replace('.',',')+' m² útiles':''}</div>
 <div class="foot">${link(x.url,'Anuncio y fotos','btn original')}${btn('detail','Ficha','',x.id)}${btn('locate',icon('pin'),'plain',x.id,'Localizar en el mapa')}${btn('compare',icon('compare'),compare.has(x.id)?'pressed':'',x.id,compare.has(x.id)?'Quitar de comparación':'Comparar')}</div></div></article>`;
}
const canvasWatch=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)geo.mini(e.target)}),{rootMargin:'180px'});
function maps(root=document){root.querySelectorAll('.media canvas').forEach(c=>canvasWatch.observe(c))}
function replaceMedia(x){
 document.querySelectorAll('.media[data-ref="'+x.id+'"]').forEach(m=>{canvasWatch.unobserve(m.querySelector('canvas'));const p=m.parentNode;m.outerHTML=media(x);maps(p)});
}
function slide(x,delta){
 x.index=(x.index+delta+x.pics.length+1)%(x.pics.length+1);replaceMedia(x);
}
function layout(){
 $('layout').className='layout'+(mobile.matches?(mobileMap?' mobileMap':''):onlyList?' listOnly':'');
 $('mode').innerHTML=mobile.matches?(mobileMap?icon('grid')+'Lista':icon('map')+'Mapa'):(onlyList?icon('map')+'Mostrar mapa':icon('grid')+'Solo lista');
}
function watch(){
 return `<div class="block"><h3>Precio pendiente de confirmar</h3>${meta.watch.map(w=>`<p><b>${w.name} · ${w.zone}</b></p><p>${w.info}</p>${link(w.url,'Web de la promotora','btn')}`).join('')}</div>`;
}
function archived(rows){
 return rows.map(a=>`<p><b>${esc(a.name)}</b> · ${esc(a.reason)} ${a.url?link(a.url,'Referencia'):''}</p>`).join('');
}
function render(){
 canvasWatch.disconnect();
 $('title').textContent=titles[current]||'Pisos en Zaragoza';
 $('nav').innerHTML=[['home','Explorar','home'],['saved','Favoritos','heart',saved.size],['compare','Comparar','compare',compare.size]].map(([k,t,i,n])=>btn(k==='compare'?'comparePage':k,icon(i)+`<span class="navtext">${t}</span>`+(n?`<span class="badge">${n}</span>`:''),current===k||k==='home'&&tabs[current]&&current!=='saved'?'on':'','',t)).join('');
 $('tabs').innerHTML=Object.entries(tabs).map(([k,[t,i]])=>btn('tab',icon(i,16)+t,current===k?'on':'',k)).join('');
 const fs=Object.entries(filters);
 $('counter').textContent=fs.length||'';
 $('active').innerHTML=fs.map(([k,v])=>btn('remove',(checks[k]||(['zone','state'].includes(k)?esc(v):fields[k]+' '+esc(v)))+icon('close',13),'',k)).join('')+(fs.length?btn('reset','Limpiar','plain'):'');
 const order=$('sort').value;
 const value=x=>({price:x.price,size:-x.size,added:-Number(x.added),ppm:x.ppm,km:x.km,condition:-x.points.Estado,score:-x.score})[order];
 visible=all.filter(x=>include(x)).sort((a,b)=>value(a)-value(b)||b.score-a.score||b.points.Estado-a.points.Estado||a.price-b.price);
 all.forEach(x=>x.saved=saved.has(x.id));
 const rows=[],grouped=new Map();
 for(const x of visible){
   if(current==='best'&&x.promo){
     if(grouped.has(x.promo)){grouped.get(x.promo).push(x);continue}
     grouped.set(x.promo,[x]);
   }
   rows.push(x);
 }
 $('count').innerHTML=visible.length+(visible.length===1?' vivienda':' viviendas')+'<small>Hasta '+money(filters.budget||250000)+' · Ascensor</small>';
 const notes={pending:'Fuera de la selección principal. Revisa en cada ficha qué dato falta por confirmar.',hidden:'Estas viviendas están ocultas en las búsquedas. Abre la ficha para recuperarlas.',new:'Precio anunciado antes de impuestos. Consulta el total estimado y la entrega en cada ficha.',recent:'Altas en este catálogo desde la versión anterior. La fecha de publicación del anuncio puede ser anterior.',compare:'Compara los precios totales, los extras y los puntos débiles. Usa el botón de las dos columnas para quitar una vivienda.'};
 $('notice').innerHTML=notes[current]?`<p class="note">${notes[current]}</p>`:'';
 $('cards').innerHTML=rows.map(x=>{
  let out=card(x);const g=grouped.get(x.promo);
  if(g?.length>1)out=out.replace('<div class="foot">',btn('units',g.length+' viviendas en la promoción '+icon('next',14),'plain link',x.promo)+'<div class="foot">');
  if(current==='compare')out=out.replace('<div class="foot">',`<div class="caption"><b>Con gastos estimados ${money(total(x))}</b><p>${x.pro}</p><p>${x.con}</p></div><div class="foot">`);
  return out;
 }).join('')||`<div class="empty"><h3>${current==='saved'?'Sin favoritos visibles':current==='compare'?'Nada que comparar':'Sin resultados'}</h3><p>${current==='saved'?'Guarda un piso con el corazón de su tarjeta.':current==='compare'?'Pulsa el icono de dos columnas en las tarjetas.':'Prueba otra zona o quita algún filtro.'}</p>${btn('home','Ver la selección','primary')}</div>`;
 const oldFav=meta.archive.filter(a=>saved.has(a.id));
 $('after').innerHTML=(current==='new'?watch():'')+(current==='saved'&&oldFav.length?`<div class="block"><b>Favoritos anteriores fuera de selección</b>${archived(oldFav)}</div>`:'')+`<p class="small">Revisión del 14/12/2026 · La disponibilidad debe confirmarse con el anunciante.</p>`;
 layout();maps();geo.set(visible);
}

function show(title,html,view=''){
 if($('toast'))document.body.append($('toast'));
 if(!modal.open)previousFocus=document.activeElement;
 dialogView=view;modal.className=view==='zoom'?'full':'';
 modal.innerHTML=`<div class="dlghead"><h2 id="modalTitle">${title}</h2>${btn('close',icon('close',21),'circle','','Cerrar')}</div><div class="inner">${html}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;maps(modal);
}
function close(){
 modal.close();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
}
function yes(a){return a===true?'Sí':a===false?'No':'Sin confirmar'}
function facts(values){return '<div class="facts">'+Object.entries(values).map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')+'</div>'}
function detail(x,score=false){
 const project=meta.promos[x.promo],id=x.id;
 const max=[30,25,20,10,10,5];
 show(esc(x.name),`${media(x)}
 <div class="price"><strong>${money(x.price)}</strong><span>${money(x.ppm)}/m²</span></div>
 <div class="actions">${link(x.url,'Anuncio y fotos','btn primary')}${btn('locate',icon('pin')+'Mapa','',id)}${btn('compare',icon('compare')+(compare.has(id)?'Quitar de comparación':'Comparar'),'',id)}${btn('share',icon('share')+'Compartir','',id)}</div>
 ${x.pending?`<p class="warn">${x.pending}</p>`:''}
 <p><b>${x.zone}</b> · ${x.nearby?'Alternativa cercana':'Zona prioritaria'} · ${x.precision} aproximada · ${dist(x)} en línea recta a Aconcagua.</p>
 <div class="block"><p><b>A favor</b> · ${x.pro}</p><p><b>A revisar</b> · ${x.con}</p></div>
 ${facts({'Estado':x.state,'Superficie anunciada':x.size+' m²'+(x.usable?' · '+String(x.usable).replace('.',',')+' útiles':''),'Dormitorios':x.beds,'Planta':floorLabel(x.floor),'Ascensor':yes(x.lift),'Exterior':x.inside?'Interior':yes(x.outside),'Orientación':x.orientation||'Sin confirmar','Terraza':yes(x.terrace),'Balcón':yes(x.balcony),'Garaje':x.garageCost?'Opcional + '+money(x.garageCost):x.garage?'Incluido':yes(x.garage),'Trastero':yes(x.storage),'Piscina':yes(x.pool)})}
 ${project?`<div class="block"><h3>${project.name}</h3><p>${project.agency} · Entrega prevista <b>${project.delivery}</b></p><p>${project.info}</p><p>Material comercial sobre plano. Los renders y planos no acreditan el acabado final.</p><div class="actions">${link(project.url,x.promo==='me'?'Planos de Bilkio':'Promoción','btn')}${btn('units','Ver tipologías','',x.promo)}</div></div>`:''}
 ${x.previous?`<p class="down">Precio anterior ${money(x.previous)} · Bajada de ${money(x.previous-x.price)}. Fecha de cambio sin confirmar.</p>`:''}
 <div class="block"><div class="row"><b>Total estimado ${money(total(x))}</b>${btn('calc','Gastos e hipoteca','',id)}</div><p class="small">${x.promo?'IVA 10 % + AJD 1,5 %':'ITP 8 %'} y 2.000 € de gastos orientativos. Sin extras opcionales ni bonificaciones.</p></div>
 <details ${score?'open':''} id="scores"><summary>Encaje estimado · ${x.score}/100</summary>
 ${Object.entries(x.points).map(([k,v],i)=>`<p class="row">${k} <meter value="${v}" max="${max[i]}"></meter><b>${v}/${max[i]}</b></p>`).join('')}
 <p class="small">Zona principal 20, cercana 12. Hasta 10 más por distancia de calle o dirección (se restan 3 por km redondeados). Estado de 14 por buen estado a 25 por obra nueva. El precio suma hasta 10 por margen y 10 por €/m². Exterior 5, luz anunciada 3 y orientación este o sur 2. Interior 0. Tamaño de 2 a 6 y dormitorios de 1 a 4. Terraza y garaje suman 2 cada uno. Balcón sin terraza, trastero y zonas comunes suman 1 cada uno, piscina 2 en lugar de 1. Los datos desconocidos no puntúan.</p></details>
 <p class="small">${host(x.url)} · ${x.verification} · Revisión del 14/12/2026. ${x.photos?x.photos+' imágenes anunciadas. ':''}${x.imageNotice?'El texto del portal contiene una etiqueta de edición con IA. Confirma su aplicación a cada imagen. ':''}La luz y la reforma proceden del anuncio. Visita y disponibilidad sin confirmar.</p>
 <div class="actions">${x.video?link(x.video,'Vídeo de la agencia','btn'):''}${(x.previews||[]).filter(p=>p.url!==x.url).map(p=>link(p.url,'Contrastar en '+host(p.url),'btn')).join('')}${btn('hide',icon('hide')+(hidden.has(id)?'Restaurar':'Ocultar'),'',id)}</div>
 <details><summary>Fotos personales de la visita</summary><p>Añade fotos tuyas para verlas en el carrusel de esta vivienda. Se guardan en este navegador.</p><input type="file" id="private" aria-label="Añadir fotos de la visita" accept="image/jpeg,image/png,image/webp" multiple style="max-width:100%">${x.pics.some(p=>p.private)?btn('clearPics','Quitar mis fotos','',id):''}</details>`,id);
 if(score)$('scores').scrollIntoView({block:'center'});
 $('private').onchange=async e=>{
  const files=[...e.target.files].filter(f=>['image/jpeg','image/webp','image/png'].includes(f.type));
  if(!files.length)return;
  try{const before=await personal(id);await personal(id,before.concat(files));await refreshPics(x);x.index=x.pics.length-files.length;render();detail(x)}
  catch{notify('No se han podido guardar las imágenes en este navegador.')}
 };
}
function personal(id,files){
 return new Promise((ok,fail)=>{
   const open=indexedDB.open('CasaZaragoza',1);
   open.onupgradeneeded=()=>open.result.createObjectStore('photos');
   open.onerror=()=>fail(open.error);
   open.onsuccess=()=>{
     const db=open.result,t=db.transaction('photos',files?'readwrite':'readonly'),s=t.objectStore('photos');
     const r=files?s.put(files,id):s.get(id);
     t.oncomplete=()=>{ok(r.result||[]);db.close()};t.onabort=()=>{fail(t.error);db.close()};
   };
 });
}
async function refreshPics(x){
 const list=await personal(x.id);
 x.pics.filter(p=>p.private).forEach(p=>URL.revokeObjectURL(p.src));
 x.pics=[...(x.previews||[]),...list.map(f=>({private:true,src:URL.createObjectURL(f)}))];x.index=0;
}
function total(x){return x.price*(x.promo?1.115:1.08)+2000}
function calc(x){
 show('Gastos e hipoteca',`<h3>${x.name} · ${money(x.price)}</h3>
 <div class="fieldset">${[['cash','Ahorro aportado (€)',Math.round(.3*x.price)],['rate','Interés anual (%)',3],['years','Plazo (años)',30],['other','Otros gastos (€)',2000],['tax',x.promo?'IVA (%)':'ITP (%)',x.promo?10:8],...(x.promo?[['ajd','AJD (%)',1.5]]:[])].map(([key,l,v])=>`<label>${l}<input id="${key}" type="number" step="any" min="0" value="${v}"></label>`).join('')}</div>
 ${x.garageCost?`<label style="display:block"><input id="opt" type="checkbox"> Sumar garaje opcional de ${money(x.garageCost)}</label>`:''}
 <div id="amounts" class="block" aria-live="polite"></div>
 <p class="small">Simulación con tipo fijo y cuotas mensuales constantes. El ahorro cubre primero los gastos. No implica concesión de financiación. Se toma el precio como base orientativa. Comprueba valor de referencia, tipos reducidos, honorarios y tributación del garaje. Los otros gastos son un supuesto editable para notaría, registro y gestiones.</p>
 <div class="actions">${link('https://www.aragon.es/administracion-tributaria-de-aragon/gestiones-habituales/compraventa-de-inmuebles','Gobierno de Aragón','btn')}${link('https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-inmobiliarias/compro-vivienda-tengo-que-pagar-itp.html','AEAT','btn')}${btn('detail','Volver a la ficha','',x.id)}</div>`);
 const update=()=>{
   const v=k=>Number($(k)?.value||0),n=v('years')*12,i=v('rate')/1200;
   if(n<12||n>600||n%12||[...modal.querySelectorAll('input[type=number]')].some(e=>e.value===''||e.valueAsNumber<0||!Number.isFinite(e.valueAsNumber))){$('amounts').textContent='Escribe valores positivos o cero y un plazo entero entre 1 y 50 años.';return}
   const price=x.price+($('opt')?.checked?x.garageCost:0),tax=price*v('tax')/100,ajd=price*v('ajd')/100;
   const sum=price+tax+ajd+v('other'),loan=Math.max(0,sum-v('cash')),monthly=i?loan*i/(1-(1+i)**(-n)):loan/n;
   $('amounts').innerHTML=facts({'Base':money(price),[x.promo?'IVA':'ITP']:money(tax),...(x.promo?{'Con IVA':money(price+tax),'AJD':money(ajd)}:{}),'Total estimado':money(sum),'Préstamo necesario':money(loan),'Cuota mensual':money(monthly),'Intereses totales':money(monthly*n-loan)})+(loan>price?'<p class="warn">El préstamo superaría el precio de compra.</p>':'');
 };
 modal.querySelectorAll('input').forEach(e=>e.oninput=update);update();
}
function filter(){
 const select=(k,options)=>`<select name="${k}"><option value="">Todos</option>${options.map(o=>`<option ${filters[k]===o?'selected':''}>${o}</option>`).join('')}</select>`;
 show('Filtrar viviendas',`<form id="form"><div class="fieldset">${Object.entries(fields).map(([k,l])=>`<label>${l}${k==='state'?select(k,[...Object.keys(condition),'Estado por confirmar']):k==='zone'?select(k,[...new Set(all.map(x=>x.zone))].sort()):`<input type="number" min="0" ${k==='budget'?'max="250000"':''} name="${k}" step="${k==='km'?.1:1}" placeholder="${k==='budget'?'250000':noLimit}" value="${filters[k]||''}">`}</label>`).join('')}</div>
 <div class="checks">${Object.entries(checks).map(([k,l])=>`<label><input type="checkbox" name="${k}" ${filters[k]||k==='lift'?'checked':''} ${k==='lift'?'disabled':''}>${l}</label>`).join('')}</div>
 <p class="small">El precio de compra y el ascensor son obligatorios. «Solo ficha directa» requiere que la página individual haya respondido en esta revisión. Las demás proceden del índice de búsqueda.</p>
 <div class="row sticky">${btn('reset','Limpiar')}<button id="apply" class="primary">Aplicar</button></div></form>`);
 const f=$('form'),values=()=>Object.fromEntries([...new FormData(f)].filter(([k,v])=>v&&v!=='0'));
 f.oninput=()=>{$('apply').textContent='Ver resultados ('+all.filter(x=>include(x,values())).length+')'};f.oninput();
 f.onsubmit=e=>{e.preventDefault();filters=values();close();render()};
}
function about(){
 show('Fuentes y criterios',`<p>Revisión del 14 de diciembre de 2026. La selección exige ascensor anunciado y precio de hasta 250.000 € antes de impuestos. La disponibilidad, la seguridad, el ruido y las horas de sol se deben comprobar en persona.</p>
 <div class="block"><b>Cómo leer las fichas</b><p>Ficha directa indica que se abrió una página individual con los datos del piso. Índice reciente indica una versión recuperada por un buscador durante las últimas semanas. Ninguna de las dos equivale a confirmación del vendedor.</p><p>En «Para ti» se agrupan tipologías de la misma promoción. «Todas» las desglosa. La puntuación y los gastos aparecen explicados en cada ficha.</p></div>
 <p>Las vistas previas enlazan a las fichas de origen. Cuando no hay imagen disponible se muestra el callejero. Consulta siempre la galería del portal para ver el resto de fotos, planos y renders. La edición con IA no se puede descartar a partir de una miniatura.</p>
 <p>Las distancias son en línea recta hasta una referencia central de la calle Aconcagua. Cada marcador puede agrupar pisos y desplazarse para evitar solapamientos. Se indica si la referencia es de dirección, calle o zona.</p>
 <div class="actions">${link('https://www.zaragoza.es/web/espacio-de-datos/servicio/catalogo/22','Callejero del Ayuntamiento','btn')}${link('https://www.openstreetmap.org/copyright','OpenStreetMap','btn')}</div>
 <p>Los favoritos, fotos personales, descartes y comparaciones se guardan en este navegador. La exportación recoge los resultados filtrados.</p>
 <details><summary>${meta.archive.length} fichas anteriores fuera del catálogo</summary>${archived(meta.archive)}</details>`);
}
function exportCSV(){
 const cols={name:'Vivienda',zone:'Zona',price:'Precio',size:'m² anunciados',usable:'m² útiles',ppm:'€/m²',beds:'Dormitorios',floor:'Planta',state:'Estado',lift:'Ascensor',outside:'Exterior',terrace:'Terraza',garage:'Garaje',garageCost:'Garaje opcional',storage:'Trastero',pool:'Piscina',km:'Km a Aconcagua',precision:'Ubicación',score:'Encaje',previous:'Precio anterior',saved:'Favorito',review:'Revisión',verification:'Fuente',pro:'A favor',con:'A revisar',pending:'Pendiente',url:'Anuncio'};
 const rows=[Object.values(cols),...visible.map(x=>Object.keys(cols).map(k=>k==='ppm'?Math.round(x.ppm):k==='km'?x.km.toFixed(2).replace('.',','):typeof x[k]==='boolean'?yes(x[k]):x[k]))];
 const a=document.createElement('a');a.download='casa-zaragoza.csv';
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}

function changeTab(next,reset=false){
 current=next;if(reset){filters={};$('q').value='';$('sort').value='score'}
 if(modal.open)close();
 mobileMap=false;render();window.scrollTo(0,0);
}
function shared(){
 const x=byId(location.hash.slice(2));
 if(location.hash.startsWith('#p')&&x)detail(x);
 if(location.hash==='#nueva')changeTab('new');
 if(location.hash==='#mapa'){mobileMap=true;onlyList=false;layout();geo.fit();$('mapPane').scrollIntoView()}
}
let originTouch;
document.addEventListener('touchstart',e=>{
 const media=e.target.closest('.media');originTouch=media?[e.touches[0].clientX,e.touches[0].clientY,media.dataset.ref]:null;
},{passive:true});
document.addEventListener('touchend',e=>{
 if(!originTouch)return;
 const [x,y,id]=originTouch,dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy))slide(byId(id),dx>0?-1:1);
 originTouch=null;
},{passive:true});
document.addEventListener('error',e=>{
 if(e.target.tagName!=='IMG')return;
 const m=e.target.closest('.media');
 if(!m){if(e.target.closest('#popup'))e.target.remove();return}
 const a=byId(m.dataset.ref);
 a.pics=a.pics.filter(p=>p.src!==e.target.getAttribute('src'));a.index=0;replaceMedia(a);
},true);
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,id}=b.dataset,x=byId(id);
 switch(act){
 case 'close':if(dialogView==='zoom'&&modal.dataset.back)detail(byId(modal.dataset.back));else close();break;
 case 'home':changeTab('best',true);break;
 case 'tab':changeTab(id,id==='saved');break;
 case 'saved':case 'hidden':changeTab(act,true);break;
 case 'comparePage':changeTab('compare',true);break;
 case 'filter':filter();break;
 case 'reset':if(modal.open)close();filters={};$('q').value='';render();break;
 case 'remove':delete filters[id];render();break;
 case 'mode':if(mobile.matches)mobileMap=!mobileMap;else onlyList=!onlyList;layout();geo.fit();break;
 case 'fav':
 case 'compare':{
   const fav=act==='fav';
   toggle(fav?saved:compare,fav?'casaZgzFavs':'czCompare',id);
   if(modal.open&&dialogView===id)detail(x);
   else if(modal.open)replaceMedia(x);
   render();
   if(!fav)notify(compare.has(id)?'Añadida al comparador':'Quitada del comparador');
   break;
 }
 case 'hide':toggle(hidden,'czHidden',id);close();render();notify(hidden.has(id)?'Oculta. Puedes recuperarla desde el menú.':'Vivienda restaurada');break;
 case 'zoom':modal.dataset.back=modal.open&&dialogView===id?id:'';show(x.name,media(x),'zoom');break;
 case 'next':case 'prev':slide(x,act==='next'?1:-1);break;
 case 'detail':case 'score':detail(x,act==='score');break;
 case 'units':{
   const p=meta.promos[id],units=all.filter(a=>a.promo===id&&!hidden.has(a.id)).sort((a,b)=>a.price-b.price);
   show(p.name,`<p>${p.agency} · ${p.delivery}</p><p>${p.info}</p><p class="small">Todas las referencias de esta promoción en el catálogo, sin aplicar filtros.</p>`+units.map(a=>btn('detail',`${money(a.price)} · ${a.size} m²${a.usable?' · '+String(a.usable).replace('.',',')+' útiles':''} · ${floorLabel(a.floor)} ${icon('next')}`,'poprow',a.id)).join('')+link(p.url,'Promoción','btn'));break;
 }
 case 'locate':
   if(modal.open)close();
   if(!visible.includes(x))changeTab(hidden.has(x.id)?'hidden':x.pending?'pending':'all',true);
   onlyList=false;mobileMap=true;layout();geo.set(visible);geo.focus(x);
   $('mapPane').scrollIntoView({block:'nearest'});break;
 case 'plus':geo.zoom(1);break;
 case 'minus':geo.zoom(-1);break;
 case 'fit':geo.fit();break;
 case 'districts':geo.toggle();break;
 case 'share':{
   const url=location.href.split('#')[0]+'#p'+id;
   try{if(navigator.share)await navigator.share({title:x.name,url});else{await navigator.clipboard.writeText(url);notify('Enlace copiado')}}catch(err){if(err.name!=='AbortError')window.prompt('Copia este enlace',url)}
   break;
 }
 case 'clearPics':
   if(confirm('¿Quitar las fotos personales de esta vivienda del navegador?')){
     await personal(id,[]);await refreshPics(x);render();detail(x);
   }
   break;
 case 'calc':calc(x);break;
 case 'export':exportCSV();break;
 case 'more':show('Opciones',`<div class="menu">${btn('hidden',icon('hide')+'Ocultas · '+hidden.size)}${btn('export','Exportar resultados a CSV')}${btn('about',icon('info')+'Fuentes y criterios')}${btn('tab','Todas las viviendas','','all')}${btn('tab','Pendientes de confirmar','','pending')}</div>`);break;
 case 'about':about();break;
 }
});
$('cards').addEventListener('mouseover',e=>geo.highlight(e.target.closest('.card')?.dataset.key||''));
$('cards').addEventListener('mouseleave',()=>geo.highlight(''));
$('q').oninput=render;$('sort').onchange=render;
mobile.addEventListener('change',()=>{layout();geo.fit()});
modal.addEventListener('click',e=>{if(e.target===modal&&!modal.classList.contains('full'))close()});
modal.addEventListener('keydown',e=>{
 if(dialogView==='zoom'&&['ArrowLeft','ArrowRight'].includes(e.key))slide(byId(modal.querySelector('.media').dataset.ref),e.key==='ArrowRight'?1:-1);
});
window.addEventListener('hashchange',shared);
render();shared();
if('indexedDB' in window)Promise.all(all.map(refreshPics)).then(()=>{if(all.some(x=>x.pics.some(p=>p.private))){render();maps(modal)}}).catch(()=>{});
