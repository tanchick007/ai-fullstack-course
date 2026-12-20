import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
import { dogApiClient } from '../adapters/dog-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { dogPresenter } from '../presentation/dog-presenter.mjs';

export const dogUseCase = {
    async execute(update) {
        const chatId = update.message.chat.id;

        let photoUrl;
        try {
            photoUrl = await dogApiClient.getRandomImageUrl();
        } catch (err) {
            console.error('Failed to get dog photo:', err.message);
            await telegramApiClient.sendMessage(chatId, dogPresenter.unavailable());
            return;
        }

        try {
            await telegramApiClient.sendPhoto(chatId, photoUrl);
        } catch (err) {
            console.error('Failed to send dog photo:', err.message);
            await telegramApiClient.sendMessage(chatId, dogPresenter.sendFailed());
        }
    },
};
