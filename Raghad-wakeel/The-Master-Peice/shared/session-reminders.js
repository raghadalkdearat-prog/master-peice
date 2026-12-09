/* Local reminders: check while open and catch up when returning to the app. */
(() => {
  'use strict';
  const check=()=>WakeelData.sessionDue();
  check();
  setInterval(check,15000);
  window.addEventListener('focus',check);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
})();
