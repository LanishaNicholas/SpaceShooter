export default function GameOver({ score, onRestart, onMenu }) {
  return (
    <div className="screen gameover-screen">
      <div className="gameover-content">
        <div className="gameover-icon">💥</div>
        <h2 className="gameover-title">MISSION FAILED</h2>
        <p className="gameover-subtitle">Your ship was destroyed</p>
        <div className="score-display">
          <span className="score-label">FINAL SCORE</span>
          <span className="score-number">{score.toLocaleString()}</span>
        </div>
        <div className="gameover-actions">
          <button className="btn btn-primary btn-glow" onClick={onRestart} id="retry-btn">
            <span className="btn-icon">🔄</span>
            TRY AGAIN
          </button>
          <button className="btn btn-secondary" onClick={onMenu} id="menu-btn">
            <span className="btn-icon">🏠</span>
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
