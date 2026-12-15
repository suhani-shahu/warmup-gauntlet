import * as Phaser from 'phaser';
import { session } from '../core/session';
import { finishChallenge } from '../core/flow';
const ROUND_MS = 15000;
/** Hits needed at 100% accuracy to reach a score of 100. */
const HITS_FOR_FULL_SCORE = 25;

export class FlickScene extends Phaser.Scene {
    private hits = 0;
    private misses = 0;
    private hitTimes: number[] = [];
    private targetShownAt = 0;
    private elapsedMs = 0;
    private finished = false;
    private scoreText!: Phaser.GameObjects.Text;
    private timerText!: Phaser.GameObjects.Text;
    private target!: Phaser.GameObjects.Arc;

    constructor() {
        super('FlickScene');
    }

    create(): void {
        const { width } = this.scale;
        this.hits = 0;
        this.misses = 0;
        this.hitTimes = [];
        this.finished = false;
        this.elapsedMs = 0;
        this.scoreText = this.add.text(24, 20, 'Hits: 0', { fontSize: '36px', color: '#ffffff' });
        this.timerText = this.add
            .text(width - 24, 20, '15', { fontSize: '36px', color: '#ff4655' })
            .setOrigin(1, 0);

        this.target = this.add.circle(0, 0, 36, 0xff4655).setInteractive({ useHandCursor: true });
        this.target.on('pointerdown', () => {
            if (this.finished) return;
            this.hits += 1;
            this.hitTimes.push(performance.now() - this.targetShownAt);            this.scoreText.setText(`Hits: ${this.hits}`);
            this.moveTarget();
        });

        // A click that lands on nothing counts as a miss.
        this.input.on('pointerdown', (_pointer: Phaser.Input.Pointer, over: unknown[]) => {
            if (this.finished) return;
            if (over.length === 0) this.misses += 1;
        });

        this.moveTarget();
    }

    update(_time: number, delta: number): void {
        if (this.finished) return;
        this.elapsedMs += delta;
        const left = ROUND_MS - this.elapsedMs;
        if (left <= 0) {
            this.endRound();
            return;
        }
        this.timerText.setText(String(Math.ceil(left / 1000)));
    }

    private moveTarget(): void {
        const { width, height } = this.scale;
        this.target.setPosition(
            Phaser.Math.Between(80, width - 80),
            Phaser.Math.Between(110, height - 80),
        );
        this.targetShownAt = performance.now();    }

    private endRound(): void {
        this.finished = true;

        const clicks = this.hits + this.misses;
        const accuracy = clicks === 0 ? 0 : this.hits / clicks;
        const avgHitMs =
            this.hitTimes.length === 0
                ? 0
                : this.hitTimes.reduce((sum, t) => sum + t, 0) / this.hitTimes.length;
        const score = Math.min(100, Math.round((this.hits * accuracy * 100) / HITS_FOR_FULL_SCORE));

        session.add({
            id: 'flick',
            score,
            summary: `Hits ${this.hits}   Misses ${this.misses}   Accuracy ${Math.round(accuracy * 100)}%   Avg ${Math.round(avgHitMs)} ms`,
            details: {
                hits: this.hits,
                misses: this.misses,
                accuracyPct: Math.round(accuracy * 100),
                avgHitMs: Math.round(avgHitMs),
            },
        });

        finishChallenge(this, 'flick');  }
}