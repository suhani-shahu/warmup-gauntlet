import * as Phaser from 'phaser';
import type { ChallengeId } from './session';

export interface ChallengeInfo {
    id: ChallengeId;
    /** Scene key of the challenge. */
    scene: string;
    title: string;
    instruction: string;
}

/** The order in which the challenges are played. */
export const FLOW: ChallengeInfo[] = [
    { id: 'flick', scene: 'FlickScene', title: 'FLICK', instruction: 'Click every target as fast as you can' },
    { id: 'reaction', scene: 'ReactionScene', title: 'REACTION', instruction: 'Click the moment the screen turns green' },
    { id: 'tracking', scene: 'TrackingScene', title: 'TRACKING', instruction: 'Keep your cursor on the moving target' },
    { id: 'memory', scene: 'MemoryScene', title: 'MEMORY', instruction: 'Repeat the sequence of flashing tiles' },
    { id: 'decision', scene: 'DecisionScene', title: 'DECISION', instruction: 'Hit the red Glitchlings, spare the blue Pixel Pals' },
];

/** Shows the intro card for the challenge at `index`, or the results if there are no more. */
export function startChallenge(scene: Phaser.Scene, index: number): void {
    if (index >= FLOW.length) {
        scene.scene.start('ResultsScene');
        return;
    }
    scene.scene.start('IntroScene', { index });
}

/** Call this when a challenge is over: moves on to the next one. */
export function finishChallenge(scene: Phaser.Scene, id: ChallengeId): void {
    const index = FLOW.findIndex((c) => c.id === id);
    startChallenge(scene, index + 1);
}