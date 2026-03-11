// ── Parallax Starfield ──
export class Starfield {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.layers = [
      this._makeStars(80, 0.3, 1),   // far: slow, dim, small
      this._makeStars(50, 0.7, 1.5), // mid
      this._makeStars(30, 1.5, 2.5), // near: fast, bright, big
    ];
  }

  _makeStars(count, speed, maxSize) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 0.5 + Math.random() * maxSize,
        speed,
        twinkle: Math.random() * Math.PI * 2,
      });
    }
    return stars;
  }

  update() {
    for (const layer of this.layers) {
      for (const s of layer) {
        s.y += s.speed;
        if (s.y > this.height) {
          s.y = -2;
          s.x = Math.random() * this.width;
        }
        s.twinkle += 0.03;
      }
    }
  }

  draw(ctx) {
    for (const layer of this.layers) {
      for (const s of layer) {
        const alpha = 0.4 + Math.sin(s.twinkle) * 0.3;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#88ccff';
        ctx.shadowBlur = s.size * 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}

// ── Screen Shake ──
export class ScreenShake {
  constructor() {
    this.intensity = 0;
    this.decay = 0.9;
    this.offsetX = 0;
    this.offsetY = 0;
  }

  trigger(intensity = 8) {
    this.intensity = intensity;
  }

  update() {
    if (this.intensity > 0.5) {
      this.offsetX = (Math.random() - 0.5) * this.intensity;
      this.offsetY = (Math.random() - 0.5) * this.intensity;
      this.intensity *= this.decay;
    } else {
      this.intensity = 0;
      this.offsetX = 0;
      this.offsetY = 0;
    }
  }
}

// ── Floating Text (score popups) ──
export class FloatingText {
  constructor(x, y, text, color = '#fff') {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 1;
    this.vy = -1.5;
  }

  update() {
    this.y += this.vy;
    this.life -= 0.02;
  }

  draw(ctx) {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.font = 'bold 16px Orbitron, sans-serif';
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;
    ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}
