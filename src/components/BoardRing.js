import { useMemo } from 'react';
import { getAssetUrl } from '../api/client';
import './BoardRing.css';

const CELL_SIZE = 52;
const BOARD_SIZE = 10 * CELL_SIZE;

// Старт (0) — левый нижний угол. По часовой: вверх (левая сторона) → верхний левый угол → вправо (верх) → верхний правый → вниз (правая сторона) → нижний правый → влево (низ) → старт.
function getCellStyle(position) {
  const i = position;
  if (i <= 9) return { left: 0, top: (9 - i) * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE };
  if (i <= 19) return { left: (i - 10) * CELL_SIZE, top: 0, width: CELL_SIZE, height: CELL_SIZE };
  if (i <= 29) return { left: BOARD_SIZE - CELL_SIZE, top: (i - 20) * CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE };
  return { left: (39 - i) * CELL_SIZE, top: BOARD_SIZE - CELL_SIZE, width: CELL_SIZE, height: CELL_SIZE };
}

const TOKEN_COLORS = ['#c62828', '#1565c0', '#2e7d32', '#f9a825'];

export function getTokenStyle(position, turnOrder) {
  const s = getCellStyle(position);
  const offset = (turnOrder % 4) * 12;
  return {
    left: s.left + 4 + (offset % 24),
    top: s.top + 4 + Math.floor(offset / 24) * 12,
    width: 20,
    height: 20,
    backgroundColor: TOKEN_COLORS[turnOrder % TOKEN_COLORS.length],
  };
}

export default function BoardRing({ boardCells, state, animatingPlayerId, animatingToPosition, centerImageUrl }) {
  const cellMap = useMemo(() => {
    const m = {};
    (boardCells || []).forEach((c) => { m[c.position] = c; });
    return m;
  }, [boardCells]);

  const players = state?.players || [];
  const ownership = state?.ownership || {};

  return (
    <div className="board-ring" style={{ width: BOARD_SIZE + 40, height: BOARD_SIZE + 40 }}>
      <div className="board-ring__inner" style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39].map((pos) => {
          const cell = cellMap[pos];
          if (!cell) return null;
          const own = ownership[cell.id];
          const style = getCellStyle(pos);
          return (
            <div
              key={cell.id}
              className={`board-ring__cell board-ring__cell--${cell.type}`}
              style={{
                ...style,
                '--cell-color': cell.color_group ? `var(--color-${cell.color_group})` : undefined,
              }}
              title={cell.name}
            >
              <span className="board-ring__cell-name">
                {cell.type === 'start' && cell.position === 0 ? 'Начальная' : cell.name}
              </span>
              {cell.type === 'start' && cell.position === 0 && (
                <span className="board-ring__cell-price">+200₽ за круг</span>
              )}
              {cell.price != null && cell.type !== 'start' && <span className="board-ring__cell-price">M{cell.price}</span>}
            </div>
          );
        })}
        <div className="board-ring__center">
          <img src={centerImageUrl || getAssetUrl('themes/game_zone.png')} alt="" className="board-ring__center-img" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling?.classList.add('board-ring__center-fallback--show'); }} />
          <div className="board-ring__center-fallback">МОНОПОЛИЯ</div>
        </div>
        {players.map((p) => {
          const pos = animatingPlayerId === p.id && animatingToPosition != null ? animatingToPosition : p.position;
          const tokenStyle = getTokenStyle(pos, p.turn_order);
          const skinUrl = p.skin_asset_path ? getAssetUrl(p.skin_asset_path) : null;
          return (
            <div
              key={p.id}
              className={`board-ring__token ${animatingPlayerId === p.id ? 'board-ring__token--animating' : ''} ${skinUrl ? 'board-ring__token--skin' : ''}`}
              style={{
                ...tokenStyle,
                backgroundColor: skinUrl ? 'transparent' : TOKEN_COLORS[p.turn_order % TOKEN_COLORS.length],
              }}
              title={p.username}
            >
              {skinUrl ? (
                <img src={skinUrl} alt="" className="board-ring__token-img" />
              ) : (
                p.turn_order + 1
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
