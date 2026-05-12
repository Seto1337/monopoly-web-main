import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import './GameSettingsPage.css';
import './GameFriendsSettingsPage.css';

export default function GameFriendsSettingsPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(null);
  const [joinLink, setJoinLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateRoom = async () => {
    setError('');
    setLoading(true);
    try {
      const { game } = await api.createRoom();
      navigate(`/game/board/${game.id}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Не удалось создать комнату');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinByLink = () => {
    const trimmed = joinLink.trim();
    let gameId = trimmed;
    try {
      const url = new URL(trimmed);
      const path = url.pathname;
      const match = path.match(/\/game\/board\/([a-f0-9-]+)/i) || path.match(/\/game\/join\/([a-f0-9-]+)/i);
      if (match) gameId = match[1];
    } catch (_) {}
    if (!gameId) {
      setError('Вставьте ссылку на игру или ID игры');
      return;
    }
    setError('');
    navigate(`/game/board/${gameId}`);
  };

  if (mode === null) {
    return (
      <div className="game-settings game-friends">
        <h1 className="game-settings__title">Игра с друзьями</h1>
        <p className="game-friends__subtitle">Создайте комнату и поделитесь ссылкой или присоединяйтесь по ссылке друга.</p>
        <div className="game-friends__choices">
          <button type="button" className="game-friends__btn game-friends__btn--create" onClick={() => setMode('create')}>
            Создать комнату
          </button>
          <button type="button" className="game-friends__btn game-friends__btn--join" onClick={() => setMode('join')}>
            Присоединиться по ссылке
          </button>
        </div>
        <Link to="/game-mode" className="game-settings__btn game-settings__btn--secondary" style={{ marginTop: '1rem' }}>НАЗАД</Link>
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <div className="game-settings game-friends">
        <h1 className="game-settings__title">Создать комнату</h1>
        {error && <p className="game-settings__error">{error}</p>}
        <button type="button" className="game-settings__btn game-settings__btn--primary" onClick={handleCreateRoom} disabled={loading}>
          {loading ? 'Создание...' : 'Создать и получить ссылку'}
        </button>
        <button type="button" className="game-settings__btn game-settings__btn--secondary" onClick={() => setMode(null)}>Назад</button>
      </div>
    );
  }

  return (
    <div className="game-settings game-friends">
      <h1 className="game-settings__title">Присоединиться по ссылке</h1>
      <p className="game-friends__subtitle">Вставьте ссылку, которую прислал друг:</p>
      <input
        type="text"
        className="game-friends__input"
        value={joinLink}
        onChange={(e) => setJoinLink(e.target.value)}
        placeholder="https://... или ID игры"
      />
      {error && <p className="game-settings__error">{error}</p>}
      <button type="button" className="game-settings__btn game-settings__btn--primary" onClick={handleJoinByLink}>
        Присоединиться
      </button>
      <button type="button" className="game-settings__btn game-settings__btn--secondary" onClick={() => setMode(null)}>Назад</button>
    </div>
  );
}
