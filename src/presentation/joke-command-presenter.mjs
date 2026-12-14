// Reply strings for /joke (in English). Data in, string out: no decisions, no sending.
export const jokeCommandPresenter = {
    // `joke` is JokeAPI's raw joke object.
    joke(joke) {
        const body = joke.type === 'twopart'
            ? `${joke.setup.trim()}\n\n${joke.delivery.trim()}`
            : joke.joke.trim();
        return `😂 ${joke.category}\n\n${body}`;
    },

    unknownCategory(requested, categories) {
        return `🤷 I do not know the category "${requested}".\nCategories: ${categories.join(', ')}. Example: /joke Programming`;
    },

    noJoke(category) {
        return `😶 I could not find a joke in the category "${category}". Try another one.`;
    },

    unavailable() {
        return '⚠️ The joke service is unavailable right now. Please try again later.';
    },
};
