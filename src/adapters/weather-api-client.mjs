import { config } from '../config.mjs';

export const weatherApiClient = {
    url: 'https://api.weatherapi.com/v1',
    timeoutMs: 5000,
    lang: 'ru',

    locationNotFoundCode: 1006,

    // Raw current.json data (condition text in Russian); null if the city is not found.
    // The request URL contains the key: never log it.
    async getCurrentWeather(city) {
        const params = new URLSearchParams({ key: config.weatherApiKey, q: city, lang: this.lang });
        const response = await fetch(`${this.url}/current.json?${params}`, { signal: AbortSignal.timeout(this.timeoutMs) });
        // A proxy in front of the API may answer with HTML (e.g. a 502 page): keep the status for the error.
        const data = await response.json().catch(() => null);

        if (response.ok && data) return data;
        if (data?.error?.code === this.locationNotFoundCode) return null;

        const reason = data?.error ? `${data.error.code} ${data.error.message}` : 'non-JSON response';
        throw new Error(`WeatherAPI error ${response.status}: ${reason}`);
    },
};
