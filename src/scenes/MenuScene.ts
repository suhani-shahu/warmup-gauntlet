import * as Phaser from 'phaser';
import { session } from '../core/session';
import { startChallenge } from '../core/flow';
export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create(): void {
        const { width, height } = this.scale;

        this.add
            .text(width / 2, height / 2 - 60, 'WARM-UP GAUNTLET', {
                fontSize: '72px',
                color: '#ffffff',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);

        this.add
            .text(width / 2, height / 2 + 30, 'Click anywhere to start', {
                fontSize: '32px',
                color: '#ff4655',
            })
            .setOrigin(0.5);

        this.input.once('pointerdown', () => {
            session.reset();
            startChallenge(this, 0);
        });
    }
}