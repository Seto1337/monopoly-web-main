import { Link } from 'react-router-dom';
import './RoomsPage.css';

export default function RoomsPage() {
  return (
    <div className="rooms">
      <div className="rooms__card">
        <h1 className="rooms__title">Игровые комнаты</h1>
        <p className="rooms__text">Выберите режим игры и начните партию.</p>
        <Link to="/game-mode" className="rooms__play">Играть</Link>
        <Link to="/" className="rooms__back">На главную</Link>
      </div>
    </div>
  );
}
