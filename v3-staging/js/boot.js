// Loads first: makes any startup failure visible instead of a blank screen.
window.addEventListener('error', function (e) {
  var m = document.getElementById('msg'); if (!m) return;
  m.textContent = 'Load error: ' + (e.message || 'could not load ' + ((e.target && e.target.src) || 'a file')) + '. Reload the page.';
  m.className = 'bad';
}, true);
