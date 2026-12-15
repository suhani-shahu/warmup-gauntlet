import * as Phaser from 'phaser';
import { session } from '../core/session';
import { finishChallenge } from '../core/flow';

const ROUND_MS = 20000;
const SPAWN_MS = 800;
const LIFETIME_MS = 1100;
const ENEMY_CHANCE = 0.6;
/** Half the width of a character picture (the pictures are 96 px wide). */
const SIZE = 48;
/** Minimum distance between the centres of two targets on screen, so they never overlap. */
const MIN_GAP = SIZE * 3;

interface Item {
    shape: Phaser.GameObjects.Image;
    enemy: boolean;
    resolved: boolean;
}

export class DecisionScene extends Phaser.Scene {
    private elapsedMs = 0;
    private finished = false;
    private enemiesHit = 0;
    private enemiesMissed = 0;
    private friendlyHits = 0;
    private alliesSpared = 0;
    private items: Item[] = [];
    private timerText!: Phaser.GameObjects.Text;
    private statsText!: Phaser.GameObjects.Text;

    constructor() {
        super('DecisionScene');
    }

    create(): void {
        const { width } = this.scale;
        this.elapsedMs = 0;
        this.finished = false;
        this.enemiesHit = 0;
        this.enemiesMissed = 0;
        this.friendlyHits = 0;
        this.alliesSpared = 0;
        this.items = [];

        this.add
            .text(width / 2, 68, 'Shoot the red Glitchlings. Spare the blue Pixel Pals!', {
                fontSize: '30px',
                color: '#cfd8dc',
            })
            .setOrigin(0.5, 0);
        this.statsText = this.add.text(24, 20, '', { fontSize: '30px', color: '#ffffff' });
        this.timerText = this.add
            .text(width - 24, 20, '20', { fontSize: '36px', color: '#ff4655' })
            .setOrigin(1, 0);
        this.refreshStats();

        this.time.addEvent({ delay: SPAWN_MS, loop: true, callback: () => this.spawn() });
        this.spawn();
    }

    update(_time: number, delta: number): void {
        if (this.finished) return;
        this.elapsedMs += delta;
        if (this.elapsedMs >= ROUND_MS) {
            this.endRound();
            return;
        }
        this.timerText.setText(String(Math.ceil((ROUND_MS - this.elapsedMs) / 1000)));
    }

    private spawn(): void {
        if (this.finished) return;
        const { x, y } = this.pickPosition();
        const enemy = Phaser.Math.FloatBetween(0, 1) < ENEMY_CHANCE;

        const shape = this.add
            .image(x, y, enemy ? 'enemy' : 'ally')
            .setInteractive({ useHandCursor: true });
        // Small pop-in so new characters catch the eye.
        this.tweens.add({ targets: shape, scale: { from: 0.3, to: 1 }, duration: 140, ease: 'Back.Out' });

        const item: Item = { shape, enemy, resolved: false };
        this.items.push(item);
        shape.on('pointerdown', () => this.resolve(item, true));
        this.time.delayedCall(LIFETIME_MS, () => this.resolve(item, false));
    }

    /** Picks a random spot that is not too close to any target already on screen. */
    private pickPosition(): { x: number; y: number } {
        const { width, height } = this.scale;
        let x = 0;
        let y = 0;
        for (let attempt = 0; attempt < 30; attempt++) {
            x = Phaser.Math.Between(100, width - 100);
            y = Phaser.Math.Between(150, height - 100);
            const clear = this.items.every(
                (other) => Phaser.Math.Distance.Between(x, y, other.shape.x, other.shape.y) > MIN_GAP,
            );
            if (clear) break;
        }
        return { x, y };
    }

    private resolve(item: Item, clicked: boolean): void {
        if (item.resolved || this.finished) return;
        item.resolved = true;
        this.items = this.items.filter((other) => other !== item);
        item.shape.destroy();

        if (clicked) {
            if (item.enemy) {
                this.enemiesHit += 1;
            } else {
                this.friendlyHits += 1;
                this.cameras.main.flash(150, 255, 70, 85);
            }
        } else if (item.enemy) {
            this.enemiesMissed += 1;
        } else {
            this.alliesSpared += 1;
        }
        this.refreshStats();
    }

    private refreshStats(): void {
        const correct = this.enemiesHit + this.alliesSpared;
        this.statsText.setText(`Correct: ${correct}   Friendly fire: ${this.friendlyHits}`);
    }

    private endRound(): void {
        if (this.finished) return;
        this.finished = true;

        // Targets still on screen were never decided, so they do not count.
        const total = this.enemiesHit + this.enemiesMissed + this.friendlyHits + this.alliesSpared;
        const raw = total === 0 ? 0 : (this.enemiesHit + this.alliesSpared - this.friendlyHits) / total;
        const score = Math.max(0, Math.min(100, Math.round(raw * 100)));

        session.add({
            id: 'decision',
            score,
            summary: `Enemies hit ${this.enemiesHit}/${this.enemiesHit + this.enemiesMissed}   Friendly fire ${this.friendlyHits}`,
            details: {
                enemiesHit: this.enemiesHit,
                enemiesMissed: this.enemiesMissed,
                friendlyHits: this.friendlyHits,
                alliesSpared: this.alliesSpared,
            },
        });

        finishChallenge(this, 'decision');
    }
}