// Reply strings for /start. Data in, string out: no decisions, no sending.
export const startGreetingPresenter = {
    greeting(firstName) {
        return [
            `👋 Привет${firstName ? `, ${firstName}` : ''}! Я умею конвертировать валюты, показывать погоду, шутить и присылать фото собак.`,
            'Попробуй, например:',
            '/convert 100 USD EUR',
            '/weather Минск',
            '/joke programming',
            '/dog',
        ].join('\n');
    },
};
