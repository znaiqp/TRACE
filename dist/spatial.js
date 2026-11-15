'use strict';

// Positions on the original Figma zoning artboards, in artboard coordinates.
const planWidth=483.283,planHeight=265.806;
const mapRooms=[
  {id:'f1-lobby',floor:'1f',n:1,title:'진입 로비',description:'두 날개가 만나는 입구입니다. 미디어월 앞에서 전시, 카페, 계단으로 갈 수 있습니다.',zone:[181.524,121.324],media:'lobby'},
  {id:'f1-principle',floor:'1f',n:2,title:'물의 원리 전시',description:'물의 움직임과 조력발전 장치를 함께 볼 수 있습니다.',zone:[278.304,140.954],media:'exhibition-a'},
  {id:'f1-listening',floor:'1f',n:3,title:'레나드 효과 청음실',description:'앉아서 물의 영상과 소리를 감상할 수 있습니다.',zone:[370.384,190.494],media:'listening'},
  {id:'f1-components',floor:'1f',n:4,title:'조력발전 부품 체험관',description:'발전에 쓰이는 기어와 부품을 살펴보는 공간입니다.',zone:[335.334,125.554],media:'exhibition-b'},
  {id:'f1-core',floor:'1f',n:5,title:'계단 및 엘리베이터',description:'로비 옆에서 계단이나 엘리베이터로 2층에 갈 수 있습니다.',zone:[126.584,93.834]},
  {id:'f1-cafe',floor:'1f',n:6,title:'카페·휴게 공간',description:'로비에서 짧은 날개로 들어가면 유리창이 있는 카페와 휴게 공간이 나옵니다.',zone:[82.114,130.384]},
  {id:'f2-arrival',floor:'2f',n:1,title:'2층 진입부',description:'계단과 엘리베이터에서 나오면 복도를 따라 전시실로 갈 수 있습니다.',zone:[119.784,90.514],media:'corridor'},
  {id:'f2-media',floor:'2f',n:2,title:'물결 미디어 갤러리',description:'긴 날개 중앙에서 물의 움직임을 영상으로 볼 수 있습니다.',zone:[285.104,146.094]},
  {id:'f2-energy',floor:'2f',n:3,title:'조력에너지 전시',description:'긴 외벽을 따라 조력발전 장치와 부품을 전시합니다.',zone:[366.194,144.584],media:'tidal-energy'},
  {id:'f2-shop',floor:'2f',n:4,title:'기념품점',description:'관람을 마치고 계단 쪽으로 돌아올 때 들를 수 있습니다.',zone:[211.864,76.624],media:'shop'},
  {id:'f2-lounge',floor:'2f',n:5,title:'라운지',description:'물과 조명이 반사되는 벽 앞에서 쉴 수 있습니다.',zone:[82.114,129.174],media:'lounge'}
];
const galleryLocations={lobby:'f1-lobby','exhibition-a':'f1-principle','exhibition-b':'f1-components',showcase:'f1-principle',listening:'f1-listening',corridor:'f2-arrival','tidal-energy':'f2-energy',shop:'f2-shop',lounge:'f2-lounge'};
const mapRoot=$('#space-location');
const previews=new Map(['2f','1f'].map(floor=>[floor,$(`#map-preview-${floor}`)]));
let visiblePreview;

function roomPlan(room){
  return `assets/spatial/zoning-${room.floor}.svg`;
}
function setRoomPoint(element,{zone:[x,y]}){
  element.style.setProperty('--pin-x',`${x/planWidth*100}%`);
  element.style.setProperty('--pin-y',`${y/planHeight*100}%`);
}

for(const floor of ['2f','1f']){
  const rooms=mapRooms.filter(room=>room.floor===floor);
  const pins=$(`#zoning-pins-${floor}`);
  const list=$(`#location-rooms-${floor}`);
  pins.innerHTML=rooms.map(room=>`
    <button class="location-pin ${room.n===1?'start-pin':''}" type="button" data-room="${room.id}" aria-label="${floor.toUpperCase()} ${room.n} ${room.title} 이미지 보기" aria-haspopup="dialog">
      <span>${room.n}</span>
    </button>`).join('');
  list.innerHTML=rooms.map(room=>`
    <button class="location-room" type="button" data-room="${room.id}" aria-haspopup="dialog">
      <span>${numberLabel(room.n)}</span><strong>${room.title}</strong>
    </button>`).join('');
  $$('.location-pin',pins).forEach((pin,i)=>setRoomPoint(pin,rooms[i]));
  const routes=document.createElementNS('http://www.w3.org/2000/svg','svg');
  routes.setAttribute('viewBox',`0 0 ${planWidth} ${planHeight}`);
  routes.setAttribute('aria-hidden','true');
  routes.classList.add('map-routes');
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
  $$('.map-routes .active',mapRoot).forEach(route=>route.classList.remove('active'));
  $$('.route-mask.active',mapRoot).forEach(mask=>mask.classList.remove('active'));
}

function showRoomPreview(room){
  hideRoomPreview();
  const preview=previews.get(room.floor);
  const marker=$(`.location-pin[data-room="${room.id}"]`,mapRoot);
  const img=$('img',preview),pin=$('.map-preview-pin',preview);
  const src=room.media?asset(room.media,'webp'):roomPlan(room);
  preview.classList.toggle('plan-preview',!room.media);
  preview.classList.toggle('preview-below',marker.getBoundingClientRect().top<230);
  if(img.getAttribute('src')!==src)img.src=src;
  img.alt=room.title+(room.media?' 렌더링':' 배치도');
  pin.hidden=!!room.media;
  if(!room.media){
    setRoomPoint(pin,room);
    pin.textContent=room.n;
  }
  $('figcaption span',preview).textContent=`${room.floor.toUpperCase()} · ${numberLabel(room.n)}  ${room.title}`;
  setRoomPoint(preview,room);
  preview.hidden=false;
  marker.classList.add('previewed');
  $(`[data-route="${room.id}"]`,mapRoot)?.classList.add('active');
  $(`#route-mask-${room.id} .route-mask`,mapRoot)?.classList.add('active');
  visiblePreview=preview;
}

function selectLocation(room){
  $$('button[data-room]',mapRoot).forEach(button=>{
    if(button.dataset.room===room.id)button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  });
  const note=$(`#location-note-${room.floor}`);
  note.textContent=room.description;
  const otherFloor=room.floor==='2f'?'1f':'2f';
  $(`#location-note-${otherFloor}`).textContent='';
  mapRoot.classList.toggle('stairs-active',room.floor==='2f');
  $('#stairs-status').textContent=room.floor==='2f'?'2층으로 올라가는 계단이 화살표로 표시됩니다.':'1층에서 2층으로 올라가는 계단은 5번입니다.';
}

for(const button of $$('button[data-room]',mapRoot)){
  const room=mapRooms.find(item=>item.id===button.dataset.room);
  button.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'&&mouse.matches&&!dialog.open)showRoomPreview(room);
  });
  button.addEventListener('pointerleave',()=>{
    if(!button.matches(':focus-visible'))hideRoomPreview();
  });
  button.addEventListener('focus',()=>{
    if(button.matches(':focus-visible')&&!dialog.open)showRoomPreview(room);
  });
  button.addEventListener('blur',hideRoomPreview);
  button.addEventListener('click',()=>{
    hideRoomPreview();
    selectLocation(room);
    openDialog(room.media,button,true,room.media?null:room);
  });
}

function locateGallerySpace(key){
  const room=mapRooms.find(item=>item.id===galleryLocations[key]);
  if(!room)return;
  hideRoomPreview();
  selectLocation(room);
  const row=$(`#map-floor-${room.floor}`);
  row.scrollIntoView({behavior:motionPaused?'instant':'smooth',block:'start'});
  $(`#map-heading-${room.floor}`).focus({preventScroll:true});
  if(key==='showcase')$('#location-note-1f').textContent='쇼케이스는 1층 물의 원리 전시 구역의 진열 공간입니다.';
}

for(const card of $$('.space-card')){
  const key=card.dataset.space;
  if(!galleryLocations[key])continue;
  const button=document.createElement('button');
  button.type='button';
  button.className='space-location-button';
  button.textContent='위치 보기 ↗';
  button.setAttribute('aria-label',$('h3',card).textContent+' 위치 보기');
  button.addEventListener('click',()=>locateGallerySpace(key));
  $('.space-actions',card).appendChild(button);
}
$('#dialog-location').addEventListener('click',()=>{
  const key=spaces[dialogIndex].key;
  dialog.dataset.locationNavigation='true';
  dialog.close();
  locateGallerySpace(key);
});
