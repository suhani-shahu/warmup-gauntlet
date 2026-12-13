export type ChallengeId = 'flick' | 'reaction' | 'tracking' | 'memory' | 'decision';

export interface ChallengeResult {
    id: ChallengeId;
    /** Final score for this challenge, 0 to 100. */
    score: number;
    /** One line of text shown on the results screen. */
    summary: string;
    /** Raw numbers, kept for later use (skill profile, history). */
    details: Record<string, number>;
}

class Session {
    results: ChallengeResult[] = [];

    reset(): void {
        this.results = [];
    }

    add(result: ChallengeResult): void {
        this.results.push(result);
    }
}

export const session = new Session();