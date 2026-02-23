# 🎬 Netflix Clone with Database

완전한 기능의 Netflix 클론 사이트입니다. **사용자 인증**, **영화 관리**, **찜하기**, **시청 기록** 등의 기능을 포함합니다.

## 📋 목차

1. [프로젝트 구조](#프로젝트-구조)
2. [설치](#설치)
3. [실행](#실행)
4. [기능](#기능)
5. [API 문서](#api-문서)
6. [데이터베이스](#데이터베이스)
7. [폴더 구조](#폴더-구조)

---

## 프로젝트 구조

```
📦 netflix/
├── 📄 index.html              # 메인 페이지 (영화 목록)
├── 📄 auth.html               # 로그인/회원가입 페이지
├── 📄 style.css               # 스타일시트
├── 📄 script.js               # 프론트엔드 로직
├── 📄 api.js                  # API 클라이언트
├── 📄 server.js               # Express 백엔드 서버
├── 📄 package.json            # Node.js 의존성
├── 📄 .env                    # 환경 변수
├── 📄 netflix.db              # SQLite 데이터베이스 (자동 생성)
├── 📄 DATABASE_SCHEMA.md      # 데이터베이스 구조
└── 📄 README.md               # 이 파일
```

---

## 설치

### 1️⃣ Node.js 설치
[nodejs.org](https://nodejs.org/)에서 LTS 버전을 다운로드하세요.

### 2️⃣ 의존성 설치

프로젝트 디렉토리에서:

```bash
npm install
```

설치될 패키지:
- **express** - 웹 서버
- **sqlite3** - 데이터베이스
- **bcryptjs** - 비밀번호 해싱
- **jsonwebtoken** - JWT 인증
- **cors** - 크로스 오리진 요청
- **dotenv** - 환경 변수
- **uuid** - 고유 ID 생성
- **nodemon** - 자동 서버 재시작 (개발 용)

---

## 실행

### 개발 환경 (자동 재시작)

```bash
npm run dev
```

### 프로덕션

```bash
npm start
```

### 실행 후

1. **백엔드 서버**가 `http://localhost:5000`에서 실행됩니다
2. **프론트엔드**는 `http://localhost:5000`에서 제공됩니다
3. `auth.html`로 이동하여 회원가입/로그인하세요

---

## 기능

### ✅ 구현된 기능

#### 👤 사용자 관리
- ✅ 회원가입 (이메일, 사용자명, 비밀번호)
- ✅ 로그인
- ✅ JWT 토큰 기반 인증
- ✅ 프로필 조회 및 수정
- ✅ 비밀번호 해싱 (bcrypt)

#### 🎬 영화 관리
- ✅ 모든 영화 조회
- ✅ 특정 영화 정보 조회
- ✅ 영화 검색
- ✅ 트레일러 재생 (YouTube 임베드)

#### ❤️ 찜하기
- ✅ 영화 찜 추가
- ✅ 찜한 영화 목록 조회
- ✅ 찜한 영화 제거
- ✅ 중복 찜 방지

#### 👀 시청 기록
- ✅ 시청 기록 추가
- ✅ 시청 진행도 저장
- ✅ 시청 기록 조회
- ✅ 시청 순서대로 정렬

#### ⭐ 리뷰
- ✅ 영화 리뷰 작성/수정
- ✅ 평점 설정 (0-5)
- ✅ 리뷰 코멘트
- ✅ 영화별 리뷰 조회

---

## API 문서

### 기본 설정

모든 요청은 `http://localhost:5000/api`로 시작합니다.

### 인증 필요한 요청

JWT 토큰을 `Authorization` 헤더에 포함:

```javascript
Authorization: Bearer <your_token>
```

### 📝 엔드포인트

#### 🔐 인증 (Auth)

**회원가입**
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "john_doe",
  "password": "password123"
}

응답:
{
  "message": "User registered successfully",
  "userId": "uuid",
  "email": "user@example.com",
  "token": "jwt_token"
}
```

**로그인**
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

응답:
{
  "message": "Login successful",
  "userId": "uuid",
  "username": "john_doe",
  "token": "jwt_token"
}
```

---

#### 👤 사용자 (User)

**프로필 조회**
```
GET /users/profile
Authorization: Bearer <token>

응답:
{
  "id": "uuid",
  "email": "user@example.com",
  "username": "john_doe",
  "profileImg": "url",
  "createdAt": "2024-01-01T12:00:00.000Z"
}
```

**프로필 수정**
```
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "username": "new_username",
  "profileImg": "image_url"
}
```

---

#### 🎬 영화 (Movie)

**모든 영화 조회**
```
GET /movies

응답: [
  {
    "id": 0,
    "title": "오징어 게임",
    "description": "...",
    "genre": "드라마, 스릴러",
    "year": 2021,
    "age": "18+",
    "rating": "★★★★★ 9.0",
    "trailerVideoId": "oqxAJKy0ii4",
    ...
  }
]
```

**특정 영화 조회**
```
GET /movies/:id
```

---

#### ❤️ 찜 (Favorites)

**찜 추가**
```
POST /favorites
Authorization: Bearer <token>
Content-Type: application/json

{
  "movieId": 0
}
```

**찜 목록 조회**
```
GET /favorites
Authorization: Bearer <token>

응답: [
  { "id": 0, "title": "오징어 게임", ... },
  ...
]
```

**찜 제거**
```
DELETE /favorites/:movieId
Authorization: Bearer <token>
```

---

#### 👀 시청 기록 (Watch History)

**시청 기록 추가**
```
POST /watch-history
Authorization: Bearer <token>
Content-Type: application/json

{
  "movieId": 0,
  "progress": 50   // 0-100%
}
```

**시청 기록 조회**
```
GET /watch-history
Authorization: Bearer <token>
```

---

#### ⭐ 리뷰 (Review)

**리뷰 작성/수정**
```
POST /reviews
Authorization: Bearer <token>
Content-Type: application/json

{
  "movieId": 0,
  "rating": 4.5,    // 0-5
  "comment": "정말 재미있어요!"
}
```

**영화 리뷰 조회**
```
GET /reviews/:movieId
```

---

## 데이터베이스

### SQLite 데이터베이스 구조

자세한 내용은 [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)를 참고하세요.

#### 테이블 목록

| 테이블 | 용도 |
|-------|------|
| `users` | 사용자 정보 |
| `movies` | 영화 정보 |
| `favorites` | 찜한 영화 |
| `watchHistory` | 시청 기록 |
| `reviews` | 리뷰 |

### 자동 초기화

서버가 시작될 때:
1. 모든 테이블이 자동으로 생성됩니다
2. 샘플 영화 데이터가 삽입됩니다
3. `netflix.db` 파일이 프로젝트 루트에 생성됩니다

---

## 폴더 구조

```
netflix/
│
├─ 프론트엔드 파일들
│  ├── index.html          # 메인 페이지
│  ├── auth.html           # 로그인/회원가입
│  ├── style.css           # 스타일
│  ├── script.js           # 프론트엔드 로직
│  └── api.js              # API 클라이언트
│
├─ 백엔드 파일들
│  ├── server.js           # Express 서버
│  ├── package.json        # 의존성
│  ├── .env                # 환경 변수
│  └── netflix.db          # SQLite DB (자동 생성)
│
└─ 문서
   ├── README.md           # 이 파일
   └── DATABASE_SCHEMA.md  # 데이터베이스 구조
```

---

## 🚀 시작하기

### 1단계: 설치 및 실행

```bash
# 1. 의존성 설치
npm install

# 2. 개발 서버 실행
npm run dev
```

### 2단계: 브라우저에서 접속

```
http://localhost:5000/auth.html
```

### 3단계: 회원가입 또는 로그인

- **회원가입**: 새 계정 생성
- **로그인**: 기존 계정으로 로그인

### 4단계: Netflix 사이트 사용

```
http://localhost:5000/index.html
```

---

## 🔧 환경 변수

`.env` 파일을 수정하여 설정할 수 있습니다:

```env
PORT=5000                          # 서버 포트
JWT_SECRET=your_secret_key         # JWT 시크릿 키 (프로덕션에서는 강력하게)
DATABASE_PATH=./netflix.db         # 데이터베이스 경로
NODE_ENV=development               # 개발/프로덕션 모드
```

---

## 📦 의존성

```json
{
  "express": "^4.18.2",
  "sqlite3": "^5.1.6",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.1.0",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "uuid": "^9.0.0"
}
```

---

## 🔒 보안 주의사항

⚠️ **프로덕션 환경에서는:**

1. `.env`의 `JWT_SECRET`을 강력한 값으로 변경하세요
2. `.env` 파일을 Git에서 제외하세요 (`.gitignore`)
3. HTTPS를 사용하세요
4. CORS 설정을 좁혀서 설정하세요
5. 비밀번호는 항상 해시되어 저장됩니다 (bcrypt 사용)

---

## 🐛 문제 해결

### "Cannot find module" 오류

```bash
npm install
```

### 포트 이미 사용 중

```bash
# .env에서 PORT를 다른 번호로 변경하세요
PORT=5001
```

### 데이터베이스 리셋

```bash
rm netflix.db
npm run dev
```

---

## 📄 라이선스

MIT License

---

## 🤝 기여

버그 리포트나 기능 제안은 이슈를 통해 주세요!

---

## 📞 문의

질문이 있으신가요? 이슈를 열어주세요!

