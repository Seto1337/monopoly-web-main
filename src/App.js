import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RoomsPage from './pages/RoomsPage';
import GameModePage from './pages/GameModePage';
import GameBotsSettingsPage from './pages/GameBotsSettingsPage';
import GameFriendsSettingsPage from './pages/GameFriendsSettingsPage';
import GameOnlinePage from './pages/GameOnlinePage';
import GameBoardPage from './pages/GameBoardPage';
import RulesPage from './pages/RulesPage';
import ShopPage from './pages/ShopPage';
import AccountPage from './pages/AccountPage';
import InventoryPage from './pages/InventoryPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<LandingPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="rules" element={<RulesPage />} />

            <Route path="rooms" element={<ProtectedRoute><RoomsPage /></ProtectedRoute>} />
            <Route path="game-mode" element={<ProtectedRoute><GameModePage /></ProtectedRoute>} />
            <Route path="game/bots" element={<ProtectedRoute><GameBotsSettingsPage /></ProtectedRoute>} />
            <Route path="game/friends" element={<ProtectedRoute><GameFriendsSettingsPage /></ProtectedRoute>} />
            <Route path="game/online" element={<GameOnlinePage />} />
            <Route path="game/board" element={<ProtectedRoute><GameBoardPage /></ProtectedRoute>} />
            <Route path="game/board/:gameId" element={<ProtectedRoute><GameBoardPage /></ProtectedRoute>} />
            <Route path="shop" element={<ProtectedRoute><ShopPage /></ProtectedRoute>} />
            <Route path="account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
            <Route path="account/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
