import { telegramApiClient } from '../adapters/telegram-api-client.mjs';
// Temporary upward dependency (AGENTS.md, rule 1): to be inverted via an output port.
import { startGreetingPresenter } from '../presentation/start-greeting-presenter.mjs';

export const startGreetingUseCase = {
    async execute(update) {
        const firstName = update.message.from?.first_name?.trim();
        await telegramApiClient.sendMessage(update.message.chat.id, startGreetingPresenter.greeting(firstName));
    },
};
