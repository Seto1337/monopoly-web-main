import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api, getAssetUrl } from '../api/client';
import BoardRing from '../components/BoardRing';
import './GameBoardPage.css';

const BOT_STEP_DELAY_MS = 1600;

export default function GameBoardPage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { user, equippedTheme } = useAuth();
  const [boardCells, setBoardCells] = useState([]);
  const [state, setState] = useState(null);
  const [currentCell, setCurrentCell] = useState(null);
  const [canBuy, setCanBuy] = useState(false);
  const [canSell, setCanSell] = useState(false);
  const [lastRoll, setLastRoll] = useState(null);
  const [pendingAction, setPendingAction] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [drawnCard, setDrawnCard] = useState(null);
  const [animatingPlayerId, setAnimatingPlayerId] = useState(null);
  const [animatingToPosition, setAnimatingToPosition] = useState(null);
  const botRunningRef = useRef(false);
  const previousPositionsRef = useRef({});
  const opponentAnimatingRef = useRef(false);
  const POLL_INTERVAL_MS = 2000;
  const OPPONENT_ANIMATION_MS = 700;

  const updatePositionsRef = useCallback((s) => {
    if (s?.players) {
      const next = {};
      s.players.forEach((p) => { next[p.id] = p.position; });
      previousPositionsRef.current = next;
    }
  }, []);

  const loadGame = useCallback(async () => {
    if (!gameId) return;
    try {
      const [gameState, cells] = await Promise.all([
        api.getGame(gameId),
        api.getBoardCells(),
      ]);
      setState(gameState);
      setBoardCells(cells);
      if (gameState?.players) updatePositionsRef(gameState);
      setError('');
    } catch (err) {
      setError(err.message || 'Не удалось загрузить игру');
    } finally {
      setLoading(false);
    }
  }, [gameId, updatePositionsRef]);

  const loadChat = useCallback(async () => {
    if (!gameId) return;
    try {
      const list = await api.getChat(gameId);
      setChatMessages(list);
    } catch (_) {}
  }, [gameId]);

  const handleJoinGame = useCallback(async () => {
    if (!gameId) return;
    setError('');
    try {
      await api.joinGame(gameId);
      const [gameState, cells] = await Promise.all([api.getGame(gameId), api.getBoardCells()]);
      setState(gameState);
      setBoardCells(cells);
    } catch (err) {
      setError(err.message || 'Не удалось присоединиться');
    }
  }, [gameId]);

  useEffect(() => {
    if (!gameId) {
      navigate('/game-mode', { replace: true });
      return;
    }
    loadGame();
  }, [gameId, navigate, loadGame]);

  useEffect(() => {
    loadChat();
    const t = setInterval(loadChat, 5000);
    return () => clearInterval(t);
  }, [gameId, loadChat]);

  const me = state?.players?.find((p) => p.user_id === user?.id);
  const currentOrder = state?.game?.current_turn_order ?? 0;
  const currentPlayer = state?.players?.[currentOrder];
  const isMyTurn = me && currentPlayer?.user_id === user?.id && !currentPlayer?.is_bot;
  const isFriendsGame = state?.players?.filter((p) => !p.is_bot).length >= 2;

  useEffect(() => {
    if (!gameId || !state?.game || state.canJoin || state.game?.status !== 'active') return;
    if (!isFriendsGame) return;
    const curOrder = state?.game?.current_turn_order ?? 0;
    const curPl = state?.players?.[curOrder];
    if (curPl?.user_id === user?.id) return;
    if (opponentAnimatingRef.current || botRunningRef.current) return;
    const timer = setInterval(async () => {
      if (opponentAnimatingRef.current || botRunningRef.current) return;
      try {
        const newState = await api.getGame(gameId);
        if (!newState?.players) return;
        const prev = previousPositionsRef.current;
        const mover = newState.players.find((p) => (prev[p.id] ?? p.position) !== p.position);
        if (mover) {
          const oldPos = prev[mover.id] ?? mover.position;
          if (oldPos === mover.position) return;
          opponentAnimatingRef.current = true;
          const stateWithOldPos = {
            ...newState,
            players: newState.players.map((p) =>
              p.id === mover.id ? { ...p, position: oldPos } : p
            ),
          };
          setState(stateWithOldPos);
          await new Promise((r) => setTimeout(r, 50));
          setAnimatingPlayerId(mover.id);
          setAnimatingToPosition(mover.position);
          await new Promise((r) => setTimeout(r, OPPONENT_ANIMATION_MS));
          setAnimatingPlayerId(null);
          setAnimatingToPosition(null);
          setState(newState);
          const next = {};
          newState.players.forEach((p) => { next[p.id] = p.position; });
          previousPositionsRef.current = next;
          opponentAnimatingRef.current = false;
        } else {
          setState(newState);
          const next = {};
          newState.players.forEach((p) => { next[p.id] = p.position; });
          previousPositionsRef.current = next;
        }
      } catch (_) {
        opponentAnimatingRef.current = false;
      }
    }, POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [gameId, state?.game?.status, state?.game?.current_turn_order, state?.players, isFriendsGame, user?.id]);

  useEffect(() => {
    if (!state?.players || !gameId || state.canJoin || state.game?.status === 'waiting') return;
    const cur = state.game?.current_turn_order ?? 0;
    const player = state.players[cur];
    if (!player || !player.is_bot || player.is_bankrupt) {
      botRunningRef.current = false;
      return;
    }
    if (botRunningRef.current) return;
    botRunningRef.current = true;
    const runBotStep = async () => {
      await new Promise((r) => setTimeout(r, BOT_STEP_DELAY_MS));
      try {
        const result = await api.botStep(gameId);
        if (result.currentPlayerId != null) {
          setAnimatingPlayerId(result.currentPlayerId);
          setAnimatingToPosition(result.newPosition);
          setState(result.state);
          await new Promise((r) => setTimeout(r, 700));
          setAnimatingPlayerId(null);
          setAnimatingToPosition(null);
        }
        setState(result.state);
        updatePositionsRef(result.state);
        const nextOrder = result.state?.game?.current_turn_order ?? 0;
        const nextPlayer = result.state?.players?.[nextOrder];
        if (nextPlayer?.is_bot && !nextPlayer?.is_bankrupt) {
          setTimeout(runBotStep, 300);
        } else {
          botRunningRef.current = false;
        }
      } catch (_) {
        botRunningRef.current = false;
      }
    };
    runBotStep();
  }, [gameId, state?.game?.current_turn_order]);

  const handleRoll = async () => {
    if (!gameId || !isMyTurn || pendingAction) return;
    setError('');
    setDrawnCard(null);
    try {
      const result = await api.roll(gameId);
      setState(result.state);
      updatePositionsRef(result.state);
      setLastRoll(result.dice);
      setCurrentCell(result.cell || null);
      setCanBuy(result.canBuy || false);
      const meFromState = result.state?.players?.find((p) => p.user_id === user?.id);
      const owned = meFromState && result.cell && result.state?.ownership?.[result.cell.id]?.owner_player_id === meFromState.id;
      setCanSell(!!(owned && ['property', 'railroad', 'utility'].includes(result.cell?.type)));
      setPendingAction(true);
      if (result.drawnCard) setDrawnCard(result.drawnCard);
      loadChat();
    } catch (err) {
      setError(err.message || 'Ошибка броска');
    }
  };

  const handleBuy = async () => {
    if (!gameId || !canBuy || !currentCell) return;
    setError('');
    try {
      const newState = await api.buy(gameId, currentCell.position);
      setState(newState);
      updatePositionsRef(newState);
      setCanBuy(false);
      setCanSell(true);
      setPendingAction(true);
    } catch (err) {
      setError(err.message || 'Ошибка покупки');
    }
  };

  const handleSell = async () => {
    if (!gameId || !currentCell || !canSell) return;
    setError('');
    try {
      const newState = await api.sell(gameId, currentCell.position);
      setState(newState);
      updatePositionsRef(newState);
      setCanSell(false);
      setCurrentCell(null);
    } catch (err) {
      setError(err.message || 'Ошибка продажи');
    }
  };

  const handleEndTurn = async () => {
    if (!gameId) return;
    setError('');
    setDrawnCard(null);
    try {
      const newState = await api.endTurn(gameId);
      setState(newState);
      updatePositionsRef(newState);
      setPendingAction(false);
      setLastRoll(null);
      setCurrentCell(null);
      setCanBuy(false);
      setCanSell(false);
      loadChat();
    } catch (err) {
      setError(err.message || 'Ошибка');
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    const msg = chatInput.trim();
    if (!msg || !gameId) return;
    try {
      await api.sendChat(gameId, msg);
      setChatInput('');
      loadChat();
    } catch (_) {}
  };

  const closeCardModal = () => setDrawnCard(null);

  if (!gameId) return null;
  if (loading) return <div className="game-board game-board--loading">Загрузка игры...</div>;
  if (error && !state) return <div className="game-board game-board--error">{error} <Link to="/game-mode">К выбору режима</Link></div>;

  if (state.canJoin) {
    return (
      <div className="game-board game-board--join">
        <div className="game-board__join-box">
          <h2>Присоединиться к игре</h2>
          <p>В этой комнате уже есть игроки. Нажмите кнопку, чтобы войти в игру.</p>
          {error && <p className="game-board__error">{error}</p>}
          <button type="button" className="game-board__roll-btn" onClick={handleJoinGame}>Присоединиться</button>
          <Link to="/game-mode">Назад</Link>
        </div>
      </div>
    );
  }

  if (state.game?.status === 'waiting' && state.players?.length) {
    const inviteUrl = typeof window !== 'undefined' ? `${window.location.origin}/game/board/${gameId}` : '';
    return (
      <div className="game-board game-board--waiting">
        <div className="game-board__waiting-box">
          <h2>Ожидание игроков</h2>
          <p>Поделитесь ссылкой с друзьями. Когда присоединится хотя бы один игрок, игра начнётся.</p>
          <div className="game-board__waiting-link">
            <input readOnly value={inviteUrl} className="game-board__waiting-input" />
            <button type="button" className="game-board__copy-btn" onClick={() => { navigator.clipboard.writeText(inviteUrl); }}>Копировать</button>
          </div>
          <p className="game-board__waiting-count">Игроков в комнате: {state.players.length} / 4</p>
          <Link to="/game-mode" className="game-board__exit">Выход в меню</Link>
        </div>
      </div>
    );
  }

  const cellForCard = currentCell && ['property', 'railroad', 'utility'].includes(currentCell.type)
    ? currentCell
    : boardCells.find((c) => me && state?.ownership?.[c.id]?.owner_player_id === me.id);
  const showRoll = isMyTurn && !pendingAction;
  const showBuy = isMyTurn && pendingAction && canBuy && currentCell;
  const showSell = isMyTurn && pendingAction && canSell && currentCell && me && state?.ownership?.[currentCell.id]?.owner_player_id === me.id;
  const showEndTurn = isMyTurn && pendingAction;

  return (
    <div className="game-board">
      {drawnCard && (
        <div className="game-board__card-overlay" onClick={closeCardModal} role="button" tabIndex={0}>
          <div className={`game-board__card-modal game-board__card-modal--${drawnCard.deck}`} onClick={(e) => e.stopPropagation()}>
            <h3>{drawnCard.deck === 'chance' ? 'Шанс' : 'Казна'}</h3>
            <p>{drawnCard.description}</p>
            <button type="button" className="game-board__card-close" onClick={closeCardModal}>Понятно</button>
          </div>
        </div>
      )}

      <aside className="game-board__left">
        <div className="game-board__dice-section">
          <h3 className="game-board__heading">Выпало число:</h3>
          <div className="game-board__dice-value">
            {lastRoll ? `${lastRoll[0]} + ${lastRoll[1]} = ${lastRoll[0] + lastRoll[1]}` : '—'}
          </div>
          {showRoll && (
            <button type="button" className="game-board__roll-btn" onClick={handleRoll}>
              Бросить кубики
            </button>
          )}
        </div>
        {me && (
          <div className="game-board__balance">
            Ваш баланс: {me.balance.toLocaleString('ru-RU')}
          </div>
        )}
        {me && (
          <div className="game-board__my-properties">
            <h3 className="game-board__heading">Моё имущество</h3>
            <ul className="game-board__properties-list">
              {(boardCells || [])
                .filter((cell) => state?.ownership?.[cell.id]?.owner_player_id === me.id)
                .map((cell) => (
                  <li key={cell.id} className="game-board__property-item">
                    <span className={`game-board__property-dot game-board__property-dot--${cell.color_group || 'brown'}`} />
                    {cell.name}
                    {cell.price != null && <span className="game-board__property-price"> M{cell.price}</span>}
                  </li>
                ))}
            </ul>
            {!(boardCells || []).some((c) => state?.ownership?.[c.id]?.owner_player_id === me.id) && (
              <p className="game-board__no-data">Пока ничего</p>
            )}
          </div>
        )}
        {currentCell && (
          <p className="game-board__position-label">Ваша позиция: {currentCell.name}</p>
        )}
        {cellForCard && (
          <div className="game-board__property-card">
            <div className={`game-board__property-color game-board__property-color--${cellForCard.color_group || 'brown'}`} />
            <h4 className="game-board__property-name">{cellForCard.name}</h4>
            {cellForCard.price != null && <p className="game-board__property-row">Стоимость: {cellForCard.price}</p>}
            {cellForCard.rent_base != null && <p className="game-board__property-row">Рента: {cellForCard.rent_base}</p>}
            {(cellForCard.rent_1_house != null || cellForCard.rent_hotel != null) && (
              <p className="game-board__property-row">
                С домами: {[cellForCard.rent_1_house, cellForCard.rent_2_house, cellForCard.rent_3_house, cellForCard.rent_4_house].filter(Boolean).join(', ')}
                {cellForCard.rent_hotel != null && ` | Отель: ${cellForCard.rent_hotel}`}
              </p>
            )}
            {cellForCard.house_price != null && <p className="game-board__property-row">Стоимость дома/отеля: {cellForCard.house_price}</p>}
          </div>
        )}
        <div className="game-board__actions">
          {showBuy && (
            <button type="button" className="game-board__action game-board__action--buy" onClick={handleBuy}>КУПИТЬ</button>
          )}
          {showSell && (
            <button type="button" className="game-board__action game-board__action--sell" onClick={handleSell}>ПРОДАТЬ</button>
          )}
          {showEndTurn && (
            <button type="button" className="game-board__action game-board__action--end" onClick={handleEndTurn}>Завершить ход</button>
          )}
        </div>
        <div className="game-board__history">
          <h3 className="game-board__heading">История операций</h3>
          <ul className="game-board__history-list">
            {(state?.events || []).slice(-20).reverse().map((ev, idx) => {
              let text = '';
              let amount = ev.amount;
              if (ev.type === 'pass_go') text = `${ev.username}: +200 — проход через ВПЕРЁД`;
              else if (ev.type === 'tax') text = `${ev.username}: −${ev.amount} — налог${ev.cell_name ? ` (${ev.cell_name})` : ''}`;
              else if (ev.type === 'rent') text = `${ev.from_username} → ${ev.to_username}: −${ev.amount} рента за ${ev.cell_name || 'участок'}`;
              else if (ev.type === 'buy') text = `${ev.username}: −${Math.abs(ev.amount)} — покупка ${ev.cell_name || ''}`;
              else if (ev.type === 'sell') text = `${ev.username}: +${ev.amount} — продажа ${ev.cell_name || ''}`;
              else if (ev.type === 'card') text = `${ev.username}: ${amount >= 0 ? '+' : ''}${amount} — карта`;
              else text = JSON.stringify(ev);
              return <li key={ev.created_at + idx} className="game-board__history-item">{text}</li>;
            })}
          </ul>
          {!(state?.events?.length) && <p className="game-board__no-data">Пока нет операций</p>}
        </div>
        {error && <p className="game-board__error">{error}</p>}
      </aside>

      <section className="game-board__center">
        <div className="game-board__table">
          <BoardRing
            boardCells={boardCells}
            state={state}
            animatingPlayerId={animatingPlayerId}
            animatingToPosition={animatingToPosition}
            centerImageUrl={getAssetUrl(equippedTheme?.asset_path || 'themes/game_zone.png')}
          />
        </div>
      </section>

      <aside className="game-board__right">
        <p className="game-board__turn">
          Сейчас ходит: {currentPlayer?.username ?? '—'}
        </p>
        <div className="game-board__log">
          <h4 className="game-board__heading">Чат</h4>
          <div className="game-board__log-messages">
            {chatMessages.map((m) => (
              <div key={m.id}><strong>{m.username}:</strong> {m.message}</div>
            ))}
          </div>
          <form onSubmit={handleSendChat} className="game-board__chat-form">
            <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Сообщение..." className="game-board__chat-input" maxLength={500} />
            <button type="submit" className="game-board__chat-send">Отправить</button>
          </form>
        </div>
        <Link to="/game-mode" className="game-board__exit">Выход в меню</Link>
      </aside>
    </div>
  );
}
