import { config } from '../config.mjs';

export const adviceApiClient = {
    url: config.adviceApiUrl,
    timeoutMs: 5000,

    async getRandomSlip() {
        const data = await this.request('/advice');
        if (typeof data.slip?.advice !== 'string') {
            throw new Error('Unexpected Advice Slip response: no slip');
        }
        return data.slip;
    },

    async search(word) {
        const data = await this.request(`/advice/search/${encodeURIComponent(word)}`);
        if (data.message?.type === 'notice') return null;

        if (!Array.isArray(data.slips) || !data.slips.every((slip) => typeof slip?.advice === 'string')) {
            throw new Error('Unexpected Advice Slip response: no slips');
        }
        return data.slips.length ? data.slips : null;
    },

    async request(path) {
        const response = await fetch(`${this.url}${path}`, {
            signal: AbortSignal.timeout(this.timeoutMs),
        });
        if (!response.ok) throw new Error(`Advice Slip HTTP ${response.status}`);

        const data = JSON.parse(await response.text());
        if (data?.message && data.message.type !== 'notice') {
            throw new Error(`Advice Slip ${data.message.type}: ${data.message.text}`);
        }
        return data;
    },
};
