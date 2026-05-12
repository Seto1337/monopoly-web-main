const API_BASE = 'http://localhost:5000/api';
export const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5000';

/** URL картинки темы с сервера (asset_path из БД, например themes/game_zone.png) */
export function getAssetUrl(assetPath) {
  if (!assetPath) return `${API_ORIGIN}/themes/game_zone.png`;
  return assetPath.startsWith('http') ? assetPath : `${API_ORIGIN}/${assetPath}`;
}

function getToken() {
  return localStorage.getItem('token');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || res.statusText || 'Ошибка запроса');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  getBoardCells: () => apiRequest('/board-cells'),
  getChanceCards: () => apiRequest('/chance-cards'),
  getChestCards: () => apiRequest('/chest-cards'),
  getShopItems: () => apiRequest('/shop-items'),
  register: (username, email, password) =>
    apiRequest('/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),
  login: (login, password) =>
    apiRequest('/login', { method: 'POST', body: JSON.stringify({ login, password }) }),
  me: () => apiRequest('/me'),
  getFriends: () => apiRequest('/friends'),
  inviteFriend: (username) =>
    apiRequest('/friends/invite', { method: 'POST', body: JSON.stringify({ username }) }),
  getFriendRequests: () => apiRequest('/friends/requests'),
  acceptFriendRequest: (requestId) =>
    apiRequest(`/friends/requests/${requestId}/accept`, { method: 'POST', body: JSON.stringify({}) }),
  declineFriendRequest: (requestId) =>
    apiRequest(`/friends/requests/${requestId}/decline`, { method: 'POST', body: JSON.stringify({}) }),
  addFriend: (username) =>
    apiRequest('/friends', { method: 'POST', body: JSON.stringify({ username }) }),
  removeFriend: (friendId) =>
    apiRequest(`/friends/${friendId}`, { method: 'DELETE' }),
  createGame: (body) =>
    apiRequest('/games', { method: 'POST', body: JSON.stringify(body) }),
  createRoom: () =>
    apiRequest('/games', { method: 'POST', body: JSON.stringify({ mode: 'friends', action: 'create' }) }),
  joinGame: (gameId) =>
    apiRequest(`/games/${gameId}/join`, { method: 'POST', body: JSON.stringify({}) }),
  getGame: (id) => apiRequest(`/games/${id}`),
  roll: (gameId) =>
    apiRequest(`/games/${gameId}/roll`, { method: 'POST', body: JSON.stringify({}) }),
  buy: (gameId, position) =>
    apiRequest(`/games/${gameId}/buy`, { method: 'POST', body: JSON.stringify({ position }) }),
  endTurn: (gameId) =>
    apiRequest(`/games/${gameId}/end-turn`, { method: 'POST', body: JSON.stringify({}) }),
  botStep: (gameId) =>
    apiRequest(`/games/${gameId}/bot-step`, { method: 'POST', body: JSON.stringify({}) }),
  sell: (gameId, position) =>
    apiRequest(`/games/${gameId}/sell`, { method: 'POST', body: JSON.stringify({ position }) }),
  getChat: (gameId) => apiRequest(`/games/${gameId}/chat`),
  sendChat: (gameId, message) =>
    apiRequest(`/games/${gameId}/chat`, { method: 'POST', body: JSON.stringify({ message }) }),
  shopBuy: (itemId) =>
    apiRequest('/shop/buy', { method: 'POST', body: JSON.stringify({ item_id: itemId }) }),
  getMyInventory: () => apiRequest('/me/inventory'),
  equipTheme: (itemId) =>
    apiRequest('/me/equip', { method: 'POST', body: JSON.stringify({ item_id: itemId }) }),
};
