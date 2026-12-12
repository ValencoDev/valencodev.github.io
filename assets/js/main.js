const isEnglish = document.documentElement.lang === 'en';
const copy = isEnglish
  ? { open: 'Open menu', close: 'Close menu', reopen: 'Reopen', complete: 'Complete', remove: 'Delete', task: 'task', tasks: 'tasks', empty: 'Add your first task to get started.', noFilter: 'No tasks in this filter.', saved: 'Task saved in this browser.', added: 'Task added, but it could not be saved on this device.', removed: 'Task deleted.' }
  : { open: 'Abrir menu', close: 'Fechar menu', reopen: 'Reabrir', complete: 'Concluir', remove: 'Excluir', task: 'tarefa', tasks: 'tarefas', empty: 'Adicione sua primeira tarefa para começar.', noFilter: 'Nenhuma tarefa neste filtro.', saved: 'Tarefa salva neste navegador.', added: 'Tarefa adicionada, mas não foi possível salvá-la neste dispositivo.', removed: 'Tarefa removida.' };

// O robozinho atravessa a tela, para e acena nas duas extremidades.
const siteRover = document.querySelector('.site-rover');
if (siteRover && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const scheduleRoverRoute = () => {
    window.setTimeout(() => siteRover.classList.add('rover-resting', 'rover-waving'), 3300);
    window.setTimeout(() => siteRover.classList.remove('rover-resting', 'rover-waving'), 6600);
    window.setTimeout(() => siteRover.classList.add('rover-resting', 'rover-waving'), 21000);
    window.setTimeout(() => siteRover.classList.remove('rover-resting', 'rover-waving'), 25800);
    window.setTimeout(scheduleRoverRoute, 30000);
  };
  window.setTimeout(scheduleRoverRoute, 1500);
}

// Miniatura do mascote que aparece por trás dos controles ao passar o mouse ou clicar.
const buttonBotSelector = 'button:not(.theme-toggle):not(.menu-toggle), a.button, .project-try';
const buttonBotSvg = '<svg viewBox="0 0 48 40" aria-hidden="true"><path class="button-bot-arm-shadow" d="M16 21Q9 24 8 32m24-11q7 3 8 11"/><path class="button-bot-arm" d="M16 21Q9 24 8 32m24-11q7 3 8 11"/><rect class="button-bot-hand" x="3" y="29" width="12" height="8" rx="4"/><g class="button-bot-arm-right"><path class="button-bot-arm-shadow" d="M32 21q7 3 8 11"/><path class="button-bot-arm" d="M32 21q7 3 8 11"/><rect class="button-bot-hand" x="34" y="29" width="12" height="8" rx="4"/></g><rect class="button-bot-shell" x="17" y="23" width="14" height="10" rx="3"/><path d="M21 27h6" stroke="#7ee2c1" stroke-width="1.2" stroke-linecap="round"/><path d="M24 7V3" stroke="#a4d2ff" stroke-width="2" stroke-linecap="round"/><circle class="button-bot-antenna" cx="24" cy="3" r="2"/><rect class="button-bot-face" x="13" y="7" width="22" height="22" rx="7"/><path d="M16 9q8-4 16 0" fill="none" stroke="#e0f1ff" stroke-opacity=".55" stroke-width="1"/><rect class="button-bot-visor" x="15" y="11" width="18" height="12" rx="4"/><circle class="button-bot-eye" cx="20" cy="16" r="2"/><circle class="button-bot-glint" cx="19.4" cy="15.4" r=".7"/><circle class="button-bot-eye" cx="28" cy="16" r="2"/><circle class="button-bot-glint" cx="27.4" cy="15.4" r=".7"/><path d="M21 20h6" stroke="#7ee2c1" stroke-width="1" stroke-linecap="round"/></svg>';
const buttonBotTimers = new WeakMap();
const addButtonBot = (control) => {
  if (!control) return;
  if (control.querySelector('.button-bot')) return;
  const mascot = document.createElement('span');
  mascot.className = 'button-bot';
  mascot.setAttribute('aria-hidden', 'true');
  mascot.innerHTML = buttonBotSvg;
  control.classList.add('button-bot-trigger');
  control.append(mascot);
};
const positionButtonBot = (control) => {
  if (!control) return;
  const rect = control.getBoundingClientRect();
  const bounds = { top: 0, right: window.innerWidth, bottom: window.innerHeight, left: 0 };
  for (let parent = control.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const style = window.getComputedStyle(parent);
    if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) {
      const clip = parent.getBoundingClientRect();
      bounds.top = Math.max(bounds.top, clip.top);
      bounds.bottom = Math.min(bounds.bottom, clip.bottom);
    }
    if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) {
      const clip = parent.getBoundingClientRect();
      bounds.left = Math.max(bounds.left, clip.left);
      bounds.right = Math.min(bounds.right, clip.right);
    }
  }
  const space = {
    top: rect.top - bounds.top,
    bottom: bounds.bottom - rect.bottom,
    right: bounds.right - rect.right,
    left: rect.left - bounds.left
  };
  const side = ['top', 'bottom', 'right', 'left'].find((candidate) => space[candidate] >= 42)
    || Object.keys(space).reduce((best, candidate) => space[candidate] > space[best] ? candidate : best, 'top');
  control.dataset.botSide = side;
};
const prepareButtonBot = (control) => {
  if (!control) return;
  addButtonBot(control);
  positionButtonBot(control);
};
document.querySelectorAll(buttonBotSelector).forEach(prepareButtonBot);
document.addEventListener('pointerover', (event) => prepareButtonBot(event.target.closest(buttonBotSelector)));
document.addEventListener('focusin', (event) => prepareButtonBot(event.target.closest(buttonBotSelector)));
document.addEventListener('click', (event) => {
  const control = event.target.closest(buttonBotSelector);
  if (!control) return;
  prepareButtonBot(control);
  control.classList.remove('button-bot-pop');
  window.requestAnimationFrame(() => control.classList.add('button-bot-pop'));
  window.clearTimeout(buttonBotTimers.get(control));
  buttonBotTimers.set(control, window.setTimeout(() => control.classList.remove('button-bot-pop'), 1050));
});

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav-links');
if (menuButton && menu) {
  const closeMenu = () => {
    menu.classList.remove('open');
    document.body.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', copy.open);
    menuButton.textContent = '☰';
  };
  menuButton.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? copy.close : copy.open);
    menuButton.textContent = open ? '×' : '☰';
  });
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  menu.addEventListener('click', (event) => { if (event.target === menu) closeMenu(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
const scrollProgress = document.querySelector('#scroll-progress');
if (scrollProgress) {
  let scheduled = false;
  const updateScrollProgress = () => {
    const distance = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = `${distance > 0 ? (window.scrollY / distance) * 100 : 0}%`;
    scheduled = false;
  };
  window.addEventListener('scroll', () => {
    if (!scheduled) { window.requestAnimationFrame(updateScrollProgress); scheduled = true; }
  }, { passive: true });
  updateScrollProgress();
}

const themeButton = document.querySelector('#theme-toggle');
const getTheme = () => {
  try { return localStorage.getItem('valenco-theme') === 'light' ? 'light' : 'dark'; }
  catch { return 'dark'; }
};
const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  if (themeButton) {
    const light = theme === 'light';
    themeButton.setAttribute('aria-label', light ? (isEnglish ? 'Switch to dark theme' : 'Ativar tema escuro') : (isEnglish ? 'Switch to light theme' : 'Ativar tema claro'));
    themeButton.innerHTML = `<span aria-hidden="true">${light ? '☾' : '☼'}</span>`;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f3f6fb' : '#080e1c');
};
setTheme(getTheme());
themeButton?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  setTheme(next);
  try { localStorage.setItem('valenco-theme', next); } catch { /* preferência válida durante esta visita */ }
});

const introButton = document.querySelector('#play-intro');
const introCode = document.querySelector('#intro-code');
const introCounter = document.querySelector('#intro-scene-count');
const introBar = document.querySelector('#intro-progress');
const introOverline = document.querySelector('#intro-overline');
const introFileName = document.querySelector('#intro-file-name');
const introLineNumbers = document.querySelector('#intro-line-numbers');
const introButtonText = introButton?.querySelector('.play-label');
if (introButton && introCode && introCounter && introBar && introButtonText && introOverline && introFileName && introLineNumbers) {
  const snippets = isEnglish ? [
    { name: 'PYTHON', parts: [['code-comment', '# turn ideas into code\n'], ['code-key', 'def'], ['', ' build_site(name):\n    '], ['code-key', 'return'], ['', ' '], ['code-value', 'f"{name} for the web."'], ['', '\n'], ['code-function', 'print'], ['', '(build_site('], ['code-value', '"Valenço Dev"'], ['', '))']] },
    { name: 'HTML', parts: [['code-comment', '<!-- clear structure -->\n'], ['code-tag', '<main>'], ['', '\n  '], ['code-tag', '<h1>'], ['', 'Ideas for the web'], ['code-tag', '</h1>'], ['', '\n  '], ['code-tag', '<a'], ['code-attr', ' href="#contact"'], ['code-tag', '>'], ['', 'Let’s talk'], ['code-tag', '</a>'], ['', '\n'], ['code-tag', '</main>']] },
    { name: 'CSS', parts: [['code-comment', '/* style with purpose */\n'], ['code-key', '.website'], ['', ' {\n  '], ['code-attr', 'display'], ['', ': '], ['code-value', 'grid'], ['', ';\n  '], ['code-attr', 'gap'], ['', ': '], ['code-value', '1rem'], ['', ';\n  '], ['code-attr', 'color'], ['', ': '], ['code-value', '#7bbaff'], ['', ';\n}']] },
    { name: 'JAVASCRIPT', parts: [['code-comment', '// bring the page to life\n'], ['code-key', 'const'], ['', ' button = document.'], ['code-function', 'querySelector'], ['', '('], ['code-value', '".button"'], ['', ');\nbutton.'], ['code-function', 'addEventListener'], ['', '('], ['code-value', '"click"'], ['', ', () => {\n  '], ['code-function', 'showMessage'], ['', '('], ['code-value', '"Let’s create!"'], ['', ');\n}']] }
  ] : [
    { name: 'PYTHON', parts: [['code-comment', '# uma ideia de cada vez\n'], ['code-key', 'def'], ['', ' criar_site(nome):\n    '], ['code-key', 'return'], ['', ' '], ['code-value', 'f"{nome} na web."'], ['', '\n'], ['code-function', 'print'], ['', '(criar_site('], ['code-value', '"Valenço Dev"'], ['', '))']] },
    { name: 'HTML', parts: [['code-comment', '<!-- estrutura com significado -->\n'], ['code-tag', '<main>'], ['', '\n  '], ['code-tag', '<h1>'], ['', 'Ideias na web'], ['code-tag', '</h1>'], ['', '\n  '], ['code-tag', '<a'], ['code-attr', ' href="#contato"'], ['code-tag', '>'], ['', 'Vamos conversar'], ['code-tag', '</a>'], ['', '\n'], ['code-tag', '</main>']] },
    { name: 'CSS', parts: [['code-comment', '/* estilo com propósito */\n'], ['code-key', '.site'], ['', ' {\n  '], ['code-attr', 'display'], ['', ': '], ['code-value', 'grid'], ['', ';\n  '], ['code-attr', 'gap'], ['', ': '], ['code-value', '1rem'], ['', ';\n  '], ['code-attr', 'color'], ['', ': '], ['code-value', '#7bbaff'], ['', ';\n}']] },
    { name: 'JAVASCRIPT', parts: [['code-comment', '// dando vida à página\n'], ['code-key', 'const'], ['', ' botao = document.'], ['code-function', 'querySelector'], ['', '('], ['code-value', '".botao"'], ['', ');\nbotao.'], ['code-function', 'addEventListener'], ['', '('], ['code-value', '"click"'], ['', ', () => {\n  '], ['code-function', 'mostrarMensagem'], ['', '('], ['code-value', '"Vamos criar!"'], ['', ');\n}']] }
  ];
  const labels = isEnglish
    ? { play: 'Play code animation', pause: 'Pause animation', resume: 'Resume animation', replay: 'Play again' }
    : { play: 'Assistir código em ação', pause: 'Pausar animação', resume: 'Continuar animação', replay: 'Assistir novamente' };
  const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  let scene = 0;
  let typed = 0;
  let timer = null;
  let holdTimer = null;
  let started = false;
  let finished = false;
  let audioContext = null;
  const sceneText = (item) => item.parts.map((part) => part[1]).join('');
  const sceneLength = (item) => sceneText(item).length;
  const playKeySound = (character) => {
    if (!audioContext || audioContext.state !== 'running') return;
    const now = audioContext.currentTime;
    const duration = character === '\n' ? 0.034 : 0.022;
    const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    source.buffer = buffer;
    filter.type = 'highpass';
    filter.frequency.value = character === '\n' ? 700 : (character === ' ' ? 950 : 1250 + Math.random() * 400);
    gain.gain.setValueAtTime(0.0001, now);
    const peak = character === '\n' ? 0.065 : (character === ' ' ? 0.032 : 0.048);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter); filter.connect(gain); gain.connect(audioContext.destination);
    source.start(now); source.stop(now + duration);
  };
  const renderTypedCode = () => {
    let remaining = typed;
    const html = snippets[scene].parts.map(([className, value]) => {
      const visible = value.slice(0, Math.max(0, Math.min(value.length, remaining)));
      remaining -= visible.length;
      return visible ? `<span${className ? ` class="${className}"` : ''}>${escapeHtml(visible)}</span>` : '';
    }).join('');
    introCode.innerHTML = `${html}<span class="type-caret" aria-hidden="true"></span>`;
    introOverline.textContent = `${snippets[scene].name} · ${String(scene + 1).padStart(2, '0')} / ${String(snippets.length).padStart(2, '0')}`;
    const fileNames = { PYTHON: 'perfil.py', HTML: 'index.html', CSS: 'style.css', JAVASCRIPT: 'main.js' };
    introFileName.textContent = fileNames[snippets[scene].name];
    const currentText = sceneText(snippets[scene]);
    const typedText = currentText.slice(0, typed);
    const newline = String.fromCharCode(10);
    const blankCursorLine = typed < currentText.length && typedText.endsWith(newline);
    const visibleLines = Math.max(1, typedText.split(newline).length - Number(blankCursorLine));
    introLineNumbers.innerHTML = Array.from({ length: visibleLines }, (_, index) => String(index + 1).padStart(2, '0')).join('<br>');
    introCounter.textContent = `${String(scene + 1).padStart(2, '0')} / ${String(snippets.length).padStart(2, '0')}`;
    const completedBefore = snippets.slice(0, scene).reduce((total, item) => total + sceneLength(item), 0);
    const total = snippets.reduce((sum, item) => sum + sceneLength(item), 0);
    introBar.style.width = `${((completedBefore + typed) / total) * 100}%`;
  };
  const clearPlaybackTimers = () => {
    window.clearTimeout(timer); window.clearTimeout(holdTimer);
    timer = null; holdTimer = null;
  };
  const nextDelay = (character) => {
    const random = Math.random();
    if (character === '\n') return 390 + random * 260;
    if ('.!?,:;{}()[]'.includes(character)) return 190 + random * 140;
    if (character === ' ') return 95 + random * 100;
    return 65 + random * 65;
  };
  const typeCurrentSnippet = () => {
    const text = sceneText(snippets[scene]);
    if (typed >= text.length) {
      holdTimer = window.setTimeout(() => {
        if (scene >= snippets.length - 1) {
          finished = true; clearPlaybackTimers();
          introButton.setAttribute('aria-pressed', 'false'); introButtonText.textContent = labels.replay;
          return;
        }
        scene += 1; typed = 0; renderTypedCode(); typeCurrentSnippet();
      }, 720);
      return;
    }
    timer = window.setTimeout(() => {
      const character = text.charAt(typed);
      typed += 1;
      renderTypedCode();
      playKeySound(character);
      typeCurrentSnippet();
    }, nextDelay(text.charAt(typed)));
  };
  const startTyping = async () => {
    try {
      const AudioContextType = window.AudioContext || window.webkitAudioContext;
      if (AudioContextType) {
        audioContext ||= new AudioContextType();
        if (audioContext.state === 'suspended') await audioContext.resume();
      }
    } catch { /* animação segue sem som se o navegador bloquear áudio */ }
    introButton.setAttribute('aria-pressed', 'true'); introButtonText.textContent = labels.pause;
    typeCurrentSnippet();
  };
  renderTypedCode(); introButtonText.textContent = labels.play;
  introButton.addEventListener('click', () => {
    if (timer || holdTimer) {
      clearPlaybackTimers(); introButton.setAttribute('aria-pressed', 'false'); introButtonText.textContent = labels.resume;
      return;
    }
    if (!started || finished) { scene = 0; typed = 0; started = true; finished = false; renderTypedCode(); }
    startTyping();
  });
}

const taskForm = document.querySelector('#task-form');
const taskInput = document.querySelector('#task-input');
const taskList = document.querySelector('#task-list');
const taskEmpty = document.querySelector('#task-empty');
const taskCount = document.querySelector('#task-count');
const taskProgress = document.querySelector('#task-progress');
const taskProgressFill = taskProgress?.querySelector('span');
const taskProgressLabel = document.querySelector('#task-progress-label');
const taskFeedback = document.querySelector('#task-feedback');
const taskFilters = document.querySelector('.task-filters');
let taskFilter = 'all';
let tasks = [];
try {
  const stored = JSON.parse(localStorage.getItem('valenco-tasks-v1') || '[]');
  if (Array.isArray(stored)) tasks = stored.filter((task) => task && typeof task.text === 'string' && typeof task.done === 'boolean');
} catch { tasks = []; }
const saveTasks = () => {
  try { localStorage.setItem('valenco-tasks-v1', JSON.stringify(tasks)); return true; }
  catch { return false; }
};
const renderTasks = () => {
  if (!taskList) return;
  const visibleTasks = tasks.filter((task) => taskFilter === 'all' || (taskFilter === 'done' ? task.done : !task.done));
  taskList.replaceChildren();
  visibleTasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item${task.done ? ' completed' : ''}`;
    const checkbox = document.createElement('input');
    checkbox.className = 'task-check'; checkbox.type = 'checkbox'; checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `${task.done ? copy.reopen : copy.complete} ${copy.task}: ${task.text}`);
    checkbox.dataset.action = 'toggle'; checkbox.dataset.taskId = task.id;
    const label = document.createElement('span'); label.className = 'task-text'; label.textContent = task.text;
    const remove = document.createElement('button'); remove.className = 'task-delete'; remove.type = 'button'; remove.textContent = '×';
    remove.setAttribute('aria-label', `${copy.remove} ${copy.task}: ${task.text}`);
    remove.dataset.action = 'delete'; remove.dataset.taskId = task.id;
    item.append(checkbox, label, remove); taskList.append(item);
  });
  if (taskEmpty) {
    taskEmpty.hidden = visibleTasks.length > 0;
    taskEmpty.textContent = tasks.length === 0 ? copy.empty : copy.noFilter;
  }
  const done = tasks.filter((task) => task.done).length;
  const pending = tasks.length - done;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  if (taskCount) taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? copy.task : copy.tasks}`;
  if (taskProgress) taskProgress.setAttribute('aria-valuenow', String(percent));
  if (taskProgressFill) taskProgressFill.style.width = `${percent}%`;
  if (taskProgressLabel) taskProgressLabel.textContent = isEnglish ? `${percent}% completed · ${pending} pending` : `${percent}% concluído · ${pending} pendente${pending === 1 ? '' : 's'}`;
};
if (taskForm && taskInput && taskList) {
  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = taskInput.value.trim();
    if (!value) { taskInput.focus(); return; }
    tasks.unshift({ id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`, text: value, done: false });
    const saved = saveTasks(); renderTasks(); taskInput.value = ''; taskInput.focus();
    if (taskFeedback) taskFeedback.textContent = saved ? copy.saved : copy.added;
  });
  taskList.addEventListener('change', (event) => {
    const checkbox = event.target;
    if (checkbox.dataset.action !== 'toggle') return;
    const task = tasks.find((item) => item.id === checkbox.dataset.taskId);
    if (task) { task.done = checkbox.checked; saveTasks(); renderTasks(); }
  });
  taskList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action="delete"]');
    if (!button) return;
    tasks = tasks.filter((item) => item.id !== button.dataset.taskId);
    saveTasks(); renderTasks();
    if (taskFeedback) taskFeedback.textContent = copy.removed;
  });
  taskFilters?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    taskFilter = button.dataset.filter;
    taskFilters.querySelectorAll('[data-filter]').forEach((filter) => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    renderTasks();
  });
  renderTasks();
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.fade').forEach((item) => observer.observe(item));
} else document.querySelectorAll('.fade').forEach((item) => item.classList.add('visible'));


// Sincroniza a opção destacada da cápsula com a seção que está na tela.
const navPill = document.querySelector('.nav-pill');
if (navPill) {
  const pillLinks = [...navPill.querySelectorAll('.nav-pill-link[href^="#"]')];
  const sections = pillLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.section)
    .sort((a, b) => {
      const relation = a.section.compareDocumentPosition(b.section);
      return relation & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
  let lastCurrentLink = pillLinks.find((link) => link.classList.contains('is-current')) || null;
  let pendingNavigation = null;
  let pendingNavigationTimer = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const releasePendingNavigation = (delay = 220) => {
    window.clearTimeout(pendingNavigationTimer);
    pendingNavigationTimer = window.setTimeout(() => {
      pendingNavigation = null;
      scheduleScrollSpy();
    }, delay);
  };
  const positionPillIndicator = (link) => {
    if (!link || navPill.clientWidth === 0) return;
    const width = Math.min(32, Math.max(20, link.offsetWidth * 0.38));
    const left = link.offsetLeft + link.offsetWidth / 2 - width / 2;
    navPill.style.setProperty('--pill-indicator-x', `${left}px`);
    navPill.style.setProperty('--pill-indicator-width', `${width}px`);
  };
  const setCurrentLink = (currentLink, animateSection = true) => {
    if (!currentLink) return;
    const changed = currentLink !== lastCurrentLink;
    pillLinks.forEach((link) => {
      const active = link === currentLink;
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    positionPillIndicator(currentLink);
    if (changed && animateSection && !reduceMotion) {
      const section = document.querySelector(currentLink.getAttribute('href'));
      const content = section?.querySelector('.section-head, .about-grid, .featured-layout, .contact-box, .hero-grid') || section;
      if (content) {
        content.classList.remove('section-transition-in');
        void content.offsetWidth;
        content.classList.add('section-transition-in');
        content.addEventListener('animationend', () => content.classList.remove('section-transition-in'), { once: true });
      }
    }
    lastCurrentLink = currentLink;
  };

  navPill.addEventListener('click', (event) => {
    const selected = event.target.closest('.nav-pill-link');
    if (selected) {
      pendingNavigation = selected;
      setCurrentLink(selected, false);
      releasePendingNavigation(1500);
    }
  });

  let scrollSpyFrame = 0;
  const updateCurrentSection = () => {
    if (pendingNavigation) { scrollSpyFrame = 0; return; }
    const marker = window.scrollY + (document.querySelector('.site-header')?.offsetHeight || 0) + Math.min(180, window.innerHeight * .35);
    let current = null;
    for (const item of sections) {
      if (item.section.getBoundingClientRect().top + window.scrollY <= marker) current = item;
      else break;
    }
    const fallback = sections.find((item) => item.link.getAttribute('href') === '#inicio') || sections[0];
    setCurrentLink((current || fallback)?.link);
    scrollSpyFrame = 0;
  };
  const scheduleScrollSpy = () => {
    if (!scrollSpyFrame) scrollSpyFrame = window.requestAnimationFrame(updateCurrentSection);
  };
  window.addEventListener('scroll', () => {
    scheduleScrollSpy();
    if (pendingNavigation) releasePendingNavigation(220);
  }, { passive: true });
  document.addEventListener('scrollend', () => {
    if (pendingNavigation) releasePendingNavigation(80);
  }, { passive: true });
  window.addEventListener('resize', scheduleScrollSpy, { passive: true });
  if (lastCurrentLink) window.requestAnimationFrame(() => positionPillIndicator(lastCurrentLink));
  updateCurrentSection();
}



// Controles acessíveis da demonstração em vídeo.
const codingVideo = document.querySelector('#coding-video');
if (introButton && introButtonText && codingVideo) {
  const videoLabels = isEnglish
    ? { play: 'Play video', pause: 'Pause video', replay: 'Replay video' }
    : { play: 'Reproduzir vídeo', pause: 'Pausar vídeo', replay: 'Assistir novamente' };
  const syncVideoButton = () => {
    const playing = !codingVideo.paused && !codingVideo.ended;
    introButton.setAttribute('aria-pressed', String(playing));
    introButtonText.textContent = codingVideo.ended ? videoLabels.replay : (playing ? videoLabels.pause : videoLabels.play);
  };
  introButtonText.textContent = videoLabels.play;
  introButton.addEventListener('click', () => {
    if (codingVideo.paused || codingVideo.ended) {
      if (codingVideo.ended) codingVideo.currentTime = 0;
      codingVideo.play().catch(() => {});
    } else codingVideo.pause();
  });
  ['play', 'pause', 'ended'].forEach((name) => codingVideo.addEventListener(name, syncVideoButton));
}
