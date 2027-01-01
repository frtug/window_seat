/** How many bingo calls each ride has. The calls themselves are in src/i18n, in every language. */
export const CALLS = 4;

/** The next turn gives the next call, so two wins in a row on one ride never sound the same. */
export const callFor = (turn: number) => turn % CALLS;
