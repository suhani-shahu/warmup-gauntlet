import './style.css';
import * as Phaser from 'phaser';

class FlickScene extends Phaser.Scene {
    private score = 0;
    private scoreText!: Phaser.GameObjects.Text;
    private target!: Phaser.GameObjects.Arc;

    constructor() {
        super('FlickScene');
    }

    create(): void {
        this.scoreText = this.add.text(16, 16, 'Score: 0', { fontSize: '28px', color: '#ffffff' });
        this.target = this.add.circle(0, 0, 30, 0xff4655).setInteractive({ useHandCursor: true });
        this.target.on('pointerdown', () => {
            this.score += 1;
            this.scoreText.setText(`Score: ${this.score}`);
            this.moveTarget();
        });
        this.moveTarget();
    }

    private moveTarget(): void {
        const x = Phaser.Math.Between(60, 740);
        const y = Phaser.Math.Between(80, 540);
        this.target.setPosition(x, y);
    }
}

new Phaser.Game({
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: '#0f1923',
    parent: 'app',
    scene: [FlickScene],
});