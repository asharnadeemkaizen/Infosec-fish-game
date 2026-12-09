import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION, prefersReducedMotion } from '@/lib/motion';
import { readBestScore, recordBestScore, useBestScore } from '../hooks/useBestScore';
import { useGameController, type GameActions } from '../hooks/useGameController';
import { buildPerformanceReport } from '../logic/report';
import { screenForPhase, selectIsWin, selectRank } from '../state/selectors';
import type { GameState } from '../types';
import { HomeScreen, PlayScreen, ResultsScreen, TutorialScreen } from './screens';
import styles from './PhishOrFishGame.module.css';

/** Root of the game island: routes between screens and animates the hand-off between them. */
export default function PhishOrFishGame() {
  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const isFirstScreen = useRef(true);
  const best = useBestScore();

  // A plain handler: the tween targets the keyed screen, which unmounts right after.
  const exitScreen = (done: () => void) => {
    const finish = () => {
      window.scrollTo({ top: 0 });
      done();
    };
    if (!screenRef.current || prefersReducedMotion()) {
      finish();
      return;
    }
    gsap.to(screenRef.current, {
      autoAlpha: 0,
      duration: MOTION.fast,
      ease: MOTION.ease.in,
      onComplete: finish,
    });
  };

  const { state, actions } = useGameController(exitScreen);
  const screen = screenForPhase(state.phase);

  // Move focus to the new screen so keyboard and screen-reader users start at its top.
  useEffect(() => {
    if (isFirstScreen.current) {
      isFirstScreen.current = false;
      return;
    }
    screenRef.current?.focus({ preventScroll: true });
  }, [screen]);

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return (
          <HomeScreen best={best} onPlay={actions.openTutorial} onQuickStart={actions.start} />
        );
      case 'tutorial':
        return <TutorialScreen onFinish={actions.start} onHome={actions.goHome} />;
      case 'play':
        return <PlayScreen state={state} actions={actions} />;
      case 'results':
        return <ResultsRoute state={state} actions={actions} />;
    }
  };

  return (
    <div ref={rootRef} className={styles.game}>
      <div
        key={screen}
        ref={screenRef}
        className={styles.screen}
        data-screen={screen}
        tabIndex={-1}
      >
        {renderScreen()}
      </div>
    </div>
  );
}

/** Saves the round to the local best score once, remembering whether it set a record. */
function ResultsRoute({ state, actions }: { state: GameState; actions: GameActions }) {
  const rank = selectRank(state);
  const [isNewBest] = useState(() => {
    const previous = readBestScore();
    return state.score > 0 && (!previous || state.score > previous.score);
  });

  useEffect(() => {
    recordBestScore({ score: state.score, grade: rank.grade });
  }, [state.score, rank.grade]);

  return (
    <ResultsScreen
      won={selectIsWin(state)}
      score={state.score}
      correctCount={state.correctCount}
      total={state.emails.length}
      lives={state.lives}
      rank={rank}
      stats={state.stats}
      report={buildPerformanceReport(state.stats)}
      isNewBest={isNewBest}
      onPlayAgain={actions.start}
      onHome={actions.goHome}
    />
  );
}
