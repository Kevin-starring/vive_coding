/* ========================================
   Netflix Clone - API Client
   ======================================== */

const API_BASE_URL = 'http://localhost:5000/api';

// ═══════════════════════════════════════
// AUTH API
// ═══════════════════════════════════════
class AuthAPI {
  static async register(email, username, password) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, username, password })
    });
    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('username', data.username);
    }
    return data;
  }

  static async login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (response.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('username', data.username);
    }
    return data;
  }

  static logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  }

  static getToken() {
    return localStorage.getItem('token');
  }

  static isAuthenticated() {
    return !!this.getToken();
  }
}

// ═══════════════════════════════════════
// USER API
// ═══════════════════════════════════════
class UserAPI {
  static async getProfile() {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      headers: { 'Authorization': `Bearer ${AuthAPI.getToken()}` }
    });
    return response.json();
  }

  static async updateProfile(username, profileImg) {
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AuthAPI.getToken()}`
      },
      body: JSON.stringify({ username, profileImg })
    });
    return response.json();
  }
}

// ═══════════════════════════════════════
// MOVIE API
// ═══════════════════════════════════════
class MovieAPI {
  static async getAllMovies() {
    const response = await fetch(`${API_BASE_URL}/movies`);
    return response.json();
  }

  static async getMovie(id) {
    const response = await fetch(`${API_BASE_URL}/movies/${id}`);
    return response.json();
  }

  static async searchMovies(query) {
    const allMovies = await this.getAllMovies();
    return allMovies.filter(m =>
      m.title.toLowerCase().includes(query.toLowerCase()) ||
      m.description.toLowerCase().includes(query.toLowerCase()) ||
      m.genre.toLowerCase().includes(query.toLowerCase())
    );
  }
}

// ═══════════════════════════════════════
// FAVORITES API
// ═══════════════════════════════════════
class FavoritesAPI {
  static async addFavorite(movieId) {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AuthAPI.getToken()}`
      },
      body: JSON.stringify({ movieId })
    });
    return response.json();
  }

  static async getFavorites() {
    const response = await fetch(`${API_BASE_URL}/favorites`, {
      headers: { 'Authorization': `Bearer ${AuthAPI.getToken()}` }
    });
    return response.json();
  }

  static async removeFavorite(movieId) {
    const response = await fetch(`${API_BASE_URL}/favorites/${movieId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${AuthAPI.getToken()}` }
    });
    return response.json();
  }

  static async isFavorite(movieId) {
    const favorites = await this.getFavorites();
    return favorites.some(m => m.id === movieId);
  }
}

// ═══════════════════════════════════════
// WATCH HISTORY API
// ═══════════════════════════════════════
class WatchHistoryAPI {
  static async addToHistory(movieId, progress = 0) {
    const response = await fetch(`${API_BASE_URL}/watch-history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AuthAPI.getToken()}`
      },
      body: JSON.stringify({ movieId, progress })
    });
    return response.json();
  }

  static async getHistory() {
    const response = await fetch(`${API_BASE_URL}/watch-history`, {
      headers: { 'Authorization': `Bearer ${AuthAPI.getToken()}` }
    });
    return response.json();
  }
}

// ═══════════════════════════════════════
// REVIEW API
// ═══════════════════════════════════════
class ReviewAPI {
  static async addReview(movieId, rating, comment = null) {
    const response = await fetch(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AuthAPI.getToken()}`
      },
      body: JSON.stringify({ movieId, rating, comment })
    });
    return response.json();
  }

  static async getMovieReviews(movieId) {
    const response = await fetch(`${API_BASE_URL}/reviews/${movieId}`);
    return response.json();
  }
}

// Export all classes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuthAPI, UserAPI, MovieAPI, FavoritesAPI, WatchHistoryAPI, ReviewAPI };
}
