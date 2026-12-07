// Everything about Baryte, for its own page, the Projects page and the home page.
// Sources: Baryte's PLAN.md and LOGS.md, and its reports in docs/profiling/
// (github.com/bayareahomelander/Baryte), as of step D2.3 (commit 5391059, 7 December 2026).
// The timings are medians from those reports. Paco edits.

const repo = 'https://github.com/bayareahomelander/Baryte'
const report = (file: string) => `${repo}/blob/main/docs/profiling/${file}`

export type Phase = { name: string; status: 'Done' | 'In progress' | 'Planned'; body: string }

export const baryte = {
  name: 'Baryte',
  href: '/projects/baryte/',
  kind: 'Mixture-of-experts LLM inference engine',
  languages: 'C++20, CUDA, PTX',
  stack: ['C++20', 'CUDA / PTX', 'Nsight Compute', 'Nsight Systems', 'Python', 'PyTorch'],
  status: 'In progress',
  code: repo,

  // The paragraph on the home page and the Projects page.
  summary:
    'An inference engine for mixture-of-experts LLMs, written from scratch in C++20 and CUDA, with hand-written 4-bit kernels and no PyTorch inside. The goal is a 30.5B-parameter model served from one 22 GB GPU. Every kernel is checked against PyTorch before it is tuned, and every tuning step is profiled in Nsight Compute.',

  // The three figures on the home page and the Projects page.
  stats: [
    { value: '3.5×', label: 'faster than cuBLAS FP16 at one-token decode, with a hand-written 4-bit kernel' },
    { value: '99.9%', label: 'of the GPU’s measured read bandwidth, on that same matrix' },
    { value: '25 of 26', label: 'shapes where its 4-bit Tensor-Core GEMM beats cuBLAS FP16' },
  ],

  // The Baryte page.
  lead: 'An inference engine for sparse mixture-of-experts LLMs, written from scratch in C++20 and CUDA, with hand-written 4-bit kernels and no PyTorch inside. The goal: Qwen3-30B-A3B, a 30.5B-parameter model, served from a single 22 GB GPU.',

  headline: [
    { value: '3.5×', label: 'faster than cuBLAS FP16 at one-token decode, on OLMoE’s attention input matrix, with a hand-written 4-bit GEMV' },
    { value: '99.9%', label: 'of the GPU’s measured read bandwidth, on that same matrix' },
    { value: '25 of 26', label: 'shapes, from 8 to 512 tokens, where the 4-bit Tensor-Core GEMM beats cuBLAS FP16' },
  ],
  results: {
    intro:
      'So far, the 4-bit kernels, timed on an RTX 4050 Laptop GPU against cuBLAS in FP16. Up to four tokens use the GEMV; from five on, the Tensor-Core GEMM takes over.',
    caption: 'Speedup of Baryte’s 4-bit kernels over cuBLAS FP16, by weight matrix and number of tokens',
    rows: [
      { matrix: 'OLMoE attention input', shape: '6144 × 2048', tokens: 1, speedup: '3.49×' },
      { matrix: 'Qwen3 attention output', shape: '2048 × 4096', tokens: 1, speedup: '3.36×' },
      { matrix: 'Qwen3 expert, gate', shape: '768 × 2048', tokens: 1, speedup: '2.20×' },
      { matrix: 'OLMoE attention input', shape: '6144 × 2048', tokens: 16, speedup: '3.29×' },
      { matrix: 'Qwen3 expert, gate', shape: '768 × 2048', tokens: 16, speedup: '1.64×' },
      { matrix: 'OLMoE attention input', shape: '6144 × 2048', tokens: 64, speedup: '1.44×' },
      { matrix: 'OLMoE attention input', shape: '6144 × 2048', tokens: 128, speedup: '0.82×' },
      { matrix: 'OLMoE attention input', shape: '6144 × 2048', tokens: 512, speedup: '1.05×' },
    ],
    slower:
      'Where it loses: at 128 tokens on OLMoE’s attention input, the GEMM’s 96 tiles fill the laptop’s 20 SMs 2.4 times over, and the last, partial wave costs it the lead once the GPU heats up (0.82×, against 1.11× when cool). On small expert matrices, launch time rather than bandwidth sets the floor, at 7–12 µs. Running all the experts in one persistent kernel is the next phase’s job.',
    reports: [
      { label: 'GEMV report', href: report('w4a16_gemv.md') },
      { label: 'GEMM report', href: report('w4a16_gemm_ada.md') },
      { label: 'OLMoE audit', href: report('real_model_audit.md') },
    ],
  },

  method: [
    'Correct before fast. Every kernel and layer is checked against PyTorch or Hugging Face before it is tuned, with error bounds per token, so one large token can’t hide errors in the rest. On the two-layer test models, the C++ engine’s greedy output matches Hugging Face token for token.',
    'Timing uses CUDA events: warm-up runs, then the median of 60, with a 64 MiB read flushing the L2 cache before each run. The shapes run in shuffled order, because the laptop GPU changes clocks as it heats up.',
    'Every optimization is a ladder from v0 to v3, and each step is profiled in Nsight Compute: bandwidth against both the theoretical peak and what the GPU measurably sustains, warp stalls, registers and occupancy. Optimizations that didn’t pay are written up too, seven so far.',
    'One step per commit, each with its own pass condition. At the latest step, 64 C++ tests and 1,229 Python tests pass.',
    'Development runs on an RTX 4050 Laptop GPU (Ada, 6 GB). A 22 GB RTX 2080 Ti (Turing) is for the full 30B model and the final benchmarks, so every kernel compiles for both.',
  ],

  // The Design section, under the animation (src/content/baryte-animation.ts), which shows one
  // mixture-of-experts layer and why its batch needs a kernel per expert. One line for each other part.
  design: [
    {
      title: 'Measured first',
      body: 'Before settling on FP16, an audit streamed OLMoE-1B-7B through the GPU one layer at a time, in about 2 GB of GPU memory, logging activations and routing. Across 3,342 tokens nothing overflowed: the largest activation was 78, against FP16’s limit of 65,504.',
    },
    {
      title: 'One 4-bit format',
      body: 'In FP16, Qwen3-30B-A3B’s weights take about 61 GB; in 4 bits, about 17 GB, which fits on the 22 GB GPU. Weights are packed once, offline, into a tile-swizzled layout with a scale for every 128 weights, which both kernels read as is. A repacker takes AWQ and GPTQ checkpoints, and refuses the GPTQ variant whose row reordering would break the layout.',
    },
    {
      title: 'The GEMV',
      body: '128-bit loads, 4-bit weights unpacked to FP16 in registers with PTX bit tricks, and four warps sharing each row. On small expert matrices it is 6.5–10.6× faster than its own first version.',
    },
    {
      title: 'The Tensor-Core GEMM',
      body: 'Marlin-style: mma.sync on the Tensor Cores, a three-stage cp.async pipeline, swizzled shared memory with no bank conflicts, and Split-K for small batches. It runs on Ada so far; the Turing version for the 2080 Ti is next.',
    },
    {
      title: 'Keys and values',
      body: 'The audit also tried 4-bit KV caches. Scaling Keys per channel beat scaling them per token in all 16 layers, with 2.19× less error on average, while Values did better per token in 13 of 16. So the KV cache will scale Keys per channel and Values per token, as KIVI does.',
    },
  ],

  roadmap: {
    intro: '13 of 27 planned steps done, one commit each, as of 7 December 2026.',
    phases: [
      {
        name: 'Groundwork',
        status: 'Done',
        body: 'A CMake build for two GPU architectures, C++ and Python test suites, and a benchmark harness that flushes the L2 cache.',
      },
      {
        name: 'FP16 reference engine',
        status: 'Done',
        body: 'A zero-copy safetensors loader, FP16 kernels, attention and a reference MoE layer, a whole model behind a command line, and the OLMoE audit.',
      },
      {
        name: '4-bit weights',
        status: 'In progress',
        body: 'Done: the 4-bit format and repacker, the GEMV and the Ada Tensor-Core GEMM. Next: the Turing GEMM, then whole 4-bit models and a study of what quantization costs in accuracy.',
      },
      {
        name: 'MoE without the CPU',
        status: 'Planned',
        body: 'Routing and tile planning on the GPU, feeding persistent grouped expert kernels, so the CPU never waits on routing and decode fits in a CUDA graph.',
      },
      {
        name: 'Paged, quantized KV cache',
        status: 'Planned',
        body: 'Paged KV blocks, fused RoPE and cache writes, Split-K FlashDecoding for grouped-query attention, and 8-bit and 4-bit KV caches.',
      },
      {
        name: 'Serving and benchmarks',
        status: 'Planned',
        body: 'Continuous batching with chunked prefill, CUDA-graphed decode, and trace-replay benchmarks against llama.cpp, vLLM and SGLang that report where they win.',
      },
    ] satisfies Phase[],
  },
}
