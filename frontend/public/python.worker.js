/* CodeVision Phase 3: Python runs in Pyodide WebAssembly inside a dedicated worker. */
let pyodidePromise;
const TRACE_SCRIPT = String.raw`
import sys, json, datetime, ast
_sequence = 0
_previous = {}
_loop_counts = {}
_event_limit = 2500

def _emit(kind, payload=None, line=None):
    global _sequence
    if _sequence >= _event_limit:
        return
    event = {
        "protocolVersion": "1.0.0",
        "sessionId": _session_id,
        "sequence": _sequence,
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "language": "python",
        "kind": kind,
        "source": {"file": "main.py", "line": line, "column": None},
        "payload": payload or {},
        "dataQuality": "observed"
    }
    _sequence += 1
    cv_emit(json.dumps(event))

def _safe_value(value):
    try:
        text = repr(value)
    except BaseException:
        text = "<unavailable>"
    return text[:160]

def _cv_condition(value, line, expression, loop_type="if"):
    result = bool(value)
    _emit("condition.checked", {"expression": expression, "result": result, "loop_type": loop_type}, line)
    if loop_type == "while" and result:
        count = _loop_counts.get(line, 0) + 1
        _loop_counts[line] = count
        _emit("loop.iteration", {"iteration": count, "loop_type": "while"}, line)
    return result

def _cv_iter(iterable, line, target):
    for value in iterable:
        count = _loop_counts.get(line, 0) + 1
        _loop_counts[line] = count
        _emit("loop.iteration", {"iteration": count, "loop_type": "for", "target": target, "value": _safe_value(value)}, line)
        yield value

class _CVInstrument(ast.NodeTransformer):
    def visit_If(self, node):
        self.generic_visit(node)
        node.test = ast.Call(func=ast.Name(id="_cv_condition", ctx=ast.Load()),
            args=[node.test, ast.Constant(node.lineno), ast.Constant(ast.unparse(node.test)), ast.Constant("if")], keywords=[])
        return node

    def visit_While(self, node):
        self.generic_visit(node)
        node.test = ast.Call(func=ast.Name(id="_cv_condition", ctx=ast.Load()),
            args=[node.test, ast.Constant(node.lineno), ast.Constant(ast.unparse(node.test)), ast.Constant("while")], keywords=[])
        return node

    def visit_For(self, node):
        self.generic_visit(node)
        node.iter = ast.Call(func=ast.Name(id="_cv_iter", ctx=ast.Load()),
            args=[node.iter, ast.Constant(node.lineno), ast.Constant(ast.unparse(node.target))], keywords=[])
        return node

def _trace(frame, event, arg):
    if frame.f_code.co_filename != "main.py":
        return _trace
    line = frame.f_lineno
    if event == "call":
        _emit("function.entered", {"function": frame.f_code.co_name}, line)
    elif event == "line":
        _emit("line.started", {"function": frame.f_code.co_name}, line)
        for name, value in frame.f_locals.items():
            if name.startswith("__"):
                continue
            current = _safe_value(value)
            previous = _previous.get((id(frame), name))
            if previous != current:
                _emit("variable.created" if previous is None else "variable.updated",
                      {"name": name, "value": current}, line)
                _previous[(id(frame), name)] = current
    elif event == "return" and frame.f_code.co_name != "<module>":
        _emit("function.exited", {"function": frame.f_code.co_name}, line)
    return _trace

_emit("program.started", {"runtime": "pyodide-webassembly"})
sys.settrace(_trace)
_run_status = "success"
try:
    _tree = ast.parse(_user_code, filename="main.py")
    _tree = ast.fix_missing_locations(_CVInstrument().visit(_tree))
    _cv_globals = {"__name__": "__main__", "_cv_condition": _cv_condition, "_cv_iter": _cv_iter}
    exec(compile(_tree, "main.py", "exec"), _cv_globals)
except BaseException as exc:
    _run_status = "error"
    _emit("exception.raised", {"type": type(exc).__name__, "message": str(exc)[:500]})
    raise
finally:
    _emit("program.finished", {"status": _run_status})
    sys.settrace(None)
`;

async function loadRuntime() {
  if (!pyodidePromise) {
    importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");
    pyodidePromise = loadPyodide();
  }
  return pyodidePromise;
}

self.onmessage = async (message) => {
  if (message.data?.type !== "run") return;
  try {
    const pyodide = await loadRuntime();
    pyodide.setStdout({ batched: (text) => self.postMessage({ type: "output", text: text + "\n" }) });
    pyodide.setStderr({ batched: (text) => self.postMessage({ type: "output", text: text + "\n" }) });
    pyodide.globals.set("_user_code", String(message.data.code || ""));
    pyodide.globals.set("_session_id", (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));
    pyodide.globals.set("cv_emit", (payload) => {
      try { self.postMessage({ type: "event", event: JSON.parse(payload) }); } catch {}
    });
    self.postMessage({ type: "ready" });
    try {
      await pyodide.runPythonAsync(TRACE_SCRIPT);
      self.postMessage({ type: "finished", ok: true });
    } catch (error) {
      self.postMessage({ type: "output", text: String(error) + "\n" });
      self.postMessage({ type: "finished", ok: false });
    }
  } catch (error) {
    self.postMessage({ type: "fatal", message: String(error) });
  }
};
