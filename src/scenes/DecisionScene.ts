import * as Phaser from 'phaser';
import { session } from '../core/session';

const ROUND_MS = 20000;
const SPAWN_MS = 800;
const LIFETIME_MS = 1100;
const ENEMY_CHANCE = 0.6;
const SIZE = 36;

const COLOR_ENEMY = 0xff4655;
const COLOR_ALLY = 0x3ec6e0;

interface Item {
    shape: Phaser.GameObjects.Shape;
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

        this.add
            .text(width / 2, 24, 'Click the RED circles. Never click the BLUE squares.', {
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
        const { width, height } = this.scale;
        const x = Phaser.Math.Between(100, width - 100);
        const y = Phaser.Math.Between(120, height - 100);
        const enemy = Phaser.Math.FloatBetween(0, 1) < ENEMY_CHANCE;

        const shape: Phaser.GameObjects.Shape = enemy
            ? this.add.circle(x, y, SIZE, COLOR_ENEMY)
            : this.add.rectangle(x, y, SIZE * 2, SIZE * 2, COLOR_ALLY);
        shape.setInteractive({ useHandCursor: true });

        const item: Item = { shape, enemy, resolved: false };
        shape.on('pointerdown', () => this.resolve(item, true));
        this.time.delayedCall(LIFETIME_MS, () => this.resolve(item, false));
    }

    private resolve(item: Item, clicked: boolean): void {
        if (item.resolved || this.finished) return;
        item.resolved = true;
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

        this.scene.start('ResultsScene');
    }
}