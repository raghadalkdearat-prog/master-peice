(() => {const refresh=()=>{if(!document.hidden && window.WakeelData?.uid)WakeelData.refresh().catch(()=>{});};setInterval(refresh,15000);document.addEventListener("visibilitychange",refresh);})();
