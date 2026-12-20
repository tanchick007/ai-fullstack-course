import { config } from '../config.mjs';

export const dogApiClient = {
    url: config.dogApiUrl,
    timeoutMs: 5000,

    async getRandomImageUrl() {
        const response = await fetch(`${this.url}/breeds/image/random`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });
        const data = await response.json();

        if (!response.ok || data?.status !== 'success' || !this.isHttpsUrl(data.message)) {
            throw new Error(`Unexpected Dog CEO response, HTTP ${response.status}: ${data?.status}`);
        }

        return data.message;
    },

    isHttpsUrl(value) {
        try {
            return new URL(value).protocol === 'https:';
        } catch {
            return false;
        }
    },
};
