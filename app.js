'use strict';

const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const mouse=window.matchMedia('(hover: hover) and (pointer: fine)');
let motionPaused=reduced.matches;

const spaces=[
  {key:'facade',title:'건물 외관',tag:'EXTERIOR',floor:'exterior',desc:'시화호 물가를 따라 두 날개가 꺾여 만나는 건물입니다.'},
  {key:'lobby',title:'진입 로비',tag:'1F / LOBBY',floor:'1f',desc:'입구 앞 미디어월에서 물의 움직임을 보여줍니다. 로비는 전시와 카페로 이어집니다.'},
  {key:'exhibition-a',title:'물의 원리 전시',tag:'1F / EXHIBITION',floor:'1f',desc:'물의 움직임과 조력발전에 쓰이는 장치를 함께 볼 수 있습니다.'},
  {key:'exhibition-b',title:'조력발전 부품 체험관',tag:'1F / TIDAL POWER',floor:'1f',desc:'발전에 쓰이는 기어와 부품을 가까이에서 살펴보는 공간입니다.'},
  {key:'listening',title:'레나드 효과 청음실',tag:'1F / LISTENING ROOM',floor:'1f',desc:'앉아서 물의 영상과 소리를 감상할 수 있습니다.'},
  {key:'corridor',title:'2층 복도',tag:'2F / CORRIDOR',floor:'2f',desc:'계단에서 올라오면 복도를 지나 전시실로 이어집니다.'},
  {key:'tidal-energy',title:'조력에너지 전시',tag:'2F / TIDAL ENERGY',floor:'2f',desc:'발전 장치의 부품과 움직임을 살펴보는 전시 공간입니다.',hasVideo:false},
  {key:'lounge',title:'라운지',tag:'2F / LOUNGE',floor:'2f',desc:'물과 조명이 반사되는 벽 앞에서 쉬어 갈 수 있습니다.'},
  {key:'shop',title:'기념품점',tag:'2F / SHOP',floor:'2f',desc:'전시를 본 뒤 들를 수 있는 기념품점입니다.'},
  {key:'lookout',title:'시화호 전망',tag:'SIHWA LAKE',floor:'view',desc:'큰 창 너머로 시화호와 조력발전 시설이 보입니다.',hasVideo:false},
  {key:'showcase',title:'쇼케이스',tag:'1F / SHOWCASE',floor:'1f',desc:'진열장에 놓인 전시물을 가까이에서 살펴보는 공간입니다.',hasImage:false}
];

const revisedVideos=new Set(['lobby','exhibition-b','shop']);
function asset(key,extension){
  if(key==='facade'&&extension==='mp4')return 'assets/facade-fixed.mp4';
  const filename=`assets/${key}.${extension}`;
  if(revisedVideos.has(key)&&extension==='mp4')return filename+'?v=20261117';
  if(key==='showcase'&&(extension==='mp4'||extension==='webp'))return filename+'?v=20261116';
  return filename;
}
const videoPoster=space=>revisedVideos.has(space.key)?`assets/${space.key}-video-poster.webp?v=20261117`:space.key==='facade'?'assets/facade-fixed-poster.jpg':asset(space.key,'webp');
const numberLabel=value=>String(value).padStart(2,'0');
const hasImage=space=>space.hasImage!==false;
const hasVideo=space=>space.hasVideo!==false;
const gallerySpaces=spaces.filter(hasImage);
const videoSpaces=spaces.filter(hasVideo);
const spaceGrid=$('#space-grid');

spaceGrid.innerHTML=spaces.map(space=>{
  const {key,title,tag,floor,desc}=space;
  const media=hasVideo(space)
    ? `<video class="auto-video" data-src="${asset(key,'mp4')}" poster="${videoPoster(space)}" muted loop playsinline preload="none" aria-label="${title} 영상"></video>`
    : `<img src="${asset(key,'webp')}" alt="${title} 렌더링" loading="lazy">`;
  const actions=[
    hasImage(space)?`<button type="button" class="line-action" data-open="${key}" data-still><span>갤러리 보기</span><i aria-hidden="true">+</i></button>`:'',
    hasVideo(space)?`<button type="button" class="line-action" data-open="${key}"><span>영상 보기</span><i aria-hidden="true">↗</i></button>`:''
  ].join('');
  return `<article class="space-card" data-floor="${floor}" data-space="${key}">
    <div class="space-media">
      ${media}
      <button type="button" class="media-hit" data-open="${key}" ${hasImage(space)?'data-still':'data-pointer-label="PLAY REEL"'} aria-label="${title} ${hasImage(space)?'이미지 보기':'영상 보기'}" aria-describedby="archive-copy-${key}"></button>
    </div>
    <div class="space-caption">
      <span class="eyebrow">${tag}</span>
      <h3>${title}</h3>
      <p id="archive-copy-${key}">${desc}</p>
      <div class="space-actions">${actions}</div>
    </div>
  </article>`;
}).join('');

const dialog=$('#media-dialog'),dialogVideo=$('#dialog-video'),dialogImage=$('#dialog-image'),zoomButton=$('#dialog-zoom');
const visibleVideos=new Set();
function playVideo(video){
  if(!motionPaused&&!document.hidden&&!video.dataset.userPaused&&!dialog.open){
    video.muted=true;
    video.play().catch(()=>{});
  }
}
const videoObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const video=entry.target;
    if(entry.isIntersecting){
      visibleVideos.add(video);
      if(video.dataset.src&&!video.hasAttribute('src'))video.src=video.dataset.src;
      playVideo(video);
    }else{
      visibleVideos.delete(video);
      video.pause();
    }
  }
},{rootMargin:'80px 0px',threshold:.08});
$$('.auto-video').forEach(video=>videoObserver.observe(video));

document.documentElement.classList.add('site-ready');
const revealObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    entry.target.classList.add('visible');
    revealObserver.unobserve(entry.target);
  }
},{threshold:.18,rootMargin:'0px 0px -7% 0px'});
$$('.reveal').forEach(element=>revealObserver.observe(element));

const menuButton=$('.menu-toggle'),mobileMenu=$('#mobile-menu');
function setMenu(open){
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
  mobileMenu.hidden=!open;
}
menuButton.addEventListener('click',()=>setMenu(mobileMenu.hidden));
mobileMenu.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape')setMenu(false);});

const navDropdowns=[
  {root:$('.project-nav'),trigger:$('.project-trigger'),links:$('#project-links')},
  {root:$('.gallery-nav'),trigger:$('.gallery-trigger'),links:$('#gallery-links')}
];
for(const menu of navDropdowns){
  function setDropdown(open){
    if(open)navDropdowns.filter(item=>item!==menu).forEach(item=>{item.trigger.setAttribute('aria-expanded','false');item.links.hidden=true;});
    menu.trigger.setAttribute('aria-expanded',String(open));
    menu.links.hidden=!open;
  }
  menu.root.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')setDropdown(true);});
  menu.root.addEventListener('pointerleave',()=>{if(!menu.root.contains(document.activeElement))setDropdown(false);});
  menu.trigger.addEventListener('click',event=>setDropdown(event.detail===0?menu.links.hidden:true));
  menu.root.addEventListener('focusout',event=>{if(!menu.root.contains(event.relatedTarget))setDropdown(false);});
  menu.links.addEventListener('click',()=>setDropdown(false));
  document.addEventListener('click',event=>{if(!menu.root.contains(event.target))setDropdown(false);});
  menu.root.addEventListener('keydown',event=>{
    if(event.key==='Escape'){setDropdown(false);menu.trigger.focus();}
    if(event.key==='ArrowDown'){event.preventDefault();setDropdown(true);$('a',menu.links).focus();}
  });
}

const experiences=[
  {key:'listening',desc:'화석 전시 옆 벤치에 앉아 큰 화면의 물결을 보며 물소리를 듣는 공간입니다.'},
  {key:'showcase',title:'화석 쇼케이스',desc:'원통형 유리 진열장에 두개골과 여러 종류의 화석을 전시합니다. 진열장 주위를 돌며 각 화석의 형태를 살펴볼 수 있습니다.'},
  {key:'corridor',desc:'세로 루버 사이로 들어오는 햇빛이 복도에 긴 그림자를 만듭니다. 창가 벤치는 전시실 사이를 이동하며 잠시 쉴 수 있는 자리입니다.'},
  {key:'lounge',desc:'소파에 앉아 곡면 벽과 바닥에 반사되는 물결빛을 바라보며 쉴 수 있습니다.'},
  {key:'lookout',desc:'통유리 앞 좌석에서 해설을 들으며 시화호와 조력발전 시설을 바라보는 공간입니다.'}
].map(scene=>({...spaces.find(space=>space.key===scene.key),...scene}));
const experienceSection=$('#experience'),experienceStage=$('.experience-stage');
const experienceTabs=$$('.experience-tab'),experienceVideo=$('#experience-video');
const experienceImage=$('#experience-image'),experienceOpen=$('#experience-open');
const experiencePause=$('.media-pause');
const sceneMotion=window.matchMedia('(min-height: 540px) and (min-width: 781px)');
let experienceIndex=0,sceneAnimation;
experiencePause.addEventListener('click',()=>{
  const paused=!experienceVideo.dataset.userPaused;
  if(paused){
    experienceVideo.dataset.userPaused='true';
    experienceVideo.pause();
  }else{
    delete experienceVideo.dataset.userPaused;
    playVideo(experienceVideo);
  }
  experiencePause.textContent=paused?'▶':'Ⅱ';
  experiencePause.setAttribute('aria-label',paused?'전시 영상 재생':'전시 영상 일시정지');
});

function setExperience(index){
  if(index===experienceIndex)return;
  experienceIndex=index;
  const space=experiences[index];
  experienceTabs.forEach((button,i)=>{
    button.classList.toggle('active',i===index);
    button.setAttribute('aria-selected',String(i===index));
    button.tabIndex=i===index?0:-1;
  });
  experienceVideo.pause();
  const moving=hasVideo(space);
  experienceVideo.hidden=!moving;
  experienceImage.hidden=moving;
  experienceOpen.hidden=!moving;
  experiencePause.hidden=!moving;
  if(moving){
    const src=asset(space.key,'mp4');
    experienceVideo.poster=videoPoster(space);
    experienceVideo.dataset.src=src;
    experienceVideo.src=src;
    experienceVideo.setAttribute('aria-label',space.title+' 영상');
    if(visibleVideos.has(experienceVideo))playVideo(experienceVideo);
  }else{
    delete experienceVideo.dataset.src;
    experienceVideo.removeAttribute('src');
    experienceVideo.load();
    experienceImage.src=asset(space.key,'webp');
    experienceImage.alt=space.title+' 렌더링';
  }
  $('#experience-caption').textContent=space.tag;
  $('#experience-title').textContent=space.title;
  $('#experience-description').textContent=space.desc;
  experienceOpen.dataset.open=space.key;
  const gallery=$('#experience-gallery');
  gallery.hidden=!hasImage(space);
  gallery.dataset.open=space.key;
  $('#experience-panel').setAttribute('aria-labelledby',`exp-tab-${index}`);
  sceneAnimation?.cancel();
  if(!motionPaused){
    const media=moving?experienceVideo:experienceImage;
    sceneAnimation=media.animate([{opacity:.48,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],{duration:520,easing:'cubic-bezier(.2,.65,.22,1)'});
  }
}
function scrollExperience(){
  if(motionPaused||!sceneMotion.matches)return;
  const bounds=experienceSection.getBoundingClientRect();
  const distance=bounds.height-experienceStage.offsetHeight;
  if(distance<=0||bounds.top>=innerHeight||bounds.bottom<=0)return;
  const progress=Math.max(0,Math.min(1,-bounds.top/distance));
  setExperience(Math.round(progress*(experiences.length-1)));
}
function chooseExperience(index){
  setExperience(index);
  if(!motionPaused&&sceneMotion.matches){
    const bounds=experienceSection.getBoundingClientRect();
    const distance=bounds.height-experienceStage.offsetHeight;
    window.scrollTo({top:window.scrollY+bounds.top+distance*index/(experiences.length-1),behavior:'instant'});
  }
}
experienceTabs.forEach((button,i)=>{
  button.tabIndex=i===0?0:-1;
  button.addEventListener('click',()=>chooseExperience(i));
  button.addEventListener('keydown',event=>{
    const count=experienceTabs.length;
    const keys={ArrowRight:(i+1)%count,ArrowLeft:(i+count-1)%count,Home:0,End:count-1};
    const index=keys[event.key];
    if(index===undefined)return;
    event.preventDefault();
    chooseExperience(index);
    experienceTabs[index].focus({preventScroll:true});
  });
});

function bindHoverAdvance(button,advance){
  let timer;
  function stop(){clearTimeout(timer);}
  function tick(){
    if(!button.matches(':hover')||button.disabled||!button.getClientRects().length||motionPaused||document.hidden)return;
    advance();
    timer=setTimeout(tick,1400);
  }
  button.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'&&mouse.matches&&!motionPaused)timer=setTimeout(tick,750);
  });
  for(const event of ['pointerleave','pointerdown','pointercancel','blur'])button.addEventListener(event,stop);
}

const filters=$$('[data-filter]'),archiveCards=$$('.space-card');
archiveCards.forEach((card,index)=>card.style.setProperty('--archive-delay',`${index*85}ms`));
const archiveCardObserver=new IntersectionObserver(entries=>{
  entries.filter(entry=>entry.isIntersecting).forEach(entry=>{
    entry.target.classList.add('archive-visible');
    archiveCardObserver.unobserve(entry.target);
  });
},{threshold:.14,rootMargin:'0px 0px -12% 0px'});
archiveCards.forEach(card=>archiveCardObserver.observe(card));

filters.forEach(button=>button.addEventListener('click',()=>{
  const floor=button.dataset.filter;
  filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));
  archiveCards.forEach(card=>{
    card.hidden=floor!=='all'&&card.dataset.floor!==floor;
    if(card.hidden){
      const video=$('video',card);
      visibleVideos.delete(video);
      video?.pause();
    }
  });
}));

let dialogIndex=0,stillMode=false,dialogTrigger,dialogAnimation,dialogRoom;
const dialogPlanPin=$('#dialog-plan-pin'),dialogEdgeNext=$('#dialog-edge-next');
function setZoom(zoomed){
  dialog.classList.toggle('zoomed',zoomed);
  zoomButton.setAttribute('aria-pressed',String(zoomed));
  zoomButton.setAttribute('aria-label',zoomed?'이미지 축소':'이미지 확대');
  zoomButton.dataset.pointerLabel=zoomed?'ZOOM OUT':'ZOOM IN';
  if(floatingTarget===zoomButton)$('span',floatingPointer).textContent=zoomButton.dataset.pointerLabel;
}
function playDialogVideo(){
  if(dialog.open&&!stillMode&&!motionPaused&&!document.hidden)dialogVideo.play().catch(()=>{});
}
function renderDialog(direction=0){
  const space=spaces[dialogIndex];
  const items=stillMode?gallerySpaces:videoSpaces;
  const position=dialogRoom?1:items.indexOf(space)+1;
  const total=dialogRoom?1:items.length;
  $('#dialog-title').textContent=dialogRoom?.title??space.title;
  $('#dialog-index').textContent=dialogRoom?`${dialogRoom.floor.toUpperCase()} / ${numberLabel(dialogRoom.n)} / 배치도`:space.tag;
  $('#dialog-count').textContent=`${numberLabel(position)} / ${numberLabel(total)}`;
  $('.dialog-progress i').style.width=`${position/total*100}%`;
  $('#dialog-navigation').hidden=!!dialogRoom;
  $('#dialog-location').hidden=!!dialogRoom||!galleryLocations[space.key];
  $('#view-mode').hidden=!!dialogRoom||!(hasVideo(space)&&hasImage(space));
  $('#view-mode').textContent=stillMode?'영상 보기':'이미지 보기';
  dialogEdgeNext.hidden=!!dialogRoom||!stillMode;
  dialogPlanPin.hidden=!dialogRoom;
  dialog.classList.toggle('plan-view',!!dialogRoom);
  setZoom(false);
  dialogVideo.pause();
  dialogVideo.hidden=stillMode;
  zoomButton.hidden=!stillMode;
  dialogAnimation?.cancel();
  if(stillMode){
    if(dialogVideo.hasAttribute('src')){
      dialogVideo.removeAttribute('src');
      dialogVideo.load();
    }
    if(dialogRoom){
      dialogImage.src=roomPlan(dialogRoom);
      dialog.style.setProperty('--dialog-plan-ratio',dialogRoom.floor==='1f'?'383 / 275':'379 / 282');
      dialogImage.alt=dialogRoom.title+' 위치 배치도';
      setPlanPoint(dialogPlanPin,dialogRoom);
      dialogPlanPin.textContent=dialogRoom.n;
    }else{
      dialogImage.src=asset(space.key,'webp');
      dialogImage.alt=space.title+' 렌더링';
    }
  }else{
    dialogVideo.poster=videoPoster(space);
    dialogVideo.src=asset(space.key,'mp4');
    dialogVideo.setAttribute('aria-label',space.title+' 영상');
    playDialogVideo();
  }
  if(!motionPaused){
    const media=stillMode?$('.dialog-picture'):dialogVideo;
    dialogAnimation=media.animate([{opacity:.3,translate:`${direction*34}px 0`},{opacity:1,translate:'0 0'}],{duration:360,easing:'ease-out'});
  }
}
function openDialog(key,trigger,showImage=trigger.hasAttribute('data-still'),room=null){
  const index=spaces.findIndex(space=>space.key===key);
  if((index<0&&!room)||dialog.open)return;
  dialogRoom=room;
  dialogIndex=index;
  stillMode=!!room||(hasImage(spaces[index])&&(showImage||!hasVideo(spaces[index])));
  dialogTrigger=trigger;
  hideMediaPointer();
  visibleVideos.forEach(video=>video.pause());
  dialog.showModal();
  document.body.classList.add('modal-open');
  renderDialog();
  $('#dialog-close').focus({preventScroll:true});
}
function stepDialog(step){
  if(dialogRoom)return;
  const items=stillMode?gallerySpaces:videoSpaces;
  const index=items.indexOf(spaces[dialogIndex]);
  dialogIndex=spaces.indexOf(items[(index+step+items.length)%items.length]);
  renderDialog(step);
}
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-open]');
  if(trigger)openDialog(trigger.dataset.open,trigger);
});
$('#dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{
  dialogVideo.pause();
  dialogVideo.removeAttribute('src');
  dialogVideo.load();
  document.body.classList.remove('modal-open');
  hideMediaPointer();
  visibleVideos.forEach(playVideo);
  if(!dialog.dataset.locationNavigation)dialogTrigger?.focus({preventScroll:true});
  delete dialog.dataset.locationNavigation;
});
$('#dialog-prev').addEventListener('click',()=>stepDialog(-1));
const dialogNext=$('#dialog-next');
dialogNext.addEventListener('click',()=>stepDialog(1));
dialogEdgeNext.addEventListener('click',()=>stepDialog(1));
bindHoverAdvance(dialogNext,()=>{if(stillMode)stepDialog(1);});
bindHoverAdvance(dialogEdgeNext,()=>stepDialog(1));
$('#view-mode').addEventListener('click',()=>{stillMode=!stillMode;renderDialog();});
dialog.addEventListener('keydown',event=>{
  if(event.target===dialogVideo)return;
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();
    stepDialog(event.key==='ArrowRight'?1:-1);
  }
});

let galleryDrag,dragged=false;
zoomButton.addEventListener('pointerdown',event=>{
  if(dialogRoom||!event.isPrimary||event.button!==0)return;
  dragged=false;
  galleryDrag={id:event.pointerId,x:event.clientX,y:event.clientY};
  zoomButton.setPointerCapture(event.pointerId);
});
zoomButton.addEventListener('pointerup',event=>{
  if(galleryDrag?.id!==event.pointerId)return;
  const dx=event.clientX-galleryDrag.x,dy=event.clientY-galleryDrag.y;
  galleryDrag=undefined;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){
    dragged=true;
    stepDialog(dx<0?1:-1);
  }
});
zoomButton.addEventListener('pointercancel',()=>{galleryDrag=undefined;dragged=false;});
zoomButton.addEventListener('click',event=>{
  if(!dragged||event.detail===0)setZoom(!dialog.classList.contains('zoomed'));
  dragged=false;
});

// The same follower works on the page and above a native dialog.
const pagePointer=$('.page-pointer'),dialogPointer=$('.dialog-pointer');
let floatingTarget,floatingPointer,pointerFrame=0;
let pointerX=0,pointerY=0,targetX=0,targetY=0;
function hideMediaPointer(){
  floatingPointer?.classList.remove('active');
  floatingPointer=null;
  floatingTarget=null;
  document.documentElement.classList.remove('pointer-ready');
  cancelAnimationFrame(pointerFrame);
  pointerFrame=0;
}
function followPointer(){
  pointerFrame=0;
  if(!floatingPointer)return;
  pointerX+=(targetX-pointerX)*.18;
  pointerY+=(targetY-pointerY)*.18;
  floatingPointer.style.transform=`translate3d(${pointerX}px,${pointerY}px,0)`;
  if(Math.abs(targetX-pointerX)+Math.abs(targetY-pointerY)>.25)pointerFrame=requestAnimationFrame(followPointer);
}
function updatePointerTarget(element){
  if(!element)return;
  const pointer=dialog.open?dialogPointer:pagePointer;
  const target=element.closest('[data-pointer-label]');
  const label=target?.dataset.pointerLabel||'';
  if(pointer!==floatingPointer){
    hideMediaPointer();
    floatingPointer=pointer;
    pointerX=targetX;
    pointerY=targetY;
    pointer.classList.add('active');
    document.documentElement.classList.add('pointer-ready');
  }
  floatingTarget=target;
  if($('span',pointer).textContent!==label)$('span',pointer).textContent=label;
  pointer.classList.toggle('labelled',!!label);
  pointer.classList.toggle('on-control',!!element.closest('button, a'));
  if(!pointerFrame)pointerFrame=requestAnimationFrame(followPointer);
}
document.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||!mouse.matches||motionPaused){hideMediaPointer();return;}
  targetX=event.clientX;
  targetY=event.clientY;
  updatePointerTarget(event.target);
},{passive:true});
document.addEventListener('pointerout',event=>{if(!event.relatedTarget)hideMediaPointer();});
window.addEventListener('blur',hideMediaPointer);

// Text Morph — adapted from the supplied Originkit component for scroll-driven numbers.
function createTextMorph(element,initial,words){
  const stage=document.createElement('span');
  stage.className='text-morph-stage';
  const anchor=document.createElement('span');
  anchor.className='text-morph-anchor';
  anchor.textContent=words.reduce((longest,word)=>word.length>longest.length?word:longest,initial);
  anchor.setAttribute('aria-hidden','true');
  const layers=Array.from({length:2},()=>{
    const layer=document.createElement('span');
    layer.className='text-morph-word';
    layer.setAttribute('aria-hidden','true');
    return layer;
  });
  stage.append(anchor,...layers);
  element.replaceChildren(stage);
  element.classList.add('text-morph');
  let current=initial,animations=[];
  function finish(value=current){
    animations.forEach(animation=>animation.cancel());
    animations=[];
    current=value;
    stage.style.filter='none';
    element.setAttribute('aria-label',value||element.getAttribute('aria-label')||'');
    layers[0].textContent=value;
    layers[0].style.opacity='1';
    layers[1].style.opacity='0';
  }
  function show(value){
    if(value===current)return;
    const previous=current;
    finish(value);
    if(motionPaused)return;
    stage.style.filter='url(#text-morph-threshold)';
    layers[0].textContent=previous;
    layers[1].textContent=value;
    const timing={duration:1250,easing:'ease-in-out',fill:'forwards'};
    animations=[
      layers[0].animate([
        {opacity:1,filter:'blur(0px)',transform:'translate(-50%, -50%) scale(1)'},
        {opacity:0,filter:'blur(20px)',transform:'translate(-50%, -50%) scale(1.2)'}
      ],timing),
      layers[1].animate([
        {opacity:0,filter:'blur(20px)',transform:'translate(-50%, -50%) scale(0.8)'},
        {opacity:1,filter:'blur(0px)',transform:'translate(-50%, -50%) scale(1)'}
      ],timing)
    ];
    animations[1].onfinish=()=>finish(value);
  }
  finish();
  return {show,finish};
}

const archiveHeading=$('.archive-more h3');
const archiveText=archiveHeading.textContent;
archiveHeading.setAttribute('aria-label',archiveText);
const archiveMorph=createTextMorph(archiveHeading,motionPaused?archiveText:'',[archiveText]);
const archiveObserver=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  archiveMorph.show(archiveText);
  archiveHeading.closest('.archive-more').classList.add('is-visible');
  archiveObserver.disconnect();
},{threshold:.65});
archiveObserver.observe(archiveHeading);

const metricMorphs=$$('.odometer').map(element=>{
  const final=element.textContent;
  const zero=(element.dataset.prefix||'')+'0';
  element.setAttribute('aria-label',final);
  return {element,final,zero,morph:createTextMorph(element,motionPaused?final:'',[final,zero]),timers:[]};
});
const numberObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const counter=metricMorphs.find(item=>item.element===entry.target);
    if(entry.isIntersecting){
      if(motionPaused){counter.morph.finish(counter.final);continue;}
      counter.morph.finish(counter.zero);
      counter.timers.forEach(clearTimeout);
      counter.timers=[setTimeout(()=>counter.morph.show(counter.final),100)];
    }else if(entry.boundingClientRect.top>innerHeight){
      counter.timers.forEach(clearTimeout);
      counter.morph.finish(motionPaused?counter.final:'');
    }
  }
},{threshold:.52,rootMargin:'0px 0px -8% 0px'});
metricMorphs.forEach(counter=>numberObserver.observe(counter.element));

const hero=$('.hero'),heroStage=$('.hero-stage'),historyItems=$$('.timeline-item');
const historySection=$('#history'),historyStage=$('.history-stage');
const historyPhotos=$$('.history-photo');
const historySteps=$$('[data-history-step]');
const historyValues=historyItems.map(item=>item.dataset.year);
const historyMorph=createTextMorph($('#active-year'),motionPaused?historyValues[0]:'',historyValues);
const historyCredits=[
  '사진 · <a href="https://www.ehistory.go.kr/view/photo?mediadtl=&mediaid=19586&mediasrcgbn=PT" target="_blank" rel="noopener">e영상역사관 / 공공누리 제4유형 ↗</a>',
  '자료사진 · <a href="https://www.ehistory.go.kr/view/photo?mediadtl=&mediaid=19586&mediasrcgbn=PT" target="_blank" rel="noopener">e영상역사관 / 공공누리 제4유형 ↗</a>',
  '자료사진 · <a href="https://www.ehistory.go.kr/view/photo?mediadtl=&mediaid=19586&mediasrcgbn=PT" target="_blank" rel="noopener">e영상역사관 / 공공누리 제4유형 ↗</a>',
  '자료사진 · <a href="https://gnews.gg.go.kr/news/news_detail.do?newsType=N&number=200910211152477066C059&s_code=C059" target="_blank" rel="noopener">K-water 제공 / 경기도뉴스포털 ↗</a>',
  '사진 · <a href="https://commons.wikimedia.org/wiki/File:Sihwa_Lake_Tidal_Power_Station_01.png" target="_blank" rel="noopener">핑크로즈 / Wikimedia Commons ↗</a> · <a href="https://creativecommons.org/licenses/by/2.0/kr/" target="_blank" rel="noopener">CC BY 2.0 KR</a>'
];
function selectHistory(active){
  if(active===activeHistoryIndex)return;
  activeHistoryIndex=active;
  historyItems.forEach((item,i)=>{
    item.classList.toggle('active',i===active);
    item.inert=i!==active;
  });
  historyPhotos.forEach((photo,i)=>{
    photo.classList.toggle('active',i===active);
    photo.inert=i!==active;
  });
  historySteps.forEach((step,i)=>{
    if(i===active)step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
  });
  historyMorph.show(historyValues[active]);
  $('#history-photo-credit').innerHTML=historyCredits[active];
  $('#history-progress').style.width=`${(active+1)/historyItems.length*100}%`;
}
historySteps.forEach((step,index)=>step.addEventListener('click',()=>{
  const header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head'))||54;
  const start=scrollY+historySection.getBoundingClientRect().top-header;
  const travel=historySection.offsetHeight-historyStage.offsetHeight;
  scrollTo({top:start+travel*(index+.35)/historyItems.length,behavior:motionPaused?'instant':'smooth'});
}));
let scrollPending=false,activeHistoryIndex=-1;
function scrollUpdate(){
  scrollPending=false;
  if(floatingPointer)updatePointerTarget(document.elementFromPoint(targetX,targetY));
  const top=window.scrollY,pageDistance=document.documentElement.scrollHeight-innerHeight;
  $('.page-progress i').style.width=`${Math.min(100,top/Math.max(1,pageDistance)*100)}%`;
  const heroPosition=hero.getBoundingClientRect().top;
  const inOpening=heroPosition>56;
  document.body.classList.toggle('opening-active',inOpening);
  $('#topbar').inert=inOpening;
  $('#topbar').classList.toggle('scrolled',!inOpening);
  const progress=motionPaused?0:Math.max(0,Math.min(1,-heroPosition/(heroStage.offsetHeight*.76)));
  hero.style.setProperty('--hero-scroll',progress);
  scrollExperience();
  const historyBounds=historySection.getBoundingClientRect();
  const travel=Math.max(1,historySection.offsetHeight-historyStage.offsetHeight);
  const historyHeader=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head'))||54;
  const historyProgress=Math.max(0,Math.min(.9999,(historyHeader-historyBounds.top)/travel));
  if(historyBounds.top<innerHeight*.72&&historyBounds.bottom>54){
    selectHistory(Math.min(historyItems.length-1,Math.floor(historyProgress*historyItems.length)));
  }else if(historyBounds.top>=innerHeight){
    activeHistoryIndex=-1;
    historyMorph.finish(motionPaused?historyValues[0]:'');
  }
}
window.addEventListener('scroll',()=>{
  if(!scrollPending){
    scrollPending=true;
    requestAnimationFrame(scrollUpdate);
  }
},{passive:true});
window.addEventListener('resize',scrollUpdate);

const motionButton=$('#motion-toggle');
function syncPlayback(){
  if(motionPaused||document.hidden){
    $$('.auto-video, #dialog-video').forEach(video=>video.pause());
  }else{
    visibleVideos.forEach(playVideo);
    playDialogVideo();
  }
}
function setMotion(paused){
  motionPaused=paused;
  document.body.classList.toggle('motion-paused',paused);
  motionButton.setAttribute('aria-pressed',String(paused));
  motionButton.setAttribute('aria-label',paused?'전체 움직임 재생':'전체 움직임 일시정지');
  $('span',motionButton).textContent=paused?'▶':'Ⅱ';
  if(paused){
    hideMediaPointer();
    metricMorphs.forEach(counter=>{
      counter.timers.forEach(clearTimeout);
      counter.timers=[];
      counter.morph.finish(counter.final);
    });
    historyMorph.finish();
    archiveMorph.finish(archiveText);
  }
  syncPlayback();
  scrollUpdate();
}
motionButton.addEventListener('click',()=>setMotion(!motionPaused));
reduced.addEventListener('change',event=>setMotion(event.matches));
document.addEventListener('visibilitychange',syncPlayback);
setMotion(motionPaused);

const heroEntrance=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  heroEntrance.disconnect();
  if(motionPaused)return;
  $('.hero-media video').animate([{scale:1.075,opacity:.4},{scale:1,opacity:1}],{duration:1350,easing:'cubic-bezier(.2,.65,.18,1)'});
  $('.hero-title').animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:800,delay:180,fill:'backwards',easing:'ease-out'});
},{threshold:.65});
heroEntrance.observe(heroStage);

