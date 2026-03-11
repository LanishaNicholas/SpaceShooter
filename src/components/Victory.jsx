export default function Victory({ score, level, onNext, onMenu }) {
  return (
    <div className="screen victory-screen">
      <div className="victory-content">
        <div className="victory-icon">🏆</div>
        <h2 className="victory-title">MISSION COMPLETE</h2>
        <p className="victory-subtitle">All enemy waves neutralized!</p>
        <div className="score-display">
          <span className="score-label">FINAL SCORE</span>
          <span className="score-number">{score.toLocaleString()}</span>
        </div>
        <div className="victory-actions">
          {level < 3 && (
            <button className="btn btn-primary btn-glow" onClick={onNext} id="next-level-btn">
              <span className="btn-icon">⚡</span>
              NEXT LEVEL
            </button>
          )}
          {level >= 3 && (
            <div className="victory-final">
              <div className="victory-crown">👑</div>
              <p className="victory-final-text">You conquered the galaxy!</p>
            </div>
          )}
          <button className="btn btn-secondary" onClick={onMenu} id="victory-menu-btn">
            <span className="btn-icon">🏠</span>
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
