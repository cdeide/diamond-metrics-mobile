import axios from 'axios'

// const API_URL = 'http://localhost:8000'
const API_URL = 'http://10.0.0.188:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const teamsAPI = {
  getAll: () => api.get('/teams/'),
  getById: (id) => api.get(`/teams/${id}`),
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

export default api