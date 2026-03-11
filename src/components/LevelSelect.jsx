import { LEVELS } from '../game/constants.js';

const levelIcons = ['🛸', '☄️', '💀'];
const levelDescriptions = [
  'Slower enemies, no enemy fire. Perfect for rookies.',
  'Faster enemies that shoot back. Stay sharp, pilot.',
  'Maximum speed, dense formations, heavy fire. Glory or death.',
];

export default function LevelSelect({ onSelect }) {
  return (
    <div className="screen level-screen">
      <div className="level-content">
        <h2 className="section-title">SELECT DIFFICULTY</h2>
        <p className="section-subtitle">Choose your challenge, pilot</p>
        <div className="level-cards">
          {Object.entries(LEVELS).map(([num, cfg], i) => (
            <button
              key={num}
              className={`level-card level-card-${num}`}
              onClick={() => onSelect(Number(num))}
              style={{ '--accent': cfg.color }}
              id={`level-${num}-btn`}
            >
              <div className="level-icon">{levelIcons[i]}</div>
              <div className="level-name">{cfg.name}</div>
              <div className="level-subtitle">{cfg.subtitle}</div>
              <div className="level-divider"></div>
              <div className="level-desc">{levelDescriptions[i]}</div>
              <div className="level-stats">
                <div className="stat">
                  <span className="stat-label">Enemies</span>
                  <span className="stat-value">{cfg.enemyCols * cfg.enemyRows}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Speed</span>
                  <span className="stat-value">{'●'.repeat(Math.ceil(cfg.enemySpeed))}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Waves</span>
                  <span className="stat-value">{cfg.wavesToWin}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
