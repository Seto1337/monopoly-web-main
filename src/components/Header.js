import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

export default function Header() {
  const location = useLocation();
  const { token, user, logout } = useAuth();
  const isShop = location.pathname === '/shop';

  const navLinks = isShop
    ? [
        { to: '/', label: 'Главное меню' },
        ...(token ? [{ to: '/account', label: 'Личный кабинет' }] : []),
      ]
    : [
        ...(token ? [{ to: '/rooms', label: 'Игровые комнаты' }, { to: '/shop', label: 'Магазин' }, { to: '/account', label: 'Личный кабинет' }] : []),
      ].flat();

  return (
    <header className="header">
      <Link to="/" className="header__logo">
        МОНОПОЛИЯ КАЗАНЬ
      </Link>
      <nav className="header__nav">
        {navLinks.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            className={`header__link ${location.pathname === to ? 'header__link--active' : ''}`}
          >
            {label}
          </Link>
        ))}
        {token ? (
          <button type="button" className="header__link header__btn" onClick={logout}>
            Выйти
          </button>
        ) : (
          <>
            <Link to="/login" className="header__link">Вход</Link>
            <Link to="/register" className="header__link">Регистрация</Link>
          </>
        )}
      </nav>
    </header>
  );
}
