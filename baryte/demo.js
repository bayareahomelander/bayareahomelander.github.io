(function () {
  "use strict";
  var root = document.querySelector("[data-baryte]");
  if (!root) return;

  // Illustrative routing: the 8 experts (of 64) that each of 16 tokens picks.
  // Drawn at random from a skewed popularity curve, then fixed. It is a typical draw:
  // its busy experts (48), tallest pile (12) and unsorted finish (20) are all the
  // medians over 400 draws.
  var ROUTES = [
    [15, 19, 24, 34, 38, 41, 48, 49], [7, 18, 24, 31, 41, 54, 60, 61],
    [10, 15, 16, 19, 31, 38, 47, 48], [2, 15, 24, 31, 32, 33, 41, 58],
    [12, 19, 25, 31, 39, 41, 50, 57], [10, 11, 24, 37, 38, 40, 41, 56],
    [8, 12, 15, 24, 36, 37, 46, 61], [5, 15, 24, 28, 41, 47, 48, 53],
    [8, 9, 19, 24, 30, 36, 58, 63], [11, 19, 24, 41, 43, 50, 57, 61],
    [12, 15, 16, 28, 37, 40, 61, 63], [3, 10, 19, 23, 25, 41, 50, 63],
    [22, 24, 41, 42, 43, 46, 47, 61], [6, 10, 15, 24, 35, 37, 38, 41],
    [13, 19, 24, 30, 41, 48, 51, 61], [15, 18, 19, 24, 25, 28, 37, 41]
  ];
  var EXPERTS = 64, WORKERS = 8, CALLS = 6;

  function heights(tokens) {
    var h = [];
    for (var e = 0; e < EXPERTS; e++) h.push(0);
    ROUTES.slice(0, tokens).forEach(function (r) { r.forEach(function (e) { h[e]++; }); });
    return h;
  }
  var FULL = heights(ROUTES.length);
  var SQUARES = FULL.reduce(function (a, b) { return a + b; }, 0);
  var BUSY = FULL.filter(Boolean).length;
  var TALLEST = Math.max.apply(null, FULL);
  var SMALL = FULL.filter(function (n) { return n === 1 || n === 2; }).length;
  var PADDED = BUSY * TALLEST;
  var BEST = SQUARES / WORKERS;

  function byHeight(a, b) { return b.n - a.n || a.e - b.e; }
  var PILES = FULL.map(function (n, e) { return { e: e, n: n }; });
  var SORTED = PILES.slice().sort(byHeight);

  // Each pile goes to whichever worker is free first.
  function schedule(sorted) {
    var free = [], rows = [];
    for (var i = 0; i < WORKERS; i++) { free.push(0); rows.push([]); }
    (sorted ? SORTED : PILES).filter(function (p) { return p.n; }).forEach(function (p) {
      var w = free.indexOf(Math.min.apply(null, free));
      rows[w].push({ n: p.n, start: free[w] });
      free[w] += p.n;
    });
    return { rows: rows, finish: Math.max.apply(null, free) };
  }

  function build(sorted) {
    var s = schedule(sorted);
    return [
      { view: "piles", tokens: 0, status: "64 experts, no work yet. Press Next step to send in the tokens." },
      { view: "piles", tokens: 1, status: "The first token arrives. A small network called the router scores all 64 experts and picks the best 8, so 8 squares land." },
      { view: "piles", tokens: 4, status: "Three more tokens, eight picks each. Popular experts start to pile up." },
      { view: "piles", tokens: 16, status: "All 16 tokens are in, making " + SQUARES + " squares. The tallest pile has " + TALLEST + ", " + SMALL + " piles have only one or two, and " + (EXPERTS - BUSY) + " experts got nothing." },
      { view: "calls", tokens: 16, way: "calls", status: "One expert at a time, as Baryte works today. Each busy expert takes six GPU calls, shown as dashes, so " + BUSY + " experts take " + BUSY * CALLS + ". Most calls handle only a square or two. And before any of them, the GPU stops while the CPU reads the pile sizes." },
      { view: "pad", tokens: 16, way: "pad", status: "Pad to the tallest pile. Pretend every busy expert has " + TALLEST + " squares and run them as one batch. That takes few calls, but " + (PADDED - SQUARES) + " of the " + PADDED + " slots are empty, so " + Math.round(100 * (PADDED - SQUARES) / PADDED) + "% of the work is wasted." },
      { view: "piles", tokens: 16, way: "queue", sorted: sorted, status: "The work queue, Baryte’s plan. The GPU counts the piles itself, " + (sorted ? "then lines them up tallest first" : "then takes them in the order they stand") + ". It doesn’t have to wait for the CPU." },
      { view: "workers", tokens: 16, way: "queue", until: 0, plan: s, status: "Eight workers on the GPU start once and keep running. Each takes the next pile in line." },
      { view: "workers", tokens: 16, way: "queue", until: 8, plan: s, status: "A worker that finishes goes straight to the next pile. Nobody waits for the tall ones." },
      {
        view: "workers", tokens: 16, way: "queue", until: 99, plan: s, done: s.finish === BEST,
        status: s.finish === BEST
          ? "Every worker finishes at slot " + BEST + ", the earliest possible when " + SQUARES + " squares are shared by " + WORKERS + " workers. No empty slots, and 3 GPU calls instead of " + BUSY * CALLS + "."
          : "Without sorting, the last worker finishes at slot " + s.finish + " instead of " + BEST + ". A tall pile started late, and most of the other workers ran out of work while it finished."
      }
    ];
  }

  var stage = root.querySelector("[data-stage]");
  var pilesEl = root.querySelector("[data-piles]");
  var workersEl = root.querySelector("[data-workers]");
  var status = root.querySelector("[data-status]");
  var stepLabel = root.querySelector("[data-step]");
  var back = root.querySelector("[data-back]");
  var next = root.querySelector("[data-next]");
  var play = root.querySelector("[data-play]");
  var reset = root.querySelector("[data-reset]");
  var sort = root.querySelector("[data-sort]");
  var ways = Array.prototype.slice.call(root.querySelectorAll("[data-way]"));

  function el(tag, cls, parent) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (parent) parent.appendChild(x);
    return x;
  }

  var columns = FULL.map(function (n) {
    var col = el("div", "pile" + (n ? " busy" : ""), pilesEl);
    var up = el("div", "up", col), down = el("div", "down", col), cells = [];
    for (var i = 0; i < TALLEST; i++) cells.push(el("i", "", up));
    for (var c = 0; c < CALLS; c++) el("i", "", down);
    return { col: col, cells: cells };
  });

  var chunks = [];
  function drawWorkers(plan) {
    workersEl.textContent = "";
    chunks = [];
    plan.rows.forEach(function (row, i) {
      var w = el("div", "worker", workersEl);
      el("span", "", w).textContent = i + 1;
      var track = el("div", "track", w);
      row.forEach(function (c) {
        var d = el("div", "chunk", track);
        d.style.setProperty("--n", c.n);
        for (var k = 0; k < c.n; k++) el("i", "", d);
        chunks.push({ el: d, start: c.start });
      });
    });
    el("span", "best", workersEl);
  }

  var frames, step = 0, timer = null;
  function load() {
    frames = build(sort.checked);
    drawWorkers(frames[frames.length - 1].plan);
  }

  function render() {
    var f = frames[step];
    var h = heights(f.tokens);
    stage.dataset.view = f.view;
    stage.setAttribute("aria-label", f.view === "workers"
      ? "Eight workers, each with the piles it has taken"
      : "Piles of tokens waiting for 64 experts");

    columns.forEach(function (c, e) {
      c.cells.forEach(function (cell, i) {
        cell.className = i < h[e] ? "on" : (f.view === "pad" && h[e] ? "empty" : "");
      });
      c.col.style.setProperty("--shift", 0);
    });
    if (f.sorted || (f.view === "workers" && sort.checked)) {
      SORTED.forEach(function (p, pos) { columns[p.e].col.style.setProperty("--shift", pos - p.e); });
    }
    chunks.forEach(function (c) { c.el.classList.toggle("on", f.view === "workers" && c.start <= f.until); });

    var at = ways.findIndex(function (r) { return r.dataset.way === f.way; });
    ways.forEach(function (r, i) {
      r.classList.toggle("now", i === at);
      r.classList.toggle("seen", i <= at);
    });

    status.textContent = f.status;
    if (f.done) {
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "done");
      svg.setAttribute("aria-hidden", "true");
      svg.innerHTML = '<use href="#tick"/>';
      status.insertBefore(svg, status.firstChild);
    }

    stepLabel.textContent = "Step " + (step + 1) + " of " + frames.length;
    back.disabled = step === 0;
    next.disabled = step === frames.length - 1;
    if (step === frames.length - 1) stop();
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    play.textContent = "Play";
  }

  back.addEventListener("click", function () { stop(); if (step > 0) { step--; render(); } });
  next.addEventListener("click", function () { stop(); if (step < frames.length - 1) { step++; render(); } });
  reset.addEventListener("click", function () { stop(); step = 0; render(); });
  play.addEventListener("click", function () {
    if (timer) { stop(); return; }
    if (step === frames.length - 1) step = 0;
    play.textContent = "Pause";
    step++; render();
    timer = setInterval(function () {
      if (step < frames.length - 1) { step++; render(); } else { stop(); }
    }, 2600);
  });
  // Sorting only changes the queue, so show its result straight away.
  sort.addEventListener("change", function () {
    stop();
    load();
    step = frames.length - 1;
    render();
  });

  load();
  render();
})();
