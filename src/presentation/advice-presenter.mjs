// Reply strings for /advice (in Russian; the advice itself as Advice Slip returns it, in English).
// Data in, string out: no decisions, no sending.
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
