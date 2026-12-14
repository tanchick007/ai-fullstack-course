import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { defaultReplyPresenter } from '../presentation/default-reply-presenter.mjs';

export const defaultReplyUseCase = {
    async execute(update) {
        await telegramApiClient.sendMessage(update.message.chat.id, defaultReplyPresenter.commandList());
    },
};
