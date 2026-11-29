/* Mobile nav toggle + sticky masthead condense */
(function () {
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var navbar = document.querySelector('.navbar');

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // close the menu after tapping a link
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  // reveal the small wordmark once the nameplate scrolls past
  var sentinel = document.querySelector('.nameplate');
  if ('IntersectionObserver' in window && sentinel) {
    new IntersectionObserver(function (entries) {
      navbar.classList.toggle('is-stuck', !entries[0].isIntersecting);
    }, { threshold: 0 }).observe(sentinel);
  }
})();

/* Filter the archive while keeping episode links available without JavaScript. */
(function () {
  var controls = document.getElementById('archive-controls');
  if (!controls) return;

  var query = document.getElementById('episode-query');
  var show = document.getElementById('episode-show');
  var status = document.getElementById('archive-status');
  var entries = document.querySelectorAll('.archive-entry');
  var requestedShow = new URLSearchParams(window.location.search).get('show');

  function filterEpisodes() {
    var terms = query.value.toLowerCase().trim().split(/\s+/);
    var visible = 0;

    entries.forEach(function (entry) {
      var text = entry.textContent.toLowerCase();
      var matchesQuery = terms.every(function (term) {
        return text.indexOf(term) !== -1;
      });
      var matchesShow = !show.value || entry.dataset.show === show.value;
      entry.hidden = !matchesQuery || !matchesShow;
      if (!entry.hidden) visible++;
    });

    status.textContent = visible
      ? visible + (visible === 1 ? ' episode' : ' episodes')
      : 'No episodes match your search.';
  }

  show.value = requestedShow || '';
  if (show.selectedIndex === -1) show.value = '';
  controls.hidden = false;
  controls.addEventListener('submit', function (event) {
    event.preventDefault();
    filterEpisodes();
  });
  query.addEventListener('input', filterEpisodes);
  show.addEventListener('change', filterEpisodes);
  filterEpisodes();
})();
