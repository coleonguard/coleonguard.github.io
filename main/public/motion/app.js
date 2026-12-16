import {Studio} from './render.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const hero=$('.hero'),intro=$('.intro'),chapter=$('.chapter'),overview=$('.overview');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const studio=new Studio(reduced.matches);
const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function tick(){$('#clock').textContent=clock.format(new Date())}
tick();setInterval(tick,1000);

const sections=[
  {
    name:'SpaceX',id:'spacex',through:'[9] in orbit.',
    story:'Building [8] that lets [12] talk to [6] before [10] even [7]. [16].'
  },
  {
    name:'Echo',id:'echo',through:'the social fabric.',
    story:'People make sense of the world in conversation. Echo learned from those conversations to predict how society might move. We turned that foresight into research organizations could buy.'
  },
  {
    name:'Terranova',id:'terranova',through:'simple physics.',
    story:'The ground answers to pressure. Terranova’s robots inject wood slurry beneath flood-prone land and lift it, homes and all. They can raise an acre by a foot in a day. When the sea rises, so does the ground.'
  },
  {
    name:'Robotics',id:'robotics',through:'the human body.',
    story:'Prosthetic legs and hands that learn how you move, restoring ability and giving back agency. The intelligence lives between what you intend to do and what your body can do.'
  }
];
const choices=$$('.choice'),stamp=$('.stamp'),foot=$('.footnote');
let active=null,timer,slipTimer,slip=0;
const slips=['Never gonna give you up','Never gonna let you down'];
reduced.addEventListener('change',()=>studio.setReduced(reduced.matches));

// Keep the shared lead in place. Only the answer and supporting paragraph change.
function phrase(text){
  return text.split(/(\[\d+\])/).filter(Boolean).map(part=>{
    if(!part.startsWith('['))return document.createTextNode(part);
    const bar=document.createElement('button');
    bar.className='redaction';
    bar.style.setProperty('--chars',parseInt(part.slice(1),10));
    bar.type='button';
    bar.setAttribute('aria-label','Redacted. Reveal a hint');
    bar.onclick=()=>{
      clearTimeout(slipTimer);
      foot.textContent=slips[slip++%slips.length];
      slipTimer=setTimeout(()=>clearance(false),2400);
    };
    return bar;
  });
}
function show(n,instant=false){
  if(active===n)return;
  const opening=active===null;
  active=n;
  const record=sections[n];
  studio.set(n??0,instant,n===0);
  choices.forEach(el=>el.classList.toggle('active',+el.dataset.project===n));
  intro.hidden=!!record;chapter.hidden=!record;
  if(!record)return;
  $('.identity').textContent=String(4-n).padStart(2,'0')+' / '+record.name;
  $('.answer').replaceChildren(...phrase(record.through));
  $('.story').replaceChildren(...phrase(record.story));
  const actions=$('.actions');
  for(const link of actions.children)link.hidden=link.dataset.chapter!==record.id;
  actions.hidden=!actions.querySelector('a:not([hidden])');
  $('.clearance').hidden=n!==0;
  clearTimeout(timer);clearTimeout(slipTimer);clearance(false);
  if(!reduced.matches&&!instant){
    const timing={duration:430,easing:'cubic-bezier(.2,.72,.22,1)',fill:'backwards'};
    if(opening)chapter.animate([{opacity:0},{opacity:1}],timing);
    $('.answer').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{...timing,duration:520});
    $('.story').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{...timing,delay:90});
  }
}
function clearance(open){
  stamp.classList.toggle('cleared',open);
  $('.stamp__word').textContent=open?'Declassified':'Top secret';
  foot.textContent=open?'Never gonna give you up.':'Declassify on: never.';
}
stamp.onclick=()=>{
  clearTimeout(slipTimer);clearance(true);clearTimeout(timer);timer=setTimeout(()=>clearance(false),4000);
};
function select(n,{historyEntry=true,scroll=false,keyboard=false,hover=false}={}){
  choices.forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.project===n)));
  show(n,!historyEntry);
  const hash=n===null?'#home':'#'+sections[n].id;
  if(historyEntry&&location.hash!==hash){
    // Keep a run of pointer selections from filling browser history.
    if(hover && history.state?.hover)history.replaceState({hover},'',hash);
    else history.pushState({hover},'',hash);
  }
  if(scroll)hero.scrollIntoView({block:'start'});
  if(keyboard)(n===null?$('#explore'):$('.chapter h2')).focus({preventScroll:true});
}
choices.forEach(el=>{
  const id=+el.dataset.project;
  el.onclick=()=>select(id,{scroll:hero.getBoundingClientRect().top < -36});
  // Pointer movement requires intent. Scrolling the row past a stationary
  // cursor must not change the URL or pull a visitor away from Work.
  const activate=e=>{
    if(e.pointerType==='touch'||e.buttons||active===id)return;
    if(e.type==='pointerenter'&&!e.movementX&&!e.movementY)return;
    select(id,{hover:true});
  };
  el.onpointerenter=activate;
  el.onpointermove=activate;
});
$('#explore').onclick=e=>select(3,{keyboard:e.detail===0});
overview.onclick=e=>select(null,{scroll:true,keyboard:e.detail===0});
$('.mark').onclick=e=>{e.preventDefault();select(active,{scroll:true})};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||hero.getBoundingClientRect().bottom<innerHeight*.4)return;
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();
    const step=e.key==='ArrowRight'?1:-1;
    const i=active===null?(step>0?0:3):(choices.findIndex(el=>+el.dataset.project===active)+step+4)%4;
    select(+choices[i].dataset.project);choices[i].focus({preventScroll:true});
  }
});
function route(){
  const idx=sections.findIndex(s=>'#'+s.id===location.hash);
  if(idx!==-1){select(idx,{historyEntry:false});window.scrollTo({top:0,behavior:'instant'})}
  else if(!location.hash||location.hash==='#home')select(null,{historyEntry:false});
}
window.addEventListener('popstate',route);
route();

// Demonstrate the controls once on a fresh overview. Never select a project.
if(studio.opening<1){
  const rail=$('.rail');
  const controller=new AbortController();
  const options={signal:controller.signal};
  function dismiss(){
    rail.classList.remove('hint');
    controller.abort();
  }
  studio.el.addEventListener('globeformed',()=>{
    if(active!==null||reduced.matches||document.hidden)return dismiss();
    rail.classList.add('hint');
    rail.addEventListener('animationend',e=>{
      if(e.animationName==='hintLift'&&choices.at(-1).contains(e.target))dismiss();
    },options);
  },options);
  for(const type of ['pointerdown','focusin','keydown'])document.addEventListener(type,dismiss,options);
  rail.addEventListener('pointermove',dismiss,options);
  window.addEventListener('scroll',dismiss,{...options,passive:true});
  window.addEventListener('popstate',dismiss,options);
  document.addEventListener('visibilitychange',dismiss,options);
  reduced.addEventListener('change',dismiss,options);
}
$('.more').onclick=()=>{
  const all=$('#papers').classList.toggle('all');
  $('.more').setAttribute('aria-expanded',String(all));
  $('.more span').textContent=all?'Show fewer papers':'3 more papers';
  if(all)$('.paper.extra').scrollIntoView({block:'nearest'});
  else if($('.more').getBoundingClientRect().bottom<0)$('#research').scrollIntoView();
};
let okTimer;
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('.email a').textContent);$('#copied').textContent='Copied';
  }catch{
    const r=document.createRange(),selection=getSelection();
    r.selectNodeContents($('.email a'));selection.removeAllRanges();selection.addRange(r);
    $('#copied').textContent='Email selected';
  }
  clearTimeout(okTimer);okTimer=setTimeout(()=>$('#copied').textContent='',2600);
};

// Match the archive's actual last update and keep its clock idle while hidden.
const legacy=$('.legacy'),info=$('.legacy-info');
const updated=Date.parse('2025-01-13T00:00:00-08:00');
let clockId,countFrame;
function warning(open){
  if(open===(legacy.dataset.open==='true'))return;
  legacy.dataset.open=String(open);
  info.setAttribute('aria-expanded',String(open));
  clearInterval(clockId);cancelAnimationFrame(countFrame);
  if(!open)return;
  const start=performance.now();
  function update(){
    const elapsed=Math.max(0,Date.now()-updated);
    const u=reduced.matches?1:Math.min(1,(performance.now()-start)/700);
    $('.legacy__days').textContent=Math.round(Math.floor(elapsed/86400000)*(1-(1-u)**3));
    $('.legacy__clock').textContent=new Date(elapsed).toISOString().slice(11,19);
    if(u<1)countFrame=requestAnimationFrame(update);
    else if(!clockId)clockId=setInterval(update,1000);
  }
  clockId=0;update();
}
legacy.onpointerenter=e=>{if(e.pointerType==='mouse')warning(true)};
legacy.onpointerleave=e=>{if(e.pointerType==='mouse'&&!legacy.querySelector(':focus-visible'))warning(false)};
$('.archive').onfocus=()=>warning(true);
legacy.onfocusout=e=>{if(!legacy.contains(e.relatedTarget))warning(false)};
info.onclick=()=>warning(legacy.dataset.open!=='true');
document.addEventListener('pointerdown',e=>{if(!legacy.contains(e.target))warning(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')warning(false)});
