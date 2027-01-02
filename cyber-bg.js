/* cyber-bg.js - legacy filename, kept so existing page includes keep working.
   The animated network/particle background was replaced by Aurora gradient
   waves, mounted by header.js and styled in header.css on every page
   (page accent colour, dark/light, reduced motion, pause when hidden,
   lighter blur and fewer waves on mobile). This stub only removes any
   canvas an older cached copy may have left behind. */
(function () {
  'use strict';
  window.__cyberBg = true;
  function clean() {
    var old = document.getElementById('cyber-bg');
    if (old) old.remove();
  }
  clean();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', clean);
  }
})();
