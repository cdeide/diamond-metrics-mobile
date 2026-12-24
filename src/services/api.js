import axios from 'axios'
import { createGamePreviewSlate } from './game-preview.js'
import { withTeamColors, withGameTeamColors } from '../constants/team-colors.js'

export const gamesPreviewEnabled =
  typeof __DEV__ !== 'undefined' && __DEV__ && process.env.EXPO_PUBLIC_GAMES_PREVIEW === '1'

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

const listedTeamColors = new Map()
export const teamsAPI = {
  secondaryColorFor: (id) => listedTeamColors.get(id),
  getAll: (signal) =>
    api.get('/teams/', { signal, timeout: 15000 }).then((response) => {
      const teams = response.data.map(withTeamColors)
      listedTeamColors.clear()
      for (const team of teams) listedTeamColors.set(team.id, team.secondaryColor)
      return { ...response, data: teams }
    }),
  getById: (id, signal) =>
    api
      .get(`/teams/${id}`, { signal, timeout: 15000 })
      .then((response) => ({ ...response, data: withTeamColors(response.data) })),
  getRoster: (id) => api.get(`/teams/${id}/roster`),
}

export const playersAPI = {
  recommendations: (teamId, signal) =>
    api.get('/players/recommendations', {
      params: { team_id: teamId || undefined },
      signal,
      timeout: 15000,
    }),
  searchByName: (query, signal) =>
    api.get('/players/search', {
      params: { q: query },
      signal,
      timeout: 15000,
    }),
  getAll: () => api.get('/players/'),
  getById: (id, signal) => api.get(`/players/${id}`, { signal, timeout: 15000 }),
}

function seasonRequest(path, season, signal) {
  return api.get(path, { params: { season }, signal, timeout: 15000 })
}

export const battingStatsAPI = {
  history: (id, signal) =>
    api.get(`/batting-stats/player/${id}/history`, { signal, timeout: 15000 }),
  getByPlayer: (id, season, signal) => seasonRequest(`/batting-stats/player/${id}`, season, signal),
  snapshot: (id, season, signal) =>
    seasonRequest(`/batting-stats/player/${id}/snapshot`, season, signal),
  pitches: (id, season, signal) =>
    seasonRequest(`/batting-stats/player/${id}/pitches`, season, signal),
}

export const pitchingStatsAPI = {
  getByPlayer: (id, season, signal) =>
    seasonRequest(`/pitching-stats/player/${id}`, season, signal),
}

export const fieldingStatsAPI = {
  getByPlayer: (id, season, signal) =>
    seasonRequest(`/fielding-stats/player/${id}`, season, signal),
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
  getSlate: (date, signal) =>
    (gamesPreviewEnabled
      ? Promise.resolve({ data: createGamePreviewSlate() })
      : api.get('/games', { params: { date }, signal, timeout: 15000 })
    ).then((response) => ({ ...response, data: withGameTeamColors(response.data) })),
}
