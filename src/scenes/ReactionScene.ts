import * as Phaser from 'phaser';
import { session } from '../core/session';
import { finishChallenge } from '../core/flow';
const TRIALS = 5;
const MIN_WAIT_MS = 1000;
const MAX_WAIT_MS = 3000;
/** Average reaction time that gives a score of 100. */
const BEST_MS = 180;
/** Average reaction time that gives a score of 0. */
const WORST_MS = 700;
/** Faster than this is not humanly possible, so it counts as anticipating. */
const MIN_HUMAN_MS = 100;
/** Score points lost for each false start. */
const FALSE_START_PENALTY = 10;

const COLOR_WAIT = 0x7a1f2b;
const COLOR_GO = 0x1f9d55;

type Phase = 'waiting' | 'ready' | 'feedback';

export class ReactionScene extends Phaser.Scene {
    private completed = 0;
    private reactionTimes: number[] = [];
    private falseStarts = 0;
    private phase: Phase = 'feedback';
    private goAt = 0;
    private waitEvent?: Phaser.Time.TimerEvent;
    private bg!: Phaser.GameObjects.Rectangle;
    private msg!: Phaser.GameObjects.Text;
    private sub!: Phaser.GameObjects.Text;

    constructor() {
        super('ReactionScene');
    }

    create(): void {
        const { width, height } = this.scale;
        this.completed = 0;
        this.reactionTimes = [];
        this.falseStarts = 0;

        this.bg = this.add.rectangle(width / 2, height / 2, width, height, COLOR_WAIT).setInteractive();
        this.msg = this.add
            .text(width / 2, height / 2 - 20, '', { fontSize: '96px', color: '#ffffff', fontStyle: 'bold' })
            .setOrigin(0.5);
        this.sub = this.add
            .text(width / 2, height / 2 + 80, '', { fontSize: '32px', color: '#ffffff' })
            .setOrigin(0.5);

        this.bg.on('pointerdown', () => this.onClick());
        this.startTrial();
    }

    private startTrial(): void {
        this.phase = 'waiting';
        this.bg.setFillStyle(COLOR_WAIT);
        this.msg.setText('WAIT...');
        this.sub.setText(`Reaction  ${this.completed + 1}/${TRIALS}  -  click when the screen turns green`);

        const delay = Phaser.Math.Between(MIN_WAIT_MS, MAX_WAIT_MS);
        this.waitEvent = this.time.delayedCall(delay, () => {
            this.phase = 'ready';
            this.bg.setFillStyle(COLOR_GO);
            this.msg.setText('CLICK!');
            this.goAt = performance.now();
        });
    }

    private onClick(): void {
        if (this.phase === 'waiting') {
            this.waitEvent?.remove(false);
            this.registerFalseStart();
        } else if (this.phase === 'ready') {
            const reaction = Math.round(performance.now() - this.goAt);
            if (reaction < MIN_HUMAN_MS) {
                this.registerFalseStart();
                return;
            }
            this.reactionTimes.push(reaction);
            this.completed += 1;
            this.phase = 'feedback';
            this.msg.setText(`${reaction} ms`);
            this.sub.setText('');
            this.time.delayedCall(900, () => {
                if (this.completed >= TRIALS) this.finish();
                else this.startTrial();
            });
        }
    }

    private registerFalseStart(): void {
        this.falseStarts += 1;
        this.phase = 'feedback';
        this.msg.setText('Too early!');
        this.sub.setText('This round will be repeated');
        this.time.delayedCall(900, () => this.startTrial());
    }

    private finish(): void {
        const avg = this.reactionTimes.reduce((sum, t) => sum + t, 0) / this.reactionTimes.length;
        const best = Math.min(...this.reactionTimes);
        const base = ((WORST_MS - avg) / (WORST_MS - BEST_MS)) * 100;
        const score = Math.max(0, Math.min(100, Math.round(base - this.falseStarts * FALSE_START_PENALTY)));

        session.add({
            id: 'reaction',
            score,
            summary: `Avg ${Math.round(avg)} ms   Best ${best} ms   False starts ${this.falseStarts}`,
            details: { avgMs: Math.round(avg), bestMs: best, falseStarts: this.falseStarts },
        });

        finishChallenge(this, 'reaction');   }
}