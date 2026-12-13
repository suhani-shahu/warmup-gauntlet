import * as Phaser from 'phaser';

const ROUND_MS = 15000;

export class FlickScene extends Phaser.Scene {
    private score = 0;
    private startTime = 0;
    private finished = false;
    private scoreText!: Phaser.GameObjects.Text;
    private timerText!: Phaser.GameObjects.Text;
    private target!: Phaser.GameObjects.Arc;

    constructor() {
        super('FlickScene');
    }

    create(): void {
        const { width } = this.scale;
        this.score = 0;
        this.finished = false;
        this.startTime = this.time.now;

        this.scoreText = this.add.text(24, 20, 'Score: 0', { fontSize: '36px', color: '#ffffff' });
        this.timerText = this.add
            .text(width - 24, 20, '15', { fontSize: '36px', color: '#ff4655' })
            .setOrigin(1, 0);

        this.target = this.add.circle(0, 0, 36, 0xff4655).setInteractive({ useHandCursor: true });
        this.target.on('pointerdown', () => {
            if (this.finished) return;
            this.score += 1;
            this.scoreText.setText(`Score: ${this.score}`);
            this.moveTarget();
        });
        this.moveTarget();
    }

    update(): void {
        if (this.finished) return;
        const left = ROUND_MS - (this.time.now - this.startTime);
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
    }

    private endRound(): void {
        this.finished = true;
        this.target.destroy();
        const { width, height } = this.scale;

        this.add
            .text(width / 2, height / 2 - 40, `Time's up! Score: ${this.score}`, {
                fontSize: '64px',
                color: '#ffffff',
            })
            .setOrigin(0.5);
        this.add
            .text(width / 2, height / 2 + 40, 'Click to go back to menu', {
                fontSize: '30px',
                color: '#ff4655',
            })
            .setOrigin(0.5);

        this.time.delayedCall(400, () => {
            this.input.once('pointerdown', () => this.scene.start('MenuScene'));
        });
    }
}