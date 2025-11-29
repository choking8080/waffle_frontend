import type {
  Cell,
  Direction,
  Map2048,
  MoveResult,
  RotateDegree,
} from './types';

export const moveMapIn2048Rule = (
  map: Map2048,
  direction: Direction
): MoveResult => {
  if (!validateMapIsNByM(map)) throw new Error('Map is not N by M');

  const rotatedMap = rotateMapCounterClockwise(map, rotateDegreeMap[direction]);

  const { result, isMoved, gained } = moveLeft(rotatedMap);

  return {
    result: rotateMapCounterClockwise(result, revertDegreeMap[direction]),
    isMoved,
    gained,
  };
};

const validateMapIsNByM = (map: Map2048) => {
  const firstColumnCount = map[0].length;
  return map.every((row) => row.length === firstColumnCount);
};

const rotateMapCounterClockwise = (
  map: Map2048,
  degree: RotateDegree
): Map2048 => {
  const rowLength = map.length;
  const columnLength = map[0].length;

  switch (degree) {
    case 0:
      return map;
    case 90:
      return Array.from({ length: columnLength }, (_, columnIndex) =>
        Array.from(
          { length: rowLength },
          (_, rowIndex) => map[rowIndex][columnLength - columnIndex - 1]
        )
      );
    case 180:
      return Array.from({ length: rowLength }, (_, rowIndex) =>
        Array.from(
          { length: columnLength },
          (_, columnIndex) =>
            map[rowLength - rowIndex - 1][columnLength - columnIndex - 1]
        )
      );
    case 270:
      return Array.from({ length: columnLength }, (_, columnIndex) =>
        Array.from(
          { length: rowLength },
          (_, rowIndex) => map[rowLength - rowIndex - 1][columnIndex]
        )
      );
  }
};

const moveLeft = (map: Map2048): MoveResult => {
  let gainedTotal = 0;
  const movedRows = map.map((row) => {
    const moved = moveRowLeft(row);
    gainedTotal += moved.gained;
    return moved;
  });
  const result = movedRows.map((movedRow) => movedRow.result);
  const isMoved = movedRows.some((movedRow) => movedRow.isMoved);
  return { result, isMoved, gained: gainedTotal };
};

const moveRowLeft = (
  row: Cell[]
): { result: Cell[]; isMoved: boolean; gained: number } => {
  const reduced = row.reduce(
    (acc: { lastCell: Cell; result: Cell[]; gained: number }, cell) => {
      if (cell === null) {
        return acc;
      } else if (acc.lastCell === null) {
        return { ...acc, lastCell: cell };
      } else if (acc.lastCell === cell) {
        const merged = (cell as number) * 2;
        return {
          result: [...acc.result, merged],
          lastCell: null,
          gained: acc.gained + merged,
        };
      } else {
        return {
          result: [...acc.result, acc.lastCell],
          lastCell: cell,
          gained: acc.gained,
        };
      }
    },
    { lastCell: null, result: [] as Cell[], gained: 0 }
  );

  const result = [...reduced.result, reduced.lastCell];
  const resultRow = Array.from(
    { length: row.length },
    (_, i) => result[i] ?? null
  );

  return {
    result: resultRow,
    isMoved: row.some((cell, i) => cell !== resultRow[i]),
    gained: reduced.gained,
  };
};

const rotateDegreeMap: Record<Direction, RotateDegree> = {
  up: 90,
  right: 180,
  down: 270,
  left: 0,
};

const revertDegreeMap: Record<Direction, RotateDegree> = {
  up: 270,
  right: 180,
  down: 90,
  left: 0,
};

export const existsMove = (map: Map2048): boolean => {
  if (map.flat().some((c) => c === null)) return true;

  const H = map.length;
  const W = map[0].length;
  for (let r = 0; r < H; r++) {
    for (let c = 0; c < W; c++) {
      const v = map[r][c];
      if (r + 1 < H && v === map[r + 1][c]) return true;
      if (c + 1 < W && v === map[r][c + 1]) return true;
    }
  }
  return false;
};
