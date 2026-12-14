export const frankfurterApiClient = {
    url: 'https://api.frankfurter.dev/v2',
    timeoutMs: 5000,

    // Raw { date, base, quote, rate }; null if Frankfurter does not know a currency (HTTP 422).
    async getRate(from, to) {
        const path = `${encodeURIComponent(from)}/${encodeURIComponent(to)}`;
        const response = await fetch(`${this.url}/rate/${path}`, { signal: AbortSignal.timeout(this.timeoutMs) });
        // A proxy in front of the API may answer with HTML (e.g. a 502 page): keep the status for the error.
        const data = await response.json().catch(() => null);

        if (response.ok && data) return data;
        if (response.status === 422) return null;

        throw new Error(`Frankfurter error ${response.status}: ${data?.message ?? 'non-JSON response'}`);
    },
};
