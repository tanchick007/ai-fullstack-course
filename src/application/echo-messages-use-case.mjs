import { telegramApiClient } from '../adapters/telegram-api-client.mjs';

export const echoMessagesUseCase = {
    replyDelayMs: 2000,

    execute(update) {
        const chatId = update.message.chat.id;
        const text = `🐒 Haha, I repeat after you: ${update.message.text}`;

        setTimeout(() => {
            telegramApiClient.sendMessage(chatId, text)
                .catch((err) => console.error('Failed to send message:', err));
        }, this.replyDelayMs);
    },
};
