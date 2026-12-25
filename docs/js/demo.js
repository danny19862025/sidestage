// Interactive Sidestage sidebar demo: sections, search, minimize and restore.
(() => {
  'use strict';

  const frame = document.getElementById('desktopFrame');
  if (!frame) return;

  const sections = [
    {
      name: 'Coding',
      collapsed: false,
      apps: [
        { name: 'VS Code', short: 'VS', color: '#007acc' },
        { name: 'Terminal', short: '>_', color: '#2b2f3a' },
        { name: 'Git', short: 'Gt', color: '#f05032' },
      ],
    },
    {
      name: 'Work',
      collapsed: false,
      apps: [
        { name: 'Browser', short: 'Br', color: '#2563eb' },
        { name: 'Files', short: 'Fl', color: '#b88a00' },
        { name: 'Notes', short: 'Nt', color: '#5a6b2e' },
      ],
    },
    {
      name: 'Games',
      collapsed: true,
      apps: [
        { name: 'Steam', short: 'St', color: '#1b2838' },
        { name: 'Xbox', short: 'Xb', color: '#107c10' },
      ],
    },
  ];

  let active = {
    id: 'win-notes',
    title: 'Design notes',
    app: 'Writer',
    tag: 'Workspace',
    desc: "Maximized windows respect Sidestage's reserved edge space. Click − above to send this window to the Minimized tray, or click any card to restore it.",
    tone: '#3d5a80',
  };

  let minimized = [
    {
      id: 'win-report',
      title: 'Quarterly report.odt',
      app: 'Writer',
      tag: 'Document',
      desc: 'Restored cleanly from your minimized tray in one click — without rearranging or hiding any other open windows.',
      tone: '#4a5a6e',
    },
    {
      id: 'win-charmap',
      title: 'Character Map',
      app: 'Utilities',
      tag: 'Live preview',
      desc: 'On Windows 11, minimized windows show live DWM thumbnails. On KDE Plasma & GNOME, Sidestage captures crisp minimize-time snapshots.',
      tone: '#2f6f5e',
    },
    {
      id: 'win-release',
      title: 'v0.3.1 Release Notes',
      app: 'Browser',
      tag: 'Web',
      desc: 'Multiple minimized windows from the same app group into clean stacks, with Restore all one right-click away.',
      tone: '#7a5a2a',
    },
  ];

  let query = '';
  const $ = (id) => document.getElementById(id);
  const sectionsEl = $('simSections');
  const minListEl = $('simMinList');
  const minCountEl = $('simMinCount');
  const toastEl = $('simToast');

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  };

  const renderActive = () => {
    $('simActiveTitle').textContent = `${active.title} — ${active.app}`;
    $('simActiveHeading').textContent = active.title;
    $('simActiveDesc').textContent = active.desc;
    $('simActiveTag').textContent = active.tag;
    $('simActiveBody').style.setProperty('--tone', active.tone);
  };

  const sectionNode = (sec, apps) => {
    const wrap = el('div', `sim-section${sec.collapsed && !query ? ' collapsed' : ''}`);
    const head = el('button', 'sim-section-btn');
    head.type = 'button';
    head.setAttribute('aria-expanded', String(!(sec.collapsed && !query)));
    head.append(el('span', 'sim-chevron', '▾'), el('span', '', sec.name), el('span', 'sim-section-count', String(apps.length)));
    head.addEventListener('click', () => {
      sec.collapsed = !sec.collapsed;
      render();
    });

    const grid = el('div', 'sim-apps-grid');
    apps.forEach((app) => {
      const btn = el('button', 'sim-app-btn');
      btn.type = 'button';
      const icon = el('span', 'sim-app-icon', app.short);
      icon.style.background = app.color;
      btn.append(icon, el('span', 'sim-app-name', app.name));
      btn.addEventListener('click', () => toast(`Launched ${app.name}`));
      grid.append(btn);
    });
    wrap.append(head, grid);
    return wrap;
  };

  const minCardNode = (win) => {
    const card = el('button', 'sim-min-card');
    card.type = 'button';
    card.setAttribute('aria-label', `Restore ${win.title}`);
    const thumb = el('div', 'sim-min-thumb');
    thumb.style.setProperty('--tone', win.tone);
    const title = el('div', 'sim-min-title');
    title.append(el('span', '', win.title), el('span', '', '↗'));
    card.append(thumb, title);
    card.addEventListener('click', () => {
      minimized = minimized.filter((w) => w.id !== win.id);
      minimized.unshift(active);
      active = win;
      renderActive();
      render();
      toast(`Restored "${win.title}"`);
    });
    return card;
  };

  const render = () => {
    const q = query.trim().toLowerCase();
    const matches = (text) => text.toLowerCase().includes(q);

    sectionsEl.replaceChildren();
    sections.forEach((sec) => {
      const apps = q ? sec.apps.filter((a) => matches(a.name) || matches(sec.name)) : sec.apps;
      if (q && apps.length === 0) return;
      sectionsEl.append(sectionNode(sec, apps));
    });

    const wins = q ? minimized.filter((w) => matches(w.title) || matches(w.app)) : minimized;
    minCountEl.textContent = String(wins.length);
    minListEl.replaceChildren();
    if (wins.length === 0) {
      minListEl.append(el('div', 'sim-min-empty', q ? 'No matching minimized windows' : 'Minimize a window to see it here'));
    } else {
      wins.forEach((w) => minListEl.append(minCardNode(w)));
    }
  };

  const minimizeActive = () => {
    const prev = active;
    minimized.unshift(prev);
    if (minimized.length > 1) active = minimized.pop();
    renderActive();
    render();
    toast(`Minimized "${prev.title}"`);
  };

  $('simMinimizeBtn').addEventListener('click', minimizeActive);
  $('simMinimizeActionBtn').addEventListener('click', minimizeActive);
  $('simRestoreAllBtn').addEventListener('click', () => {
    if (minimized.length === 0) {
      toast('All windows are open');
      return;
    }
    active = minimized[0];
    minimized = [];
    renderActive();
    render();
    toast('Restored all minimized windows');
  });

  const searchWrap = $('simSearchWrap');
  const searchInput = $('simSearchInput');
  const clearSearch = () => {
    query = '';
    searchInput.value = '';
    render();
  };
  $('simSearchToggle').addEventListener('click', () => {
    searchWrap.hidden = !searchWrap.hidden;
    if (searchWrap.hidden) clearSearch();
    else searchInput.focus();
  });
  searchInput.addEventListener('input', (e) => {
    query = e.target.value;
    render();
  });
  $('simSearchClear').addEventListener('click', clearSearch);

  // Demo settings: theme, edge and auto-hide.
  const darkBtn = $('demoDarkBtn');
  const lightBtn = $('demoLightBtn');
  const edgeBtn = $('demoEdgeBtn');
  const autohideBtn = $('demoAutohideBtn');
  const setTheme = (theme) => {
    frame.dataset.sidebarTheme = theme;
    darkBtn.classList.toggle('on', theme === 'dark');
    lightBtn.classList.toggle('on', theme === 'light');
  };
  darkBtn.addEventListener('click', () => setTheme('dark'));
  lightBtn.addEventListener('click', () => setTheme('light'));
  edgeBtn.addEventListener('click', () => {
    const next = frame.dataset.edge === 'left' ? 'right' : 'left';
    frame.dataset.edge = next;
    edgeBtn.textContent = next === 'left' ? tr('Edge: Left') : tr('Edge: Right');
  });
  autohideBtn.addEventListener('click', () => {
    const on = frame.dataset.autohide !== 'true';
    frame.dataset.autohide = String(on);
    frame.classList.remove('autohide-revealed');
    autohideBtn.classList.toggle('on', on);
    autohideBtn.textContent = on ? tr('Auto-hide: On') : tr('Auto-hide: Off');
  });

  const autohideOn = () => frame.dataset.autohide === 'true';
  const sidebar = $('simSidebar');
  const hotspot = $('edgeHotspot');
  hotspot.addEventListener('mouseenter', () => autohideOn() && frame.classList.add('autohide-revealed'));
  // Touch screens have no hover: a tap on the edge reveals, a tap elsewhere hides.
  hotspot.addEventListener('click', () => autohideOn() && frame.classList.add('autohide-revealed'));
  frame.addEventListener('pointerdown', (e) => {
    if (autohideOn() && !sidebar.contains(e.target) && e.target !== hotspot) {
      frame.classList.remove('autohide-revealed');
    }
  });
  sidebar.addEventListener('mouseenter', () => autohideOn() && frame.classList.add('autohide-revealed'));
  sidebar.addEventListener('mouseleave', () => autohideOn() && frame.classList.remove('autohide-revealed'));

  renderActive();
  render();
})();
