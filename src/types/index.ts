export interface Song {
  id: number;
  title: string;
  artist: string;
  color: string;
  accent: string;
  tags: string[];
  reason: string;
  imageUrl: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface GridConfig {
  tileSize: number;
  gap: number;
  columns: number;
}

export const GRID_CONFIG: GridConfig = {
  tileSize: 100,
  gap: 8,
  columns: 10,
};
