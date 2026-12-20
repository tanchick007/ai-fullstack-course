// Reply strings for /dog. The photo itself is sent without a caption, so only failures need text.
// Data in, string out: no decisions, no sending.
export const dogPresenter = {
    unavailable() {
        return '⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.';
    },

    sendFailed() {
        return '⚠️ Не получилось отправить фото, попробуй ещё раз.';
    },
};
