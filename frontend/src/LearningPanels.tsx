import { useMemo } from "react";
import type { ReactNode } from "react";

type RuntimeEvent = {
  kind: string;
  sequence: number;
  source: { file: string; line: number | null };
  payload: Record<string, unknown>;
};

function explain(event: RuntimeEvent | null): string {
  if (!event) return "Run a Python program to see each line, condition, loop iteration and variable change explained here.";
  const p = event.payload;
  if (event.kind === "condition.checked") {
    return `The expression ${String(p.expression ?? "condition")} evaluated to ${String(p.result)}. ${p.result ? "Because it is TRUE, the controlled block can run." : "Because it is FALSE, the controlled block is skipped or the loop ends."}`;
  }
  if (event.kind === "loop.iteration") {
    return `Loop iteration ${String(p.iteration ?? "")} is starting${p.target ? `: ${String(p.target)} = ${String(p.value)}` : ""}. Watch the variable values change as the loop body runs.`;
  }
  if (event.kind === "variable.created" || event.kind === "variable.updated") {
    return `The variable ${String(p.name)} ${event.kind === "variable.created" ? "was created" : "changed"} and now contains ${String(p.value)}.`;
  }
  if (event.kind === "line.started") return "Execution has reached this line. The highlighted editor line shows where the program is currently working.";
  if (event.kind === "function.entered") return `The program called ${String(p.function)}(). A new function frame was added to the call stack.`;
  if (event.kind === "function.exited") return `The program left ${String(p.function)}() and returned to its caller.`;
  if (event.kind === "exception.raised") return `The program raised ${String(p.type)}: ${String(p.message)}`;
  if (event.kind === "program.finished") return "Execution has finished. Review the final variable values and output.";
  return `CodeVision recorded the event “${event.kind}”. Inspect its details to understand the state change.`;
}

export function ExecutionTutor({ event, index, total, onPrevious, onNext, onPlay, onPause, onReset, playing }: {
  event: RuntimeEvent | null; index: number; total: number;
  onPrevious: () => void; onNext: () => void; onPlay: () => void; onPause: () => void; onReset: () => void; playing: boolean;
}) {
  const p = event?.payload ?? {};
  return <section className="inspector-section tutor-panel">
    <div className="section-heading"><strong>STEP-BY-STEP TUTOR</strong><span>{total ? `STEP ${index + 1} / ${total}` : "WAITING"}</span></div>
    <div className="tutor-controls">
      <button onClick={onReset} disabled={!total} title="Reset replay">↺</button>
      <button onClick={onPrevious} disabled={!total || index <= 0} title="Previous step">‹</button>
      {playing ? <button className="tutor-play" onClick={onPause}>Ⅱ Pause</button> : <button className="tutor-play" onClick={onPlay} disabled={!total}>▶ Play</button>}
      <button onClick={onNext} disabled={!total || index >= total - 1} title="Next step">›</button>
    </div>
    <div className="tutor-explanation"><span className="tutor-kicker">{event ? event.kind.replaceAll(".", " ").toUpperCase() : "YOUR CODE EXPLAINED"}</span><p>{explain(event)}</p>
      {event?.source.line ? <small>Current source line: {event.source.line}</small> : null}
    </div>
    {event?.kind === "condition.checked" && <div className={p.result ? "condition-result true" : "condition-result false"}><b>{p.result ? "TRUE ✓" : "FALSE ✕"}</b><span>{String(p.expression ?? "Condition")}</span></div>}
    {event?.kind === "loop.iteration" && <div className="condition-result true"><b>ITERATION {String(p.iteration ?? "")}</b><span>{p.target ? `${String(p.target)} = ${String(p.value)}` : "Loop body is running"}</span></div>}
    {event && <details className="tutor-details"><summary>Technical event details</summary><pre>{JSON.stringify(p, null, 2)}</pre></details>}
  </section>;
}

function renderNode(node: Element, key: string, depth = 0): ReactNode {
  if (depth > 5) return null;
  const tag = node.tagName.toLowerCase();
  const label = node.id ? `#${node.id}` : node.classList.length ? "." + [...node.classList].join(".") : "";
  const text = [...node.childNodes].filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent?.trim()).filter(Boolean).join(" ").slice(0, 70);
  return <div className="dom-tree-node" key={key} style={{ paddingLeft: depth * 13 }}>
    <span className="dom-tag">&lt;{tag}&gt;</span><span className="dom-label">{label}</span>{text && <span className="dom-text">“{text}”</span>}
    {[...node.children].slice(0, 35).map((child, i) => renderNode(child, `${key}-${i}`, depth + 1))}
  </div>;
}

export function HtmlDomTree({ html }: { html: string }) {
  const root = useMemo(() => {
    if (typeof DOMParser === "undefined") return null;
    try { return new DOMParser().parseFromString(html || "<html><body></body></html>", "text/html").documentElement; }
    catch { return null; }
  }, [html]);
  return <section className="inspector-section dom-tree-panel">
    <div className="section-heading"><strong>HTML DOM TREE</strong><span>STRUCTURE</span></div>
    <p className="dom-intro">This is how the browser organizes your HTML elements.</p>
    <div className="dom-tree">{root ? renderNode(root, "root") : "DOM preview is unavailable."}</div>
  </section>;
}
