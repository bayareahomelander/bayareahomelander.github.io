// Everything about Onyx, for its own page and the home page's summary.
// Sources: the Onyx section of Paco's résumé, and Onyx's two public READMEs
// (README.md and onyx_cuda/README.md in github.com/bayareahomelander/Onyx). Paco edits.

export const onyx = {
  name: 'Onyx',
  href: '/projects/onyx/',
  kind: 'Grammar-constrained LLM inference engine',
  languages: 'Python, Rust, CUDA, MLX',
  stack: ['Python', 'Rust', 'PyTorch / CUDA', 'MLX', 'PyO3', 'FastAPI'],
  code: 'https://github.com/bayareahomelander/Onyx',
  demo: 'https://github.com/bayareahomelander/Onyx/blob/main/onyx_cuda/README.md#demo',

  // The home page's paragraph.
  summary:
    'Speculative decoding that knows the grammar. A Rust engine enforces regex and JSON Schema constraints on every token, and greedy output stays identical to the target model alone, token for token. Every timed run is checked against the target-only output, and speed is reported only for correct output.',

  // The home page's three figures.
  stats: [
    { value: '1.49×', label: 'aggregate speedup over the target model alone, on an RTX 2080 Ti' },
    { value: '2.1–2.4×', label: 'on JSON, regex and code' },
    { value: '1.45×', label: 'on Apple Silicon with an 8B target (MLX, 4-bit)' },
  ],

  // The Onyx page.
  lead: 'An LLM inference engine that constrains output to a regex or a JSON Schema as it generates, and speeds generation up with grammar-aware speculative decoding. Greedy output matches the target model running alone, token for token.',

  headline: [
    { value: '1.49×', label: 'faster than Qwen3-8B alone, in aggregate across 48 cases' },
    { value: '0.3 ms', label: 'added to time-to-first-token by speculation, down from 637 ms' },
    { value: '1.45×', label: 'on Apple Silicon with an 8B target (MLX, 4-bit)' },
  ],
  results: {
    intro: 'On a Linux RTX 2080 Ti, across a fixed 48-case benchmark, every output matched Qwen3-8B running alone, token for token and finish reason included.',
    caption: 'Speedup over Qwen3-8B alone, by workload',
    rows: [
      { workload: 'Code', cases: 6, speedup: '2.44×' },
      { workload: 'JSON Schema output', cases: 4, speedup: '2.11×' },
      { workload: 'Regex-constrained output', cases: 4, speedup: '2.07×' },
      { workload: 'Information extraction', cases: 6, speedup: '1.85×' },
      { workload: 'Original mixed prompts', cases: 9, speedup: '1.62×' },
      { workload: 'Output that changes pattern', cases: 3, speedup: '1.39×' },
      { workload: 'Prose', cases: 8, speedup: '1.22×' },
      { workload: 'Short replies', cases: 8, speedup: '1.13×' },
    ],
    total: { workload: 'All cases', cases: 48, speedup: '1.49×' },
    slower: 'Nine cases are still slower than the target alone: six with very short outputs (at most 21 ms slower), and three longer requests that needed numerical recovery.',
  },

  benchmark: [
    'A fixed corpus of 48 cases across 8 workload categories, with a 16-case held-out split.',
    'Qwen3-8B in FP16 is the target and Qwen2.5-0.5B the draft, proposing up to three tokens a round.',
    'Constrained baselines enforce the same regex or schema, so the speedups measure the gain from speculation alone.',
    'Every timed run is checked against the target-only output. The harness aborts on any token or finish-reason mismatch, and on incomplete output, so speed is reported only for correct output.',
  ],

  // The Design section, under the animation (src/content/onyx-animation.ts), which shows
  // draft-then-verify. One line for each of the other parts.
  design: [
    {
      title: 'Grammar masks on the GPU',
      body: 'A Rust engine, called through PyO3, works out the legal tokens for each grammar state, and both models pick only from those. Caching its scans as GPU masks lifted long constrained outputs from 0.49–0.99× to as high as 2.0×.',
    },
    {
      title: 'FP16 near-ties, repaired',
      body: 'Checking several tokens in one pass can round differently from one-token decoding. When the two best scores at a position are within FP16 rounding, Onyx recomputes them one token at a time, so output still matches.',
    },
    {
      title: 'The draft as CUDA graphs',
      body: 'Draft time fell from about 7.5–9.8 ms to 4.1–4.4 ms per token. With graph replay for near-tie recovery and a deferred draft prefill, the speedup rose from 1.17× to 1.49×.',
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
