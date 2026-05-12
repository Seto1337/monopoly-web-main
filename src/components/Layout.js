import { Outlet } from 'react-router-dom';
import Header from './Header';
import './Layout.css';

export default function Layout({ showHeader = true }) {
  return (
    <div className="layout">
      {showHeader && <Header />}
      <main className="layout__main">
        <Outlet />
      </main>
    </div>
  );
}
