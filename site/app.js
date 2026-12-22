async function loadData() {
  const res = await fetch('./data/items.json?v=catalog35');
  return res.json();
}

function createSections(categories, items) {
  const box = document.getElementById('section-grid');
  const symbols = ['✦', '◈', '⌁', '✧', '◉', '◇', '⊹', '☄'];
  categories.forEach((category, index) => {
    const count = items.filter(item => item.category === category).length;
    const card = document.createElement('button');
    card.className = 'section-card';
    card.type = 'button';
    card.dataset.category = category;
    card.innerHTML = `<span class="section-symbol">${symbols[index % symbols.length]}</span><strong>${category}</strong><small>${count} матеріал${count === 1 ? '' : 'ів'}</small>`;
    box.appendChild(card);
  });
}

function showCatalog(category) {
  document.getElementById('sections').hidden = true;
  document.getElementById('catalog').hidden = false;
  document.getElementById('catalog-title').textContent = category;
  document.getElementById('catalog-eyebrow').textContent = category.toUpperCase();
  document.getElementById('catalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function render(items, selectedCategory = '', search = '') {
  const grid = document.getElementById('grid');
  const stats = document.getElementById('stats');
  grid.innerHTML = '';

  const filtered = items.filter(item => {
    const okCategory = !selectedCategory || item.category === selectedCategory;
    const hay = `${item.title} ${item.summary} ${(item.tags || []).join(' ')}`.toLowerCase();
    const okSearch = !search || hay.includes(search.toLowerCase());
    return okCategory && okSearch;
  });

  stats.textContent = `Записів: ${filtered.length}`;

  for (const item of filtered) {
    const card = document.createElement('article');
    card.className = 'card';
    card.tabIndex = 0;
    card.innerHTML = `
      <div class="preview-wrap"><img class="preview" src="${item.thumbnail_url || `https://img.youtube.com/vi/${encodeURIComponent(item.video_id)}/hqdefault.jpg`}" alt="Прев’ю: ${item.title}" loading="lazy"><div class="preview-play">▶</div></div>
      <h3>${item.title}</h3>
      <p>${item.summary}</p>
      <div class="card-stats"><span>▶ ${getViewCount(item.id)}</span><button class="like-button" type="button">♡ ${getLikeCount(item.id)}</button></div>
      <div class="tags">${(item.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}</div>
    `;
    const open = () => openVideo(item);
    card.querySelector('.preview-wrap').addEventListener('click', open);
    card.querySelector('h3').addEventListener('click', open);
    card.querySelector('.like-button').addEventListener('click', (event) => {
      event.stopPropagation();
      const liked = toggleLike(item.id);
      event.currentTarget.textContent = `♥ ${liked}`;
    });
    card.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') open(); });
    grid.appendChild(card);
  }
}

function getViewCount(id) {
  return Number(localStorage.getItem(`cikave-views-${id}`) || 0);
}

function incrementView(id) {
  const next = getViewCount(id) + 1;
  localStorage.setItem(`cikave-views-${id}`, String(next));
  return next;
}

function getLikeCount(id) {
  return Number(localStorage.getItem(`cikave-likes-${id}`) || 0);
}

function toggleLike(id) {
  const liked = getLikeCount(id) ? 0 : 1;
  localStorage.setItem(`cikave-likes-${id}`, String(liked));
  return liked;
}

function openVideo(item) {
  const count = incrementView(item.id);
  const modal = document.getElementById('video-modal');
  const playerContainer = document.getElementById('player-container');
  const meta = document.getElementById('modal-meta');
  if (item.source_type === 'youtube') {
    playerContainer.innerHTML = `<iframe id="active-player" title="YouTube video player" src="https://www.youtube.com/embed/${encodeURIComponent(item.video_id)}?autoplay=1&rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
  } else if (item.source_type === 'image') {
    playerContainer.innerHTML = `<img class="active-image" src="${item.image_url}" alt="${item.title}">`;
  } else if (item.source_type === 'external_page') {
    playerContainer.innerHTML = `<iframe id="active-player" title="${item.title}" src="${item.source_url}" allow="autoplay; fullscreen; picture-in-picture" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  } else {
    playerContainer.innerHTML = `<video id="active-player" controls playsinline preload="metadata"><source src="https://drive.google.com/uc?export=download&id=${encodeURIComponent(item.drive_file_id)}" type="video/mp4">Твій браузер не підтримує відео.</video>`;
  }
  meta.innerHTML = `<div class="meta">${item.category} · ${(item.tags || []).join(' · ')}</div><h2>${item.title}</h2><p>${item.summary}</p><div class="view-count">Переглядів у тебе: ${count}</div>`;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeVideo() {
  const modal = document.getElementById('video-modal');
  document.getElementById('player-container').innerHTML = '';
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function initAsciiBackground() {
  const canvas = document.getElementById('ascii-bg');
  const ctx = canvas.getContext('2d');
  const glyphs = ' .:+*#%@01XYZ';
  let cols = 0;
  let rows = 0;
  let cell = 14;
  let stars = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cell = window.innerWidth < 700 ? 12 : 14;
    cols = Math.ceil(canvas.width / cell);
    rows = Math.ceil(canvas.height / cell);
    stars = Array.from({ length: Math.floor((cols * rows) / 18) }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: Math.random() * 1,
      s: Math.random() * 0.6 + 0.25,
      g: glyphs[Math.floor(Math.random() * glyphs.length)]
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${cell}px ui-monospace, monospace`;
    ctx.textBaseline = 'top';

    for (const star of stars) {
      star.y += star.s;
      if (star.y > canvas.height + 20) {
        star.y = -20;
        star.x = Math.random() * canvas.width;
        star.g = glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      const alpha = 0.18 + star.s * 0.35;
      ctx.fillStyle = `rgba(126,249,255,${alpha})`;
      ctx.fillText(star.g, star.x, star.y);
    }

    requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener('resize', resize);
}

function typeTerminal() {
  const el = document.getElementById('terminal-typing');
  const lines = [
    '> mount drive://cikave/storage',
    '> index categories: [tech, science, ai-video, games, software]',
    '> scan mode: ascii_cosmos',
    '> status: ready',
    '',
    '[ CIKAVE ]',
    'archive = alive',
    'signal = stable',
    'entries = growing...'
  ];
  const text = lines.join('\n');
  let i = 0;

  function tick() {
    el.textContent = text.slice(0, i) + (i < text.length ? '█' : '');
    if (i < text.length) {
      i += 1;
      setTimeout(tick, 28);
    }
  }

  tick();
}

(async function init() {
  const data = await loadData();
  let selectedCategory = '';
  let search = '';

  createSections(data.categories || [], data.items || []);
  render(data.items || [], selectedCategory, search);
  initAsciiBackground();
  typeTerminal();

  document.getElementById('section-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.section-card');
    if (!card) return;
    selectedCategory = card.dataset.category;
    search = '';
    document.getElementById('search').value = '';
    showCatalog(selectedCategory);
    render(data.items || [], selectedCategory, search);
  });

  document.getElementById('back-to-sections').addEventListener('click', () => {
    document.getElementById('catalog').hidden = true;
    document.getElementById('sections').hidden = false;
    window.scrollTo({ top: document.getElementById('sections').offsetTop - 20, behavior: 'smooth' });
  });

  document.getElementById('search').addEventListener('input', (e) => {
    search = e.target.value;
    render(data.items || [], selectedCategory, search);
  });

  document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeVideo));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeVideo(); });
})();
