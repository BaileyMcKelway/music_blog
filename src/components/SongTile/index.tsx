import { useState, useEffect } from 'react';
import type { Song } from '../../types';
import { isImageCached } from '../../hooks/useImagePreloader';

interface SongTileProps {
  song: Song;
  size: number;
  style?: React.CSSProperties;
}

export default function SongTile({ song, size, style }: SongTileProps) {
  const [isLoaded, setIsLoaded] = useState(() => isImageCached(song.imageUrl));

  useEffect(() => {
    if (isLoaded) return;
    
    const img = new Image();
    img.onload = () => setIsLoaded(true);
    img.src = song.imageUrl;
  }, [song.imageUrl, isLoaded]);

  return (
    <div
      className="rounded-lg overflow-hidden absolute"
      style={{ 
        width: size, 
        height: size,
        ...style,
        visibility: isLoaded ? 'visible' : 'hidden',
      }}
    >
      <img
        src={song.imageUrl}
        alt={song.title}
        className="w-full h-full object-cover"
        draggable={false}
      />
    </div>
  );
}
