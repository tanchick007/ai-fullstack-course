import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { adviceApiClient } from '../adapters/advice-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { advicePresenter } from '../presentation/advice-presenter.mjs';

export const adviceUseCase = {
    wordPattern: /^[a-z]+$/i,

    async execute(update, input) {
        const text = await this.decideReply(input);
        await telegramApiClient.sendMessage(update.message.chat.id, text);
    },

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

    async findAdvice(word) {
        const slips = await adviceApiClient.search(word.toLowerCase());
        return slips ? this.pickRandom(slips).advice : null;
    },

    pickRandom(items) {
        return items[Math.floor(Math.random() * items.length)];
    },
};
