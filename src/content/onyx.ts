// Everything about Onyx, for its own page and the home page's summary.
// Sources: the Onyx section of Paco's résumé, and Onyx's two public READMEs
// (README.md and onyx_cuda/README.md in github.com/bayareahomelander/Onyx), which report
// the 15 December 2026 run. Time to first token is from onyx_cuda/docs/performance.md,
// since the READMEs give no figure for it. Paco edits.

export const onyx = {
  name: 'Onyx',
  href: '/projects/onyx/',
  kind: 'Grammar-constrained LLM inference engine',
  languages: 'Python, Rust, CUDA, Triton, MLX',
  stack: ['Python', 'Rust', 'PyTorch / CUDA', 'Triton', 'MLX', 'PyO3', 'FastAPI'],
  code: 'https://github.com/bayareahomelander/Onyx',
  demo: 'https://github.com/bayareahomelander/Onyx/blob/main/onyx_cuda/README.md#demo',

  // The home page's paragraph.
  summary:
    'Speculative decoding that knows the grammar. A Rust engine enforces regex and JSON Schema constraints on every token, and greedy output stays identical to the target model alone, token for token. Every timed run is checked against the target-only output, and speed is reported only for correct output.',

  // The home page's three figures.
  stats: [
    { value: '1.97×', label: 'aggregate speedup over the target model alone, on an RTX 2080 Ti' },
    { value: '3.5–4.7×', label: 'on JSON, regex and code' },
    { value: '1.45×', label: 'on Apple Silicon with an 8B target (MLX, 4-bit)' },
  ],

  // The Onyx page.
  lead: 'An LLM inference engine that constrains output to a regex or a JSON Schema as it generates, and speeds generation up with grammar-aware speculative decoding. Greedy output matches the target model running alone, token for token.',

  headline: [
    { value: '1.97×', label: 'faster than Qwen3-8B alone, in aggregate across 48 cases' },
    { value: '0.8 ms', label: 'added by speculation to time-to-first-token across all 48 cases, down from 637 ms' },
    { value: '1.45×', label: 'on Apple Silicon with an 8B target (MLX, 4-bit)' },
  ],
  results: {
    intro: 'On a Linux RTX 2080 Ti, across a fixed 48-case benchmark, every output matched Qwen3-8B running alone, token for token and finish reason included.',
    caption: 'Speedup over Qwen3-8B alone, by workload',
    rows: [
      { workload: 'Code', cases: 6, speedup: '4.72×' },
      { workload: 'JSON Schema output', cases: 4, speedup: '3.87×' },
      { workload: 'Regex-constrained output', cases: 4, speedup: '3.48×' },
      { workload: 'Information extraction', cases: 6, speedup: '2.43×' },
      { workload: 'Original mixed prompts', cases: 9, speedup: '1.96×' },
      { workload: 'Output that changes pattern', cases: 3, speedup: '1.95×' },
      { workload: 'Prose', cases: 8, speedup: '1.47×' },
      { workload: 'Short replies', cases: 8, speedup: '1.15×' },
    ],
    total: { workload: 'All cases', cases: 48, speedup: '1.97×' },
    slower: 'Five cases are still slower than the target alone, all replies of one to three tokens, by at most 20 ms.',
  },

  benchmark: [
    'A fixed corpus of 48 cases across 8 workload categories, with a 16-case held-out split.',
    'Qwen3-8B in FP16 is the target and Qwen2.5-0.5B the draft, proposing up to 23 tokens a round.',
    'Constrained baselines enforce the same regex or schema, so the speedups measure the gain from speculation alone.',
    'Every timed run is checked against the target-only output. The harness aborts on any token or finish-reason mismatch, and on incomplete output, so speed is reported only for correct output.',
  ],

  // The Design section, under the animation (src/content/onyx-animation.ts), which shows
  // draft-then-verify. One line for each of the other parts.
  design: [
    {
      title: 'How far the draft guesses',
      body: 'The draft stops once the product of its top-token probabilities falls below 0.35, or at 23 tokens. Some guesses skip it: when the last five tokens appeared earlier, the tokens that followed them there are proposed, and a token the grammar forces needs no draft step.',
    },
    {
      title: 'Grammar masks on the GPU',
      body: 'A Rust engine, called through PyO3, works out the legal tokens for each grammar state, and both models pick only from those. Its scans are cached by grammar state and reused as GPU masks.',
    },
    {
      title: 'FP16 near-ties, repaired',
      body: 'Checking several tokens in one pass can round differently from one-token decoding. When the two best scores at a position are within FP16 rounding, Onyx recomputes them one token at a time, so output still matches. Those steps replay as CUDA graphs, checked bitwise at startup: 1.97× overall, against 1.68× without them.',
    },
    {
      title: 'The draft as CUDA graphs',
      body: 'Captured as CUDA graphs with fused Triton kernels inside them on Linux, the draft takes 2.5–2.7 ms a token on the RTX 2080 Ti, down from about 8.7–8.9 ms.',
    },
    {
      title: 'Serving',
      body: 'An OpenAI-style chat-completions API on FastAPI, with streaming, on Windows and Linux.',
    },
    {
      title: 'Apple Silicon',
      body: 'A separate package on MLX, with 4-bit Qwen models and the same Rust grammar engine: 1.45× with an 8B target, 0.94× with a 1.5B one. A draft that follows the grammar lifted draft acceptance on a [0-9]{4} grammar from 75% to 100%.',
    },
  ],
}
