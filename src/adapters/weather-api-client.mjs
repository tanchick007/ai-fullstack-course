import { WEATHER_API_KEY } from '../../token.mjs';

export const weatherApiClient = {
    url: 'https://api.weatherapi.com/v1',
    timeoutMs: 5000,

    locationNotFoundCode: 1006,

    async getCurrentWeather(city) {
        const params = new URLSearchParams({ key: WEATHER_API_KEY, q: city });
        const response = await fetch(`${this.url}/current.json?${params}`, { signal: AbortSignal.timeout(this.timeoutMs) });
        const data = await response.json();

        if (response.ok) return data;
        if (data?.error?.code === this.locationNotFoundCode) return null;

        throw new Error(`WeatherAPI error ${response.status}: ${data?.error?.code} ${data?.error?.message}`);
    },
};
