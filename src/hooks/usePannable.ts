import { useState, useRef, useCallback, useEffect } from 'react';
import type { Position } from '../types';

interface UsePannableOptions {
  initialPosition?: Position;
  momentum?: boolean;
  friction?: number;
}

interface UsePannableReturn {
  position: Position;
  isDragging: boolean;
  handlers: {
    onMouseDown: (e: React.MouseEvent) => void;
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseUp: () => void;
    onMouseLeave: () => void;
    onTouchStart: (e: React.TouchEvent) => void;
    onTouchMove: (e: React.TouchEvent) => void;
    onTouchEnd: () => void;
  };
  setPosition: (pos: Position) => void;
}

export function usePannable(options: UsePannableOptions = {}): UsePannableReturn {
  const {
    initialPosition = { x: 0, y: 0 },
    momentum = true,
    friction = 0.92,
  } = options;

  const [position, setPosition] = useState<Position>(initialPosition);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<Position>({ x: 0, y: 0 });
  const positionStartRef = useRef<Position>(initialPosition);
  const velocityRef = useRef<Position>({ x: 0, y: 0 });
  const lastPositionRef = useRef<Position>(initialPosition);
  const animationFrameRef = useRef<number | null>(null);

  const applyMomentum = useCallback(() => {
    if (!momentum) return;

    const animate = () => {
      velocityRef.current.x *= friction;
      velocityRef.current.y *= friction;

      if (
        Math.abs(velocityRef.current.x) < 0.1 &&
        Math.abs(velocityRef.current.y) < 0.1
      ) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        return;
      }

      setPosition((prev) => ({
        x: prev.x + velocityRef.current.x,
        y: prev.y + velocityRef.current.y,
      }));

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [momentum, friction]);

  const handleDragStart = useCallback((clientX: number, clientY: number) => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    setIsDragging(true);
    dragStartRef.current = { x: clientX, y: clientY };
    positionStartRef.current = { ...position };
    lastPositionRef.current = { ...position };
    velocityRef.current = { x: 0, y: 0 };
  }, [position]);

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;

    const deltaX = clientX - dragStartRef.current.x;
    const deltaY = clientY - dragStartRef.current.y;

    const newPosition = {
      x: positionStartRef.current.x + deltaX,
      y: positionStartRef.current.y + deltaY,
    };

    velocityRef.current = {
      x: newPosition.x - lastPositionRef.current.x,
      y: newPosition.y - lastPositionRef.current.y,
    };

    lastPositionRef.current = newPosition;
    setPosition(newPosition);
  }, [isDragging]);

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    applyMomentum();
  }, [isDragging, applyMomentum]);

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const handlers = {
    onMouseDown: (e: React.MouseEvent) => {
      e.preventDefault();
      handleDragStart(e.clientX, e.clientY);
    },
    onMouseMove: (e: React.MouseEvent) => {
      handleDragMove(e.clientX, e.clientY);
    },
    onMouseUp: handleDragEnd,
    onMouseLeave: handleDragEnd,
    onTouchStart: (e: React.TouchEvent) => {
      const touch = e.touches[0];
      handleDragStart(touch.clientX, touch.clientY);
    },
    onTouchMove: (e: React.TouchEvent) => {
      const touch = e.touches[0];
      handleDragMove(touch.clientX, touch.clientY);
    },
    onTouchEnd: handleDragEnd,
  };

  return {
    position,
    isDragging,
    handlers,
    setPosition,
  };
}
