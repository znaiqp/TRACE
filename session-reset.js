// Restart the presentation 20 minutes after this page was opened.
(() => {
  const duration = 20 * 60 * 1000;
  const deadline = Date.now() + duration;
  let restarting = false;

  function returnToOpening() {
    if (restarting || Date.now() < deadline) return;
    restarting = true;
    history.scrollRestoration = 'manual';
    history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    location.reload();
  }

  window.setTimeout(returnToOpening, duration);
  // Background tabs can delay timers; also check when the page becomes active.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) returnToOpening();
  });
  window.addEventListener('pageshow', returnToOpening);
})();
