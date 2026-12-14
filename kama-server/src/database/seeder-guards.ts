/**
 * Guards for destructive data commands.
 *
 * Seeder rollbacks delete reference or core records, so they must never run
 * automatically against production data. The CLI applies the same rule, and
 * this helper protects direct calls through the Umzug runner.
 */
export const assertSeederUndoAllowed = (seederName: string): void => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      `Refusing to undo ${seederName} in production. Restore from a verified backup instead.`,
    );
  }
};
