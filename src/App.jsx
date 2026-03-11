import { useState, useCallback } from 'react';
import TitleScreen from './components/TitleScreen.jsx';
import LevelSelect from './components/LevelSelect.jsx';
import GameCanvas from './components/GameCanvas.jsx';
import GameOver from './components/GameOver.jsx';
import Victory from './components/Victory.jsx';

export default function App() {
  const [screen, setScreen] = useState('title');
  const [level, setLevel] = useState(1);
  const [finalScore, setFinalScore] = useState(0);

  const handleStart = useCallback(() => setScreen('levelSelect'), []);

  const handleLevelSelect = useCallback((lvl) => {
    setLevel(lvl);
    setScreen('playing');
  }, []);

  const handleGameOver = useCallback((score) => {
    setFinalScore(score);
    setScreen('gameover');
  }, []);

  const handleVictory = useCallback((score) => {
    setFinalScore(score);
    setScreen('victory');
  }, []);

  const handleRestart = useCallback(() => {
    setScreen('playing');
  }, []);

  const handleNextLevel = useCallback(() => {
    setLevel((prev) => Math.min(prev + 1, 3));
    setScreen('playing');
  }, []);

  const handleMenu = useCallback(() => {
    setScreen('title');
    setLevel(1);
    setFinalScore(0);
  }, []);

  return (
    <div className="app">
      {screen === 'title' && <TitleScreen onStart={handleStart} />}
      {screen === 'levelSelect' && <LevelSelect onSelect={handleLevelSelect} />}
      {screen === 'playing' && (
        <GameCanvas
          key={`${level}-${Date.now()}`}
          level={level}
          onGameOver={handleGameOver}
          onVictory={handleVictory}
        />
      )}
      {screen === 'gameover' && (
        <GameOver score={finalScore} onRestart={handleRestart} onMenu={handleMenu} />
      )}
      {screen === 'victory' && (
        <Victory score={finalScore} level={level} onNext={handleNextLevel} onMenu={handleMenu} />
      )}
    </div>
  );
}
