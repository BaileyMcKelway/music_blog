import { useRef, useCallback } from 'react';

const imageCache = new Map<string, HTMLImageElement>();
const loadingImages = new Set<string>();

export function useImagePreloader() {
  const preloadedRef = useRef<Set<string>>(new Set());

  const preloadImage = useCallback((url: string): Promise<void> => {
    if (imageCache.has(url) || loadingImages.has(url)) {
      return Promise.resolve();
    }

    loadingImages.add(url);

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        imageCache.set(url, img);
        loadingImages.delete(url);
        preloadedRef.current.add(url);
        resolve();
      };
      img.onerror = () => {
        loadingImages.delete(url);
        resolve();
      };
      img.src = url;
    });
  }, []);

  const preloadImages = useCallback((urls: string[]) => {
    urls.forEach((url) => {
      if (!preloadedRef.current.has(url) && !imageCache.has(url)) {
        preloadImage(url);
      }
    });
  }, [preloadImage]);

  const isImageLoaded = useCallback((url: string): boolean => {
    return imageCache.has(url);
  }, []);

  const getImage = useCallback((url: string): HTMLImageElement | undefined => {
    return imageCache.get(url);
  }, []);

  return { preloadImage, preloadImages, isImageLoaded, getImage };
}

export function isImageCached(url: string): boolean {
  return imageCache.has(url);
}
