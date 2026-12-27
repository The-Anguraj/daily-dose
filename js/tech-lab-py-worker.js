/* Daily Dose — Python runner for the AI & Tech Lab playground (js/tech-lab.js).
   A module Web Worker, so an endless loop can be stopped by ending the worker.
   Pyodide (Python compiled to WebAssembly) downloads from jsDelivr the first
   time a student runs Python. */
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
let py = null;
const boot = import(PYODIDE + "pyodide.mjs")
  .then((m) => m.loadPyodide({ indexURL: PYODIDE }))
  .then((p) => {
    py = p;
    py.setStdout({ batched: (s) => postMessage({ k: "log", s }) });
    py.setStderr({ batched: (s) => postMessage({ k: "err", s }) });
    postMessage({ k: "ready" });
  }, (e) => postMessage({ k: "fail", s: String(e) }));

onmessage = async (e) => {
  await boot;
  if (!py) return;
  try {
    await py.runPythonAsync(String(e.data));
  } catch (err) {
    const lines = String((err && err.message) || err).trim().split("\n");
    postMessage({ k: "err", s: lines[lines.length - 1] });
  }
  postMessage({ k: "done" });
};
