import { useEffect, useRef } from 'react';

export default function TitleScreen({ onStart }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 600;

    // Simple starfield for title
    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * 800,
      y: Math.random() * 600,
      size: Math.random() * 2.5 + 0.5,
      speed: Math.random() * 0.8 + 0.2,
      twinkle: Math.random() * Math.PI * 2,
    }));

    function draw() {
      ctx.clearRect(0, 0, 800, 600);

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 600);
      grad.addColorStop(0, '#050a18');
      grad.addColorStop(0.5, '#0d1530');
      grad.addColorStop(1, '#050a18');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 800, 600);

      // Draw stars
      for (const s of stars) {
        s.y += s.speed;
        s.twinkle += 0.02;
        if (s.y > 600) { s.y = -2; s.x = Math.random() * 800; }
        const alpha = 0.3 + Math.sin(s.twinkle) * 0.3;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#aaccff';
        ctx.shadowColor = '#88ccff';
        ctx.shadowBlur = s.size * 3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      // Decorative nebula
      const t = Date.now() * 0.001;
      const nebulaGrad = ctx.createRadialGradient(
        400 + Math.sin(t) * 50, 250 + Math.cos(t * 0.7) * 30, 20,
        400, 250, 250
      );
      nebulaGrad.addColorStop(0, 'rgba(100,0,255,0.08)');
      nebulaGrad.addColorStop(0.5, 'rgba(0,100,255,0.04)');
      nebulaGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, 800, 600);

      animRef.current = requestAnimationFrame(draw);
    }
    draw();

    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  return (
    <div className="screen title-screen">
      <canvas ref={canvasRef} className="bg-canvas" />
      <div className="title-content">
        <div className="title-badge">⚡ GALACTIC ASSAULT ⚡</div>
        <h1 className="title-text">
          <span className="title-line1">SPACE</span>
          <span className="title-line2">SHOOTER</span>
        </h1>
        <p className="title-subtitle">Defend the galaxy from alien invaders</p>
        <button className="btn btn-primary btn-glow" onClick={onStart} id="start-btn">
          <span className="btn-icon">🚀</span>
          LAUNCH MISSION
        </button>
        <div className="title-footer">
          <span>Use WASD or Arrow Keys to move • SPACE to shoot</span>
        </div>
      </div>
    </div>
  );
}
