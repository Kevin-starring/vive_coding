# Netflix Clone - Database Schema

## 📊 데이터베이스 구조

### 1️⃣ **Users Table** - 사용자 정보
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,                  -- UUID
  email TEXT UNIQUE NOT NULL,           -- 이메일 (유니크)
  username TEXT UNIQUE NOT NULL,        -- 사용자명 (유니크)
  password TEXT NOT NULL,               -- 해시된 비밀번호
  profileImg TEXT,                      -- 프로필 이미지 URL
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**예시:**
```
| id (UUID) | email | username | password (bcrypt hash) | profileImg | createdAt |
|-----------|-------|----------|------------------------|------------|-----------|
```

---

### 2️⃣ **Movies Table** - 영화 정보
```sql
CREATE TABLE movies (
  id INTEGER PRIMARY KEY,               -- 영화 ID
  title TEXT NOT NULL,                  -- 영화 제목
  description TEXT,                     -- 영화 설명
  genre TEXT,                           -- 장르 (쉼표 구분)
  year INTEGER,                         -- 개봉 연도
  age TEXT,                             -- 연령 등급 (예: "18+")
  matchPercentage TEXT,                 -- 일치도 (예: "98%")
  rating TEXT,                          -- 평점 (예: "★★★★★ 9.0")
  cast TEXT,                            -- 출연진 (쉼표 구분)
  thumbnail TEXT,                       -- 썸네일 URL
  hero TEXT,                            -- 히어로 이미지 URL
  trailerVideoId TEXT,                  -- 유튜브 트레일러 ID
  views INTEGER DEFAULT 0,              -- 조회수
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**예시:**
```
| id | title | genre | year | age | matchPercentage | rating | trailerVideoId |
|----|-------|-------|------|-----|-----------------|--------|----------------|
| 0  | 오징어게임 | 드라마,스릴러 | 2021 | 18+ | 98% | ★★★★★ 9.0 | oqxAJKy0ii4 |
```

---

### 3️⃣ **Favorites Table** - 찜한 영화
```sql
CREATE TABLE favorites (
  id TEXT PRIMARY KEY,                  -- UUID
  userId TEXT NOT NULL,                 -- 사용자 ID (FK)
  movieId INTEGER NOT NULL,             -- 영화 ID (FK)
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (movieId) REFERENCES movies(id),
  UNIQUE(userId, movieId)               -- 중복 방지
);
```

**용도:** 사용자가 찜한 영화 목록 관리

---

### 4️⃣ **WatchHistory Table** - 시청 기록
```sql
CREATE TABLE watchHistory (
  id TEXT PRIMARY KEY,                  -- UUID
  userId TEXT NOT NULL,                 -- 사용자 ID (FK)
  movieId INTEGER NOT NULL,             -- 영화 ID (FK)
  watchedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  progress REAL DEFAULT 0,              -- 시청 진행도 (0-100%)
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (movieId) REFERENCES movies(id)
);
```

**용도:** 사용자의 시청 기록 및 진행도 추적

---

### 5️⃣ **Reviews Table** - 리뷰
```sql
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,                  -- UUID
  userId TEXT NOT NULL,                 -- 사용자 ID (FK)
  movieId INTEGER NOT NULL,             -- 영화 ID (FK)
  rating REAL,                          -- 평점 (0-5)
  comment TEXT,                         -- 리뷰 댓글
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (movieId) REFERENCES movies(id)
);
```

**용도:** 사용자 리뷰 및 평점 관리

---

## 🔗 관계 다이어그램

```
┌─────────────┐
│   Users     │
│  (사용자)   │
└──────┬──────┘
       │
       ├─── 1:N ──→ Favorites
       ├─── 1:N ──→ WatchHistory
       └─── 1:N ──→ Reviews

┌─────────────┐
│   Movies    │
│  (영화)     │
└──────┬──────┘
       │
       ├─── N:1 ──→ Favorites
       ├─── N:1 ──→ WatchHistory
       └─── N:1 ──→ Reviews
```

---

## 📝 API 엔드포인트

### 인증 (Auth)
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 로그인

### 사용자 (User)
- `GET /api/users/profile` - 프로필 조회
- `PUT /api/users/profile` - 프로필 수정

### 영화 (Movie)
- `GET /api/movies` - 모든 영화 조회
- `GET /api/movies/:id` - 특정 영화 조회

### 찜 (Favorites)
- `POST /api/favorites` - 찜 추가
- `GET /api/favorites` - 찜 목록 조회
- `DELETE /api/favorites/:movieId` - 찜 제거

### 시청 기록 (Watch History)
- `POST /api/watch-history` - 시청 기록 추가/업데이트
- `GET /api/watch-history` - 시청 기록 조회

### 리뷰 (Review)
- `POST /api/reviews` - 리뷰 작성/수정
- `GET /api/reviews/:movieId` - 영화 리뷰 조회

---

## 🔐 인증

모든 사용자 관련 요청에 JWT 토큰이 필요합니다:

```javascript
Authorization: Bearer <token>
```

토큰은 로그인/회원가입 시 반환되며 30일간 유효합니다.

---

## 💾 데이터베이스 파일

- **파일명:** `netflix.db`
- **위치:** 프로젝트 루트 디렉토리
- **크기:** 초기에는 매우 작음 (자동 생성)

---

## 🚀 실행 방법

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행
npm run dev

# 또는 프로덕션
npm start
```

서버가 시작되면 자동으로:
1. 데이터베이스 파일 생성
2. 테이블 생성
3. 샘플 영화 데이터 삽입

