import { Link } from 'react-router-dom';
import './GameOnlinePage.css';

export default function GameOnlinePage() {
  return (
    <div className="game-online">
      <div className="game-online__card">
        <p className="game-online__message">Извините, этот режим ещё в разработке :(</p>
        <Link to="/game-mode" className="game-online__back">НАЗАД</Link>
      </div>
    </div>
  );
}
