import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { jokeApiClient } from '../adapters/joke-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { jokeCommandPresenter } from '../presentation/joke-command-presenter.mjs';

export const jokeCommandUseCase = {
    anyCategory: 'Any',

    categoryPattern: /^[a-z]+$/i,

    async execute(update, input) {
        const text = await this.decideReply(input);
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

    async decideReply({ category } = {}) {
        if (typeof category !== 'string') return jokeCommandPresenter.invalid();
        if (category && !this.categoryPattern.test(category)) return jokeCommandPresenter.noJokes(category);

        let joke;
        try {
            joke = await jokeApiClient.getJoke(category || this.anyCategory);
        } catch (err) {
            console.error('Failed to get joke:', err.message);
            return jokeCommandPresenter.unavailable();
        }

        if (!joke) return jokeCommandPresenter.noJokes(category);

        return jokeCommandPresenter.joke(joke);
    },
};
