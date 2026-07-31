/* Page-specific visual clusters: distribute supplied care themes instead of repeating all assets. */
(function () {
  const path = location.pathname.toLowerCase(), page = path.split('/').pop() || 'index.html', base = path.includes('/games/') ? '../' : '';
  if (page === 'index.html') return;
  if (page === 'home.html') return;
  const plan = {
    'routine.html': 'cane-support', 'meds.html': 'pharmacy',
    'medicine.html': 'medicine', 'family.html': 'active-senior', 'contacts.html': 'consultation',
    'caregiver.html': 'consultation', 'games.html': 'active-senior', 'alarms.html': 'medicine',
    'calendar.html': 'cane-support', 'sounds.html': 'pharmacy', 'bingo.html': 'active-senior',
    'jigsaw.html': 'cane-support', 'memory-cards.html': 'active-senior', 'wordsearch.html': 'cane-support'
  };
  const asset = plan[page] || 'active-senior';
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'care-logo-cluster.css'; document.head.appendChild(css);
  function addCluster() {
    if (document.querySelector('.care-logo-cluster')) return;
    const mount = document.querySelector('main, .container, .game-container') || document.body;
    const cluster = document.createElement('div'); cluster.className = 'care-logo-cluster'; cluster.dataset.illustration = asset; cluster.setAttribute('aria-label', 'Care support illustration');
    const image = document.createElement('img'); image.src = `${base}assets/care-icons/${asset}.svg`; image.alt = ''; cluster.appendChild(image);
    mount.appendChild(cluster);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCluster); else addCluster();
}());
