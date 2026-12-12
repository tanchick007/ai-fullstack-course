export const frankfurterApiClient = {
    url: 'https://api.frankfurter.dev/v1',
    timeoutMs: 5000,

    async convert(amount, from, to) {
        const params = new URLSearchParams({ amount: String(amount), from, to });
        const response = await fetch(`${this.url}/latest?${params}`, { signal: AbortSignal.timeout(this.timeoutMs) });
        const data = await response.json();

        if (response.ok) return data;
        if (response.status === 404) return null;

        throw new Error(`Frankfurter error ${response.status}: ${data?.message}`);
    },
};
