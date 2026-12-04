import { telegramApiClient } from '../adapters/telegramApiClient.mjs';

// APPLICATION LAYER
// The bot's logic: echo a received text message back to its chat.

export const echoMessagesUseCase = {
    replyDelayMs: 2000,

    // `update` is the raw Telegram update object delivered by the webhook.
    execute(update) {
        console.log(JSON.stringify(update, null, 2));

        // Only plain text messages are echoed; edited messages, stickers,
        // chat member changes etc. are ignored.
        if (!update?.message?.text) return;

        const chatId = update.message.chat.id;
        const text = `🐒 Haha, I repeat after you: ${update.message.text}`;

        // Schedule the reply without blocking, so the webhook can answer
        // Telegram with 200 right away.
        setTimeout(() => {
            telegramApiClient.sendMessage(chatId, text)
                .catch((err) => console.error('Failed to send message:', err));
        }, this.replyDelayMs);
    },
};
