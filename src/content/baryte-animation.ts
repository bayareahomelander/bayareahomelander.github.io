// The words and the script of the Baryte page's animation: one mixture-of-experts layer and a
// batch of 16 tokens. It is an illustration, and the page says so under it. Its totals match the
// median 16-token batch in layer 6 of Baryte's OLMoE-1B-7B audit (docs/profiling/real_model_audit.md
// and olmoe_1b_7b_audit.json): 32 of the 64 experts busy, the busiest taking 15 tokens. Which token
// goes to which expert is scripted; the busiest experts are the ones busiest across the whole audit.

/** The stages, in order. Each step of the animation shows one. */
export type Stage = 'start' | 'routed' | 'skew' | 'padded' | 'sized' | 'wait' | 'planned'
/** The stages that each show one way to run the layer; `wait` is part of `sized`. */
export type Way = Extract<Stage, 'padded' | 'sized' | 'planned'>

export const layerAnimation = {
  title: 'One mixture-of-experts layer',
  intro:
    'A mixture-of-experts model sends each token to a few of its experts, so a batch scatters into small, uneven pieces, and the pieces change at every layer and every step. Across the audit’s 3,342 tokens, a layer’s busiest expert got 4.3–5.9× its fair share on mixed text and up to 7.9× on code.',

  setting: 'OLMoE-1B-7B · layer 6 of 16 · 64 experts',

  /** The experts each of the 16 tokens goes to: 8 of 64, by number. */
  routes: [
    [3, 5, 18, 38, 42, 48, 49, 57],
    [8, 24, 30, 42, 48, 50, 52, 57],
    [5, 16, 18, 32, 42, 47, 52, 57],
    [2, 18, 25, 42, 52, 61, 62, 63],
    [1, 18, 22, 38, 42, 52, 55, 59],
    [5, 24, 26, 29, 42, 44, 48, 57],
    [1, 16, 22, 24, 32, 36, 57, 61],
    [2, 5, 8, 12, 42, 48, 52, 61],
    [8, 18, 24, 37, 42, 44, 50, 61],
    [18, 29, 42, 47, 48, 52, 61, 62],
    [5, 16, 18, 20, 24, 42, 57, 61],
    [1, 5, 18, 20, 42, 49, 52, 55],
    [5, 18, 24, 29, 42, 50, 52, 62],
    [2, 18, 20, 42, 55, 57, 59, 62],
    [2, 3, 18, 20, 42, 52, 57, 61],
    [1, 2, 5, 12, 18, 42, 52, 57],
  ],
  /** Baryte's 4-bit kernels use the GEMV up to this many tokens, and the Tensor-Core GEMM above it. */
  split: 4,

  steps: [
    {
      stage: 'start',
      caption: 'One layer of OLMoE-1B-7B and 16 tokens. Each of its 64 experts has its own weights.',
    },
    {
      stage: 'routed',
      caption: 'A router scores every expert for every token, and each token goes to its top 8: 128 token–expert pairs in all.',
    },
    {
      stage: 'skew',
      caption: 'They don’t spread evenly. Half the experts get no token at all, and the busiest gets 15 of the 16. In the audit, that is a typical batch for this layer.',
    },
    {
      stage: 'padded',
      caption: 'The simple way pads every expert to 16 rows and runs one big batched GEMM. One launch, but it reads the weights of all 64 experts and computes 1,024 rows for 128 real ones.',
    },
    {
      stage: 'sized',
      caption: 'Baryte skips the idle experts and fits the kernel to each busy one: up to 4 tokens, the 4-bit GEMV, which reads each weight once; above the line, the Tensor-Core GEMM.',
    },
    {
      stage: 'wait',
      caption: 'That is at least one launch per busy expert, most too small to fill the GPU. And to launch them, the CPU must first copy the counts back and wait, which also rules out CUDA graphs.',
    },
    {
      stage: 'planned',
      caption: 'In Baryte’s new MoE layer, the GPU plans its own work. The counts become a queue of tiles, largest first, and one persistent kernel works through all of them, with no trip to the CPU.',
    },
  ] satisfies { stage: Stage; caption: string }[],

  // The figure's three rows.
  rows: { tokens: 'Tokens', experts: 'Experts', launches: 'Kernel launches' },

  controls: { label: 'Animation', back: 'Previous step', play: 'Play', pause: 'Pause', replay: 'Play again', next: 'Next step' },

  /** The three ways to run the layer, to go straight to one and compare them. Each opens its first step. */
  ways: {
    label: 'Ways to run the layer',
    options: [
      { value: 'padded', label: 'Padded' },
      { value: 'sized', label: 'Per expert' },
      { value: 'planned', label: 'Grouped' },
    ] satisfies { value: Way; label: string }[],
  },

  note: 'An illustration. The batch’s totals match the audit’s median 16-token batch in layer 6: 32 of 64 experts busy, the busiest taking 15 tokens. Which token goes to which expert is scripted, and the launch row counts one projection’s launches rather than drawing time. The last step is the new MoE layer, which whole models don’t use yet.',
}
