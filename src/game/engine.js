import {
  CANVAS_WIDTH, CANVAS_HEIGHT,
  PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED,
  BULLET_SPEED, SHOOT_COOLDOWN,
  ENEMY_WIDTH, ENEMY_HEIGHT,
  LEVELS,
} from './constants.js';
import { Player, Enemy, Bullet, Particle } from './entities.js';
import { Starfield, ScreenShake, FloatingText } from './effects.js';

export default class GameEngine {
  constructor(canvas, level, onStateChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.levelNum = level;
    this.levelConfig = LEVELS[level];
    this.onStateChange = onStateChange; // callback(state)
    this.running = false;
    this.animId = null;

    // State
    this.score = 0;
    this.wavesCleared = 0;
    this.gameOver = false;
    this.victory = false;

    // Entities
    this.player = new Player(
      CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
      CANVAS_HEIGHT - PLAYER_HEIGHT - 20
    );
    this.bullets = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.particles = [];
    this.floatingTexts = [];

    // Effects
    this.starfield = new Starfield(CANVAS_WIDTH, CANVAS_HEIGHT);
    this.screenShake = new ScreenShake();

    // Input
    this.keys = {};
    this.lastShot = 0;

    this._bindInput();
    this._spawnWave();
  }

  // ─── Input ────────────────────────────────
  _bindInput() {
    this._onKeyDown = (e) => {
      const code = e.code;
      this.keys[code] = true;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(code)) {
        e.preventDefault();
      }
    };
    this._onKeyUp = (e) => {
      this.keys[e.code] = false;
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  destroy() {
    this.running = false;
    if (this.animId) cancelAnimationFrame(this.animId);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }

  // ─── Wave spawner ─────────────────────────
  _spawnWave() {
    this.enemies = [];
    const cfg = this.levelConfig;
    const cols = cfg.enemyCols;
    const rows = cfg.enemyRows;
    const gapX = 20;
    const gapY = 16;
    const totalW = cols * (ENEMY_WIDTH + gapX) - gapX;

    // Randomize horizontal offset each wave
    const maxOffset = CANVAS_WIDTH - totalW - 40;
    const offsetX = 20 + Math.random() * maxOffset;
    // Randomize starting Y (enemies appear above screen)
    const startY = -60 - Math.random() * 80;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ex = offsetX + c * (ENEMY_WIDTH + gapX) + (Math.random() - 0.5) * 12;
        const ey = startY + r * (ENEMY_HEIGHT + gapY);
        this.enemies.push(new Enemy(ex, ey, (r + c) % 3));
      }
    }
  }

  // ─── Game loop ────────────────────────────
  start() {
    this.running = true;
    this._lastTime = performance.now();
    this._loop();
  }

  _loop() {
    if (!this.running) return;
    this.animId = requestAnimationFrame(() => this._loop());
    this._update();
    this._draw();
  }

  // ─── Update ───────────────────────────────
  _update() {
    if (this.gameOver || this.victory) return;

    const p = this.player;
    const cfg = this.levelConfig;

    // Movement
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) p.vx = -PLAYER_SPEED;
    else if (this.keys['ArrowRight'] || this.keys['KeyD']) p.vx = PLAYER_SPEED;
    else p.vx = 0;

    if (this.keys['ArrowUp'] || this.keys['KeyW']) p.vy = -PLAYER_SPEED;
    else if (this.keys['ArrowDown'] || this.keys['KeyS']) p.vy = PLAYER_SPEED;
    else p.vy = 0;

    p.x = Math.max(0, Math.min(CANVAS_WIDTH - p.w, p.x + p.vx));
    p.y = Math.max(0, Math.min(CANVAS_HEIGHT - p.h, p.y + p.vy));

    // Shooting
    const now = performance.now();
    if (this.keys['Space'] && now - this.lastShot > SHOOT_COOLDOWN) {
      this.lastShot = now;
      this.bullets.push(new Bullet(p.x + p.w / 2 - 2, p.y - 10, -BULLET_SPEED));
    }

    // Update bullets
    for (const b of this.bullets) {
      b.y += b.vy;
      if (b.y < -20) b.alive = false;
    }
    this.bullets = this.bullets.filter(b => b.alive);

    // Update enemy bullets
    for (const b of this.enemyBullets) {
      b.y += b.vy;
      if (b.y > CANVAS_HEIGHT + 20) b.alive = false;
    }
    this.enemyBullets = this.enemyBullets.filter(b => b.alive);

    // Move enemies downward
    let allEnemiesPassed = true;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      e.y += cfg.enemySpeed;

      // Enemy shooting (medium & hard)
      if (cfg.enemyShootChance > 0 && Math.random() < cfg.enemyShootChance) {
        this.enemyBullets.push(
          new Bullet(e.x + e.w / 2 - 2, e.y + e.h, BULLET_SPEED * 0.6, true)
        );
      }

      if (e.y < CANVAS_HEIGHT + 20) {
        allEnemiesPassed = false;
      }
    }

    // Check enemy-player collision
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (this._aabb(p, e)) {
        this._triggerGameOver();
        return;
      }
    }

    // Check enemy bullet - player collision
    for (const b of this.enemyBullets) {
      if (!b.alive) continue;
      if (this._aabb(p, b)) {
        this._triggerGameOver();
        return;
      }
    }

    // Check player bullet - enemy collision
    for (const b of this.bullets) {
      if (!b.alive) continue;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        if (this._aabb(b, e)) {
          b.alive = false;
          e.alive = false;
          this.score += 100;
          this._spawnExplosion(e.x + e.w / 2, e.y + e.h / 2);
          this.floatingTexts.push(
            new FloatingText(e.x + e.w / 2, e.y, '+100', cfg.color)
          );
          this.screenShake.trigger(4);
        }
      }
    }

    // All enemies passed or destroyed → new wave
    const livingEnemies = this.enemies.filter(e => e.alive);
    if (livingEnemies.length === 0 || allEnemiesPassed) {
      this.wavesCleared++;
      if (this.wavesCleared >= cfg.wavesToWin) {
        this.victory = true;
        this.onStateChange({ type: 'victory', score: this.score });
        return;
      }
      this._spawnWave();
    }

    // Update particles
    for (const p of this.particles) p.update();
    this.particles = this.particles.filter(p => p.life > 0);

    // Update floating texts
    for (const ft of this.floatingTexts) ft.update();
    this.floatingTexts = this.floatingTexts.filter(ft => ft.life > 0);

    // Update effects
    this.starfield.update();
    this.screenShake.update();

    // Push state to React
    this.onStateChange({
      type: 'update',
      score: this.score,
      wave: this.wavesCleared + 1,
      totalWaves: cfg.wavesToWin,
    });
  }

  _triggerGameOver() {
    this.gameOver = true;
    this._spawnExplosion(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, 40);
    this.screenShake.trigger(15);
    this.onStateChange({ type: 'gameover', score: this.score });
  }

  _spawnExplosion(x, y, count = 20) {
    const colors = ['#ff1744', '#ffab00', '#ff6d00', '#fff', '#ff5252'];
    for (let i = 0; i < count; i++) {
      this.particles.push(
        new Particle(x, y, colors[Math.floor(Math.random() * colors.length)], 1.5)
      );
    }
  }

  _aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // ─── Draw ─────────────────────────────────
  _draw() {
    const ctx = this.ctx;
    const shake = this.screenShake;

    ctx.save();
    ctx.translate(shake.offsetX, shake.offsetY);

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    bgGrad.addColorStop(0, '#0a0e1a');
    bgGrad.addColorStop(0.5, '#0d1525');
    bgGrad.addColorStop(1, '#0a0e1a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-10, -10, CANVAS_WIDTH + 20, CANVAS_HEIGHT + 20);

    // Starfield
    this.starfield.draw(ctx);

    // Enemies
    for (const e of this.enemies) e.draw(ctx);

    // Bullets
    for (const b of this.bullets) b.draw(ctx);
    for (const b of this.enemyBullets) b.draw(ctx);

    // Player (only if alive)
    if (!this.gameOver) {
      this.player.draw(ctx);
    }

    // Particles
    for (const p of this.particles) p.draw(ctx);

    // Floating texts
    for (const ft of this.floatingTexts) ft.draw(ctx);

    ctx.restore();
  }
}
