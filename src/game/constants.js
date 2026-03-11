// ── Canvas & Layout ──
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// ── Player ──
export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 48;
export const PLAYER_SPEED = 5;
export const BULLET_SPEED = 8;
export const BULLET_WIDTH = 4;
export const BULLET_HEIGHT = 14;
export const SHOOT_COOLDOWN = 180; // ms

// ── Enemy base ──
export const ENEMY_WIDTH = 36;
export const ENEMY_HEIGHT = 36;

// ── Level configs ──
export const LEVELS = {
  1: {
    name: 'EASY',
    subtitle: 'Training Grounds',
    enemySpeed: 1.5,
    enemyCount: 5,
    enemyCols: 5,
    enemyRows: 1,
    enemyShootChance: 0,      // enemies don't shoot
    wavesToWin: 5,
    color: '#00e5ff',
    bgHue: 200,
  },
  2: {
    name: 'MEDIUM',
    subtitle: 'Asteroid Belt',
    enemySpeed: 2.5,
    enemyCount: 10,
    enemyCols: 5,
    enemyRows: 2,
    enemyShootChance: 0.002,
    wavesToWin: 7,
    color: '#ffab00',
    bgHue: 30,
  },
  3: {
    name: 'HARD',
    subtitle: 'Dark Nebula',
    enemySpeed: 4,
    enemyCount: 18,
    enemyCols: 6,
    enemyRows: 3,
    enemyShootChance: 0.005,
    wavesToWin: 10,
    color: '#ff1744',
    bgHue: 0,
  },
};
