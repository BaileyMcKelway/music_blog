import type { Song } from '../types';

export const songs: Song[] = Array.from({ length: 200 }, (_, i) => ({
  id: i + 1,
  title: `Song ${i + 1}`,
  artist: `Artist ${Math.ceil((i + 1) / 5)}`,
  color: `hsl(${(i * 17) % 360}, 70%, 75%)`,
  accent: `hsl(${(i * 17 + 40) % 360}, 70%, 65%)`,
  tags: [],
  reason: '',
  imageUrl: `https://picsum.photos/seed/${i + 1}/120/120`,
}));
