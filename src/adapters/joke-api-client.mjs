import { config } from '../config.mjs';

export const jokeApiClient = {
    url: config.jokeApiUrl,
    timeoutMs: 5000,

    noMatchingJokeCode: 106,

    async getJoke(category) {
        const response = await fetch(`${this.url}/joke/${encodeURIComponent(category)}?safe-mode`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });
        const data = await response.json();

        if (data?.error === true) {
            if (data.code === this.noMatchingJokeCode) return null;
            throw new Error(`JokeAPI error ${response.status}: ${data.code} ${data.message}`);
        }

        if (!response.ok || !this.isJoke(data)) {
            throw new Error(`Unexpected JokeAPI response, HTTP ${response.status}`);
        }

        return data;
    },

    isJoke(data) {
        if (data?.type === 'single') return typeof data.joke === 'string';
        if (data?.type === 'twopart') return typeof data.setup === 'string' && typeof data.delivery === 'string';
        return false;
    },
};
