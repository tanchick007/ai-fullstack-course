export const jokeApiClient = {
    url: 'https://v2.jokeapi.dev',
    timeoutMs: 5000,

    // JokeAPI error code for "No matching joke found".
    noMatchingJokeCode: 106,

    async getJoke(category, blacklistFlags = []) {
        const params = new URLSearchParams();
        if (blacklistFlags.length) params.set('blacklistFlags', blacklistFlags.join(','));

        const response = await fetch(`${this.url}/joke/${encodeURIComponent(category)}?${params}`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });
        const data = await response.json();

        if (!data.error) return data;
        if (data.code === this.noMatchingJokeCode) return null;

        throw new Error(`JokeAPI error ${response.status}: ${data.code} ${data.message}`);
    },
};
