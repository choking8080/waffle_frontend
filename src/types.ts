export type Cell = number | null;
export type Map2048 = Cell[][];
export type Direction = 'up' | 'left' | 'right' | 'down';
export type RotateDegree = 0 | 90 | 180 | 270;
export type MoveResult = { result: Map2048; isMoved: boolean; gained: number };
