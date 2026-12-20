// Reply strings for /start. Data in, string out: no decisions, no sending.
export const startGreetingPresenter = {
    greeting(firstName) {
        return [
            `👋 Привет${firstName ? `, ${firstName}` : ''}! Я умею конвертировать валюты, показывать погоду, шутить, присылать фото собак и давать советы.`,
            'Попробуй, например:',
            '/convert 100 USD EUR',
            '/weather Минск',
            '/joke programming',
            '/dog',
            '/advice love',
        ].join('\n');
    },
};
