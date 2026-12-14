// Proyección Web Mercator. La cartografía municipal también funciona sin teselas externas.
const geo = (() => {
  const origin=CASA_META.origin, pi=Math.PI;
  const project=([lat,lon],z)=>[(lon/360+.5)*256*2**z,(1-Math.asinh(Math.tan(lat*pi/180))/pi)*128*2**z];
  const unproject=([x,y],z)=>[Math.atan(Math.sinh(pi*(1-y/(128*2**z))))*180/pi,x/(256*2**z)*360-180];
  const distance=([lat,lon])=>Math.hypot((lat-origin[0])*111.195,(lon-origin[1])*83.1);
  const roads=(window.STREETS||[]).map(line=>{
    const path=new Path2D();
    for(let i=1;i<line.length;i+=2){
      const xy=project([41.618+line[i+1]/50000,line[i]/50000-.95],16);
      path[i===1?'moveTo':'lineTo'](...xy);
    }
    return [path,line[0]];
  });
  const paths=[new Path2D(),new Path2D()];
  roads.forEach(([p,k])=>paths[k].addPath(p));
  const places=[
    ['La Bombarda',41.65608,-.91862],['Los Enlaces',41.64886,-.91594],['La Bozada',41.64375,-.9107],
    ['Parque Roma',41.65113,-.89742],['Universidad',41.63929,-.89615],['Valdefierro',41.6373,-.93317],
    ['Castillo Palomar',41.65528,-.9129,1],['Sedetania',41.654,-.91831,1],
    ['Parque Delicias',41.64691,-.91166,1],['Parque Grande',41.63272,-.89409,1]
  ];
  function draw(canvas,center,z,mini){
    if(!canvas.clientWidth)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=w*ratio;canvas.height=h*ratio;
    const c=canvas.getContext('2d'),[x,y]=project(center,16),k=2**(z-16);
    c.scale(ratio,ratio);
    c.fillStyle=mini?'#e4e9f2':'#e6ebe9';c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,h/2);c.scale(k,k);c.translate(-x,-y);
    c.lineJoin=c.lineCap='round';
    paths.forEach((path,i)=>{
      c.strokeStyle=i?(mini?'#fafcff':'#fffbec'):'#ffffff';
      c.lineWidth=(i?13:5)/Math.sqrt(k);c.stroke(path);
    });
    c.restore();
    if(mini){
      c.translate(w/2,h/2-9);
      c.fillStyle='#254edb21';c.beginPath();c.arc(0,6,43,0,2*pi);c.fill();
      c.fillStyle='#254edb';c.beginPath();c.arc(0,-6,16,pi*.76,pi*2.24);c.lineTo(0,20);c.fill();
      c.fillStyle='white';c.beginPath();c.arc(0,-6,6,0,2*pi);c.fill();
      c.font='600 12px system-ui';c.textAlign='center';c.fillStyle='#233865';c.fillText('Zona aproximada',0,45);
    }
  }
  const el=document.getElementById('map'), tiles=document.getElementById('tiles'), marks=document.getElementById('markers'),pop=document.getElementById('popup');
  let z=14,center=origin,items=[],showAreas=true,groups=[],active='',pending=0;
  let cache=new Map(),moving=false,paintTimer;
  function fit(){
    const coords=[origin,...items.map(x=>x.coords)];
    if(!el.clientWidth)return;
    for(z=16;z>=11;z--){
      const points=coords.map(c=>project(c,z)),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
      center=unproject([(l+r)/2,(t+b)/2],z);
      if(r-l<=el.clientWidth-30&&b-t<=el.clientHeight-172)break;
    }
    hide();paint();
  }
  function background(w,h,left,top){
    draw(document.getElementById('base'),center,z,false);
    const visible=new Set();
    for(let x=Math.floor(left/256);x<=Math.floor((left+w)/256);x++)
    for(let y=Math.floor(top/256);y<=Math.floor((top+h)/256);y++){
      const key=z+'/'+x+'/'+y;
      visible.add(key);
      let img=cache.get(key);
      if(!img){
        if(moving)continue;
        img=new Image();img.alt='';img.draggable=false;
        img.onload=()=>{img.style.opacity=1;status()};
        img.onerror=()=>{img.dataset.failed='1';status()};
        img.src='https://tile.openstreetmap.org/'+key+'.png';
        cache.set(key,img);
      }
      img.style.left=Math.round(x*256-left)+'px';img.style.top=Math.round(y*256-top)+'px';
      if(!img.parentNode)tiles.append(img);
    }
    cache.forEach((img,key)=>{if(!visible.has(key)){img.remove();if(cache.size>70)cache.delete(key)}});
    status();
  }
  function status(){document.getElementById('tileState').textContent=tiles.querySelector('[data-failed]')?'Callejero local · ':''}
  function paint(){
    const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
    const [x,y]=project(center,z),left=x-w/2,top=y-h/2;
    const pixel=c=>{const [a,b]=project(c,z);return [a-left,b-top]};
    background(w,h,left,top);
    const at=(x,y)=>'style="left:'+x+'px;top:'+y+'px"';
    let html='',leaders='';
    const [ox,oy]=pixel(origin);
    groups=[];
    for(const a of items){
      const [px,py]=pixel(a.coords);
      if(px<0||py<0||px>w||py>h)continue;
      let g=groups.find(g=>Math.abs(g.x-px)<90&&Math.abs(g.y-py)<36);
      if(!g){g={x:px,y:py,rows:[]};groups.push(g)}else{g.x+=(px-g.x)/(g.rows.length+1);g.y+=(py-g.y)/(g.rows.length+1)}
      g.rows.push(a);
    }
    const used=[];
    groups.forEach((g,i)=>{
      const rows=g.rows,n=rows.length,p=Math.min(...rows.map(x=>x.price));
      let px=Math.max(55,Math.min(w-55,g.x)),py=Math.max(22,Math.min(h-40,g.y));
      if(px>w-110&&py<165)px=w-116;
      if(px<145&&py<70)py=80;
      const x0=px,y0=py;
      const candidates=[[0,0],[0,-39],[0,39],[-106,0],[106,0],[0,-78],[0,78],[-106,-39],[106,-39],[-106,39],[106,39],[0,-117],[0,117],[-106,78],[106,78],[-106,-78],[106,-78]];
      for(const [dx,dy] of candidates){
        px=x0+dx;py=y0+dy;
        if(px<54||px>w-54||py<22||py>h-36||px>w-104&&py<165||px<145&&py<70)continue;
        if(!(Math.abs(ox-px)<107&&Math.abs(oy-py)<36)&&!used.some(([a,b])=>Math.abs(a-px)<104&&Math.abs(b-py)<36))break;
        px=x0;py=y0;
      }
      if(px<54||px>w-54||py<22||py>h-36){px=x0;py=y0}
      if(Math.hypot(px-g.x,py-g.y)>14)leaders+='<line x1="'+g.x+'" y1="'+g.y+'" x2="'+px+'" y2="'+py+'" stroke="#314e98" stroke-width="1.5"/><circle cx="'+g.x+'" cy="'+g.y+'" r="4" fill="#254edb" stroke="white"/>';
      used.push([px,py]);
      const ids=rows.map(x=>x.id).join(' ');
      html+='<button class="pin'+(rows.some(x=>x.saved)?' saved':'')+'" data-group="'+i+'" data-ids="'+ids+'" '+at(px,py)+' aria-label="'+n+' viviendas desde '+p+' euros">'+(n>1?'desde ':'')+Number((p/1000).toFixed(1)).toLocaleString('es-ES')+'k €'+(n>1?'<em>'+n+'</em>':'')+'</button>';
    });
    if(showAreas)for(const [name,lat,lon,park] of places){
      const [px,py]=pixel([lat,lon]);
      if(used.some(([a,b])=>Math.abs(a-px)<95&&Math.abs(b-py)<26)||Math.abs(ox-px)<100&&Math.abs(oy-py)<29)continue;
      html+='<span class="district '+(park?'park':'')+'" '+at(px,py)+'>'+name+'</span>';used.push([px,py]);
    }
    marks.innerHTML='<svg class="leaders" width="100%" height="100%">'+leaders+'</svg>'+html+'<span class="reference" '+at(ox,oy)+'>Aconcagua</span>';
    highlight(active);
  }
  function hide(){pop.hidden=true;pop.innerHTML=''}
  function show(rows){
    pop.innerHTML='<div class="row"><b>'+rows.length+' '+(rows.length===1?'vivienda':'viviendas')+'</b>'+(rows.length>1&&z<18?'<button class="plain link" id="closer">Acercar</button>':'')+'<button class="circle" id="hidepop" aria-label="Cerrar mapa de detalle">×</button></div>'+rows.map(a=>'<button class="poprow" data-act="detail" data-id="'+a.id+'">'+(a.pics.length?'<img alt="" src="'+a.pics[0].src+'">':'')+'<span>'+a.name+'<b>'+money(a.price)+' · '+floorLabel(a.floor)+'</b><small>'+a.size+' m² · '+a.beds+' hab. · '+dist(a)+'</small></span></button>').join('');
    pop.hidden=false;pop.scrollTop=0;
    document.getElementById('hidepop').onclick=hide;
    const closer=document.getElementById('closer');
    if(closer)closer.onclick=()=>{center=rows[0].coords;zoom(1)};
  }
  marks.addEventListener('click',e=>{const b=e.target.closest('.pin');if(b){show(groups[b.dataset.group].rows)}});
  function highlight(id){active=id;marks.querySelectorAll('.pin').forEach(b=>b.classList.toggle('hot',b.dataset.ids.split(' ').includes(id)))}
  function zoom(d){z=Math.max(12,Math.min(18,z+d));hide();paint()}
  function schedule(){if(!pending)pending=requestAnimationFrame(()=>{pending=0;paint()})}
  const touch=new Map();let start=null,pinch=0;
  el.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,a,#popup'))return;
    el.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY]);start=[e.clientX,e.clientY,...project(center,z)];pinch=0;
  });
  el.addEventListener('pointermove',e=>{
    if(!touch.has(e.pointerId)||!start)return;
    touch.set(e.pointerId,[e.clientX,e.clientY]);moving=true;
    if(touch.size>1){
      let [a,b]=[...touch.values()],length=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(!pinch)pinch=length;
      if(length>pinch*1.45||length<pinch*.69){zoom(length>pinch?1:-1);pinch=length}
    }else{
      const [a,b,x,y]=start;
      center=unproject([x+a-e.clientX,y+b-e.clientY],z);
      center=[Math.max(41.60,Math.min(41.69,center[0])),Math.max(-.98,Math.min(-.84,center[1]))];hide();schedule();
    }
  });
  for(const name of ['pointerup','pointercancel'])el.addEventListener(name,e=>{
    if(!touch.delete(e.pointerId))return;
    start=null;moving=false;paint();
  });
  el.addEventListener('keydown',e=>{
    if(e.target!==el)return;
    if(['+','-','='].includes(e.key))zoom(e.key==='-'?-1:1);
    const dir={ArrowUp:[0,-80],ArrowDown:[0,80],ArrowLeft:[-80,0],ArrowRight:[80,0]}[e.key];
    if(dir){e.preventDefault();center=unproject(project(center,z).map((a,i)=>a+dir[i]),z);hide();paint()}
  });
  new ResizeObserver(()=>{clearTimeout(paintTimer);paintTimer=setTimeout(paint,70)}).observe(el);
  return {distance,mini:canvas=>draw(canvas,JSON.parse(canvas.dataset.point),16,true),fit,zoom,highlight,
    set(rows){items=rows;fit()},toggle(){showAreas=!showAreas;document.getElementById('districts').setAttribute('aria-pressed',showAreas);paint()},
    focus(a){center=a.coords;z=16;paint();show([a]);highlight(a.id)}
  };
})();
