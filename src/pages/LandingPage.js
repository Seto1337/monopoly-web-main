import { Link } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  return (
    <div className="landing">
      <section className="landing__hero">
        <h1 className="landing__title">КЛАССИЧЕСКАЯ ИГРА</h1>
        <p className="landing__subtitle">ДЛЯ ДРУЖЕСКИХ БАТАЛИЙ</p>
        <Link to="/game-mode" className="landing__play-btn">ИГРАТЬ</Link>
      </section>

      <section className="landing__content">
        <div className="landing__rules-card">
          <h2 className="landing__rules-title">ПРАВИЛА ИГРЫ</h2>
          <div className="landing__rules-placeholder">
            <span className="landing__rules-line" />
            <span className="landing__rules-line" />
            <span className="landing__rules-line" />
          </div>
          <p className="landing__rules-teaser">
            Цель — остаться единственным непобанкротившимся игроком. Бросайте кубики, покупайте улицы Казани, стройте дома и собирайте ренту.
          </p>
          <Link to="/rules" className="landing__rules-link">Подробные правила →</Link>
        </div>
        <div className="landing__icons">
          <div className="landing__icon landing__icon--chance" title="Шанс">?</div>
          <div className="landing__icon landing__icon--money" title="Деньги">$</div>
          <div className="landing__icon landing__icon--dice" title="Кубики">🎲</div>
        </div>
      </section>
    </div>
  );
}
