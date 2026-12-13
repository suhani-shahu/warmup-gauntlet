import * as Phaser from 'phaser';
import { session } from '../core/session';

export class ResultsScene extends Phaser.Scene {
    constructor() {
        super('ResultsScene');
    }

    create(): void {
        const { width, height } = this.scale;

        this.add
            .text(width / 2, 70, 'RESULTS', { fontSize: '60px', color: '#ffffff', fontStyle: 'bold' })
            .setOrigin(0.5);

        let y = 150;
        for (const r of session.results) {
            this.add
                .text(width / 2, y, `${r.id.toUpperCase()}  -  Score ${r.score}/100`, {
                    fontSize: '38px',
                    color: '#ff4655',
                })
                .setOrigin(0.5);
            this.add
                .text(width / 2, y + 48, r.summary, { fontSize: '26px', color: '#cfd8dc' })
                .setOrigin(0.5);
            y += 100;
        }

        this.add
            .text(width / 2, height - 40, 'Click to play again', { fontSize: '30px', color: '#ffffff' })
            .setOrigin(0.5);

        this.time.delayedCall(500, () => {
            this.input.once('pointerdown', () => this.scene.start('MenuScene'));
        });
    }
}