import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { weatherApiClient } from '../adapters/weather-api-client.mjs';

export const weatherCommandUseCase = {
    async execute(update, city) {
        const chatId = update.message.chat.id;
        const text = await this.buildReply(city);
        await telegramApiClient.sendMessage(chatId, text);
    },

    async buildReply(city) {
        if (!city) return 'Please name a city, e.g. /weather London';

        let data;
        try {
            data = await weatherApiClient.getCurrentWeather(city);
        } catch (err) {
            console.error('Failed to get weather:', err);
            return '⚠️ The weather service is unavailable right now. Please try again later.';
        }

        if (!data) return `🤷 I could not find a city called "${city}".`;

        return this.formatWeather(data);
    },

    formatWeather({ location, current }) {
        const place = [location.name, location.region, location.country]
            .filter(Boolean)
            .join(', ');

        return [
            `🌍 ${place}`,
            `🕒 Local time: ${location.localtime}`,
            `${current.condition.text}`,
            `🌡 ${current.temp_c}°C (feels like ${current.feelslike_c}°C)`,
            `💧 Humidity: ${current.humidity}%`,
            `💨 Wind: ${current.wind_kph} km/h`,
        ].join('\n');
    },
};
