/* Banx Games — fullscreen is requested from the visitor's own tap. */
(() => {
  'use strict';
  const root = 'https://banx-free-drawing.kindsorrel.chatgpt.site/';
  const apps = {'colour-club':'Colour Club Mini','infinity-studio':'Infinity Studio'};
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const sessions = new Map();
  function createSession(slug) {
    const title = apps[slug];
    const url = root + slug + '/';
    const modal = document.createElement('dialog');
    modal.className = 'drawingWindow';
    modal.setAttribute('aria-label', title);
    modal.innerHTML = '<div class="drawingStage"><div class="drawingBar">' +
      '<button type="button" class="drawBack" autofocus>Back</button>' +
      '<strong></strong><a class="drawDirect" target="_blank" rel="noopener">Open in tab</a>' +
      '<button type="button" class="drawExpand" aria-label="Enter full screen">' +
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path/></svg></button>' +
      '</div><iframe title="" allow="fullscreen" allowfullscreen referrerpolicy="no-referrer"></iframe></div>';
    const stage = modal.querySelector('.drawingStage');
    const frame = modal.querySelector('iframe');
    const expand = modal.querySelector('.drawExpand');
    const direct = modal.querySelector('.drawDirect');
    const back = modal.querySelector('.drawBack');
    const heading = modal.querySelector('strong');
    heading.textContent = title;
    const favicon = slug === 'infinity-studio' && document.querySelector('link[rel="icon"]');
    const previousIcon = favicon && favicon.getAttribute('href');
    const studioIcon = '/media/infinity-studio-brush.png';
    if (slug === 'infinity-studio') {
      const mark = document.createElement('img');
      mark.className = 'studioBarIcon';
      mark.src = studioIcon;
      mark.alt = '';
      mark.width = mark.height = 32;
      heading.before(mark);
    }
    direct.href = url;
    direct.title = 'Open ' + title + ' separately if it does not load here';
    frame.title = title;
    const enter = stage.requestFullscreen || stage.webkitRequestFullscreen;
    const leave = document.exitFullscreen || document.webkitExitFullscreen;
    const full = () => (document.fullscreenElement || document.webkitFullscreenElement) === stage;
    const sync = () => {
      const active = full();
      expand.hidden = !enter || !leave || document.fullscreenEnabled === false;
      expand.title = active ? 'Exit full screen' : 'Enter full screen';
      expand.setAttribute('aria-label', expand.title);
      expand.querySelector('path').setAttribute('d',active ?
        'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6' :
        'M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6');
    };
    async function toggle() {
      try {
        if (full()) await leave.call(document);
        else if (!expand.hidden) await enter.call(stage, {navigationUI:'hide'});
      } catch (_) { /* Keep the full-window drawing area on unsupported browsers. */ }
      sync();
    }
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    expand.addEventListener('click', toggle);
    back.addEventListener('click', () => modal.close());
    modal.addEventListener('close', () => {
      if (favicon && previousIcon) favicon.setAttribute('href', previousIcon);
      if (full()) toggle();
      document.documentElement.classList.remove('drawingActive');
    });
    document.body.appendChild(modal);
    // Keep each canvas mounted when switching apps to preserve work in progress.
    return () => {
      modal.showModal();
      if (favicon) favicon.setAttribute('href', studioIcon);
      document.documentElement.classList.add('drawingActive');
      sync();
      if (!full()) toggle();
      if (!frame.hasAttribute('src')) frame.src = url;
    };
  }

  document.querySelectorAll('button[data-drawing]').forEach(button => {
    const slug = button.dataset.drawing;
    if (!Object.prototype.hasOwnProperty.call(apps,slug)) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      try {
        if (!sessions.has(slug)) sessions.set(slug,createSession(slug));
        sessions.get(slug)();
      } catch (_) { window.open(root + slug + '/', '_blank', 'noopener'); }
    });
  });
})();
