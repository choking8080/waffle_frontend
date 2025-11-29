import type { Map2048 } from './types';

const KEY_STATE = 'game2048_state_v1';
const KEY_HISTORY = 'game2048_history_v1';
const KEY_SCORE = 'game2048_score_v1';
const KEY_GAMEOVER = 'game2048_gameover_v1';

export type SavedState = {
  board: Map2048;
  score: number;
  gameOver: boolean;
};

export const saveState = (s: SavedState) => {
  localStorage.setItem(KEY_STATE, JSON.stringify(s.board));
  localStorage.setItem(KEY_SCORE, JSON.stringify(s.score));
  localStorage.setItem(KEY_GAMEOVER, JSON.stringify(s.gameOver));
};

export const loadState = (): SavedState | null => {
  try {
    const boardStr = localStorage.getItem(KEY_STATE);
    const scoreStr = localStorage.getItem(KEY_SCORE);
    const goStr = localStorage.getItem(KEY_GAMEOVER);
    if (!boardStr || !scoreStr || !goStr) return null;
    return {
      board: JSON.parse(boardStr),
      score: JSON.parse(scoreStr),
      gameOver: JSON.parse(goStr),
    };
  } catch {
    return null;
  }
};

export const saveHistory = (stack: SavedState[]) => {
  try {
    localStorage.setItem(KEY_HISTORY, JSON.stringify(stack));
  } catch (e) {
    console.error('Failed to save history to localStorage', e);
  }
};

export const loadHistory = (): SavedState[] => {
  try {
    const s = localStorage.getItem(KEY_HISTORY);
    return s ? (JSON.parse(s) as SavedState[]) : [];
  } catch {
    return [];
  }
};

export const clearAll = () => {
  localStorage.removeItem(KEY_STATE);
  localStorage.removeItem(KEY_SCORE);
  localStorage.removeItem(KEY_HISTORY);
  localStorage.removeItem(KEY_GAMEOVER);
};
