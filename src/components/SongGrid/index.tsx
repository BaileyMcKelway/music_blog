import { useEffect } from 'react';
import { songs } from '../../data/songs';
import { GRID_CONFIG } from '../../types';
import type { Position } from '../../types';
import type { VisibleTile } from '../../hooks/useCircularVirtualization';
import { useImagePreloader } from '../../hooks/useImagePreloader';
import SongTile from '../SongTile';

interface SongGridProps {
  offset: Position;
  visibleTiles: VisibleTile[];
  preloadTiles: VisibleTile[];
  viewportSize: number;
}

export default function SongGrid({ 
  visibleTiles, 
  preloadTiles,
  viewportSize,
}: SongGridProps) {
  const { tileSize } = GRID_CONFIG;
  const { preloadImages } = useImagePreloader();

  // Preload images for tiles in buffer zone
  useEffect(() => {
    const urlsToPreload = preloadTiles.map(tile => songs[tile.index].imageUrl);
    preloadImages(urlsToPreload);
  }, [preloadTiles, preloadImages]);

  // Also preload visible tiles immediately
  useEffect(() => {
    const urlsToPreload = visibleTiles.map(tile => songs[tile.index].imageUrl);
    preloadImages(urlsToPreload);
  }, [visibleTiles, preloadImages]);

  const centerOffset = viewportSize / 2;

  return (
    <div className="absolute inset-0">
      {visibleTiles.map((tile) => {
        const song = songs[tile.index];
        return (
          <SongTile
            key={tile.key}
            song={song}
            size={tileSize}
            style={{
              left: tile.x + centerOffset,
              top: tile.y + centerOffset,
            }}
          />
        );
      })}
    </div>
  );
}
