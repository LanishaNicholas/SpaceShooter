import {
  PLAYER_WIDTH, PLAYER_HEIGHT, ENEMY_WIDTH, ENEMY_HEIGHT,
  BULLET_WIDTH, BULLET_HEIGHT,
} from './constants.js';

// ─────────────────────────────────────────────
//  Player Ship — drawn as a neon geometric ship
// ─────────────────────────────────────────────
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = PLAYER_WIDTH;
    this.h = PLAYER_HEIGHT;
    this.vx = 0;
    this.vy = 0;
    this.thrustAlpha = 0;
  }

  draw(ctx) {
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;

    // Thrust glow
    this.thrustAlpha = 0.5 + Math.sin(Date.now() * 0.015) * 0.3;
    ctx.save();
    const thrustGrad = ctx.createRadialGradient(cx, this.y + this.h + 4, 2, cx, this.y + this.h + 4, 18);
    thrustGrad.addColorStop(0, `rgba(0,200,255,${this.thrustAlpha})`);
    thrustGrad.addColorStop(0.5, `rgba(100,60,255,${this.thrustAlpha * 0.5})`);
    thrustGrad.addColorStop(1, 'rgba(100,60,255,0)');
    ctx.fillStyle = thrustGrad;
    ctx.beginPath();
    ctx.ellipse(cx, this.y + this.h + 4, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ship body
    ctx.save();
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 18;

    // Main body triangle
    ctx.fillStyle = '#0d1b2a';
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, this.y);                          // nose
    ctx.lineTo(this.x, this.y + this.h);             // bottom-left
    ctx.lineTo(this.x + this.w, this.y + this.h);    // bottom-right
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner detail lines
    ctx.strokeStyle = 'rgba(0,229,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, this.y + 8);
    ctx.lineTo(this.x + 8, this.y + this.h - 4);
    ctx.moveTo(cx, this.y + 8);
    ctx.lineTo(this.x + this.w - 8, this.y + this.h - 4);
    ctx.stroke();

    // Cockpit glow
    const cockpitGrad = ctx.createRadialGradient(cx, cy - 2, 2, cx, cy - 2, 8);
    cockpitGrad.addColorStop(0, 'rgba(0,229,255,0.9)');
    cockpitGrad.addColorStop(1, 'rgba(0,229,255,0)');
    ctx.fillStyle = cockpitGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 6, 0, Math.PI * 2);
    ctx.fill();

    // Wing accents
    ctx.strokeStyle = '#7c4dff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x + 2, this.y + this.h - 2);
    ctx.lineTo(this.x - 6, this.y + this.h + 6);
    ctx.moveTo(this.x + this.w - 2, this.y + this.h - 2);
    ctx.lineTo(this.x + this.w + 6, this.y + this.h + 6);
    ctx.stroke();

    ctx.restore();
  }
}

// ─────────────────────────────────────────────
//  Enemy — multiple alien ship types
// ─────────────────────────────────────────────
export class Enemy {
  constructor(x, y, type = 0) {
    this.x = x;
    this.y = y;
    this.w = ENEMY_WIDTH;
    this.h = ENEMY_HEIGHT;
    this.type = type; // 0, 1, 2 for visual variety
    this.alive = true;
    this.pulsePhase = Math.random() * Math.PI * 2;
  }

  draw(ctx) {
    if (!this.alive) return;

    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;
    const pulse = 0.7 + Math.sin(Date.now() * 0.005 + this.pulsePhase) * 0.3;

    ctx.save();

    const colors = [
      { body: '#ff1744', glow: '#ff5252', accent: '#ff8a80' },
      { body: '#ffab00', glow: '#ffd740', accent: '#ffe57f' },
      { body: '#d500f9', glow: '#e040fb', accent: '#ea80fc' },
    ];
    const c = colors[this.type % 3];

    ctx.shadowColor = c.glow;
    ctx.shadowBlur = 12 * pulse;

    if (this.type % 3 === 0) {
      // Type 0: Diamond alien
      ctx.fillStyle = c.body;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, this.y);
      ctx.lineTo(this.x + this.w, cy);
      ctx.lineTo(cx, this.y + this.h);
      ctx.lineTo(this.x, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.body;
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type % 3 === 1) {
      // Type 1: Hexagon alien
      ctx.fillStyle = c.body;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 2;
        const px = cx + Math.cos(angle) * (this.w / 2);
        const py = cy + Math.sin(angle) * (this.h / 2);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Two eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 6, cy, 3, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Type 2: Crescent/saucer alien
      ctx.fillStyle = c.body;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, this.w / 2, this.h / 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dome
      ctx.fillStyle = c.glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 4, this.w / 4, this.h / 3, 0, Math.PI, 0);
      ctx.fill();

      // Bottom light
      const lightGrad = ctx.createRadialGradient(cx, cy + this.h / 4, 1, cx, cy + this.h / 4, 8);
      lightGrad.addColorStop(0, `rgba(255,255,255,${0.6 * pulse})`);
      lightGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lightGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + this.h / 4, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// ─────────────────────────────────────────────
//  Bullet (player & enemy)
// ─────────────────────────────────────────────
export class Bullet {
  constructor(x, y, vy, isEnemy = false) {
    this.x = x;
    this.y = y;
    this.w = BULLET_WIDTH;
    this.h = BULLET_HEIGHT;
    this.vy = vy;
    this.isEnemy = isEnemy;
    this.alive = true;
  }

  draw(ctx) {
    if (!this.alive) return;
    ctx.save();
    const color = this.isEnemy ? '#ff1744' : '#00e5ff';
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;

    const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.h);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(255,255,255,0.3)');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.w, this.h, 2);
    ctx.fill();
    ctx.restore();
  }
}

// ─────────────────────────────────────────────
//  Particle (explosions, thrust)
// ─────────────────────────────────────────────
export class Particle {
  constructor(x, y, color, speedMultiplier = 1) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 4 * speedMultiplier;
    this.vy = (Math.random() - 0.5) * 4 * speedMultiplier;
    this.life = 1;
    this.decay = 0.015 + Math.random() * 0.025;
    this.size = 2 + Math.random() * 4;
    this.color = color;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
    this.size *= 0.98;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
