const opening = document.querySelector('.opening');
const lockedContent = document.querySelectorAll('main > section:not(.opening), #topbar, #mobile-menu, .footer');
const skipLink = document.querySelector('.skip-link');
let openingLocked = !location.hash || location.hash === '#opening';
function setOpeningLock(locked) {
  openingLocked = locked;
  document.documentElement.classList.toggle('opening-locked', locked);
  lockedContent.forEach(element => { element.inert = locked; });
  skipLink.setAttribute('href', locked ? '#opening' : '#intro');
}
setOpeningLock(openingLocked);
let entering=false;
opening.querySelector('.opening-enter').addEventListener('click', event => {
  event.preventDefault();
  if(entering)return;
  entering=true;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('motion-paused');
  if(reduce){setOpeningLock(false);location.hash='home';return;}
  document.body.classList.add('opening-transition');
  setTimeout(()=>{
    setOpeningLock(false);
    history.replaceState(null,'','#home');
    document.querySelector('#home').scrollIntoView({behavior:'instant',block:'start'});
    document.querySelector('#home').focus({preventScroll:true});
    requestAnimationFrame(()=>document.body.classList.remove('opening-transition'));
    entering=false;
  },620);
});
// Explicit section links and browser history can resume the selected section.
window.addEventListener('hashchange', () => {
  if (openingLocked && location.hash && location.hash !== '#opening') setOpeningLock(false);
});
