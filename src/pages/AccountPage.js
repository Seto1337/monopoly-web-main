import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, getAssetUrl } from '../api/client';
import './AccountPage.css';

export default function AccountPage() {
  const { user, equippedAvatar } = useAuth();
  const [stats, setStats] = useState(null);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [friendUsername, setFriendUsername] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profileFriend, setProfileFriend] = useState(null);

  const loadData = () => {
    api.me().then((data) => setStats(data.stats)).catch(() => {});
    api.getFriends().then(setFriends).catch(() => setFriends([]));
    api.getFriendRequests().then(setRequests).catch(() => setRequests([]));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    const username = friendUsername.trim();
    if (!username) return;
    setError('');
    setSuccess('');
    try {
      await api.inviteFriend(username);
      setFriendUsername('');
      setSuccess('Приглашение отправлено. Ожидайте принятия.');
    } catch (err) {
      setError(err.message || 'Не удалось отправить приглашение');
    }
  };

  const handleAcceptRequest = async (requestId) => {
    setError('');
    setSuccess('');
    try {
      await api.acceptFriendRequest(requestId);
      setSuccess('Заявка принята');
      loadData();
    } catch (err) {
      setError(err.message || 'Ошибка');
    }
  };

  const handleDeclineRequest = async (requestId) => {
    setError('');
    try {
      await api.declineFriendRequest(requestId);
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
    } catch (err) {
      setError(err.message || 'Ошибка');
    }
  };

  const handleRemoveFriend = async (friendId) => {
    setError('');
    setSuccess('');
    try {
      await api.removeFriend(friendId);
      setFriends((prev) => prev.filter((f) => f.id !== friendId));
      setSuccess('Удалён из друзей');
    } catch (err) {
      setError(err.message || 'Ошибка');
    }
  };

  return (
    <div className="account">
      <div className="account__card">
        <h1 className="account__title">Личный кабинет</h1>
        <div className="account__avatar-wrap">
          {equippedAvatar?.asset_path ? (
            <img
              src={getAssetUrl(equippedAvatar.asset_path)}
              alt=""
              className="account__avatar"
            />
          ) : (
            <div className="account__avatar account__avatar--placeholder" aria-hidden />
          )}
        </div>
        {user && (
          <p className="account__user">
            {user.username} ({user.email})
          </p>
        )}
        {stats && (
          <div className="account__stats">
            <p>Игр сыграно: {stats.games_played ?? 0}</p>
            <p>Побед: {stats.games_won ?? 0}</p>
          </div>
        )}

        <h2 className="account__subtitle">Заявки в друзья</h2>
        {requests.length > 0 && (
          <ul className="account__requests">
            {requests.map((r) => (
              <li key={r.id} className="account__request">
                <span>{r.username} приглашает вас в друзья</span>
                <div className="account__request-actions">
                  <button type="button" className="account__btn account__btn--accept" onClick={() => handleAcceptRequest(r.id)}>Принять</button>
                  <button type="button" className="account__btn account__btn--decline" onClick={() => handleDeclineRequest(r.id)}>Отклонить</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {requests.length === 0 && <p className="account__muted">Нет входящих заявок</p>}

        <h2 className="account__subtitle">Пригласить в друзья</h2>
        <form onSubmit={handleInvite} className="account__add-friend">
          <input
            type="text"
            value={friendUsername}
            onChange={(e) => setFriendUsername(e.target.value)}
            placeholder="Имя пользователя"
            className="account__input"
          />
          <button type="submit" className="account__btn">Пригласить</button>
        </form>
        {error && <p className="account__error">{error}</p>}
        {success && <p className="account__success">{success}</p>}

        <h2 className="account__subtitle">Мои друзья</h2>
        <ul className="account__friends">
          {friends.map((f) => (
            <li key={f.id} className="account__friend">
              <span>{f.username}</span>
              <div className="account__friend-actions">
                <button type="button" className="account__btn account__btn--profile" onClick={() => setProfileFriend(f)}>Профиль</button>
                <button type="button" className="account__remove" onClick={() => handleRemoveFriend(f.id)}>Удалить</button>
              </div>
            </li>
          ))}
        </ul>
        {friends.length === 0 && !error && <p className="account__muted">Список друзей пуст. Отправьте приглашение по имени пользователя.</p>}

        <div className="account__links">
          <Link to="/">На главную</Link>
          <Link to="/shop">Магазин</Link>
          <Link to="/game-mode">Играть</Link>
        </div>
      </div>

      {profileFriend && (
        <div className="account__modal-overlay" onClick={() => setProfileFriend(null)} role="presentation">
          <div className="account__modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="account__modal-close" onClick={() => setProfileFriend(null)} aria-label="Закрыть">×</button>
            <div className="account__modal-avatar-wrap">
              {profileFriend.avatar_asset_path ? (
                <img src={getAssetUrl(profileFriend.avatar_asset_path)} alt="" className="account__modal-avatar" />
              ) : (
                <div className="account__modal-avatar account__modal-avatar--placeholder" aria-hidden />
              )}
            </div>
            <h3 className="account__modal-name">{profileFriend.username}</h3>
            <p className="account__modal-stat">Игр сыграно: {profileFriend.games_played ?? 0}</p>
            <p className="account__modal-stat">Побед: {profileFriend.games_won ?? 0}</p>
          </div>
        </div>
      )}
    </div>
  );
}
