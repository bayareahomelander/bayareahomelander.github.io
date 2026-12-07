// The words and the script of the Onyx page's animation: how draft-then-verify produces one
// JSON answer. It is an illustration, scripted to show the mechanism, not recorded from a run;
// the page says so under it.
//
// In a caption, text between backticks is a token and is drawn as code, spaces kept.

/** The end of the output, drawn as a small "end" mark. */
export const END = '<end>'

export type Round = {
  /** What the draft proposes: up to three tokens. */
  draft: string[]
  /** How many of them the target keeps, from the start. It writes the next token itself, unless it kept the end. */
  keep: number
  caption: string
}

export const animation = {
  title: 'Draft, then verify',
  intro:
    'A large model writes one token per forward pass. In Onyx, a small draft model guesses up to three tokens ahead, and the target checks every guess in one pass: it keeps the ones it agrees with and adds one of its own. The target still decides every token, so greedy output can’t change, only the number of passes. Requests with a positive temperature run on the target alone.',

  prompt: 'Extract the person as JSON: “Ada Lovelace, born 1815, mathematics.”',
  schema: '{ name: string, born: integer, field: string }',

  // The answer, in illustrative tokens. Both runs write exactly this.
  output: ['{"', 'name', '":', ' "', 'Ada', ' Lov', 'elace', '",', ' "', 'born', '":', ' 18', '15', ',', ' "', 'field', '":', ' "', 'mathematics', '"}'],

  lanes: { onyx: 'Onyx', alone: 'Qwen3-8B alone' },
  toggle: 'Draft follows the grammar',

  start: 'Both runs get the same prompt and the same schema.',
  first: 'Pass 1. The target reads the prompt and writes the first token, `{"`.',

  scenarios: {
    // The draft follows the grammar too, as in Onyx.
    aware: {
      rounds: [
        { draft: ['name', '":', ' "'], keep: 3, caption: 'Pass 2. The draft guesses three tokens. The target checks all three in one pass, keeps them and adds `Ada`.' },
        { draft: [' Lov', 'elace', '",'], keep: 3, caption: 'Pass 3. Three more guesses, all kept, and the target adds ` "`.' },
        { draft: ['born', '":', ' 19'], keep: 2, caption: 'Pass 4. A digit is legal here, since born is an integer, but the target rejects ` 19` and writes ` 18`.' },
        { draft: ['15', ',', ' "'], keep: 3, caption: 'Pass 5. All three kept, and the target adds `field`.' },
        { draft: ['":', ' "', 'math'], keep: 2, caption: 'Pass 6. The target rejects `math`: it writes the whole word, `mathematics`, as one token.' },
        { draft: ['"}', END], keep: 2, caption: 'Pass 7. After the closing brace the grammar allows only the end, and the target agrees. Onyx is done.' },
      ] satisfies Round[],
      done: 'The target alone needs 21 passes for the same 20 tokens. Onyx needed 7, and the two outputs are identical, token for token.',
    },
    // The counterfactual: a draft that ignores the grammar. Only the target is held to it.
    plain: {
      rounds: [
        { draft: ['name', '":', " '"], keep: 2, caption: 'Pass 2. This draft ignores the grammar and guesses ` \'`. JSON has no single quotes, so the target rejects it and writes ` "`.' },
        { draft: ['Ada', ' Lov', 'elace'], keep: 3, caption: 'Pass 3. All three kept, and the target adds `",`.' },
        { draft: [' "', 'birth', '":'], keep: 1, caption: 'Pass 4. The schema has no key `birth`. The target rejects it, drops the guess after it and writes `born`.' },
        { draft: ['":', ' "', ' 18'], keep: 1, caption: 'Pass 5. The schema says born is an integer, so a quote is illegal here. The target writes ` 18`.' },
        { draft: ['15', ',', ' "'], keep: 3, caption: 'Pass 6. All three kept, and the target adds `field`.' },
        { draft: ['":', ' "', 'math'], keep: 2, caption: 'Pass 7. The target rejects `math`: it writes the whole word, `mathematics`, as one token.' },
        { draft: ['"}', END], keep: 2, caption: 'Pass 8. The draft guesses the closing brace and the end, and the target agrees. Onyx is done.' },
      ] satisfies Round[],
      done: 'The target alone needs 21 passes for the same 20 tokens. Onyx needed 8, one more than with a draft that follows the grammar. The outputs are still identical.',
    },
  },

  controls: { label: 'Animation', back: 'Previous step', play: 'Play', pause: 'Pause', replay: 'Play again', next: 'Next step' },

  note: 'An illustration: the tokens, guesses and passes are scripted to show the mechanism, not recorded from a run. Fewer passes don’t turn one for one into speed, because the draft takes time too and a pass that checks several tokens costs more than a one-token step.',
}
