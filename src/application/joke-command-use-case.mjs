import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { jokeApiClient } from '../adapters/joke-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { jokeCommandPresenter } from '../presentation/joke-command-presenter.mjs';

export const jokeCommandUseCase = {
    categories: ['Any', 'Misc', 'Programming', 'Dark', 'Pun', 'Spooky', 'Christmas'],

    blacklistFlags: ['nsfw', 'religious', 'political', 'racist', 'sexist', 'explicit'],

    // `category` is the text after the command; empty means Any.
    async execute(update, category) {
        const text = await this.decideReply(category);
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

    // Picks the reply for the scenario; the wording comes from jokeCommandPresenter.
    async decideReply(requestedCategory) {
        const requested = requestedCategory.trim() || 'Any';
        const category = this.categories.find((c) => c.toLowerCase() === requested.toLowerCase());

        if (!category) return jokeCommandPresenter.unknownCategory(requested, this.categories);

        let joke;
        try {
            joke = await jokeApiClient.getJoke(category, this.blacklistFlags);
        } catch (err) {
            console.error('Failed to get joke:', err);
            return jokeCommandPresenter.unavailable();
        }

        if (!joke) return jokeCommandPresenter.noJoke(category);

        return jokeCommandPresenter.joke(joke);
    },
};
