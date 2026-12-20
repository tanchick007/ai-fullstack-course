import { config } from '../config.mjs';

export const adviceApiClient = {
    // Base address without a trailing slash, from ADVICE_API_URL.
    url: config.adviceApiUrl,
    timeoutMs: 5000,

    // Raw slip { id, advice }. Throws if the response has no slip.
    async getRandomSlip() {
        const data = await this.request('/advice');
        if (typeof data.slip?.advice !== 'string') {
            throw new Error('Unexpected Advice Slip response: no slip');
        }
        return data.slip;
    },

    // Raw slips [{ id, advice, date }] containing the word, null if nothing is found (message type notice).
    async search(word) {
        const data = await this.request(`/advice/search/${encodeURIComponent(word)}`);
        if (data.message?.type === 'notice') return null;

        if (!Array.isArray(data.slips) || !data.slips.every((slip) => typeof slip?.advice === 'string')) {
            throw new Error('Unexpected Advice Slip response: no slips');
        }
        return data.slips.length ? data.slips : null;
    },

    // Parses the body as JSON whatever the Content-Type. Throws on a non-2xx status, a non-JSON body
    // and a message of type warning or error; a notice is returned to the caller.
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
