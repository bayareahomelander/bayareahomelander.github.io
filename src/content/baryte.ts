// Everything about Baryte, for its own page, the Projects page and the home page.
// Sources: Baryte's PLAN.md and LOGS.md, and its reports in docs/profiling/
// (github.com/bayareahomelander/Baryte), as of step D2.5 (commit 50e14fb, 7 December 2026).
// The timings are medians from those reports. Paco edits.

const repo = 'https://github.com/bayareahomelander/Baryte'
const report = (file: string) => `${repo}/blob/main/docs/profiling/${file}`

export type Phase = { name: string; status: 'Done' | 'In progress' | 'Planned'; body: string }
export type ReportLink = { label: string; href: string }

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
    'An inference engine for mixture-of-experts LLMs, written from scratch in C++20 and CUDA, with hand-written 4-bit kernels and no PyTorch inside. A 30.5B-parameter model already runs on one 22 GB GPU, and the rest of the plan is serving it fast. Every kernel is checked against PyTorch before it is tuned, and every tuning step is profiled in Nsight.',

  // The three figures on the home page and the Projects page.
  stats: [
    { value: '30.5B', label: 'parameters, run end to end in 4 bits on one 22 GB GPU, at 71–73 tokens a second' },
    { value: '3.5×', label: 'faster than cuBLAS FP16 at one-token decode, with a hand-written 4-bit kernel' },
    { value: '25 of 26', label: 'shapes where its 4-bit Tensor-Core GEMM beats cuBLAS FP16 on a laptop GPU' },
  ],

  // The Baryte page.
  lead: 'An inference engine for sparse mixture-of-experts LLMs, written from scratch in C++20 and CUDA, with hand-written 4-bit kernels and no PyTorch inside. The goal: Qwen3-30B-A3B, a 30.5B-parameter model, served from a single 22 GB GPU. It already runs there, end to end.',

  headline: [
    { value: '30.5B', label: 'parameters: Qwen3-30B-A3B, run end to end in 4 bits on one 22 GB RTX 2080 Ti, at 71–73 tokens a second' },
    { value: '3.5×', label: 'faster than cuBLAS FP16 at one-token decode, on OLMoE’s attention input matrix, with a hand-written 4-bit GEMV' },
    { value: '25 of 26', label: 'shapes, from 8 to 512 tokens, where the 4-bit Tensor-Core GEMM beats cuBLAS FP16 on a laptop RTX 4050, and 21 of 26 on the 2080 Ti' },
  ],

  // The Results section: whole models, then the kernels on their own, then what 4 bits cost in accuracy.
  // Each part ends with links to the reports behind it.
  models: {
    title: 'Whole models',
    intro:
      'Whole models now run through the C++ engine with 4-bit weights, rounded to nearest, decoding one sequence at a time.',
    caption: 'Whole models in 4 bits: GPU memory in use at peak, and decode speed',
    columns: { model: 'Model', memory: 'GPU memory', decode: 'Decode' },
    rows: [
      { model: 'OLMoE-1B-7B', detail: '6.9B parameters · RTX 4050 Laptop, 6 GB', memory: '3.7 GiB', decode: '77–79 tok/s' },
      { model: 'Qwen3-30B-A3B', detail: '30.5B parameters · RTX 2080 Ti, 22 GB', memory: '16.3 GiB', decode: '71–73 tok/s' },
    ],
    after:
      'Both agree with PyTorch running the same 4-bit weights: the same 8 greedy tokens, and logits with a cosine similarity of 0.99995 or more. These speeds come before the next phase. Each mixture-of-experts layer still waits on the CPU and launches a kernel per busy expert, the way the animation under Design shows.',
    reports: [{ label: 'End-to-end report', href: report('moe_quant_study.md') }] satisfies ReportLink[],
  },

  kernels: {
    title: 'The kernels',
    intro:
      'The 4-bit kernels on their own, timed on the RTX 4050 Laptop GPU against cuBLAS in FP16. Up to four tokens use the GEMV; from five on, the Tensor-Core GEMM takes over.',
    caption: 'Speedup of Baryte’s 4-bit kernels over cuBLAS FP16, by weight matrix and number of tokens',
    columns: { matrix: 'Weight matrix', tokens: 'Tokens', speedup: 'Speedup' },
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
    turing:
      'On the 2080 Ti, the GEMV is 2.97× faster than cuBLAS FP16 on OLMoE’s attention input at one token, and the Turing GEMM wins on 21 of 26 shapes, by up to 2.39× on the models’ own matrices. It loses on four of the five 512-token shapes, where the work is compute-bound and Turing has less to spare for unpacking 4-bit weights, and on the smallest matrix.',
    reports: [
      { label: 'GEMV report', href: report('w4a16_gemv.md') },
      { label: 'Ada GEMM report', href: report('w4a16_gemm_ada.md') },
      { label: 'Turing GEMM report', href: report('w4a16_cross_arch.md') },
    ] satisfies ReportLink[],
  },

  quantization: {
    title: 'What 4 bits cost',
    intro:
      'A study on OLMoE-1B-7B measured where 4 bits lose accuracy, over 32,768 tokens of WikiText-2. With every layer’s attention and experts in 4 bits, perplexity rises from 14.75 in FP16 to 15.47. Three findings:',
    findings: [
      'Spend extra memory on attention. It holds under 6% of the weights, but every token passes through it: in 8 bits, it wins back 53.5% of the perplexity lost, for 3.4% more memory. That is 13 times more per MiB than the first layer in 8 bits, and 46 times more than the busiest experts. The 8-bit version is simulated so far; attention in FP16 does as well, for 10.2% more memory, and runs in Baryte now.',
      'Keep the router in FP16. It takes 4 MiB, 0.11% of the model, and changes 0.01% of expert choices against FP32. In 4 bits it would save 2.9 MiB, but 43–48% of tokens would go to at least one wrong expert.',
      'Calibrate every expert. Routing leaves some experts with almost no calibration data: AWQ fitted to 1–7 tokens gave them 15.2% more error than the experts left on plain rounding, until a broader 4,096-token set reached every expert. Standard GPTQ did worse than plain rounding, because each expert saw fewer tokens than its 2,048 inputs; on the expert tested, one Hessian shared from before the router fixed that.',
    ],
    reports: [
      { label: 'Quantization study', href: report('moe_quant_study.md') },
      { label: 'Model audits', href: report('real_model_audit.md') },
    ] satisfies ReportLink[],
  },

  method: [
    'Correct before fast. Every kernel and layer is checked against PyTorch or Hugging Face before it is tuned, with error bounds per token, so one large token can’t hide errors in the rest. On the two-layer test models, the C++ engine’s greedy output matches Hugging Face token for token, and whole 4-bit models are checked against PyTorch running the same weights.',
    'Timing uses CUDA events: warm-up runs, then the median of 60, with a 64 MiB read flushing the L2 cache before each run. The shapes run in shuffled order, because the laptop GPU changes clocks as it heats up.',
    'Every optimization is a ladder from v0 to v3, and each step is profiled in Nsight Compute: bandwidth against both the theoretical peak and what the GPU measurably sustains, warp stalls, registers and occupancy. On the remote 2080 Ti, where Nsight Compute’s counters need admin rights, the Turing steps were measured with Nsight Systems traces, the compiled SASS and before-and-after runs instead. Optimizations that didn’t pay are written up too, seven so far.',
    'One step per commit, each with its own pass condition. At the latest step, 73 C++ tests and 1,257 Python tests pass.',
    'Development runs on an RTX 4050 Laptop GPU (Ada, 6 GB). A 22 GB RTX 2080 Ti (Turing) runs the full 30B model and will run the final benchmarks. Every kernel compiles for both, and the Tensor-Core GEMM has a version tuned for each.',
  ],

  // The Design section, under the animation (src/content/baryte-animation.ts), which shows one
  // mixture-of-experts layer and why its batch needs a kernel per expert. One line for each other part.
  design: [
    {
      title: 'Measured first',
      body: 'Before settling on FP16, an audit streamed OLMoE-1B-7B through the GPU one layer at a time, in about 2 GB of GPU memory, logging activations and routing. Across 3,342 tokens nothing overflowed: the largest activation was 78, against FP16’s limit of 65,504. The same audit of all 48 layers of Qwen3-30B-A3B peaked at 1,198, still about 55 times under the limit.',
    },
    {
      title: 'One 4-bit format',
      body: 'In FP16, Qwen3-30B-A3B’s weights take about 61 GB; in 4 bits, about 17 GB, which fits on the 22 GB GPU. Weights are packed once, offline, into a tile-swizzled layout with a scale for every 128 weights, which every kernel reads as is. The quantizer streams the checkpoint shard by shard, so a machine with 14 GiB of RAM converts it in under two minutes. A repacker takes AWQ and GPTQ checkpoints, and refuses the GPTQ variant whose row reordering would break the layout.',
    },
    {
      title: 'The GEMV',
      body: '128-bit loads, 4-bit weights unpacked to FP16 in registers with PTX bit tricks, and four warps sharing each row. At one token on OLMoE’s attention input, it reaches 99.9% of the laptop GPU’s measured read bandwidth, and on small expert matrices it is 6.5–10.6× faster than its own first version.',
    },
    {
      title: 'The Tensor-Core GEMMs',
      body: 'Marlin-style: mma.sync on the Tensor Cores, swizzled shared memory with no bank conflicts, and Split-K for small batches, with one version per GPU. On Ada, a three-stage cp.async pipeline. Turing has no cp.async and half the work per Tensor-Core instruction, so its version stages loads through registers, and for all but its largest tile, streams the weights straight into registers, skipping shared memory.',
    },
    {
      title: 'Keys and values',
      body: 'The audits also tried 4-bit KV caches. Scaling Keys per channel beat scaling them per token in all 16 of OLMoE’s layers and all 48 of Qwen3’s, with 2.19× and 3.23× less error on average. Values did as well or better per token: better in 13 of OLMoE’s 16 layers, and level on average in Qwen3. So the KV cache will scale Keys per channel and Values per token, as KIVI does.',
    },
  ],

  roadmap: {
    intro: '15 of 27 planned steps done, one commit each, as of 7 December 2026.',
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
        status: 'Done',
        body: 'The 4-bit format and repacker, the GEMV, Tensor-Core GEMMs for Ada and Turing, whole 4-bit models in the C++ engine, the Qwen3 audit, and a study of what quantization costs in accuracy.',
      },
      {
        name: 'MoE without the CPU',
        status: 'Planned',
        body: 'Next. Routing and tile planning on the GPU, feeding persistent grouped expert kernels, so the CPU never waits on routing and decode fits in a CUDA graph.',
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
