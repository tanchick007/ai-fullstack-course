import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { jokeApiClient } from '../adapters/joke-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { jokeCommandPresenter } from '../presentation/joke-command-presenter.mjs';

export const jokeCommandUseCase = {
    // Used when the user gives no category.
    anyCategory: 'Any',

    // JokeAPI category names are Latin words. Anything else cannot match a category,
    // so it is answered as "no jokes" without asking the service.
    categoryPattern: /^[a-z]+$/i,

    // `input` is { category: string } ('' for none), already parsed by the caller; {} if the format is wrong.
    async execute(update, input) {
        const text = await this.decideReply(input);
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

    // Picks the reply for the scenario; the wording comes from jokeCommandPresenter.
    async decideReply({ category } = {}) {
        if (typeof category !== 'string') return jokeCommandPresenter.invalid();
        if (category && !this.categoryPattern.test(category)) return jokeCommandPresenter.noJokes(category);

        let joke;
        try {
            // Safe mode is always on (in the adapter); case does not matter to JokeAPI.
            joke = await jokeApiClient.getJoke(category || this.anyCategory);
        } catch (err) {
            console.error('Failed to get joke:', err.message);
            return jokeCommandPresenter.unavailable();
        }

        if (!joke) return jokeCommandPresenter.noJokes(category);

        return jokeCommandPresenter.joke(joke);
    },
};
