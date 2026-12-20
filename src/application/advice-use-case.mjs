import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { adviceApiClient } from '../adapters/advice-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { advicePresenter } from '../presentation/advice-presenter.mjs';

export const adviceUseCase = {
    // Advice Slip searches English text only. Anything but Latin letters cannot match
    // (and `..` would change the request path), so it is answered as "no advice" without asking the service.
    wordPattern: /^[a-z]+$/i,

    // `input` is { word: string } ('' for none), already parsed by the caller; {} if the format is wrong.
    async execute(update, input) {
        const text = await this.decideReply(input);
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

    // Picks the reply for the scenario; the wording comes from advicePresenter.
    async decideReply({ word } = {}) {
        if (typeof word !== 'string') return advicePresenter.invalid();
        if (word && !this.wordPattern.test(word)) return advicePresenter.noAdvice(word);

        let advice;
        try {
            advice = word ? await this.findAdvice(word) : (await adviceApiClient.getRandomSlip()).advice;
        } catch (err) {
            console.error('Failed to get advice:', err.message);
            return advicePresenter.unavailable();
        }

        if (!advice) return advicePresenter.noAdvice(word);

        return advicePresenter.advice(advice);
    },

    // One of the slips containing the word, chosen at random (not always the first); null if none.
    async findAdvice(word) {
        const slips = await adviceApiClient.search(word.toLowerCase());
        return slips ? this.pickRandom(slips).advice : null;
    },

    pickRandom(items) {
        return items[Math.floor(Math.random() * items.length)];
    },
};
