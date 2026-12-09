import { useRef } from 'react';
import { useScreenEnter } from '@/hooks/useScreenEnter';
import type { GameActions } from '../../hooks/useGameController';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { useDirectionalInput } from '../../hooks/useDirectionalInput';
import { useKeyPress } from '../../hooks/useKeyPress';
import {
  selectAnsweredEmail,
  selectBiteTargetId,
  selectCanAnswer,
  selectFreeEmails,
  selectHeldEmail,
  selectIsDeckFinished,
  selectIsHooked,
  selectNeedsClueTagging,
  selectNextMultiplier,
} from '../../state/selectors';
import type { GameState } from '../../types';
import { AnswerButtons, TouchPad } from '../controls';
import { EmailCard, FeedbackDialog } from '../email';
import { GameHud } from '../hud';
import { SeaScene } from '../scene';
import styles from './PlayScreen.module.css';

interface PlayScreenProps {
  state: GameState;
  actions: GameActions;
}

/** The in-round screen: wires input and the game loop to the HUD, sea and dialogs. */
export function PlayScreen({ state, actions }: PlayScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isPlaying = state.phase === 'playing';
  const input = useDirectionalInput(isPlaying);

  useScreenEnter(rootRef);
  useAnimationFrame((dt) => actions.tick(dt, input.readDirection()), isPlaying);
  useKeyPress(' ', actions.bite, isPlaying);

  const heldEmail = selectHeldEmail(state);
  const answeredEmail = selectAnsweredEmail(state);

  return (
    <div ref={rootRef} className={styles.play}>
      <h1 className="sr-only">Phish or Fish? Round in progress</h1>

      <div className={styles.hud} data-enter="">
        <GameHud
          total={state.emails.length}
          answerLog={state.answerLog}
          score={state.score}
          multiplier={state.streak > 0 ? selectNextMultiplier(state) : 1}
          lives={state.lives}
          timeLeft={state.timeLeft}
        />
      </div>

      <div className={styles.sea} data-enter="">
        <SeaScene
          emails={selectFreeEmails(state)}
          fish={state.fish}
          biteTargetId={selectBiteTargetId(state)}
          heldId={state.heldId}
          hooked={selectIsHooked(state)}
          onSwimTo={actions.swimTo}
        />
      </div>

      <div className={styles.pad}>
        <TouchPad onPress={input.press} onRelease={input.release} onBite={actions.bite} />
      </div>

      <div className={styles.email} data-enter="">
        <EmailCard
          email={heldEmail}
          inspected={state.inspected}
          canInspect={isPlaying}
          onInspect={actions.inspect}
        />
      </div>

      <div className={styles.answers} data-enter="">
        <AnswerButtons enabled={selectCanAnswer(state)} onAnswer={actions.answer} />
      </div>

      {state.phase === 'feedback' && answeredEmail && state.lastAnswer && (
        <FeedbackDialog
          key={answeredEmail.id}
          email={answeredEmail}
          outcome={state.lastAnswer}
          clues={state.clues}
          needsClueTagging={selectNeedsClueTagging(state)}
          isLastRound={state.lives <= 0 || selectIsDeckFinished(state)}
          onToggleClue={actions.toggleClue}
          onLockClues={actions.lockClues}
          onContinue={actions.continueGame}
        />
      )}
    </div>
  );
}
