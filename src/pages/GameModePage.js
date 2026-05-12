import { Link, useNavigate } from 'react-router-dom';
import './GameModePage.css';

export default function GameModePage() {
  const navigate = useNavigate();

  const modes = [
    { id: 'bots', path: '/game/bots', label: 'ИГРА С БОТАМИ', icon: '🤖', className: 'game-mode__btn--beige' },
    { id: 'friends', path: '/game/friends', label: 'ИГРА С ДРУЗЬЯМИ', icon: '🎲', className: 'game-mode__btn--red' },
    { id: 'online', path: '/game/online', label: 'ОНЛАЙН ИГРА', icon: '🌐', className: 'game-mode__btn--orange' },
  ];

  return (
    <div className="game-mode">
      <h1 className="game-mode__title">ВЫБЕРИТЕ РЕЖИМ ИГРЫ</h1>
      <div className="game-mode__grid">
        {modes.map(({ id, path, label, icon, className }) => (
          <button
            key={id}
            type="button"
            className={`game-mode__btn ${className}`}
            onClick={() => navigate(path)}
          >
            <span className="game-mode__icon">{icon}</span>
            <span className="game-mode__label">{label}</span>
          </button>
        ))}
      </div>
      <Link to="/" className="game-mode__back">НАЗАД</Link>
    </div>
  );
}
