import axios from 'axios'

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const teamsAPI = {
  getAll: () => api.get('/teams/'),
  getById: (id) => api.get(`/teams/${id}`),
  getRoster: (id) => api.get(`/teams/${id}/roster`),
}

export const playersAPI = {
  getAll: () => api.get('/players/'),
  getById: (id) => api.get(`/players/${id}`),
}

export const battingStatsAPI = {
  getByPlayer: (playerId) => api.get(`/batting-stats/player/${playerId}`),
}

export const pitchingStatsAPI = {
  getByPlayer: (playerId) => api.get(`/pitching-stats/player/${playerId}`),
}

export const searchAPI = {
  search: (query, limit = 20, signal) =>
    api.get('/search', {
      params: { q: query, limit },
      signal,
    }),
}

export default api

export const gamesAPI = {
  getSlate: (date, signal) => api.get('/games', { params: { date }, signal, timeout: 15000 }),
}
