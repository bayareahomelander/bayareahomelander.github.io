// The Writing page's words, and the one list of articles the home page picks from too.
// Drafted from Paco's Medium roadmaps; only articles they mark Published are here. Titles and
// links are as published on Medium (checked 2026-12-06, and on 2026-12-14 for Course 2's Article 2);
// nine of the titles differ from the roadmaps'.

export type Article = {
  /** Its number within its course. */
  number: number
  title: string
  /** One sentence, drafted from the roadmap's summary. */
  summary: string
  href: string
  /** A small picture of one step of the article (src/pages/writing-figures.tsx), and what it shows, for screen readers. All are still but `temperature`, which has a slider. */
  figure?: { kind: FigureKind; label: string }
}

export type FigureKind =
  | 'pipeline'
  | 'tokens'
  | 'vectors'
  | 'waves'
  | 'attention'
  | 'query'
  | 'heads'
  | 'feedforward'
  | 'probabilities'
  | 'temperature'
  | 'position-off'
  | 'loss'
  | 'gradient'

export type Course = {
  number: number
  name: string
  /** What the course explains, from the roadmap's mission. */
  mission: string
  complete: boolean
  articles: Article[]
}

export const series = {
  intro: 'A course-like series on Medium about the machinery under LLMs, opening one black box at a time.',
  about:
    'The series follows one prompt, “The cat sat on the”, through a toy model small enough to check by hand. Most articles include NumPy code you can run.',
  more: 'Read on Medium',
}

export const courses: Course[] = [
  {
    number: 1,
    name: 'From Text to Next Token',
    mission: 'What happens between typing a prompt and an LLM producing its next token.',
    complete: true,
    articles: [
      {
        number: 1,
        title: 'What Happens When You Prompt an LLM?',
        summary: 'A map of the whole system: one prompt traced from text to token IDs, vectors, layers and probabilities, to a single sampled token.',
        href: 'https://medium.com/@pacosun/what-actually-happens-when-you-send-a-prompt-to-an-llm-86ff65577ba7',
        figure: {
          kind: 'pipeline',
          label: 'The path of one prompt: “The cat sat on the” becomes the token IDs 464, 3797, 3332, 319 and 262, then five vectors of 4,096 numbers, passes through 32 blocks, and comes out as “mat” at 68.4%.',
        },
      },
      {
        number: 2,
        title: 'Your LLM Doesn’t Read Words',
        summary: 'The tokenizer and byte-pair encoding, and why they explain an LLM miscounting the letters in “strawberry”.',
        href: 'https://medium.com/@pacosun/your-llm-doesnt-read-words-c2fdaa803c10',
        figure: {
          kind: 'tokens',
          label: 'GPT-4’s tokenizer splits “strawberry” into the tokens “str”, “aw” and “berry”, and the model receives only their IDs: 496, 675 and 15717. The three r’s are inside two of the tokens.',
        },
      },
      {
        number: 3,
        title: 'How Does an Integer Become Meaning?',
        summary: 'Embeddings: how a token ID becomes a vector, how cosine similarity compares two of them, and what the table costs in memory.',
        href: 'https://medium.com/@pacosun/how-does-an-integer-become-meaning-cb5763c9936e',
        figure: {
          kind: 'vectors',
          label: 'Three embedding vectors drawn as arrows: “king” and “queen” point almost the same way, with a cosine similarity of 0.99, while “fridge” points nearly at right angles to “king”, at −0.11.',
        },
      },
      {
        number: 4,
        title: 'A Transformer Needs to Know Where Words Are',
        summary: 'Positional encoding: why attention can’t see word order on its own, sinusoidal encoding worked by hand, and RoPE.',
        href: 'https://medium.com/@pacosun/a-transformer-needs-to-know-where-words-are-87474ce7447c',
        figure: {
          kind: 'waves',
          label: 'Two dimensions of the sinusoidal position code across positions 0 to 4: a fast wave that takes a different value at each position (0, 0.84, 0.91, 0.14, −0.76), and a slow one that barely moves (0 to 0.009).',
        },
      },
      {
        number: 5,
        title: 'What Is Attention Calculating?',
        summary: 'One head of causal self-attention, step by step: dot products, scaling, the causal mask, softmax and the weighted sum of values.',
        href: 'https://medium.com/@pacosun/what-is-attention-calculating-09760ac9509a',
        figure: {
          kind: 'attention',
          label: 'The attention weights for “The cat sat on the”, five rows by five columns: each token weighs only itself and the tokens before it, so the upper triangle is empty. The final “the” gives 0.43, 0.21, 0.21, 0.05 and 0.10.',
        },
      },
      {
        number: 6,
        title: 'Where Do Queries, Keys, and Values Come From?',
        summary: 'The learned projections that turn each token’s state into a query, a key and a value, worked by hand.',
        href: 'https://medium.com/@pacosun/where-do-queries-keys-and-values-come-from-9a28771308e5',
        figure: {
          kind: 'query',
          label: 'The final token’s state, [1, 0, −1], multiplied by the query matrix W_Q, [[1, 0], [0, 1], [1, −1]], gives its query, [0, 1].',
        },
      },
      {
        number: 7,
        title: 'Why Are There Multiple Attention Heads?',
        summary: 'Multi-head attention: two heads side by side, concatenated and projected back, then counted at full model scale.',
        href: 'https://medium.com/@pacosun/why-are-there-multiple-attention-heads-dfc8e03cfeb0',
        figure: {
          kind: 'heads',
          label: 'Two attention heads, each five rows by two columns, joined side by side into five by four, then projected by W_O back to five by three.',
        },
      },
      {
        number: 8,
        title: 'What Happens After Attention?',
        summary: 'The rest of the block: residual additions, LayerNorm and the feed-forward network, computed through to the block’s output.',
        href: 'https://medium.com/@pacosun/what-happens-after-attention-087b733be468',
        figure: {
          kind: 'feedforward',
          label: 'The feed-forward step for one position: three numbers widened to four, ReLU turns the negative one into zero, and the result is narrowed back to three.',
        },
      },
      {
        number: 9,
        title: 'How Does the Model Turn Its Final State Into Words?',
        summary: 'The output head: from the final hidden state to logits, and softmax to a probability for every token.',
        href: 'https://medium.com/@pacosun/how-does-the-model-turn-its-final-state-into-words-e1f06dba1417',
        figure: {
          kind: 'probabilities',
          label: 'Next-token probabilities over a four-token vocabulary: “mat” 71%, “rug” 26%, “cat” 2% and “.” 2%.',
        },
      },
      {
        number: 10,
        title: 'Why Can the Same Prompt Produce Different Answers?',
        summary: 'Decoding: greedy choice, sampling, temperature, top-k and top-p, all worked on the same small distribution.',
        href: 'https://medium.com/@pacosun/why-can-the-same-prompt-produce-different-answers-3d35af5d63f4',
        figure: {
          kind: 'temperature',
          // The one figure that moves: a slider under it sets the temperature. The page adds the probabilities at that temperature.
          label: 'The four tokens’ probabilities at the temperature the slider below sets.',
        },
      },
      {
        number: 11,
        title: 'Trace One Token Through an Entire Transformer',
        summary: 'The capstone: the whole toy model as one NumPy program, and what changes when parts of it are switched off.',
        href: 'https://medium.com/@pacosun/trace-one-token-through-an-entire-transformer-165ff42c76e1',
        figure: {
          kind: 'position-off',
          label: 'Switching off position changes the favorite: with position, “mat” 71% and “rug” 26%; without it, “rug” 67% and “mat” 26%.',
        },
      },
    ],
  },
  {
    number: 2,
    name: 'How an LLM Learns',
    mission: 'How a model’s weights get their values: scoring a prediction, turning the score into a direction for every weight, and repeating that over enormous amounts of text.',
    complete: false,
    articles: [
      {
        number: 1,
        title: 'How Does a Model Know It Was Wrong?',
        summary: 'Cross-entropy loss, by hand: grading Course 1’s hand-set model on its own sentence, and why the loss can move when accuracy doesn’t.',
        href: 'https://medium.com/@pacosun/how-does-a-model-know-it-was-wrong-cb105892c9e8',
        figure: {
          kind: 'loss',
          label: 'Cross-entropy loss as −ln p: the token that came next, “mat”, at probability 0.706 costs 0.35, while “rug” at 0.257 would have cost 1.36.',
        },
      },
      {
        number: 2,
        title: 'To Predict “Cat”, This Weight Needs to Go Down',
        // Non-breaking spaces keep "p − y" on one line.
        summary: 'The gradient, by nudging weights: why raising a weight on “cat” makes “cat” less likely, the p − y shortcut at the logits, and why stepping against the gradient goes downhill.',
        href: 'https://medium.com/@pacosun/to-predict-cat-this-weight-needs-to-go-down-ee04597ad926',
        figure: {
          kind: 'gradient',
          label: 'The gradient of the loss for W_U, one slope per weight, in three rows and four columns for “mat”, “rug”, “cat” and “.”. The largest, 0.69, is in row 2 of the “cat” column: raising that weight raises the loss, so it needs to go down.',
        },
      },
    ],
  },
]

/** One article, by course and number. */
export function article(course: number, number: number): Article & { course: Course } {
  const found = courses.find((c) => c.number === course)
  const a = found?.articles.find((x) => x.number === number)
  if (!found || !a) throw new Error(`No article ${number} in course ${course}`)
  return { ...a, course: found }
}

/** "11 articles, complete" or "1 article so far". */
export function progress(course: Course) {
  const n = course.articles.length
  const count = `${n} ${n === 1 ? 'article' : 'articles'}`
  return course.complete ? `${count}, complete` : `${count} so far`
}
