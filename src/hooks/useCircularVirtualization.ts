import { useMemo } from 'react';
import type { Position } from '../types';
import { GRID_CONFIG } from '../types';

export interface VisibleTile {
  index: number;
  x: number;
  y: number;
  key: string; // Unique key for wrapped instances
}

interface UseCircularVirtualizationOptions {
  offset: Position;
  viewportSize: number;
  totalItems: number;
  bufferMultiplier?: number;
}

interface UseCircularVirtualizationReturn {
  visibleTiles: VisibleTile[];
  preloadTiles: VisibleTile[];
  gridWidth: number;
  gridHeight: number;
}

function rectIntersectsCircle(
  rectX: number,
  rectY: number,
  rectWidth: number,
  rectHeight: number,
  circleX: number,
  circleY: number,
  circleRadius: number
): boolean {
  const closestX = Math.max(rectX, Math.min(circleX, rectX + rectWidth));
  const closestY = Math.max(rectY, Math.min(circleY, rectY + rectHeight));
  const distanceX = circleX - closestX;
  const distanceY = circleY - closestY;
  return distanceX * distanceX + distanceY * distanceY <= circleRadius * circleRadius;
}

// Proper modulo that handles negative numbers
function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function useCircularVirtualization({
  offset,
  viewportSize,
  totalItems,
  bufferMultiplier = 1.6,
}: UseCircularVirtualizationOptions): UseCircularVirtualizationReturn {
  const { tileSize, gap, columns } = GRID_CONFIG;
  const cellSize = tileSize + gap;
  const rows = Math.ceil(totalItems / columns);

  const gridWidth = columns * cellSize;
  const gridHeight = rows * cellSize;

  const circleRadius = viewportSize / 2;
  const bufferRadius = circleRadius * bufferMultiplier;

  // Wrap offsets to create infinite scrolling effect
  const wrappedOffsetX = mod(offset.x, gridWidth);
  const wrappedOffsetY = mod(offset.y, gridHeight);

  const visibleTiles = useMemo(() => {
    const tiles: VisibleTile[] = [];
    const seenKeys = new Set<string>();

    // Check each tile at 9 possible wrapped positions (3x3 grid of copies)
    for (let i = 0; i < totalItems; i++) {
      const col = i % columns;
      const row = Math.floor(i / columns);
      
      // Base tile position relative to grid origin
      const baseTileX = col * cellSize;
      const baseTileY = row * cellSize;

      // Check tile at original and wrapped positions
      for (let wx = -1; wx <= 1; wx++) {
        for (let wy = -1; wy <= 1; wy++) {
          // Position with wrapping applied
          const tileX = baseTileX + wrappedOffsetX - gridWidth / 2 + wx * gridWidth;
          const tileY = baseTileY + wrappedOffsetY - gridHeight / 2 + wy * gridHeight;

          if (rectIntersectsCircle(tileX, tileY, tileSize, tileSize, 0, 0, circleRadius)) {
            const key = `${i}-${wx}-${wy}`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              tiles.push({ index: i, x: tileX, y: tileY, key });
            }
          }
        }
      }
    }
    return tiles;
  }, [wrappedOffsetX, wrappedOffsetY, totalItems, columns, cellSize, tileSize, gridWidth, gridHeight, circleRadius]);

  const preloadTiles = useMemo(() => {
    const tiles: VisibleTile[] = [];
    const seenKeys = new Set<string>();

    for (let i = 0; i < totalItems; i++) {
      const col = i % columns;
      const row = Math.floor(i / columns);
      
      const baseTileX = col * cellSize;
      const baseTileY = row * cellSize;

      for (let wx = -1; wx <= 1; wx++) {
        for (let wy = -1; wy <= 1; wy++) {
          const tileX = baseTileX + wrappedOffsetX - gridWidth / 2 + wx * gridWidth;
          const tileY = baseTileY + wrappedOffsetY - gridHeight / 2 + wy * gridHeight;

          const inBuffer = rectIntersectsCircle(tileX, tileY, tileSize, tileSize, 0, 0, bufferRadius);
          const inVisible = rectIntersectsCircle(tileX, tileY, tileSize, tileSize, 0, 0, circleRadius);

          if (inBuffer && !inVisible) {
            const key = `${i}-${wx}-${wy}`;
            if (!seenKeys.has(key)) {
              seenKeys.add(key);
              tiles.push({ index: i, x: tileX, y: tileY, key });
            }
          }
        }
      }
    }
    return tiles;
  }, [wrappedOffsetX, wrappedOffsetY, totalItems, columns, cellSize, tileSize, gridWidth, gridHeight, circleRadius, bufferRadius]);

  return { visibleTiles, preloadTiles, gridWidth, gridHeight };
}
