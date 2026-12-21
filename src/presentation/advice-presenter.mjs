export const advicePresenter = {
    formatHint: [
        'Формат: /advice или /advice <слово на английском>',
        'Например: /advice love',
    ].join('\n'),

    advice(text) {
        return `💡 ${text.trim()}`;
    },

    invalid() {
        return `🤔 Не понял запрос.\n${this.formatHint}`;
    },

    noAdvice(word) {
        return `❌ Не нашёл советов по слову «${word}».\n${this.formatHint}`;
    },

    unavailable() {
        return '⚠️ Сервис советов сейчас недоступен, попробуй позже.';
    },
};
