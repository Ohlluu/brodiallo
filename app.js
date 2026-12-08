/* Collapse the navigation on small screens when JavaScript is available. */
(function () {
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var header = burger.closest('header');

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  }

  header.classList.add('has-menu');
  burger.hidden = false;
  burger.addEventListener('click', function () {
    setOpen(burger.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) setOpen(false);
  });

  header.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      burger.focus();
    }
  });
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

/* Reveal an expandable section reached from a saved link. */
(function () {
  function revealSection() {
    var section = document.getElementById(window.location.hash.slice(1));
    if (section && section.tagName === 'DETAILS' && !section.open) {
      section.open = true;
      section.scrollIntoView();
    }
  }

  revealSection();
  window.addEventListener('hashchange', revealSection);
})();
