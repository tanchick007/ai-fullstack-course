import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { jokeApiClient } from '../adapters/joke-api-client.mjs';

export const jokeCommandUseCase = {
    categories: ['Any', 'Misc', 'Programming', 'Dark', 'Pun', 'Spooky', 'Christmas'],

    blacklistFlags: ['nsfw', 'religious', 'political', 'racist', 'sexist', 'explicit'],

    async execute(update, args) {
        const chatId = update.message.chat.id;
        const text = await this.buildReply(args);
        await telegramApiClient.sendMessage(chatId, text);
    },

    async buildReply(args) {
        const requested = args.trim() || 'Any';
        const category = this.categories.find((c) => c.toLowerCase() === requested.toLowerCase());

        if (!category) {
            return `🤷 I do not know the category "${requested}".\n${this.categoriesText()}`;
        }

        let joke;
        try {
            joke = await jokeApiClient.getJoke(category, this.blacklistFlags);
        } catch (err) {
            console.error('Failed to get joke:', err);
            return '⚠️ The joke service is unavailable right now. Please try again later.';
        }

        if (!joke) return `😶 I could not find a joke in the category "${category}". Try another one.`;

        return this.formatJoke(joke);
    },

    // `joke` is JokeAPI's raw joke object.
    formatJoke(joke) {
        const body = joke.type === 'twopart'
            ? `${joke.setup.trim()}\n\n${joke.delivery.trim()}`
            : joke.joke.trim();
        return `😂 ${joke.category}\n\n${body}`;
    },

    categoriesText() {
        return `Categories: ${this.categories.join(', ')}. Example: /joke Programming`;
    },
};
