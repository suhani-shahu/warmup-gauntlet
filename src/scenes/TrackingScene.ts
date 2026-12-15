import * as Phaser from 'phaser';
import { session } from '../core/session';
import { finishChallenge } from '../core/flow';
const ROUND_MS = 15000;
const TARGET_RADIUS = 55;
const MIN_SPEED = 220;
const MAX_SPEED = 380;
/** Percentage of time on target that gives a score of 100. */
const FULL_SCORE_PCT = 80;

const COLOR_OFF = 0xff4655;
const COLOR_ON = 0x1fd17a;

export class TrackingScene extends Phaser.Scene {
    private elapsedMs = 0;
    private onTargetMs = 0;
    private finished = false;
    private waypoint = new Phaser.Math.Vector2();
    private target!: Phaser.GameObjects.Arc;
    private timerText!: Phaser.GameObjects.Text;
    private onTargetText!: Phaser.GameObjects.Text;

    constructor() {
        super('TrackingScene');
    }

    create(): void {
        const { width, height } = this.scale;
        this.elapsedMs = 0;
        this.onTargetMs = 0;
        this.finished = false;

        this.add
            .text(width / 2, 68, 'Keep your cursor on the target', { fontSize: '30px', color: '#cfd8dc' })
            .setOrigin(0.5, 0);
        this.onTargetText = this.add.text(24, 20, 'On target: 0%', { fontSize: '36px', color: '#ffffff' });
        this.timerText = this.add
            .text(width - 24, 20, '15', { fontSize: '36px', color: '#ff4655' })
            .setOrigin(1, 0);

        this.target = this.add.circle(width / 2, height / 2, TARGET_RADIUS, COLOR_OFF);
        this.pickWaypoint();
    }

    update(_time: number, delta: number): void {
        if (this.finished) return;

        this.elapsedMs += delta;
        if (this.elapsedMs >= ROUND_MS) {
            this.endRound();
            return;
        }

        // Move the target towards the current waypoint; speed grows during the round.
        const progress = this.elapsedMs / ROUND_MS;
        const speed = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * progress;
        const step = (speed * delta) / 1000;
        const dist = Phaser.Math.Distance.Between(
            this.target.x,
            this.target.y,
            this.waypoint.x,
            this.waypoint.y,
        );
        if (dist <= step) {
            this.target.setPosition(this.waypoint.x, this.waypoint.y);
            this.pickWaypoint();
        } else {
            this.target.x += ((this.waypoint.x - this.target.x) / dist) * step;
            this.target.y += ((this.waypoint.y - this.target.y) / dist) * step;
        }

        // Is the cursor on the target right now?
        const pointer = this.input.activePointer;
        const inside =
            Phaser.Math.Distance.Between(pointer.x, pointer.y, this.target.x, this.target.y) <=
            TARGET_RADIUS;
        if (inside) this.onTargetMs += delta;
        this.target.setFillStyle(inside ? COLOR_ON : COLOR_OFF);

        this.onTargetText.setText(`On target: ${Math.round((this.onTargetMs / this.elapsedMs) * 100)}%`);
        this.timerText.setText(String(Math.ceil((ROUND_MS - this.elapsedMs) / 1000)));
    }

    private pickWaypoint(): void {
        const { width, height } = this.scale;
        this.waypoint.set(
            Phaser.Math.Between(100, width - 100),
            Phaser.Math.Between(170, height - 100),
        );
    }

    private endRound(): void {
        this.finished = true;

        const pct = (this.onTargetMs / ROUND_MS) * 100;
        const score = Math.min(100, Math.round((pct * 100) / FULL_SCORE_PCT));

        session.add({
            id: 'tracking',
            score,
            summary: `On target ${Math.round(pct)}%   Time on target ${(this.onTargetMs / 1000).toFixed(1)} s`,
            details: { onTargetPct: Math.round(pct), onTargetMs: Math.round(this.onTargetMs) },
        });

        finishChallenge(this, 'tracking');   }
}