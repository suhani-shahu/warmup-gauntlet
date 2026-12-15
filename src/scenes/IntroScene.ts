import * as Phaser from 'phaser';
import { FLOW } from '../core/flow';

const STEP_MS = 800;

export class IntroScene extends Phaser.Scene {
    private index = 0;

    constructor() {
        super('IntroScene');
    }

    init(data: { index: number }): void {
        this.index = data.index;
    }

    create(): void {
        const { width, height } = this.scale;
        const info = FLOW[this.index];

        this.add
            .text(width / 2, height / 2 - 170, `CHALLENGE ${this.index + 1} / ${FLOW.length}`, {
                fontSize: '30px',
                color: '#cfd8dc',
            })
            .setOrigin(0.5);
        this.add
            .text(width / 2, height / 2 - 90, info.title, {
                fontSize: '88px',
                color: '#ff4655',
                fontStyle: 'bold',
            })
            .setOrigin(0.5);
        this.add
            .text(width / 2, height / 2 + 10, info.instruction, { fontSize: '36px', color: '#ffffff' })
            .setOrigin(0.5);

        const countdown = this.add
            .text(width / 2, height / 2 + 150, '3', { fontSize: '110px', color: '#ffffff', fontStyle: 'bold' })
            .setOrigin(0.5);

        this.time.delayedCall(STEP_MS, () => countdown.setText('2'));
        this.time.delayedCall(STEP_MS * 2, () => countdown.setText('1'));
        this.time.delayedCall(STEP_MS * 3, () => this.scene.start(info.scene));
    }
}