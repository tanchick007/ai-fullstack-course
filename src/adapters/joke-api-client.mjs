import { config } from '../config.mjs';

export const jokeApiClient = {
    // Base address without a trailing slash, from JOKE_API_URL.
    url: config.jokeApiUrl,
    timeoutMs: 5000,

    // JokeAPI error code for "No matching joke found": an unknown category or no safe jokes in it (HTTP 400).
    noMatchingJokeCode: 106,

    // Returns the raw joke object (type single: joke; twopart: setup, delivery), null if no joke matches.
    // Throws on any other error, a non-JSON body and a response without the expected fields.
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
