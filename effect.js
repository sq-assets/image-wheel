/* Image wheel / orbit / floating gallery — Kill Vanilla Studio */
(function(){
function q(s){return s+(s.indexOf('?')<0?'?':'&')}
function num(v,def){return v==null||v===''?def:+v}
function load(d){
  if(window.WHEEL_DEMO)return Promise.resolve(window.WHEEL_DEMO);
  var src=d.post||d.collection;
  function page(off,acc){
    return fetch(q(src)+'format=json'+(off?'&offset='+off:'')).then(function(r){return r.json()}).then(function(j){
      acc=acc.concat(j.items||[]);
      return !d.post&&j.pagination&&j.pagination.nextPage&&acc.length<200?page(j.pagination.nextPageOffset,acc):{item:j.item,items:acc};
    });
  }
  return page(null,[]).then(function(j){
    if(d.post){
      var seen={},doc=new DOMParser().parseFromString((j.item&&j.item.body)||'','text/html');
      return [].map.call(doc.querySelectorAll('img'),function(im){
        var s=im.getAttribute('data-src')||im.getAttribute('src')||'';
        return {img:s.indexOf('format=')<0?q(s)+'format=1000w':s,title:im.alt||'',dims:im.getAttribute('data-image-dimensions')};
      }).filter(function(x){if(!x.img||seen[x.img])return false;return seen[x.img]=1});
    }
    return (j.items||[]).filter(function(i){return i.assetUrl}).map(function(i){
      return {img:i.assetUrl+'?format=1000w',title:i.title||'',url:i.sourceUrl||i.fullUrl,dims:i.originalSize};
    });
  });
}
function set(f,r){f.style.left=r.left+'px';f.style.top=r.top+'px';f.style.width=r.width+'px';f.style.height=r.height+'px'}
function box(c){var b=c.getBoundingClientRect(),w=c.offsetWidth*(c.sc||1),h=c.offsetHeight*(c.sc||1);return {left:b.left+b.width/2-w/2,top:b.top+b.height/2-h/2,width:w,height:h}}
function lock(on){document.documentElement.style.overflow=on?'hidden':''}
var esc=null,resets=[];
addEventListener('keydown',function(e){if(e.key==='Escape'&&esc)esc()});
addEventListener('pageshow',function(e){if(e.persisted)resets.forEach(function(f){f()})});
function go(url,back){window.WHEEL_GO?window.WHEEL_GO(url,back):location.href=url}
function full(c,d,close,page){
  var it=c.item,f=document.createElement('div'),link=!page&&d.link!=='off'&&it.url;
  f.className='wheel-full'+(page?' page':'');
  f.style.cssText='--bg:'+(d.bg||'#111')+';--tx:'+(d.color||'#fff')+';--fit:'+(d.fit||'cover')+';--corner:'+(d.corner||8)+'px';
  f.innerHTML='<img alt=""><div class="wf-cap"><h2></h2>'+(link?'<a></a>':'')+'</div><button class="wf-x" type="button" aria-label="Close">×</button>';
  f.querySelector('img').src=it.img;
  f.querySelector('h2').textContent=it.title;
  if(link){var a=f.querySelector('a');a.href=it.url;a.textContent=(d.linkText||'View project')+' →'}
  f.querySelector('.wf-x').onclick=function(){close()};
  set(f,box(c));f.style.transform='rotate('+(c.rot||0)+'deg)';
  document.body.appendChild(f);c.style.visibility='hidden';lock(true);
  f.offsetWidth;f.classList.add('on');f.style.transform='none';
  set(f,{left:0,top:0,width:innerWidth,height:innerHeight});
  if(page)setTimeout(function(){go(it.url,close)},800);else esc=close;
  return f;
}
function shrink(c,f,cb){
  esc=null;f.classList.remove('on');set(f,box(c));f.style.transform='rotate('+(c.rot||0)+'deg)';
  setTimeout(function(){f.remove();c.style.visibility='';lock(false);cb()},700);
}
function card(it){
  var b=document.createElement('button'),im=new Image();
  b.type='button';b.className='wheel-card';b.item=it;
  b.setAttribute('aria-label',it.title||'Open image');
  im.src=it.img;im.alt=it.title||'';b.appendChild(im);
  return b;
}
function word(h,t){if(h.textContent===t)return;h.style.opacity=0;setTimeout(function(){h.style.fontSize='';h.textContent=t;var r=innerWidth*.92/h.scrollWidth;if(r<1)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*r+'px';h.style.opacity=1},150)}
function stageFor(el,d,sticky){
  var sec=el.closest('section')||el.parentNode,st=document.createElement('div');
  sec.classList.add('wheel-sec');
  st.className='wheel-stage';
  st.style.cssText='--ratio:'+(d.ratio||'4/5')+';--corner:'+(d.corner||(sticky?8:0))+'px;--word-color:'+(d.headlineColor||'inherit')+';--word-size:'+(d.headlineSize||'10vw');
  st.innerHTML='<div class="'+(sticky?'wheel-pin':'float-field')+'"></div>';
  sec.appendChild(st);
  var pin=st.firstChild,h=null;
  if(d.headline||d.hoverTitle==='on'){h=document.createElement('h2');h.className='wheel-word';h.textContent=d.headline||'';pin.appendChild(h)}
  return {sec:sec,pin:pin,h:h,st:st};
}
function hover(b,h,d,busy){if(h&&d.hoverTitle==='on'&&matchMedia('(hover:hover)').matches){b.onmouseenter=function(){if(!busy())word(h,b.item.title)};b.onmouseleave=function(){word(h,d.headline||'')}}}

/* ---------- floating gallery ---------- */
function floaty(el,d){
  var S=stageFor(el,d,false),sec=S.sec,pin=S.pin,h=S.h,st=S.st,cards=[],open=null,busy=0,live=false,
      drift=d.motion!=='static',mode=d.mouse||'depth',click=d.click||'page',
      amp=num(d.drift,45),layers=drift&&d.layers!=='fixed',v=num(d.sizeVariety,0),ss=num(d.scrollSpeed,.3),seed=d.seed?+d.seed:Math.floor(Math.random()*99999),
      k=num(d.strength,1.8),tx=0,ty=0,mx=0,my=0,touch=!matchMedia('(hover:hover)').matches,cols=1;
  sec.classList.add('is-float');
  if(click==='off')pin.classList.add('no-click');
  sec.style.setProperty('--wheel-h',(d.height||100)+'vh');
  function rnd(){seed=(seed*9301+49297)%233280;return seed/233280}
  function size(){
    var m=innerWidth<768,base=innerWidth/100*num(m?d.sizeMobile:d.size,m?36:15);
    v=num(d.sizeVariety,mode==='parallax'?.2:.5);
    cards.forEach(function(c){c.style.width=base.toFixed(1)+'px'});
  }
  function tick(t){
    if(!st.isConnected)return;
    if(live&&!open){
      if(touch){tx=Math.sin(t/2600)*.45;ty=Math.cos(t/3400)*.35}
      mx+=(tx-mx)*.08;my+=(ty-my)*.08;
      var top=sec.getBoundingClientRect().top,w=drift?amp:0,dim=d.depth!=='off'&&mode!=='parallax',lo=mode==='depth'?.4:.65;
      if(mode==='rotate')pin.style.transform='perspective(1400px) rotateY('+(mx*16*k).toFixed(2)+'deg) rotateX('+(-my*12*k).toFixed(2)+'deg)';
      cards.forEach(function(c){
        var s=t/1000,
            dx=(Math.sin(s*c.sp+c.ph)+.5*Math.sin(s*c.sp*2.3+c.ph*1.7))*w,
            dy=(Math.cos(s*c.sp*.8+c.ph)+.5*Math.cos(s*c.sp*1.9+c.ph*.6))*w*.8,
            cz=layers?Math.min(1,Math.max(0,c.z+Math.sin(s*c.zs+c.zp)*.5)):c.z,z=0;
        if(mode==='depth'){dx+=mx*160*k*(cz-.45);dy+=my*110*k*(cz-.45)}
        else if(mode==='parallax'){dx-=mx*110*k*cz;dy-=my*80*k*cz}
        else z=(cz-.5)*500;
        dy+=top*(cz-.6)*ss;
        c.sc=1+(cz-.5)*2*v;
        c.style.transform='translate(-50%,-50%) translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,'+z.toFixed(0)+'px) rotate('+c.rot+'deg) scale('+c.sc.toFixed(3)+')';
        var zi=Math.round(cz*100);if(zi!==c.zi){c.zi=zi;c.style.zIndex=zi}
        if(dim){var br=(lo+(1-lo)*cz).toFixed(2);if(br!==c.br){c.br=br;c.style.filter='brightness('+br+')'}}
      });
    }
    requestAnimationFrame(tick);
  }
  function show(c){
    if(busy||open||click==='off')return;busy=1;open=c;
    var page=click==='page'&&!!c.item.url;
    if(page){
      var r=box(c),p=pin.getBoundingClientRect();
      pin.style.transformOrigin=(r.left+r.width/2-p.left).toFixed(0)+'px '+(r.top+r.height/2-p.top).toFixed(0)+'px';
      pin.classList.add('zoom');
    }else pin.classList.add('dim');
    c.full=full(c,d,hide,page);
    if(!page)setTimeout(function(){busy=0},750);
  }
  function hide(){
    if(!open||!open.full)return;
    var c=open;
    if(pin.classList.contains('zoom')){pin.style.transition='none';pin.classList.remove('zoom');pin.offsetWidth;pin.style.transition=''}
    busy=1;
    shrink(c,c.full,function(){pin.classList.remove('dim');open=null;busy=0});
  }
  resets.push(function(){
    if(open){if(open.full)open.full.remove();open.style.visibility=''}
    pin.classList.remove('dim','zoom');lock(false);open=null;busy=0;esc=null;
  });
  load(d).then(function(list){
    list=list.slice(0,+(innerWidth<768?(d.maxMobile||12):(d.max||22)));
    var n=list.length,rows;
    cols=Math.max(2,Math.round(Math.sqrt(n*innerWidth/innerHeight)));rows=Math.ceil(n/cols);
    var slots=[];for(var i=0;i<cols*rows;i++)slots.push(i);
    slots.sort(function(){return rnd()-.5});
    var tilt=num(d.tilt,mode==='rotate'?7:0);
    list.forEach(function(it,i){
      var b=card(it),s=slots[i],cx=s%cols,cy=Math.floor(s/cols),dm=(it.dims||'').split('x');
      if(dm[1]>0)b.style.aspectRatio=dm[0]+'/'+dm[1];
      else b.firstChild.onload=function(){b.style.aspectRatio=this.naturalWidth+'/'+this.naturalHeight};
      b.z=rnd();b.rot=((rnd()*2-1)*tilt).toFixed(1);
      b.sp=.12+rnd()*.18;b.ph=rnd()*6.3;b.zs=.12+rnd()*.14;b.zp=rnd()*6.3;
      b.style.left=((cx+.15+rnd()*.7)/cols*100).toFixed(1)+'%';
      b.style.top=((cy+.15+rnd()*.7)/rows*100).toFixed(1)+'%';
      b.onclick=function(){show(b)};
      hover(b,h,d,function(){return open});
      pin.appendChild(b);cards.push(b);
    });
    size();
    new IntersectionObserver(function(e){live=e[0].isIntersecting}).observe(sec);
    requestAnimationFrame(tick);
  });
  addEventListener('mousemove',function(e){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('resize',size);
}

/* ---------- wheel + orbit ---------- */
function init(el){
  if(el.dataset.ready||document.body.classList.contains('sqs-edit-mode-active'))return;
  el.dataset.ready=1;
  if(el.dataset.shape==='float')return floaty(el,el.dataset);
  var d=el.dataset,
      turns=+(d.turns||1)*(d.direction==='left'?-1:1),tilt=+(d.tilt||6),
      cards=[],open=null,R=0,busy=0,orbit=d.shape==='orbit',flat=+(d.flat||.28);
  var S=stageFor(el,d,true),sec=S.sec,pin=S.pin,h=S.h;
  sec.style.setProperty('--wheel-h',(+(d.scroll||2)+1)*100+'vh');
  if(orbit)pin.classList.add('orbit');
  function size(){
    var v=Math.min(innerWidth,innerHeight)/100,m=innerWidth<768;
    R=v*+(m?(d.radiusMobile||d.radius||36):(d.radius||36));
    pin.style.setProperty('--w',v*+(m?(d.sizeMobile||24):(d.size||15))+'px');
  }
  function prog(){
    var r=sec.getBoundingClientRect(),hh=r.height-innerHeight;
    return hh>0?Math.min(1,Math.max(0,-r.top/hh)):0;
  }
  function place(){
    var n=cards.length,rot=prog()*turns*2*Math.PI;
    cards.forEach(function(c,i){
      var a=i/n*2*Math.PI+rot-Math.PI/2,s=Math.sin(a),y=s*R,sc='';
      if(orbit){
        var t=(s+1)/2;y=s*R*flat+R*.1;
        sc=' scale('+(.55+.55*t).toFixed(3)+')';
        c.style.filter='brightness('+(.55+.45*t).toFixed(2)+') blur('+((1-t)*2).toFixed(1)+'px)';
      }
      c.style.transform='translate(-50%,-50%) translate('+(R*Math.cos(a)*(orbit?(innerWidth<768?1.1:1.5):1)).toFixed(1)+'px,'+y.toFixed(1)+'px)'+sc;
      c.style.zIndex=100+Math.round(s*50);
    });
  }
  function show(i){
    if(busy)return;busy=1;open=cards[i];
    var n=cards.length;
    pin.classList.add('anim');lock(true);
    cards.forEach(function(c,j){
      var k=Math.min(Math.abs(j-i),n-Math.abs(j-i));
      c.style.transitionDelay=k*30+'ms';
      c.style.zIndex=c===open?999:200-k;c.style.filter='';
      c.style.transform='translate(-50%,-50%) rotate('+(c===open?0:((Math.random()*2-1)*tilt).toFixed(1))+'deg)';
    });
    setTimeout(function(){
      open.full=full(open,d,hide,d.open==='page'&&!!open.item.url);
      setTimeout(function(){busy=0},700);
    },700+Math.ceil(n/2)*30);
  }
  function hide(){
    if(!open||!open.full)return;busy=1;
    shrink(open,open.full,function(){
      cards.forEach(function(c,j){c.style.transitionDelay=j*25+'ms'});
      place();
      setTimeout(function(){
        pin.classList.remove('anim');
        cards.forEach(function(c){c.style.transitionDelay=''});
        open=null;busy=0;
      },700+cards.length*25);
    });
  }
  resets.push(function(){
    if(open){if(open.full)open.full.remove();open.style.visibility=''}
    pin.classList.remove('anim');lock(false);open=null;busy=0;esc=null;place();
  });
  load(d).then(function(list){
    list.slice(0,+(d.max||12)).forEach(function(it,i){
      var b=card(it);
      b.onclick=function(){if(!open)show(i)};
      hover(b,h,d,function(){return open});
      pin.appendChild(b);cards.push(b);
    });
    size();place();
  });
  addEventListener('scroll',function(){if(!open)requestAnimationFrame(place)},{passive:true});
  addEventListener('resize',function(){size();if(!open)place()});
}
function run(){document.querySelectorAll('.wheel').forEach(init)}
window.WheelEffect={init:init};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',run):run();
})();
