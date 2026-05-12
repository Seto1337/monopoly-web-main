import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, getAssetUrl } from '../api/client';
import './ShopPage.css';

export default function ShopPage() {
  const [items, setItems] = useState([]);
  const [balance, setBalance] = useState(null);
  const [ownedIds, setOwnedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buyingId, setBuyingId] = useState(null);

  useEffect(() => {
    Promise.all([api.getShopItems(), api.me(), api.getMyInventory()])
      .then(([itemsList, meData, inventory]) => {
        setItems(itemsList);
        setBalance(meData.stats?.shop_balance ?? 0);
        setOwnedIds(new Set((inventory || []).map((i) => i.id)));
      })
      .catch((err) => setError(err.message || 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const handleBuy = async (item) => {
    if (ownedIds.has(item.id) || (balance ?? 0) < item.price) return;
    setError('');
    setBuyingId(item.id);
    try {
      const result = await api.shopBuy(item.id);
      setBalance(result.shop_balance);
      setOwnedIds((prev) => new Set([...prev, item.id]));
    } catch (err) {
      setError(err.message || 'Не удалось купить');
    } finally {
      setBuyingId(null);
    }
  };

  const isOwned = (itemId) => ownedIds.has(itemId);

  const typeLabels = { theme: 'Темы доски', skin: 'Скины', avatar: 'Аватары' };
  const typeOrder = ['theme', 'skin', 'avatar'];
  const itemsByType = typeOrder.reduce((acc, t) => {
    acc[t] = items.filter((i) => (i.type || '').toLowerCase() === t);
    return acc;
  }, {});

  if (loading) return <div className="shop shop--loading">Загрузка...</div>;

  const renderItem = (item) => (
    <div key={item.id} className="shop__item">
      {item.type === 'theme' && (
        <div className="shop__item-preview">
          <img
            src={getAssetUrl(item.asset_path || 'themes/game_zone.png')}
            alt=""
            className="shop__item-img"
          />
        </div>
      )}
      {(item.type === 'skin' || item.type === 'avatar') && (
        <div className="shop__item-preview shop__item-preview--circle">
          {item.asset_path ? (
            <img
              src={getAssetUrl(item.asset_path)}
              alt=""
              className="shop__item-img shop__item-img--circle"
            />
          ) : (
            <div className="shop__item-placeholder" />
          )}
        </div>
      )}
      <span className="shop__item-name">{item.name}</span>
      <span className="shop__item-price">{item.price} монет</span>
      {isOwned(item.id) ? (
        <span className="shop__item-owned">Куплено</span>
      ) : (
        <button
          type="button"
          className="shop__item-buy"
          disabled={(balance ?? 0) < item.price || buyingId === item.id}
          onClick={() => handleBuy(item)}
        >
          {buyingId === item.id ? '...' : 'Купить'}
        </button>
      )}
    </div>
  );

  return (
    <div className="shop">
      <h1 className="shop__title">Магазин</h1>
      <p className="shop__balance">Монет: {balance ?? 0}</p>
      {error && <p className="shop__error">{error}</p>}
      {typeOrder.map((type) => (
        itemsByType[type].length > 0 && (
          <section key={type} className="shop__section">
            <h2 className="shop__section-title">{typeLabels[type]}</h2>
            <div className="shop__grid">
              {itemsByType[type].map(renderItem)}
            </div>
          </section>
        )
      ))}
      <footer className="shop__footer">
        <Link to="/account/inventory" className="shop__my-items">Мои вещи</Link>
      </footer>
    </div>
  );
}
