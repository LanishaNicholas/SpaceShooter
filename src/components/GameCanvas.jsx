import { useRef, useEffect, useState } from 'react';
import GameEngine from '../game/engine.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../game/constants.js';

export default function GameCanvas({ level, onGameOver, onVictory }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [totalWaves, setTotalWaves] = useState(0);
  const [endState, setEndState] = useState(null); // { type, score }

  // When endState is set, wait for the delay then call the parent callback
  useEffect(() => {
    if (!endState) return;
    const delay = endState.type === 'gameover' ? 1200 : 800;
    const timer = setTimeout(() => {
      if (endState.type === 'gameover') {
        onGameOver(endState.score);
      } else {
        onVictory(endState.score);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [endState, onGameOver, onVictory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    const handleStateChange = (state) => {
      if (state.type === 'update') {
        setScore(state.score);
        setWave(state.wave);
        setTotalWaves(state.totalWaves);
      } else if (state.type === 'gameover' || state.type === 'victory') {
        setScore(state.score);
        setEndState({ type: state.type, score: state.score });
      }
    };

    const engine = new GameEngine(canvas, level, handleStateChange);
    engineRef.current = engine;
    engine.start();

    return () => engine.destroy();
  }, [level]);

  return (
    <div className="game-container">
      <div className="hud">
        <div className="hud-item">
          <span className="hud-label">SCORE</span>
          <span className="hud-value">{score.toLocaleString()}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">WAVE</span>
          <span className="hud-value">{wave} / {totalWaves}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">LEVEL</span>
          <span className="hud-value">{level}</span>
        </div>
      </div>
      <canvas ref={canvasRef} className="game-canvas" />
      <div className="controls-hint">
        <span>🕹️ WASD / Arrows to move</span>
        <span>🔫 SPACE to shoot</span>
      </div>
    </div>
  );
}
