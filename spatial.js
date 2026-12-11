'use strict';

// Positions on the original Figma zoning artboards, in artboard coordinates.
const planWidth=502,planHeight=276;
const mapRooms=[
  {id:'f1-lobby',floor:'1f',n:1,title:'진입 로비',description:'두 날개가 만나는 입구입니다. 미디어월 앞에서 전시, 카페, 계단으로 갈 수 있습니다.',zone:[188.401,125.924],plan:[145,156],media:'lobby'},
  {id:'f1-principle',floor:'1f',n:2,title:'물의 원리 전시',description:'물의 움직임과 조력발전 장치를 함께 볼 수 있습니다.',zone:[288.858,146.303],plan:[220,117],media:'exhibition-a'},
  {id:'f1-listening',floor:'1f',n:3,title:'레나드 효과 청음실',description:'앉아서 물의 영상과 소리를 감상할 수 있습니다.',zone:[384.428,197.718],plan:[343,115],media:'listening'},
  {id:'f1-components',floor:'1f',n:4,title:'조력발전 부품 체험관',description:'발전에 쓰이는 기어와 부품을 살펴보는 공간입니다.',zone:[348.046,130.314],plan:[310,75],media:'exhibition-b'},
  {id:'f1-core',floor:'1f',n:5,title:'계단 및 엘리베이터',description:'로비 옆에서 계단이나 엘리베이터로 2층에 갈 수 있습니다.',zone:[131.386,97.3956],plan:[61,175]},
  {id:'f1-cafe',floor:'1f',n:6,title:'카페·휴게 공간',description:'로비에서 짧은 날개로 들어가면 유리창이 있는 카페와 휴게 공간이 나옵니다.',zone:[85.2306,135.33],plan:[77,232]},
  {id:'f2-arrival',floor:'2f',n:1,title:'2층 진입부',description:'계단과 엘리베이터에서 나오면 복도를 따라 전시실로 갈 수 있습니다.',zone:[124.327,93.9474],plan:[61,178]},
  {id:'f2-media',floor:'2f',n:2,title:'물결 미디어 갤러리',description:'긴 날개 중앙에서 물의 움직임을 영상으로 볼 수 있습니다.',zone:[295.917,151.632],plan:[218,130],media:'corridor'},
  {id:'f2-energy',floor:'2f',n:3,title:'조력에너지 전시',description:'긴 외벽을 따라 조력발전 장치와 부품을 전시합니다.',zone:[380.083,150.064],plan:[309,80],media:'tidal-energy'},
  {id:'f2-shop',floor:'2f',n:4,title:'기념품점',description:'관람을 마치고 계단 쪽으로 돌아올 때 들를 수 있습니다.',zone:[219.896,79.5255],plan:[109,82],media:'shop'},
  {id:'f2-lounge',floor:'2f',n:5,title:'라운지',description:'물과 조명이 반사되는 벽 앞에서 쉴 수 있습니다.',zone:[85.2306,134.076],plan:[80,232],media:'lounge'}
];
const galleryLocations={lobby:'f1-lobby','exhibition-a':'f1-principle','exhibition-b':'f1-components',showcase:'f1-principle',listening:'f1-listening',corridor:'f2-media','tidal-energy':'f2-energy',shop:'f2-shop',lounge:'f2-lounge'};
const mapRoot=$('#space-location');
const previews=new Map(['1f','2f'].map(floor=>[floor,$(`#map-preview-${floor}`)]));
const planSizes={'1f':[383,275],'2f':[379,282]};
let visiblePreview,selectedFloor='1f',stairsTimer=0,arrivalUntil=0;
function roomPlan(room){return `assets/spatial/plan-${room.floor}.svg`;}
function setRoomPoint(element,{zone:[x,y]}){
  element.style.setProperty('--pin-x',`${x/planWidth*100}%`);
  element.style.setProperty('--pin-y',`${y/planHeight*100}%`);
}
function setPlanPoint(element,room){
  const [width,height]=planSizes[room.floor];
  element.style.setProperty('--pin-x',`${room.plan[0]/width*100}%`);
  element.style.setProperty('--pin-y',`${room.plan[1]/height*100}%`);
}
for(const floor of ['1f','2f']){
  const rooms=mapRooms.filter(room=>room.floor===floor);
  const pins=$(`#zoning-pins-${floor}`),list=$(`#location-rooms-${floor}`);
  pins.innerHTML=rooms.map(room=>`<button class="location-pin ${room.n===1?'start-pin':''}" type="button" data-room="${room.id}" aria-label="${floor.toUpperCase()} ${room.n} ${room.title} 이미지 보기" aria-haspopup="dialog"><span>${room.n}</span></button>`).join('');
  list.innerHTML=rooms.map(room=>`<button class="location-room" type="button" data-room="${room.id}" aria-haspopup="dialog"><span>${numberLabel(room.n)}</span><strong>${room.title}</strong></button>`).join('');
  $$('.location-pin',pins).forEach((pin,i)=>setRoomPoint(pin,rooms[i]));
  const routes=document.createElementNS('http://www.w3.org/2000/svg','svg');
  routes.setAttribute('viewBox',`0 0 ${planWidth} ${planHeight}`);
  routes.setAttribute('aria-hidden','true');routes.classList.add('map-routes');
  routes.innerHTML=rooms.slice(0,-1).map((room,index)=>{
    const [x,y]=room.zone,[nx,ny]=rooms[index+1].zone;
    const path=`M ${x} ${y} Q ${(x+nx)/2} ${(y+ny)/2-12} ${nx} ${ny}`;
    const maskId=`route-mask-${room.id}`;
    return `<defs><mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="${planWidth}" height="${planHeight}"><path d="${path}" pathLength="1" class="route-mask"/></mask></defs><g data-route="${room.id}" mask="url(#${maskId})"><path d="${path}" class="route-line"/></g>`;
  }).join('');
  pins.before(routes);
}
function hideRoomPreview(){
  if(visiblePreview)visiblePreview.hidden=true;
  visiblePreview=null;
  $('.location-pin.previewed',mapRoot)?.classList.remove('previewed');
  $$('.map-routes .active,.route-mask.active',mapRoot).forEach(node=>node.classList.remove('active'));
}
function showRoomPreview(room,preferPlan=false){
  hideRoomPreview();
  const preview=previews.get(room.floor),marker=$(`.location-pin[data-room="${room.id}"]`,mapRoot);
  const img=$('img',preview),pin=$('.map-preview-pin',preview),isPlan=preferPlan||!room.media;
  const src=isPlan?roomPlan(room):room.media==='shop'?videoPoster({key:'shop'}):asset(room.media,'webp');
  preview.classList.toggle('plan-preview',isPlan);
  preview.classList.toggle('arrival-preview',preferPlan);
  preview.classList.toggle('preview-below',marker.getBoundingClientRect().top<260);
  if(img.getAttribute('src')!==src)img.src=src;
  img.alt=room.title+(isPlan?' 평면도':' 렌더링');
  pin.hidden=!isPlan;
  if(isPlan){setPlanPoint(pin,room);pin.textContent=room.n;preview.style.setProperty('--plan-ratio',planSizes[room.floor].join('/'));}
  $('figcaption span',preview).textContent=`${room.floor.toUpperCase()} · ${room.title}`;
  setRoomPoint(preview,room);preview.hidden=false;marker.classList.add('previewed');
  $(`[data-route="${room.id}"]`,mapRoot)?.classList.add('active');
  $(`#route-mask-${room.id} .route-mask`,mapRoot)?.classList.add('active');
  visiblePreview=preview;
}
function setFloor(floor){
  clearTimeout(stairsTimer);hideRoomPreview();selectedFloor=floor;
  mapRoot.classList.toggle('upper-floor-active',floor==='2f');
  mapRoot.dataset.activeFloor=floor;
  $$('.location-floor',mapRoot).forEach(panel=>{
    const active=panel.id===`map-floor-${floor}`;
    panel.classList.toggle('is-active',active);panel.inert=!active;panel.setAttribute('aria-hidden',String(!active));
  });
  $$('[data-floor-tab]',mapRoot).forEach(tab=>{
    const active=tab.dataset.floorTab===floor;
    tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
  });
  mapRoot.classList.toggle('stairs-active',floor==='2f');
}
function ascendFloor(){
  arrivalUntil=performance.now()+2200;
  setFloor('2f');
  showRoomPreview(mapRooms.find(room=>room.id==='f2-arrival'),true);
}
$$('[data-floor-tab]').forEach(tab=>{
  tab.addEventListener('click',()=>setFloor(tab.dataset.floorTab));
  tab.addEventListener('keydown',event=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
    event.preventDefault();
    const floor=event.key==='Home'?'1f':event.key==='End'?'2f':selectedFloor==='1f'?'2f':'1f';
    setFloor(floor);$(`[data-floor-tab="${floor}"]`).focus();
  });
});
function selectLocation(room){
  if(selectedFloor!==room.floor)setFloor(room.floor);
  $$('button[data-room]',mapRoot).forEach(button=>{
    if(button.dataset.room===room.id)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');
  });
  $(`#location-note-${room.floor}`).textContent=room.description;
  $(`#location-note-${room.floor==='2f'?'1f':'2f'}`).textContent='';
}
for(const button of $$('button[data-room]',mapRoot)){
  const room=mapRooms.find(item=>item.id===button.dataset.room);
  function enter(){
    if(dialog.open)return;
    arrivalUntil=0;showRoomPreview(room);
    if(room.id==='f1-core')stairsTimer=setTimeout(ascendFloor,motionPaused?0:950);
  }
  function leave(){clearTimeout(stairsTimer);if(performance.now()<arrivalUntil)return;if(!button.matches(':focus-visible'))hideRoomPreview();}
  button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'&&mouse.matches)enter();});
  button.addEventListener('pointerleave',leave);
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))enter();});
  button.addEventListener('blur',()=>{clearTimeout(stairsTimer);if(performance.now()>=arrivalUntil)hideRoomPreview();});
  button.addEventListener('click',()=>{
    if(room.id==='f1-core'){ascendFloor();return;}
    clearTimeout(stairsTimer);hideRoomPreview();selectLocation(room);openDialog(room.media,button,true,room.media?null:room);
  });
}
setFloor('1f');
function locateGallerySpace(key){
  const room=mapRooms.find(item=>item.id===galleryLocations[key]);if(!room)return;
  hideRoomPreview();setFloor(room.floor);selectLocation(room);
  mapRoot.scrollIntoView({behavior:motionPaused?'instant':'smooth',block:'start'});
  $(`#map-heading-${room.floor}`).focus({preventScroll:true});
}
function createPlanTooltip(parent,id){
  const tip=document.createElement('figure');tip.className='plan-tooltip';tip.id=id;tip.hidden=true;tip.setAttribute('role','tooltip');
  tip.innerHTML='<div class="plan-tooltip-image"><img alt=""><span class="map-preview-pin"></span></div><figcaption></figcaption>';
  parent.append(tip);return tip;
}
const pagePlanTooltip=createPlanTooltip(document.body,'page-plan-tooltip');
const dialogPlanTooltip=createPlanTooltip(dialog,'dialog-plan-tooltip');
let shownPlanTooltip,tooltipButton;
function hidePlanTooltip(){
  if(shownPlanTooltip)shownPlanTooltip.hidden=true;
  tooltipButton?.removeAttribute('aria-describedby');shownPlanTooltip=null;tooltipButton=null;
}
function showPlanTooltip(button,key){
  const room=mapRooms.find(item=>item.id===galleryLocations[key]);if(!room)return;
  hidePlanTooltip();
  const tip=dialog.open?dialogPlanTooltip:pagePlanTooltip;
  const img=$('img',tip);img.src=roomPlan(room);img.alt=`${room.floor.toUpperCase()} ${room.title} 평면 위치`;
  setPlanPoint($('.map-preview-pin',tip),room);$('.map-preview-pin',tip).textContent=room.n;
  tip.style.setProperty('--plan-ratio',planSizes[room.floor].join('/'));
  $('figcaption',tip).textContent=`${room.floor.toUpperCase()} · ${room.title}`;
  tip.hidden=false;shownPlanTooltip=tip;tooltipButton=button;button.setAttribute('aria-describedby',tip.id);
  const anchor=button.getBoundingClientRect(),bounds=tip.getBoundingClientRect();
  tip.style.left=`${Math.max(14,Math.min(innerWidth-bounds.width-14,anchor.right-bounds.width))}px`;
  tip.style.top=`${anchor.top>bounds.height+16?anchor.top-bounds.height-12:Math.min(innerHeight-bounds.height-14,anchor.bottom+12)}px`;
}
function bindPlanTooltip(button,key){
  const resolvedKey=()=>typeof key==='function'?key():key;
  button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'&&mouse.matches)showPlanTooltip(button,resolvedKey());});
  button.addEventListener('pointerleave',hidePlanTooltip);
  button.addEventListener('focus',()=>showPlanTooltip(button,resolvedKey()));
  button.addEventListener('blur',hidePlanTooltip);
  button.addEventListener('click',hidePlanTooltip);
}
for(const card of $$('.space-card')){
  const key=card.dataset.space;if(!galleryLocations[key])continue;
  const button=document.createElement('button');button.type='button';button.className='space-location-button';button.textContent='위치 보기 ↗';
  button.setAttribute('aria-label',$('h3',card).textContent+' 위치 보기');
  bindPlanTooltip(button,key);button.addEventListener('click',()=>locateGallerySpace(key));$('.space-actions',card).appendChild(button);
}
bindPlanTooltip($('#dialog-location'),()=>spaces[dialogIndex].key);
$('#dialog-location').addEventListener('click',()=>{
  const key=spaces[dialogIndex].key;dialog.dataset.locationNavigation='true';dialog.close();locateGallerySpace(key);
});
dialog.addEventListener('close',hidePlanTooltip);
window.addEventListener('scroll',hidePlanTooltip,{passive:true});
window.addEventListener('resize',hidePlanTooltip);
