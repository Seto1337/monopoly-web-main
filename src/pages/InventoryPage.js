import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, getAssetUrl } from '../api/client';
import './InventoryPage.css';

const TYPE_LABELS = { theme: 'Темы доски', skin: 'Скины', avatar: 'Аватары' };
const TYPE_ORDER = ['theme', 'skin', 'avatar'];

export default function InventoryPage() {
  const { equippedTheme, equippedSkin, equippedAvatar, refreshMe } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [equippingId, setEquippingId] = useState(null);

  useEffect(() => {
    api.getMyInventory()
      .then(setItems)
      .catch((err) => setError(err.message || 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const handleUse = async (item) => {
    const t = (item.type || '').toLowerCase();
    if (t !== 'theme' && t !== 'skin' && t !== 'avatar') return;
    setError('');
    setEquippingId(item.id);
    try {
      await api.equipTheme(item.id);
      await refreshMe();
    } catch (err) {
      setError(err.message || 'Не удалось применить');
    } finally {
      setEquippingId(null);
    }
  };

  const isEquipped = (item) => {
    const t = (item.type || '').toLowerCase();
    if (t === 'theme') return equippedTheme?.id === item.id;
    if (t === 'skin') return equippedSkin?.id === item.id;
    if (t === 'avatar') return equippedAvatar?.id === item.id;
    return false;
  };

  const itemsByType = TYPE_ORDER.reduce((acc, type) => {
    acc[type] = items.filter((i) => (i.type || '').toLowerCase() === type);
    return acc;
  }, {});

  if (loading) return <div className="inventory inventory--loading">Загрузка...</div>;

  const renderItem = (item) => {
    const t = (item.type || '').toLowerCase();
    const canEquip = t === 'theme' || t === 'skin' || t === 'avatar';
    return (
      <div key={item.id} className="inventory__item">
        {t === 'theme' && (
          <div className="inventory__item-preview">
            <img
              src={getAssetUrl(item.asset_path || 'themes/game_zone.png')}
              alt=""
              className="inventory__item-img"
            />
          </div>
        )}
        {(t === 'skin' || t === 'avatar') && (
          <div className="inventory__item-preview inventory__item-preview--circle">
            {item.asset_path ? (
              <img
                src={getAssetUrl(item.asset_path)}
                alt=""
                className="inventory__item-img inventory__item-img--circle"
              />
            ) : (
              <div className="inventory__item-skin-placeholder" title={item.name} />
            )}
          </div>
        )}
        <span className="inventory__item-name">{item.name}</span>
        {canEquip && (
          <button
            type="button"
            className="inventory__item-use"
            disabled={equippingId === item.id}
            onClick={() => handleUse(item)}
          >
            {isEquipped(item) ? 'Используется' : equippingId === item.id ? '...' : 'Использовать'}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="inventory">
      <h1 className="inventory__title">Мои вещи</h1>
      {error && <p className="inventory__error">{error}</p>}
      {TYPE_ORDER.map((type) => (
        itemsByType[type].length > 0 && (
          <section key={type} className="inventory__section">
            <h2 className="inventory__section-title">{TYPE_LABELS[type]}</h2>
            <div className="inventory__grid">
              {itemsByType[type].map(renderItem)}
            </div>
          </section>
        )
      ))}
      {items.length === 0 && !error && <p className="inventory__empty">Пока ничего нет. Покупайте в магазине.</p>}
      <Link to="/shop" className="inventory__back">← В магазин</Link>
    </div>
  );
}
