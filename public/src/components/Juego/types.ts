export type CharType = 'block' | 'cursor' | 'folder' | 'ball' | 'phone' | 'wave' | 'spark' | 'chip';
export type GameMode = 'puzzle' | 'platformer' | 'runner' | 'flappy' | 'fly' | 'rhythm';
export type PatternType = 'grid' | 'plain' | 'win95' | 'xp' | 'mobile' | 'voice' | 'neural' | 'process';

export interface Obstacle { x: number; w: number; h: number; yOffset?: number; label?: string; }
export interface Platform { x: number; y: number; w: number; }
export interface Collectible { x: number; y: number; }

export interface LevelConfig {
  key: string; name: string; year: string; subtitle: string; gameLabel: string; intro: string;
  mode: GameMode; character: CharType; skyColors: [string, string]; groundColor: string;
  groundLine: string; accent: string; fg: string; pattern: PatternType;
  obstacleEmoji?: string; collectibleEmoji?: string; length: number; speed: number;
  gravity: number; jumpForce: number; obstacles: Obstacle[]; platforms: Platform[]; collectibles: Collectible[];
}