import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { existsMove, moveMapIn2048Rule } from './logic';
import {
  type SavedState,
  clearAll,
  loadHistory,
  loadState,
  saveHistory,
  saveState,
} from './storage';
import type { Direction, Map2048 } from './types';
import './styles.css';

const SIZE = 4;

const emptyBoard = (): Map2048 =>
  Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => null));

const getEmptyCells = (board: Map2048): { r: number; c: number }[] => {
  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === null) cells.push({ r, c });
    }
  }
  return cells;
};

const spawnRandomTile = (
  board: Map2048
): { board: Map2048; spawned: number } => {
  const empties = getEmptyCells(board);
  if (empties.length === 0) return { board, spawned: 0 };
  const idx = Math.floor(Math.random() * empties.length);
  const { r, c } = empties[idx];
  const value = Math.random() < 0.9 ? 2 : 4;
  const next = board.map((row) => row.slice());
  next[r][c] = value;
  return { board: next, spawned: value };
};

const hasTargetTile = (board: Map2048, target = 128) =>
  board
    .flat()
    .some((v) => (typeof v === 'number' ? (v as number) >= target : false));

export default function Game2048() {
  const [board, setBoard] = useState<Map2048>(
    () => loadState()?.board ?? emptyBoard()
  );
  const [score, setScore] = useState<number>(() => loadState()?.score ?? 0);
  const [gameOver, setGameOver] = useState<boolean>(
    () => loadState()?.gameOver ?? false
  );
  const [history, setHistory] = useState<SavedState[]>(() => loadHistory());
  const startedRef = useRef(false);

  useEffect(() => {
    const isEmpty = board.flat().every((c) => c === null);
    if (!startedRef.current && isEmpty) {
      let b = emptyBoard();
      b = spawnRandomTile(b).board;
      b = spawnRandomTile(b).board;
      startedRef.current = true;
      setBoard(b);
      const won = hasTargetTile(b);
      setGameOver(won || !existsMove(b));
      saveState({ board: b, score: 0, gameOver: won || !existsMove(b) });
    } else {
      startedRef.current = true;
    }
  }, [board]);

  const pushHistory = useCallback(
    (s: SavedState) => {
      const next = [...history, s].slice(-50);
      setHistory(next);
      saveHistory(next);
    },
    [history]
  );

  const performMove = useCallback(
    (dir: Direction) => {
      if (gameOver) return;
      const before = board.map((r) => r.slice());
      const { result, isMoved, gained } = moveMapIn2048Rule(board, dir);
      if (!isMoved) return;

      pushHistory({ board: before, score, gameOver });

      const { board: withSpawn } = spawnRandomTile(result);

      const nextScore = Math.max(0, score + gained);

      const reached128 = hasTargetTile(withSpawn, 128);
      const noMove = !existsMove(withSpawn);
      const nextGameOver = reached128 || noMove;

      setBoard(withSpawn);
      setScore(nextScore);
      setGameOver(nextGameOver);
      saveState({ board: withSpawn, score: nextScore, gameOver: nextGameOver });
    },
    [board, score, gameOver, pushHistory]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      switch (e.key) {
        case 'ArrowUp':
          performMove('up');
          break;
        case 'ArrowDown':
          performMove('down');
          break;
        case 'ArrowLeft':
          performMove('left');
          break;
        case 'ArrowRight':
          performMove('right');
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [performMove]);

  const onUndo = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    const rest = history.slice(0, -1);
    setHistory(rest);
    saveHistory(rest);
    setBoard(last.board);
    setScore(last.score);
    setGameOver(last.gameOver);
    saveState(last);
  };

  const onNew = () => {
    const b0 = emptyBoard();
    const b1 = spawnRandomTile(b0).board;
    const b2 = spawnRandomTile(b1).board;
    setBoard(b2);
    setScore(0);
    setGameOver(false);
    setHistory([]);
    clearAll();
    saveState({ board: b2, score: 0, gameOver: false });
    saveHistory([]);
  };

  return (
    <div className="game-container">
      <header className="topbar">
        <h1>2048</h1>
        <div className="stats">
          <div className="score">
            <span className="label">점수</span>
            <span className="value">{score}</span>
          </div>
          <button
            className="btn"
            onClick={onUndo}
            disabled={history.length === 0}
          >
            되돌리기
          </button>
          <button className="btn" onClick={onNew}>
            새 게임
          </button>
        </div>
      </header>

      <div className="board">
        {board.map((row, rIdx) => (
          <div className="row" key={rIdx}>
            {row.map((cell, cIdx) => (
              <Tile key={cIdx} value={cell} />
            ))}
          </div>
        ))}
        {gameOver && (
          <div className="overlay">
            <div className="overlay-card">
              {hasTargetTile(board, 128) ? (
                <>
                  <h2>🎉성공! 게임 종료</h2>
                  <p>축하합니다. 128을 만들었습니다.</p>
                </>
              ) : (
                <>
                  <h2>게임 오버</h2>
                  <p>더 이상 이동할 수 없습니다.</p>
                </>
              )}
              <button className="btn" onClick={onNew}>
                다시 시작
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="hint">
        키보드 방향키로 조작하세요. 128 타일이 만들어지면 자동으로 종료됩니다.
      </p>
    </div>
  );
}

function Tile({ value }: { value: number | null }) {
  const className = useMemo(() => {
    const base = 'cell';
    const v = value ?? 0;
    return v ? `${base} cell-${v}` : `${base}`;
  }, [value]);
  return <div className={className}>{value ?? ''}</div>;
}
