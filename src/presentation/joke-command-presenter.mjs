// Reply strings for /joke (in Russian; the joke itself as JokeAPI returns it, in English).
// Data in, string out: no decisions, no sending.
export const jokeCommandPresenter = {
    formatHint: [
        'Формат: /joke или /joke <категория>',
        'Например: /joke programming',
    ].join('\n'),

    // `joke` is JokeAPI's raw joke object: single (joke) or twopart (setup, delivery).
    joke(joke) {
        const text = joke.type === 'twopart'
            ? `${joke.setup.trim()}\n\n${joke.delivery.trim()}`
            : joke.joke.trim();
        return `😄 ${text}`;
    },

    invalid() {
        return `🤔 Не понял запрос.\n${this.formatHint}`;
    },

    noJokes(category) {
        return `❌ Не нашёл шуток в категории «${category}».\n${this.formatHint}`;
    },

    unavailable() {
        return '⚠️ Сервис шуток сейчас недоступен, попробуй позже.';
    },
};
