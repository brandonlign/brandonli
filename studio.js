(()=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const room=$('.room'), props=all('.prop'), plates=all('.plate'), pages=$('#pages'), focus=$('#focus');
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 const clip=$('#sample'), play=$('#play');
 let current='studio', last=null;
 all('.plate h3, .directory h2').forEach(h=>h.setAttribute('aria-level','1'));
 play.hidden=false;
 function sync(){play.innerHTML=clip.paused?'<span aria-hidden="true">▶</span> Play original':'<span aria-hidden="true">Ⅱ</span> Pause';}
 play.onclick=()=>{if(clip.paused)clip.play().catch(()=>{play.textContent='Audio unavailable'});else clip.pause()};
 clip.onplaying=clip.onpause=clip.onended=sync;
 clip.ontimeupdate=()=>$('.sound').style.setProperty('--elapsed',Math.min(100,100*clip.currentTime/clip.duration)+'%');
 const mark=(a,b)=>a.setAttribute('aria-current',b?'page':'false');
 const show=()=>{
  const key=location.hash.slice(1), active=plates.find(p=>p.id===key);
  const page=active?key:key==='work'?'work':'studio', area=active?.dataset.place;
  if(current===page&&document.body.dataset.mode)return;
  clip.pause();clip.currentTime=0;
  const origin=props.find(p=>p.dataset.prop===area);
  if(origin)last=origin.querySelector('.enter');
  const labels={research:'Research',software:'Software',robotics:'Robotics',camera:'Film & photos',profile:'About',honors:'Honors'};
  const topLink=$('#index-open');
  topLink.href=page==='work'?'#'+(current||'studio'):'#work';
  topLink.innerHTML=page==='work'?'Close index <b>×</b>':'Work index <b>+</b>';
  $('#location').textContent=labels[area]||'';
  const peers=plates.filter(p=>p.dataset.place===area);
  pages.hidden=peers.length<2;
  pages.setAttribute('aria-label',(labels[area]||'Studio')+' projects');
  const home=page==='studio';
  document.body.dataset.mode=home?'home':active?'open':'index';
  document.body.dataset.place=area||'';
  document.title='Brandon Li · '+(active?.dataset.title||(page==='work'?'Work index':'Studio'));
  room.inert=!home;focus.inert=!active;
  props.forEach(p=>p.classList.toggle('selected',p===origin));
  plates.forEach(p=>{p.hidden=p!==active});
  if(active){
   pages.replaceChildren(...peers.map(p=>{
    const a=document.createElement('a');a.href='#'+p.id;a.textContent=({posets:'Width-two',quantum:'Quantum',rna:'Microexons',orbit:'Orbital decay'})[p.id]||p.dataset.title;mark(a,p===active);return a;
   }));
   all('.shelf a').forEach(a=>mark(a,a.dataset.area===area));
   focus.scrollTop=0;focus.focus({preventScroll:true});
   if(!quiet.matches) {
    const turning=plates.find(p=>p.id===current)?.dataset.place===area;
    active.animate(turning?[{opacity:.25,transform:'perspective(900px) rotateY(-15deg) translateX(5%)'},{opacity:1,transform:'none'}]:[{opacity:0,transform:'scale(.72) translateY(3%)'},{opacity:1,transform:'none'}],{duration:turning?330:430,delay:turning?0:235,fill:'backwards',easing:'cubic-bezier(.18,.72,.15,1)'});
   }
  }else if(home&&last){last.focus({preventScroll:true});}
  else if(page==='work'){$('#work').scrollTop=0;$('#work').focus({preventScroll:true});}
  current=page;window.scrollTo(0,0);
 };
 addEventListener('hashchange',show);
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&current!=='studio'){location.hash=current==='work'?$('#index-open').hash:'studio';return}
  if(e.target.matches('input,textarea,button')||!['ArrowRight','ArrowLeft'].includes(e.key)||current==='studio'||current==='work')return;
  const next=pages.querySelector('[aria-current="page"]');
  const a=e.key==='ArrowRight'?next.nextElementSibling:next.previousElementSibling;
  if(a){e.preventDefault();location.hash=a.hash;}
 });
 if(matchMedia('(pointer:fine)').matches)room.addEventListener('pointermove',e=>{
  if(quiet.matches||current!=='studio')return;
  const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
  room.style.setProperty('--dx',(x-.5)*19+'px');room.style.setProperty('--dy',(y-.5)*17+'px');
  room.style.setProperty('--x',x*100+'%');room.style.setProperty('--y',y*100+'%')
 });
 document.body.classList.add('live');show();
})();
