/* ==============================================
   NETFLIX CLONE — script.js
   ============================================== */

// ── MOVIE DATA ──────────────────────────────────
// 데이터베이스에서 동적으로 로드됨
let movies = [];

// ── CATEGORIES ──────────────────────────────────
const categories = [
  {
    title: "지금 뜨는 콘텐츠",
    ids: [0, 1, 10, 12, 2, 13, 8, 3, 4, 11]
  },
  {
    title: "오늘의 TOP 10",
    ids: [0, 1, 3, 7, 2, 10, 12, 8, 13, 4],
    top10: true
  },
  {
    title: "한국 드라마",
    ids: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 22]
  },
  {
    title: "액션 & 어드벤처",
    ids: [2, 5, 12, 14, 15, 16, 19, 8, 6, 4]
  },
  {
    title: "스릴러 & 미스터리",
    ids: [13, 12, 14, 16, 0, 19, 20, 1, 5, 9]
  },
  {
    title: "해외 인기 시리즈",
    ids: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]
  },
  {
    title: "로맨스 & 감성 드라마",
    ids: [3, 17, 18, 21, 1, 22, 7, 11]
  }
];

// Hero featured IDs
const heroIds = [0, 1, 3, 10, 12, 8];
let heroIdx = 0;
let heroTimer = null;
let muted = true;

// ── INIT ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // 데이터베이스에서 영화 데이터 로드
    await loadMoviesFromDatabase();

    // 로그인 체크
    checkAuthentication();

    renderHero(heroIds[heroIdx]);
    renderAllRows();
    initNavbar();
    initSearch();
    initModal();
    initHeroButtons();

    heroTimer = setInterval(() => {
      heroIdx = (heroIdx + 1) % heroIds.length;
      renderHero(heroIds[heroIdx]);
    }, 8000);
  } catch (err) {
    console.error('❌ 초기화 오류:', err);
    showErrorMessage('영화 데이터를 로드할 수 없습니다. 백엔드 서버가 실행 중인지 확인하세요.');
  }
});

// ── LOAD MOVIES FROM DATABASE ───────────────────
async function loadMoviesFromDatabase() {
  try {
    console.log('🎬 데이터베이스에서 영화 정보 로딩...');

    const response = await fetch('http://localhost:5000/api/movies');

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    movies = await response.json();

    if (!movies || movies.length === 0) {
      throw new Error('영화 데이터가 없습니다');
    }

    console.log(`✅ ${movies.length}개의 영화가 로드되었습니다`);
    return movies;
  } catch (err) {
    console.error('❌ 영화 데이터 로드 오류:', err);
    throw err;
  }
}

// ── AUTHENTICATION CHECK ────────────────────────
function checkAuthentication() {
  // 필수는 아니지만, 로그인 상태 표시 가능
  const token = AuthAPI.getToken();
  const username = localStorage.getItem('username');

  if (token && username) {
    console.log(`✅ ${username}으로 로그인됨`);
  } else {
    console.log('⚠️ 로그인되지 않은 상태');
  }
}

// ── ERROR MESSAGE ───────────────────────────────
function showErrorMessage(message) {
  const mainContent = document.getElementById('mainContent');
  if (mainContent) {
    mainContent.innerHTML = `
      <div style="
        background: #222;
        color: #e50914;
        padding: 40px;
        text-align: center;
        font-size: 1.2rem;
        border-radius: 8px;
        margin: 40px;
      ">
        <p>⚠️ ${message}</p>
        <p style="font-size: 0.9rem; margin-top: 20px; color: #999;">
          다음을 확인하세요:<br>
          1. 백엔드 서버가 실행 중인가? (npm run dev)<br>
          2. 포트가 5000인가? (.env 파일 확인)<br>
          3. 데이터베이스가 초기화되었는가?
        </p>
      </div>
    `;
  }
}

// ── HERO ────────────────────────────────────────
function renderHero(id) {
  const m = movies[id];
  if (!m) {
    console.warn(`⚠️ 영화 ID ${id}를 찾을 수 없습니다`);
    return;
  }

  const bg = document.getElementById('heroBg');
  bg.style.opacity = '0';
  bg.style.transition = 'opacity 0.6s';

  setTimeout(() => {
    bg.style.backgroundImage = `url('${m.hero}')`;
    bg.style.opacity = '1';
  }, 300);

  document.getElementById('heroTitle').textContent = m.title;
  document.getElementById('heroDesc').textContent  = m.description;
  document.getElementById('heroPlayBtn').dataset.id = id;
  document.getElementById('heroInfoBtn').dataset.id = id;
}

function initHeroButtons() {
  document.getElementById('heroPlayBtn').addEventListener('click', function () {
    const id = parseInt(this.dataset.id);
    playTrailer(id);
  });
  document.getElementById('heroInfoBtn').addEventListener('click', function () {
    openModal(parseInt(this.dataset.id));
  });

  // Mute toggle (visual only)
  document.getElementById('muteBtn').addEventListener('click', function () {
    muted = !muted;
    const icon = document.getElementById('muteIcon');
    icon.className = muted ? 'fa fa-volume-mute' : 'fa fa-volume-up';
  });
}

// ── RENDER ROWS ─────────────────────────────────
function renderAllRows() {
  const area = document.getElementById('rowsArea');
  area.innerHTML = '';

  categories.forEach((cat, ci) => {
    const catMovies = cat.ids
      .map(id => movies.find(m => m.id === id))
      .filter(Boolean);

    if (catMovies.length === 0) {
      console.warn(`⚠️ 카테고리 "${cat.title}"에 영화가 없습니다`);
      return;
    }

    const row = document.createElement('div');
    row.className = 'row';

    row.innerHTML = `
      <div class="row-header">
        <h2 class="row-title">${cat.title}</h2>
        <span class="see-all">모두 보기 <i class="fa fa-chevron-right"></i></span>
      </div>
      <div class="slider-wrap">
        <button class="slider-arrow left" data-ci="${ci}">
          <i class="fa fa-chevron-left"></i>
        </button>
        <div class="slider-track" id="track-${ci}">
          ${catMovies.map((m, idx) => cardHTML(m, idx, cat.top10)).join('')}
        </div>
        <button class="slider-arrow right" data-ci="${ci}">
          <i class="fa fa-chevron-right"></i>
        </button>
      </div>
    `;

    area.appendChild(row);

    row.querySelector('.slider-arrow.left').addEventListener('click', () => slide(ci, -1));
    row.querySelector('.slider-arrow.right').addEventListener('click', () => slide(ci, 1));
  });

  // Card click → open modal
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => openModal(parseInt(card.dataset.id)));
  });
}

function cardHTML(m, idx, isTop10) {
  // 데이터베이스의 필드명에 맞춰 변경
  const gradient = getGradientForMovie(m.id);

  return `
    <div class="card${isTop10 ? ' top10' : ''}" data-id="${m.id}" title="${m.title}">
      ${isTop10 ? `<span class="rank-num">${idx + 1}</span>` : ''}
      <img class="card-img"
           src="${m.thumbnail}"
           alt="${m.title}"
           loading="lazy"
           onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
      <div class="card-placeholder" style="background:${gradient}">${m.title}</div>
      <div class="card-gradient"></div>
      <div class="card-info">
        <div class="card-info-btns">
          <button class="cib cib-play" onclick="playTrailer(${m.id})"><i class="fa fa-play"></i></button>
          <button class="cib" onclick="addToFavorites(${m.id})"><i class="fa fa-plus"></i></button>
          <button class="cib"><i class="fa fa-thumbs-up"></i></button>
          <button class="cib cib-end"><i class="fa fa-chevron-down"></i></button>
        </div>
        <div class="card-meta-row">
          <span class="c-match">${m.matchPercentage}</span>
          <span class="c-age">${m.age}</span>
          <span>${m.year}</span>
        </div>
        <div class="card-name">${m.title}</div>
        <div class="card-genre">${m.genre}</div>
      </div>
    </div>
  `;
}

// 영화별 그라디언트 색상
function getGradientForMovie(id) {
  const gradients = [
    'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)',
    'linear-gradient(135deg,#c94b4b,#4b134f)',
    'linear-gradient(135deg,#1d4350,#a43931)',
    'linear-gradient(135deg,#005c97,#363795)',
    'linear-gradient(135deg,#2d1b69,#11998e)',
    'linear-gradient(135deg,#232526,#414345)',
    'linear-gradient(135deg,#3d7eaa,#ffe47a)',
    'linear-gradient(135deg,#1e3c72,#2a5298)',
    'linear-gradient(135deg,#f46b45,#eea849)',
    'linear-gradient(135deg,#2c3e50,#4ca1af)',
    'linear-gradient(135deg,#0f2027,#203a43,#2c5364)',
    'linear-gradient(135deg,#1a1a1a,#363636)',
    'linear-gradient(135deg,#b21f1f,#fdbb2d)',
    'linear-gradient(135deg,#0d0d0d,#2c3e50)',
    'linear-gradient(135deg,#134e5e,#71b280)',
    'linear-gradient(135deg,#2b5876,#4e4376)',
    'linear-gradient(135deg,#1e3c72,#4ca1af)',
    'linear-gradient(135deg,#c9a45a,#8b5e3c)',
    'linear-gradient(135deg,#f953c6,#b91d73)',
    'linear-gradient(135deg,#093028,#237a57)',
    'linear-gradient(135deg,#141414,#2c2c2c)',
    'linear-gradient(135deg,#2c3e50,#bdc3c7)',
    'linear-gradient(135deg,#c0392b,#8e44ad)',
    'linear-gradient(135deg,#0f3460,#e94560)',
  ];

  return gradients[id % gradients.length];
}

function slide(ci, dir) {
  const track = document.getElementById(`track-${ci}`);
  const amount = track.clientWidth * 0.75;
  track.scrollBy({ left: dir * amount, behavior: 'smooth' });
}

// ── NAVBAR ──────────────────────────────────────
function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ── SEARCH ──────────────────────────────────────
function initSearch() {
  const toggle  = document.getElementById('searchToggle');
  const input   = document.getElementById('searchInput');
  const wrap    = document.getElementById('searchWrap');
  const overlay = document.getElementById('searchOverlay');
  const grid    = document.getElementById('searchGrid');
  const label   = document.getElementById('searchLabel');

  toggle.addEventListener('click', () => {
    const isOpen = wrap.classList.toggle('open');
    input.classList.toggle('open', isOpen);
    if (isOpen) {
      input.focus();
    } else {
      input.value = '';
      overlay.classList.remove('visible');
    }
  });

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { overlay.classList.remove('visible'); return; }

    const results = movies.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q) ||
      m.cast.toLowerCase().includes(q)
    );

    label.textContent = results.length
      ? `"${input.value}" 검색 결과 (${results.length}개)`
      : `"${input.value}"에 대한 결과가 없습니다`;

    grid.innerHTML = results.map(m => `
      <div class="s-card" onclick="playTrailer(${m.id})">
        <img src="${m.thumbnail}" alt="${m.title}"
             onerror="this.style.background='${getGradientForMovie(m.id)}'">
        <div class="s-card-info">
          <div class="s-card-title">${m.title}</div>
          <div class="s-card-meta">${m.year} · ${m.age} · ${m.matchPercentage} 일치</div>
        </div>
      </div>
    `).join('');

    overlay.classList.add('visible');
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      input.value = '';
      overlay.classList.remove('visible');
      wrap.classList.remove('open');
      input.classList.remove('open');
    }
  });
}

// ── PLAYER ──────────────────────────────────────
function playTrailer(id) {
  const m = movies.find(movie => movie.id === id);
  if (!m || !m.trailerVideoId) {
    console.warn(`⚠️ 영화 ID ${id}의 트레일러를 찾을 수 없습니다`);
    return;
  }

  const embedUrl = `https://www.youtube.com/embed/${m.trailerVideoId}?autoplay=1&controls=1&fs=1&modestbranding=1&rel=0`;

  document.getElementById('trailerFrame').src = embedUrl;
  document.getElementById('playerTitle').textContent = m.title + ' - 트레일러';
  document.getElementById('playerDesc').textContent = m.description;

  const overlay = document.getElementById('playerOverlay');
  overlay.classList.add('visible');
  document.body.style.overflow = 'hidden';

  overlay.scrollTop = 0;
}

function closePlayer() {
  document.getElementById('playerOverlay').classList.remove('visible');
  document.getElementById('trailerFrame').src = '';
  document.body.style.overflow = '';
}

// ── MODAL ───────────────────────────────────────
function initModal() {
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('playerClose').addEventListener('click', closePlayer);

  document.getElementById('modalPlayBtn').addEventListener('click', function () {
    const modal = document.getElementById('modalBox');
    const id = parseInt(modal.dataset.movieId || 0);
    closeModal();
    playTrailer(id);
  });

  document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modalOverlay')) closeModal();
  });

  document.getElementById('playerOverlay').addEventListener('click', e => {
    if (e.target === document.getElementById('playerOverlay')) closePlayer();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      closePlayer();
    }
  });
}

function openModal(id) {
  const m = movies.find(movie => movie.id === id);
  if (!m) {
    console.warn(`⚠️ 영화 ID ${id}를 찾을 수 없습니다`);
    return;
  }

  document.getElementById('mHeroImg').src = m.hero;
  document.getElementById('mHeroImg').onerror = function () {
    this.style.background = getGradientForMovie(m.id);
    this.style.display = 'block';
  };
  document.getElementById('mTitle').textContent   = m.title;
  document.getElementById('mMatch').textContent   = `${m.matchPercentage} 일치`;
  document.getElementById('mAge').textContent     = m.age;
  document.getElementById('mYear').textContent    = m.year;
  document.getElementById('mDesc').textContent    = m.description;
  document.getElementById('mGenre').textContent   = m.genre;
  document.getElementById('mRating').textContent  = m.rating;
  document.getElementById('mCast').textContent    = m.cast;

  document.getElementById('modalBox').dataset.movieId = id;

  const overlay = document.getElementById('modalOverlay');
  overlay.classList.add('visible');
  document.body.style.overflow = 'hidden';

  overlay.scrollTop = 0;
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('visible');
  document.body.style.overflow = '';
}

// ── FAVORITES ───────────────────────────────────
async function addToFavorites(movieId) {
  if (!AuthAPI.isAuthenticated()) {
    alert('찜하기를 하려면 로그인하세요!');
    window.location.href = 'auth.html';
    return;
  }

  try {
    const result = await FavoritesAPI.addFavorite(movieId);
    if (result.error) {
      alert('이미 찜한 영화입니다.');
    } else {
      alert('찜 목록에 추가되었습니다!');
    }
  } catch (err) {
    console.error('❌ 찜 추가 오류:', err);
    alert('찜 추가에 실패했습니다.');
  }
}

// ── LOGOUT ──────────────────────────────────────
function logoutUser() {
  if (confirm('정말 로그아웃 하시겠습니까?')) {
    AuthAPI.logout();
    alert('로그아웃되었습니다.');
    window.location.href = 'auth.html';
  }
}
