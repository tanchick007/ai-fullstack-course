// Reply strings for /weather. Data in, string out: no decisions, no sending.
export const weatherPresenter = {
    formatHint: [
        'Формат: /weather <город>',
        'Например: /weather Минск',
    ].join('\n'),

    // `location` and `current` are raw WeatherAPI current.json fields.
    success({ location, current }) {
        return [
            `🌤 ${location.name}, ${location.country} (${location.localtime})`,
            `${current.condition.text}, ${current.temp_c}°C (ощущается как ${current.feelslike_c}°C)`,
            `Ветер ${current.wind_kph} км/ч, влажность ${current.humidity}%`,
        ].join('\n');
    },

    missingCity() {
        return `🤔 Не указан город.\n${this.formatHint}`;
    },

    cityNotFound(city) {
        return `❌ Не нашёл город «${city}».\n${this.formatHint}`;
    },

    unavailable() {
        return '⚠️ Сервис погоды сейчас недоступен, попробуй позже.';
    },
};
