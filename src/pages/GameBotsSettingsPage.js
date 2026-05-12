import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import './GameSettingsPage.css';

const DIFFICULTY_OPTIONS = ['Лёгкая', 'Средняя', 'Сложная'];
const BOT_COUNTS = [1, 2, 3];
const TURN_SYSTEMS = ['По очереди', 'По времени'];

export default function GameBotsSettingsPage() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState(DIFFICULTY_OPTIONS[0]);
  const [botCount, setBotCount] = useState(2);
  const [turnSystem, setTurnSystem] = useState(TURN_SYSTEMS[0]);
  const [auction, setAuction] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    setError('');
    setLoading(true);
    try {
      const { game } = await api.createGame({ mode: 'bots', botCount });
      navigate(`/game/board/${game.id}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Не удалось создать игру');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="game-settings">
      <h1 className="game-settings__title">Игра с ботами</h1>
      <div className="game-settings__form">
        <label className="game-settings__label">
          Сложность
          <select
            className="game-settings__select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </label>
        <label className="game-settings__label">
          Количество ботов
          <select
            className="game-settings__select"
            value={botCount}
            onChange={(e) => setBotCount(Number(e.target.value))}
          >
            {BOT_COUNTS.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="game-settings__label">
          Система ходов
          <select
            className="game-settings__select"
            value={turnSystem}
            onChange={(e) => setTurnSystem(e.target.value)}
          >
            {TURN_SYSTEMS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </label>
        <label className="game-settings__label game-settings__label--row">
          <span>Аукцион</span>
          <button
            type="button"
            role="switch"
            aria-checked={auction}
            className={`game-settings__toggle ${auction ? 'game-settings__toggle--on' : ''}`}
            onClick={() => setAuction((v) => !v)}
          >
            <span className="game-settings__toggle-slider" />
          </button>
        </label>
      </div>
      {error && <p className="game-settings__error">{error}</p>}
      <div className="game-settings__actions">
        <button
          type="button"
          className="game-settings__btn game-settings__btn--primary"
          onClick={handleContinue}
          disabled={loading}
        >
          {loading ? 'Создание...' : 'ПРОДОЛЖИТЬ'}
        </button>
        <Link to="/game-mode" className="game-settings__btn game-settings__btn--secondary">НАЗАД</Link>
      </div>
    </div>
  );
}
