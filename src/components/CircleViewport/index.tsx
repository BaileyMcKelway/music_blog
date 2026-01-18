import { useRef, useState, useEffect } from 'react';
import { usePannable } from '../../hooks/usePannable';
import { useCircularVirtualization } from '../../hooks/useCircularVirtualization';
import { songs } from '../../data/songs';
import SongGrid from '../SongGrid';

export default function CircleViewport() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState(0);

  const { position, isDragging, handlers } = usePannable({
    momentum: true,
    friction: 0.92,
  });

  const { visibleTiles, preloadTiles } = useCircularVirtualization({
    offset: position,
    viewportSize,
    totalItems: songs.length,
    bufferMultiplier: 1.6,
  });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setViewportSize(containerRef.current.offsetWidth);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  return (
    <div
      ref={containerRef}
      className="rounded-full border border-black overflow-hidden relative"
      style={{
        width: '65vh',
        height: '65vh',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      {...handlers}
    >
      <SongGrid
        offset={position}
        visibleTiles={visibleTiles}
        preloadTiles={preloadTiles}
        viewportSize={viewportSize}
      />
    </div>
  );
}
