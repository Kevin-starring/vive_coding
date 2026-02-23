/* ========================================
   Netflix Clone - Express Backend Server
   ======================================== */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DB_PATH = process.env.DATABASE_PATH || './netflix.db';

// ═══════════════════════════════════════
// MIDDLEWARE
// ═══════════════════════════════════════
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve static files

// ═══════════════════════════════════════
// DATABASE INITIALIZATION
// ═══════════════════════════════════════
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeDatabase();
  }
});

// Promisify database operations
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// ═══════════════════════════════════════
// INITIALIZE DATABASE TABLES
// ═══════════════════════════════════════
async function initializeDatabase() {
  try {
    // Users table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        profileImg TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Movies table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS movies (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        genre TEXT,
        year INTEGER,
        age TEXT,
        matchPercentage TEXT,
        rating TEXT,
        cast TEXT,
        thumbnail TEXT,
        hero TEXT,
        trailerVideoId TEXT,
        views INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // User Favorites table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS favorites (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        movieId INTEGER NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (movieId) REFERENCES movies(id),
        UNIQUE(userId, movieId)
      )
    `);

    // Watch History table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS watchHistory (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        movieId INTEGER NOT NULL,
        watchedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        progress REAL DEFAULT 0,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (movieId) REFERENCES movies(id)
      )
    `);

    // Reviews table
    await dbRun(`
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        movieId INTEGER NOT NULL,
        rating REAL,
        comment TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (movieId) REFERENCES movies(id)
      )
    `);

    console.log('✅ Database tables initialized');
    await seedMovies();
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
  }
}

// ═══════════════════════════════════════
// SEED MOVIES DATA
// ═══════════════════════════════════════
async function seedMovies() {
  const moviesCount = await dbGet('SELECT COUNT(*) as count FROM movies');

  if (moviesCount.count > 0) {
    console.log('✅ Movies already seeded');
    return;
  }

  const moviesData = [
    { id: 0, title: "오징어 게임", description: "현금이 급히 필요한 사람들이 미스터리한 서바이벌 게임에 초대된다. 456억 원의 상금이 걸린 게임에서 살아남기 위한 치열한 사투가 시작된다.", genre: "드라마, 스릴러, 미스터리", year: 2021, age: "18+", matchPercentage: "98%", rating: "★★★★★ 9.0", cast: "이정재, 박해수, 위하준", thumbnail: "https://picsum.photos/seed/sf01/400/225", hero: "https://picsum.photos/seed/sf01h/1280/600", trailerVideoId: "oqxAJKy0ii4" },
    { id: 1, title: "더 글로리", description: "학교폭력으로 삶이 망가진 한 여인이 치밀하게 준비한 처절한 복수극. 가해자들의 화려한 삶 속으로 들어가 그들의 세계를 무너뜨린다.", genre: "드라마, 스릴러", year: 2022, age: "18+", matchPercentage: "96%", rating: "★★★★★ 8.8", cast: "송혜교, 임지연, 이도현", thumbnail: "https://picsum.photos/seed/sf02/400/225", hero: "https://picsum.photos/seed/sf02h/1280/600", trailerVideoId: "jHwJdR33PpY" },
    { id: 2, title: "킹덤", description: "조선시대를 배경으로 한 좀비 스릴러. 의문의 역병이 퍼지는 왕국에서 왕세자가 진실을 파헤치며 죽음의 위협과 맞서 싸운다.", genre: "공포, 드라마, 시대극", year: 2019, age: "15+", matchPercentage: "94%", rating: "★★★★☆ 8.4", cast: "주지훈, 류승룡, 배두나", thumbnail: "https://picsum.photos/seed/sf03/400/225", hero: "https://picsum.photos/seed/sf03h/1280/600", trailerVideoId: "LCDkT34APWM" },
    { id: 3, title: "이상한 변호사 우영우", description: "자폐 스펙트럼 장애를 가진 천재 변호사 우영우의 성장 이야기. 독특한 시각으로 세상을 바라보며 어려운 사건들을 해결해나간다.", genre: "드라마, 법정, 로맨스", year: 2022, age: "12+", matchPercentage: "97%", rating: "★★★★★ 8.9", cast: "박은빈, 강태오, 하윤경", thumbnail: "https://picsum.photos/seed/sf04/400/225", hero: "https://picsum.photos/seed/sf04h/1280/600", trailerVideoId: "6sDYbGEWPZU" },
    { id: 4, title: "지금 우리 학교는", description: "고등학교에서 시작된 좀비 바이러스가 순식간에 퍼져나간다. 학교에 갇힌 학생들이 살아남기 위해 처절한 사투를 벌인다.", genre: "공포, 드라마, 액션", year: 2022, age: "18+", matchPercentage: "92%", rating: "★★★★☆ 8.1", cast: "윤찬영, 박지후, 조이현", thumbnail: "https://picsum.photos/seed/sf05/400/225", hero: "https://picsum.photos/seed/sf05h/1280/600", trailerVideoId: "xZavhfV5edc" },
    { id: 5, title: "마이 네임", description: "아버지를 죽인 범인을 찾기 위해 경찰에 잠입하는 여성의 이야기. 복수와 생존 사이에서 자신의 정체성을 잃어가는 처절한 드라마.", genre: "액션, 범죄, 스릴러", year: 2021, age: "18+", matchPercentage: "90%", rating: "★★★★☆ 7.9", cast: "한소희, 박희순, 안보현", thumbnail: "https://picsum.photos/seed/sf06/400/225", hero: "https://picsum.photos/seed/sf06h/1280/600", trailerVideoId: "rMlwHtRqVhE" },
    { id: 10, title: "Stranger Things", description: "초자연적 현상과 정부의 비밀 실험이 얽히는 미스터리. 작은 마을에서 사라진 아이를 찾는 과정에서 놀라운 비밀이 밝혀진다.", genre: "SF, 공포, 드라마", year: 2016, age: "15+", matchPercentage: "96%", rating: "★★★★★ 8.7", cast: "Millie Bobby Brown, Finn Wolfhard", thumbnail: "https://picsum.photos/seed/sf11/400/225", hero: "https://picsum.photos/seed/sf11h/1280/600", trailerVideoId: "6a6zztkxPqY" },
    { id: 12, title: "Money Heist", description: "천재적인 계획가 '교수'가 이끄는 강도단의 스페인 조폐국 강탈 작전. 40억 유로를 손에 넣기 위한 치밀한 두뇌 게임.", genre: "범죄, 스릴러, 드라마", year: 2017, age: "18+", matchPercentage: "97%", rating: "★★★★★ 8.3", cast: "Álvaro Morte, Úrsula Corberó", thumbnail: "https://picsum.photos/seed/sf13/400/225", hero: "https://picsum.photos/seed/sf13h/1280/600", trailerVideoId: "NvpxVDQSJe0" },
  ];

  try {
    for (const movie of moviesData) {
      await dbRun(
        `INSERT INTO movies (id, title, description, genre, year, age, matchPercentage, rating, cast, thumbnail, hero, trailerVideoId)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [movie.id, movie.title, movie.description, movie.genre, movie.year, movie.age, movie.matchPercentage, movie.rating, movie.cast, movie.thumbnail, movie.hero, movie.trailerVideoId]
      );
    }
    console.log('✅ Movies seeded successfully');
  } catch (err) {
    console.error('❌ Error seeding movies:', err.message);
  }
}

// ═══════════════════════════════════════
// JWT VERIFICATION MIDDLEWARE
// ═══════════════════════════════════════
const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.userId = decoded.userId;
    next();
  });
};

// ═══════════════════════════════════════
// AUTH ROUTES
// ═══════════════════════════════════════

// 회원가입
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({ error: 'Email, username, and password required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await dbGet('SELECT * FROM users WHERE email = ? OR username = ?', [email, username]);
    if (existingUser) {
      return res.status(400).json({ error: 'Email or username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    await dbRun(
      'INSERT INTO users (id, email, username, password) VALUES (?, ?, ?, ?)',
      [userId, email, username, hashedPassword]
    );

    const token = jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      message: 'User registered successfully',
      userId,
      email,
      username,
      token
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 로그인
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.json({
      message: 'Login successful',
      userId: user.id,
      email: user.email,
      username: user.username,
      profileImg: user.profileImg,
      token
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════
// USER ROUTES
// ═══════════════════════════════════════

// 사용자 프로필 조회
app.get('/api/users/profile', verifyToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, email, username, profileImg, createdAt FROM users WHERE id = ?', [req.userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 사용자 프로필 업데이트
app.put('/api/users/profile', verifyToken, async (req, res) => {
  try {
    const { username, profileImg } = req.body;

    let updateQuery = 'UPDATE users SET updatedAt = CURRENT_TIMESTAMP';
    const params = [];

    if (username) {
      updateQuery += ', username = ?';
      params.push(username);
    }
    if (profileImg) {
      updateQuery += ', profileImg = ?';
      params.push(profileImg);
    }

    updateQuery += ' WHERE id = ?';
    params.push(req.userId);

    await dbRun(updateQuery, params);

    const updatedUser = await dbGet('SELECT id, email, username, profileImg FROM users WHERE id = ?', [req.userId]);
    res.json({ message: 'Profile updated', user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════
// MOVIE ROUTES
// ═══════════════════════════════════════

// 모든 영화 조회
app.get('/api/movies', async (req, res) => {
  try {
    const movies = await dbAll('SELECT * FROM movies');
    res.json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 특정 영화 조회
app.get('/api/movies/:id', async (req, res) => {
  try {
    const movie = await dbGet('SELECT * FROM movies WHERE id = ?', [req.params.id]);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json(movie);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════
// FAVORITES ROUTES
// ═══════════════════════════════════════

// 찜 추가
app.post('/api/favorites', verifyToken, async (req, res) => {
  try {
    const { movieId } = req.body;

    if (!movieId) {
      return res.status(400).json({ error: 'Movie ID required' });
    }

    const favoriteId = uuidv4();
    await dbRun(
      'INSERT INTO favorites (id, userId, movieId) VALUES (?, ?, ?)',
      [favoriteId, req.userId, movieId]
    );

    res.status(201).json({ message: 'Added to favorites', favoriteId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 찜 목록 조회
app.get('/api/favorites', verifyToken, async (req, res) => {
  try {
    const favorites = await dbAll(
      `SELECT m.* FROM movies m
       INNER JOIN favorites f ON m.id = f.movieId
       WHERE f.userId = ?
       ORDER BY f.createdAt DESC`,
      [req.userId]
    );
    res.json(favorites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 찜 제거
app.delete('/api/favorites/:movieId', verifyToken, async (req, res) => {
  try {
    const result = await dbRun(
      'DELETE FROM favorites WHERE userId = ? AND movieId = ?',
      [req.userId, req.params.movieId]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Favorite not found' });
    }

    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════
// WATCH HISTORY ROUTES
// ═══════════════════════════════════════

// 시청 기록 추가/업데이트
app.post('/api/watch-history', verifyToken, async (req, res) => {
  try {
    const { movieId, progress } = req.body;

    if (!movieId) {
      return res.status(400).json({ error: 'Movie ID required' });
    }

    const existing = await dbGet(
      'SELECT * FROM watchHistory WHERE userId = ? AND movieId = ?',
      [req.userId, movieId]
    );

    if (existing) {
      await dbRun(
        'UPDATE watchHistory SET watchedAt = CURRENT_TIMESTAMP, progress = ? WHERE userId = ? AND movieId = ?',
        [progress || 0, req.userId, movieId]
      );
    } else {
      const historyId = uuidv4();
      await dbRun(
        'INSERT INTO watchHistory (id, userId, movieId, progress) VALUES (?, ?, ?, ?)',
        [historyId, req.userId, movieId, progress || 0]
      );
    }

    res.json({ message: 'Watch history updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 시청 기록 조회
app.get('/api/watch-history', verifyToken, async (req, res) => {
  try {
    const history = await dbAll(
      `SELECT m.*, w.progress, w.watchedAt FROM movies m
       INNER JOIN watchHistory w ON m.id = w.movieId
       WHERE w.userId = ?
       ORDER BY w.watchedAt DESC`,
      [req.userId]
    );
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════
// REVIEW ROUTES
// ═══════════════════════════════════════

// 리뷰 추가/업데이트
app.post('/api/reviews', verifyToken, async (req, res) => {
  try {
    const { movieId, rating, comment } = req.body;

    if (!movieId || !rating) {
      return res.status(400).json({ error: 'Movie ID and rating required' });
    }

    const existing = await dbGet(
      'SELECT * FROM reviews WHERE userId = ? AND movieId = ?',
      [req.userId, movieId]
    );

    if (existing) {
      await dbRun(
        'UPDATE reviews SET rating = ?, comment = ?, updatedAt = CURRENT_TIMESTAMP WHERE userId = ? AND movieId = ?',
        [rating, comment || null, req.userId, movieId]
      );
    } else {
      const reviewId = uuidv4();
      await dbRun(
        'INSERT INTO reviews (id, userId, movieId, rating, comment) VALUES (?, ?, ?, ?, ?)',
        [reviewId, req.userId, movieId, rating, comment || null]
      );
    }

    res.json({ message: 'Review saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 영화 리뷰 조회
app.get('/api/reviews/:movieId', async (req, res) => {
  try {
    const reviews = await dbAll(
      'SELECT r.*, u.username FROM reviews r INNER JOIN users u ON r.userId = u.id WHERE r.movieId = ? ORDER BY r.createdAt DESC',
      [req.params.movieId]
    );
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════
// SERVER START
// ═══════════════════════════════════════
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║   🎬 Netflix Clone Backend Server             ║
║   🚀 Running on http://localhost:${PORT}     ║
╚═══════════════════════════════════════════════╝
  `);
});

module.exports = app;
