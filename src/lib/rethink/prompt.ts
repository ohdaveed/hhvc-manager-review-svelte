/**
 * The server's cap on `prompt` for the `content` task. Stated in
 * `src/lib/server/ai/vendor/schemas.js`; `server.test.ts` fails if the two
 * disagree. Was 8,000, inherited from the Railway backend, and raised when a
 * section Rethink carried an index of every page in its prompt.
 */
export const MAX_PROMPT_CHARS = 16_000;
