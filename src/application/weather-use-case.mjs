import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { weatherApiClient } from '../adapters/weather-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { weatherPresenter } from '../presentation/weather-presenter.mjs';

export const weatherUseCase = {
    // `city` is the whole text after the command (it may contain several words).
    async execute(update, city) {
        const text = await this.decideReply(city.trim());
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

    // Picks the reply for the scenario; the wording comes from weatherPresenter.
    async decideReply(city) {
        if (!city) return weatherPresenter.missingCity();

        let data;
        try {
            data = await weatherApiClient.getCurrentWeather(city);
        } catch (err) {
            console.error('Failed to get weather:', err.message);
            return weatherPresenter.unavailable();
        }

        if (!data) return weatherPresenter.cityNotFound(city);

        return weatherPresenter.success(data);
    },
};
