/* Lightweight progressive enhancement, informed by the FLoRe project's
   viewport-aware media pattern and CRAG's example selectors. No runtime dependencies. */
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const menu = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  const setMenu = (open) => {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mobileNav.hidden = !open;
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Shared keyboard behavior for the demonstration and evaluation tab sets.
  function keyboardTabs(tabs, activate) {
    tabs.forEach((tab, index) => tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      activate(tabs[next]);
    }));
  }

  const demoTabs = [...document.querySelectorAll('[data-demo]')];
  const videos = [...document.querySelectorAll('.video-panel video')];
  let activeVideo = videos[0];
  const wantsPlayback = new WeakMap(videos.map(v => [v, v.dataset.auto === 'true' && !reducedMotion.matches]));
  const automaticPauses = new WeakSet();
  let videoInView = false;
  let playTimer;
  const captions = {
    mixed: 'Real-world rollouts across different tool geometries. Four separate real-world rollouts are shown in a four-panel layout. The robot begins with the object already held in its hand.',
    pliers: 'Pliers reorientation from different initial grasps. The four panels show real-world rollouts, including operator placement at the beginning of some sequences.',
    flat: 'Real-world reorientation of flat objects. These rollouts show the fingers changing contact while the object remains within the hand.',
    bottle: 'Full-length rollouts with a bottle-shaped object. Press play to inspect the complete 1 minute 41 second recording; this clip does not start automatically.'
  };
  const pauseAutomatically = video => {
    if (!video.paused) { automaticPauses.add(video); video.pause(); }
  };
  const play = video => {
    if (video.dataset.src) { video.src = video.dataset.src; delete video.dataset.src; video.load(); }
    video.play().catch(() => { /* Native controls remain available when autoplay is blocked. */ });
  };
  videos.forEach(video => {
    video.addEventListener('play', () => wantsPlayback.set(video, true));
    video.addEventListener('pause', () => {
      if (automaticPauses.has(video)) automaticPauses.delete(video);
      else wantsPlayback.set(video, false);
    });
    video.addEventListener('ended', () => wantsPlayback.set(video, false));
  });
  function chooseDemo(tab) {
    clearTimeout(playTimer);
    videos.forEach(pauseAutomatically);
    demoTabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    activeVideo = document.querySelector(`#${tab.getAttribute('aria-controls')} video`);
    // Load on selection so native controls, duration, and seeking work before playback.
    if (activeVideo.dataset.src) { activeVideo.src = activeVideo.dataset.src; delete activeVideo.dataset.src; activeVideo.load(); }
    const auto = tab.dataset.demo !== 'bottle' && !reducedMotion.matches;
    wantsPlayback.set(activeVideo, auto);
    if (auto && videoInView) play(activeVideo);
    document.getElementById('demo-caption').textContent = captions[tab.dataset.demo];
  }
  demoTabs.forEach(tab => tab.addEventListener('click', () => chooseDemo(tab)));
  keyboardTabs(demoTabs, chooseDemo);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      clearTimeout(playTimer);
      videoInView = entries[entries.length - 1].isIntersecting;
      if (videoInView && wantsPlayback.get(activeVideo) && !document.hidden) {
        playTimer = setTimeout(() => play(activeVideo), 350);
      } else videos.forEach(pauseAutomatically);
    }, { threshold: 0.2 }).observe(document.querySelector('.video-stage'));
  }
  document.addEventListener('visibilitychange', () => {
    clearTimeout(playTimer);
    if (document.hidden) videos.forEach(pauseAutomatically);
    else if (videoInView && wantsPlayback.get(activeVideo)) play(activeVideo);
  });
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    clearTimeout(playTimer);
    videos.forEach(video => { wantsPlayback.set(video, false); pauseAutomatically(video); });
  });

  // Values transcribed from the manuscript's comparison and real-world evaluation tables.
  const results = {
    sim: { name: 'Isaac Lab', values: [99.9, 100, 90.7, 99.2, 92.8, 100], mean: 97.1, baseline: 76.2, context: 'In-domain evaluation in the training simulator.', note: 'Simulation evaluation starts from demonstrated initial grasps; success is averaged within each tool, then across tools. GfR (Generalizing from References) is adapted to the same task.' },
    transfer: { name: 'MuJoCo · sim-to-sim', values: [93.3, 67.4, 72.1, 67.5, 85.4, 95.2], mean: 80.1, baseline: 62.5, context: 'Transfer to a second simulator without additional training.', note: 'Policies trained in Isaac Lab are evaluated in MuJoCo without retraining. Success is averaged across the six tools.' },
    real: { name: 'Real robot · zero-shot', values: [100, 50, 40, 70, 80, 90], mean: 71.7, baseline: 36.7, context: '43 successful trials out of 60, with no real-robot fine-tuning.', note: 'Ten trials per tool on the UR10e–WUJI2 system, using 3D-printed objects. The operator places each object in its initial grasp; the policy then performs the reorientation.' }
  };
  const settingTabs = [...document.querySelectorAll('[data-setting]')];
  function chooseSetting(tab) {
    const data = results[tab.dataset.setting];
    settingTabs.forEach(item => { item.setAttribute('aria-selected', String(item === tab)); item.tabIndex = item === tab ? 0 : -1; });
    document.getElementById('results-panel').setAttribute('aria-labelledby', tab.id);
    document.getElementById('setting-name').textContent = data.name;
    document.querySelectorAll('#tool-bars .bar-row').forEach((row, index) => {
      row.querySelector('.bar-fill').style.setProperty('--value', `${data.values[index]}%`);
      row.querySelector('.bar-value').textContent = `${data.values[index].toFixed(1)}%`;
    });
    const total = document.getElementById('result-total');
    total.replaceChildren(document.createTextNode(data.mean.toFixed(1)), Object.assign(document.createElement('span'), {textContent: '%'}));
    document.getElementById('baseline-total').textContent = `${data.baseline.toFixed(1)}%`;
    document.getElementById('result-gain').textContent = `+${(data.mean - data.baseline).toFixed(1)} percentage points`;
    document.getElementById('result-context').textContent = data.context;
    document.getElementById('results-description').textContent = data.note;
  }
  settingTabs.forEach(tab => tab.addEventListener('click', () => chooseSetting(tab)));
  keyboardTabs(settingTabs, chooseSetting);

  const dialog = document.getElementById('figure-dialog');
  let figureOpener;
  document.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => {
    if (!dialog.showModal) { window.open(button.dataset.image, '_blank', 'noopener'); return; }
    figureOpener = button;
    const image = document.getElementById('expanded-figure');
    image.src = button.dataset.image;
    image.alt = button.dataset.alt;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
  }));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; figureOpener?.focus(); });

  if ('IntersectionObserver' in window) {
    const links = [...document.querySelectorAll('.desktop-nav a')];
    new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => { if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 }).observe(document.getElementById('demonstrations'));
    // A shared observer below handles all content sections without changing their visibility.
    const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) links.forEach(link => { if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
    }), { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
    ['overview', 'method', 'results'].forEach(id => sectionObserver.observe(document.getElementById(id)));
  }
})();
