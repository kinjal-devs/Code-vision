import { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { ExecutionTutor, HtmlDomTree } from "./LearningPanels";
import type { editor as MonacoEditor } from "monaco-editor";
import { Activity, AlertCircle, AppWindow, ChevronDown, ChevronRight, Code2, Command, FileCode2, FilePlus2, FolderOpen, GitBranch, LayoutPanelLeft, Maximize2, PanelBottom, Play, Plus, Search, Settings2, Terminal, X, Zap } from "lucide-react";

type Language = "python" | "c" | "cpp" | "java" | "r" | "html" | "css" | "javascript";
type ProjectFile = { id: string; name: string; language: Language; content: string };
type RuntimeEvent = { kind: string; sequence: number; source: { file: string; line: number | null }; payload: Record<string, unknown> };
const samples: Record<Language, string> = {
  python: "def greet(name):\n    message = f\"Hello, {name}!\"\n    print(message)\n    return message\n\nuser = \"CodeVision\"\ngreet(user)\n",
  c: "#include <stdio.h>\n\nint main(void) {\n    int values[] = {4, 8, 12};\n    int total = 0;\n\n    for (int i = 0; i < 3; i++) {\n        total += values[i];\n    }\n\n    printf(\"Total: %d\\n\", total);\n    return 0;\n}\n",
  cpp: "#include <iostream>\n#include <vector>\n\nint main() {\n    std::vector<int> values{4, 8, 12};\n    int total = 0;\n\n    for (int value : values) {\n        total += value;\n    }\n\n    std::cout << \"Total: \" << total << \"\\n\";\n    return 0;\n}\n",
  java: "import java.util.List;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> values = List.of(4, 8, 12);\n        int total = 0;\n\n        for (int value : values) {\n            total += value;\n        }\n\n        System.out.println(\"Total: \" + total);\n    }\n}\n",
  r: "values <- c(4, 8, 12)\ntotal <- sum(values)\nmessage <- paste(\"Total:\", total)\nprint(message)\n",
  html: "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"UTF-8\" />\n    <title>CodeVision preview</title>\n  </head>\n  <body>\n    <main class=\"card\">\n      <h1>Hello, CodeVision</h1>\n      <p>Your workspace is ready.</p>\n    </main>\n  </body>\n</html>\n",
  css: ":root {\n  color-scheme: dark;\n  font-family: system-ui, sans-serif;\n}\n\n.card {\n  max-width: 36rem;\n  margin: 4rem auto;\n  padding: 2rem;\n  border: 1px solid #29435d;\n  border-radius: 1rem;\n}\n",
  javascript: "const values = [4, 8, 12];\nlet total = 0;\n\nfor (const value of values) {\n  total += value;\n}\n\nconsole.log(`Total: ${total}`);\n"
};
const languageLabels: Record<Language, string> = { python: "Python", c: "C", cpp: "C++", java: "Java", r: "R", html: "HTML", css: "CSS", javascript: "JavaScript" };
const initialFiles: ProjectFile[] = [
  { id: "main-py", name: "main.py", language: "python", content: samples.python },
  { id: "main-c", name: "main.c", language: "c", content: samples.c },
  { id: "main-cpp", name: "main.cpp", language: "cpp", content: samples.cpp },
  { id: "main-java", name: "Main.java", language: "java", content: samples.java },
  { id: "index-html", name: "index.html", language: "html", content: samples.html },
  { id: "styles-css", name: "styles.css", language: "css", content: samples.css },
  { id: "app-js", name: "app.js", language: "javascript", content: samples.javascript }
];
function buildPreviewDocument(files: ProjectFile[]): string {
  const html = files.find(file => file.language === "html")?.content || samples.html;
  const css = files.filter(file => file.language === "css").map(file => file.content).join("\n");
  const js = files.filter(file => file.language === "javascript").map(file => file.content).join("\n");
  const csp = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;\">";
  const bridge = '<script>(() => { const send = (level, args) => parent.postMessage({ __codevision: true, kind: "console", level, text: args.map(value => { try { return typeof value === "string" ? value : JSON.stringify(value); } catch { return String(value); } }).join(" ") }, "*"); ["log", "info", "warn", "error"].forEach(level => { const original = console[level].bind(console); console[level] = (...args) => { send(level, args); original(...args); }; }); addEventListener("error", event => send("error", [event.message])); parent.postMessage({ __codevision: true, kind: "ready" }, "*"); })();</script>';
  const styleTag = css ? "<style>\n" + css + "\n</style>" : "";
  const scriptTag = js ? "<script>\n" + js.replace(/<\/script/gi, "<\\/script") + "\n</script>" : "";
  let documentText = html;
  if (/<head[^>]*>/i.test(documentText)) documentText = documentText.replace(/<head[^>]*>/i, match => match + csp + styleTag + bridge);
  else documentText = csp + styleTag + bridge + documentText;
  if (scriptTag) {
    if (/<\/body>/i.test(documentText)) documentText = documentText.replace(/<\/body>/i, scriptTag + "</body>");
    else documentText += scriptTag;
  }
  return documentText;
}
function languageFor(name: string): Language {
  const ext = name.split(".").pop()?.toLowerCase();
  return ({ py: "python", c: "c", h: "c", cpp: "cpp", cc: "cpp", java: "java", r: "r", html: "html", htm: "html", css: "css", js: "javascript", mjs: "javascript", ts: "javascript", jsx: "javascript", tsx: "javascript" } as Record<string, Language>)[ext ?? ""] ?? "python";
}

const WORKSPACE_STORAGE_KEY = "codevision.workspace.v1";
function loadWorkspaceFiles(): ProjectFile[] {
  try {
    const saved = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!saved) return initialFiles;
    const parsed: unknown = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(file =>
      file && typeof file.id === "string" && typeof file.name === "string" &&
      typeof file.content === "string" && typeof file.language === "string" &&
      Object.prototype.hasOwnProperty.call(languageLabels, file.language)
    )) return parsed as ProjectFile[];
  } catch {
    // Ignore unavailable storage or invalid saved data and use starter files.
  }
  return initialFiles;
}
export default function App() {
  const [files, setFiles] = useState<ProjectFile[]>(loadWorkspaceFiles);
  const [activeId, setActiveId] = useState("main-py");
  const [openIds, setOpenIds] = useState(["main-py", "app-js", "index-html"]);
  const [bottomTab, setBottomTab] = useState<"terminal" | "problems" | "output">("terminal");
  const [rightTab, setRightTab] = useState<"visualizer" | "preview">("visualizer");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bottomOpen, setBottomOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const [executionStatus, setExecutionStatus] = useState<"idle" | "loading" | "running" | "success" | "error" | "timeout">("idle");
  const [executionEvents, setExecutionEvents] = useState<RuntimeEvent[]>([]);
  const [executionOutput, setExecutionOutput] = useState<string[]>([]);
  const [selectedEventIndex, setSelectedEventIndex] = useState(-1);
  const [isReplayPlaying, setIsReplayPlaying] = useState(false);
  const [previewDocument, setPreviewDocument] = useState("");
  const [previewOutput, setPreviewOutput] = useState<string[]>([]);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [breakpoints, setBreakpoints] = useState<number[]>([]);
  const [cursorLine, setCursorLine] = useState(1);
  const [watchInput, setWatchInput] = useState("total");
  const [watches, setWatches] = useState<string[]>(["total"]);
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const breakpointDecorationsRef = useRef<string[]>([]);
  const previewFrameRef = useRef<HTMLIFrameElement | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeFile = files.find(file => file.id === activeId) ?? files[0];
  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(files));
    } catch {
      setNotice("This browser could not save the workspace locally. Copy important code before closing the tab.");
    }
  }, [files]);
  const timelineIndex = executionEvents.length ? (selectedEventIndex < 0 ? executionEvents.length - 1 : Math.min(selectedEventIndex, executionEvents.length - 1)) : -1;
  const selectedEvent = timelineIndex >= 0 ? executionEvents[timelineIndex] : null;
  const variableSnapshot = executionEvents.slice(0, timelineIndex + 1).reduce<Record<string, string>>((snapshot, event) => {
    if ((event.kind === "variable.created" || event.kind === "variable.updated") && typeof event.payload.name === "string") snapshot[event.payload.name] = String(event.payload.value ?? "");
    return snapshot;
  }, {});
  const callStack = executionEvents.slice(0, timelineIndex + 1).reduce<string[]>((stack, event) => {
    const name = typeof event.payload.function === "string" ? event.payload.function : "";
    if (event.kind === "function.entered" && name) stack.push(name);
    if (event.kind === "function.exited" && name) { const index = stack.lastIndexOf(name); if (index >= 0) stack.splice(index, 1); }
    return stack;
  }, []);
  useEffect(() => {
    if (!editorRef.current) return;
    breakpointDecorationsRef.current = editorRef.current.deltaDecorations(
      breakpointDecorationsRef.current,
      breakpoints.map(line => ({
        range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 },
        options: {
          isWholeLine: true,
          glyphMarginClassName: "cv-breakpoint-glyph",
          className: "cv-breakpoint-line",
          overviewRuler: { color: "#ef6b75", position: 2 }
        }
      }))
    );
  }, [breakpoints, activeId]);
  useEffect(() => {
    const receivePreviewMessage = (event: MessageEvent) => {
      if (event.source !== previewFrameRef.current?.contentWindow || event.data?.__codevision !== true) return;
      if (event.data.kind === "console") {
        setPreviewOutput(current => [...current.slice(-99), `[${String(event.data.level).toUpperCase()}] ${String(event.data.text).slice(0, 2000)}`]);
      } else if (event.data.kind === "ready") {
        setExecutionStatus("success");
        setNotice("Preview ready — JavaScript runs inside an isolated browser frame.");
      }
    };
    window.addEventListener("message", receivePreviewMessage);
    return () => window.removeEventListener("message", receivePreviewMessage);
  }, []);
  useEffect(() => {
    if (!isReplayPlaying || executionEvents.length < 1) return;
    const timer = window.setInterval(() => {
      setSelectedEventIndex(current => {
        const currentIndex = current < 0 ? executionEvents.length - 1 : current;
        if (currentIndex >= executionEvents.length - 1) { setIsReplayPlaying(false); return currentIndex; }
        return currentIndex + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [isReplayPlaying, executionEvents.length]);
  useEffect(() => {
    if (!selectedEvent?.source.line || !editorRef.current) return;
    editorRef.current.revealLineInCenter(selectedEvent.source.line);
    editorRef.current.setPosition({ lineNumber: selectedEvent.source.line, column: 1 });
  }, [timelineIndex, selectedEvent?.source.line]);
  const updateContent = (content: string | undefined) => setFiles(current => current.map(file => file.id === activeId ? { ...file, content: content ?? "" } : file));
  const selectFile = (file: ProjectFile) => { setActiveId(file.id); setOpenIds(current => current.includes(file.id) ? current : [...current, file.id]); };
  const closeTab = (id: string) => { const next = openIds.filter(item => item !== id); setOpenIds(next); if (activeId === id) setActiveId(next[next.length - 1] ?? files[0].id); };
  const addFile = () => { const name = `untitled-${files.length + 1}.py`; const file = { id: `file-${Date.now()}`, name, language: languageFor(name), content: "# Start writing your program here\n" }; setFiles(current => [...current, file]); selectFile(file); setNotice(`${name} added to this workspace`); };
  const runProgram = () => {
    if (activeFile.language === "html" || activeFile.language === "css" || activeFile.language === "javascript") {
      setPreviewOutput([]);
      setExecutionOutput([]);
      setExecutionEvents([]);
      setSelectedEventIndex(-1);
      setIsReplayPlaying(false);
      setExecutionStatus("loading");
      setRightTab("preview");
      setPreviewDocument(buildPreviewDocument(files));
      setPreviewVersion(current => current + 1);
      setBottomTab("output");
      setBottomOpen(true);
      setNotice("Building isolated HTML/CSS/JavaScript preview…");
      return;
    }
    if (activeFile.language !== "python") {
      setExecutionStatus("idle");
      setNotice(`${languageLabels[activeFile.language]} is available in the editor. Its native execution and step-by-step trace engine are not connected yet; no fake execution is shown.`);
      return;
    }
    if (activeFile.content.length > 20000) { setNotice("This Phase 3 runner accepts source files up to 20,000 characters."); return; }
    workerRef.current?.terminate();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsReplayPlaying(false); setExecutionEvents([]); setSelectedEventIndex(-1); setExecutionOutput([]); setExecutionStatus("loading");
    setBottomTab("terminal"); setBottomOpen(true); setNotice("Starting isolated Python WebAssembly runtime…");
    const worker = new Worker("/python.worker.js"); workerRef.current = worker;
    worker.onmessage = (message: MessageEvent) => {
      const data = message.data;
      if (data.type === "ready") {
        setExecutionStatus("running"); setNotice("Python runtime ready — executing locally in your browser.");
        timeoutRef.current = setTimeout(() => { worker.terminate(); workerRef.current = null; setExecutionStatus("timeout"); setExecutionOutput(current => [...current, "\nExecution stopped: 8-second time limit reached."]); }, 8000);
      } else if (data.type === "output") {
        setExecutionOutput(current => [...current, String(data.text).slice(0, 10000)].join("").slice(0, 50000).split(/(?<=\n)/));
      } else if (data.type === "event") {
        setExecutionEvents(current => [...current.slice(-249), data.event as RuntimeEvent]);
      } else if (data.type === "finished") {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setExecutionStatus(data.ok ? "success" : "error");
        setNotice(data.ok ? "Python program completed." : "Python program finished with an error.");
        worker.terminate(); workerRef.current = null;
      } else if (data.type === "fatal") {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setExecutionStatus("error"); setExecutionOutput(current => [...current, String(data.message)]);
        setNotice("Python runtime could not start. Check your internet connection and try again.");
        worker.terminate(); workerRef.current = null;
      }
    };
    worker.onerror = () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); setExecutionStatus("error"); setNotice("Python worker failed to load."); worker.terminate(); workerRef.current = null; };
    worker.postMessage({ type: "run", code: activeFile.content });
  };
  const toggleBreakpoint = () => setBreakpoints(current => current.includes(cursorLine) ? current.filter(line => line !== cursorLine) : [...current, cursorLine].sort((a,b) => a-b));
  const addWatch = () => { const expression = watchInput.trim(); if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(expression) && !watches.includes(expression)) setWatches(current => [...current, expression]); setWatchInput(""); };
  const explanation = selectedEvent ? ({ "program.started": "The Python runtime has begun executing your source file.", "line.started": "Execution reached this source line. Use the event timeline to inspect what happened before and after it.", "variable.created": "A new variable was assigned a value for the first time.", "variable.updated": "An existing variable received a new value. Compare this snapshot with earlier events.", "function.entered": "A function call added a new frame to the call stack.", "function.exited": "The function returned and its frame was removed from the call stack.", "loop.iteration": "The loop advanced through another iteration.", "exception": "The runtime reported an exception. Check the output panel for the error message.", "exception.raised": "Python raised an error while running this line. Read the error output, then inspect the highlighted source line.", "program.finished": "The program completed. Review the final variable snapshot and output." } as Record<string,string>)[selectedEvent.kind] ?? "This runtime event records a change in program execution. Inspect its payload and source line for details." : "Run a supported program to receive a plain-language explanation of each captured runtime event. Python currently provides the full execution trace; web files provide a live browser preview.";
  const lessons = [{id:"variables",title:"Variables and values",description:"Run the Python sample and inspect how variables appear and change in the Variables panel."},{id:"functions",title:"Function calls",description:"Run the greeting sample and follow function.entered and function.exited events in the timeline."},{id:"loops",title:"Loops and iteration",description:"Run the C++ sample to see its code structure; Python runtime events currently provide the live loop trace."}];
  const copyCode = async () => { try { await navigator.clipboard.writeText(activeFile.content); setNotice("Code copied to clipboard"); } catch { setNotice("Clipboard access is unavailable in this browser"); } };
  return <main className="ide-shell">
    <header className="ide-topbar">
      <a className="ide-brand" href="#"><span className="brand-icon"><Code2 size={19}/></span><span>Code<span>Vision</span></span></a>
      <div className="project-crumb"><ChevronRight size={13}/><span>My workspace</span><ChevronRight size={13}/><strong>visual-lab</strong><span className="saved-dot"/> <small>Saved on this device</small></div>
      <div className="top-actions"><button className="icon-button mobile-sidebar" title="Toggle files" onClick={() => setSidebarOpen(!sidebarOpen)}><LayoutPanelLeft size={16}/></button><button className="icon-button" title="Settings"><Settings2 size={16}/></button><button className="run-ide" onClick={runProgram}><Play size={14} fill="currentColor"/> Run <span>⌘ ↵</span></button></div>
    </header>
    <div className="ide-body">
      {sidebarOpen && <aside className="file-sidebar">
        <div className="side-heading"><span>EXPLORER</span><div><button className="tiny-icon" title="New file" onClick={addFile}><FilePlus2 size={15}/></button><button className="tiny-icon" title="Search files"><Search size={14}/></button></div></div>
        <div className="project-root"><ChevronDown size={14}/><FolderOpen size={15}/><strong>VISUAL-LAB</strong><button className="tiny-icon root-add" onClick={addFile} title="Add file"><Plus size={14}/></button></div>
        <div className="file-list">{files.map(file => <button key={file.id} className={`file-item ${activeId === file.id ? "selected" : ""}`} onClick={() => selectFile(file)}><FileCode2 size={15} className={`file-type ${file.language}`}/><span>{file.name}</span>{openIds.includes(file.id) && <i/>}</button>)}</div>
        <div className="sidebar-bottom"><div className="side-heading"><span>OUTLINE</span><ChevronRight size={13}/></div><div className="outline-empty">Symbols will appear here<br/>as your code grows.</div></div>
      </aside>}
      <section className="main-workspace">
        <div className="tab-strip">{openIds.map(id => { const file = files.find(item => item.id === id); if (!file) return null; return <div key={id} className={`editor-tab ${activeId === id ? "active" : ""}`}><button onClick={() => setActiveId(id)}><FileCode2 size={14}/>{file.name}</button><button className="tab-close" title={`Close ${file.name}`} onClick={() => closeTab(id)}><X size={13}/></button></div>; })}<button className="tab-add" onClick={addFile} title="New file"><Plus size={15}/></button><div className="tab-spacer"/><button className="icon-button" title="Copy code" onClick={copyCode}><Command size={14}/></button></div>
        <div className="editor-toolbar"><div className="breadcrumb"><span>visual-lab</span><ChevronRight size={12}/><strong>{activeFile.name}</strong></div><div className="editor-tools"><span className="language-pill">{languageLabels[activeFile.language]}</span><button className="icon-button" title="Editor layout"><Maximize2 size={14}/></button></div></div>
        <div className="editor-canvas"><Editor key={activeFile.id} height="100%" language={activeFile.language} onMount={(instance) => { editorRef.current = instance; instance.onDidChangeCursorPosition(position => setCursorLine(position.position.lineNumber)); }} value={activeFile.content} onChange={updateContent} theme="vs-dark" options={{automaticLayout:true,minimap:{enabled:false},fontSize:14,lineHeight:24,fontFamily:"'JetBrains Mono', 'SFMono-Regular', Consolas, monospace",fontLigatures:true,scrollBeyondLastLine:false,wordWrap:"on",padding:{top:18,bottom:18},renderLineHighlight:"all",smoothScrolling:true,cursorBlinking:"smooth",bracketPairColorization:{enabled:true},guides:{indentation:true,highlightActiveIndentation:true},suggest:{showWords:true},tabSize:2}} loading={<div className="editor-loading">Loading editor workspace…</div>}/></div>
        {bottomOpen && <section className="bottom-panel"><div className="bottom-tabs"><button className={bottomTab === "terminal" ? "chosen" : ""} onClick={() => setBottomTab("terminal")}><Terminal size={14}/> TERMINAL</button><button className={bottomTab === "problems" ? "chosen" : ""} onClick={() => setBottomTab("problems")}><AlertCircle size={14}/> PROBLEMS <span className="count">0</span></button><button className={bottomTab === "output" ? "chosen" : ""} onClick={() => setBottomTab("output")}><Activity size={14}/> OUTPUT</button><div className="bottom-fill"/><button className="tiny-icon" title="Hide panel" onClick={() => setBottomOpen(false)}><X size={14}/></button></div>
          <div className="terminal-content">{bottomTab === "terminal" || bottomTab === "output" ? <><div className="terminal-line"><span className="terminal-prompt">cv</span><span className="terminal-path">~/visual-lab</span><span className="terminal-symbol">$</span><span>{executionStatus === "loading" ? (activeFile.language === "python" ? "Loading Python WebAssembly…" : "Preparing browser preview…") : executionStatus === "running" ? "Running " + activeFile.name + "…" : executionStatus === "success" ? "Process finished successfully." : executionStatus === "error" ? "Process finished with errors." : executionStatus === "timeout" ? "Execution timed out." : "Ready — press Run to execute " + activeFile.name + "."}</span></div><div className="runtime-output">{executionOutput.length || previewOutput.length ? [...executionOutput, ...previewOutput].map((line, index) => <div key={index}>{line}</div>) : <div className="terminal-hint">Python runs in a browser WebAssembly worker with event tracing. HTML/CSS/JavaScript run in an isolated browser preview with console capture. C, C++ and Java are editor-ready; their execution engines are not connected yet. No source code is sent to the CodeVision API.</div>}</div></> : <div className="panel-empty"><AlertCircle size={17}/> {executionEvents.length ? `${executionEvents.length} runtime events captured.` : "No problems reported by the runtime."}</div>}</div>
        </section>}
        {!bottomOpen && <button className="show-bottom" onClick={() => setBottomOpen(true)}><PanelBottom size={14}/> Show panel</button>}
        <div className="statusbar"><span><GitBranch size={12}/> main*</span><span>UTF-8</span><span>{activeFile.language.toUpperCase()}</span><span>Ln 1, Col 1</span><span className="status-spacer"/><span><Zap size={12}/> CodeVision IDE · Visual Learning</span></div>
      </section>
      <aside className="inspector">
        <div className="inspector-tabs"><button className={rightTab === "visualizer" ? "active" : ""} onClick={() => setRightTab("visualizer")}><Activity size={14}/> VISUALIZER</button><button className={rightTab === "preview" ? "active" : ""} onClick={() => setRightTab("preview")}><AppWindow size={14}/> PREVIEW</button></div>
        {rightTab === "visualizer" ? <div className="inspector-content">
          <div className="inspector-title"><div><span className={executionStatus === "running" ? "live-dot active" : "live-dot"}/> EXECUTION MAP</div><span className="coming">{executionEvents.length ? `${executionEvents.length} EVENTS` : "READY TO RUN"}</span></div>
          <div className="visualizer-workbench">
            <div className="replay-toolbar"><div><span className="replay-label">EVENT REPLAY</span><strong>{timelineIndex >= 0 ? `${timelineIndex + 1} / ${executionEvents.length}` : "— / —"}</strong></div>
              <div className="replay-actions"><button title="Previous event" disabled={timelineIndex <= 0} onClick={() => { setIsReplayPlaying(false); setSelectedEventIndex(Math.max(0, timelineIndex - 1)); }}>‹</button><button title="Follow latest event" onClick={() => { setIsReplayPlaying(false); setSelectedEventIndex(-1); }}>LIVE</button><button title="Next event" disabled={timelineIndex < 0 || timelineIndex >= executionEvents.length - 1} onClick={() => { setIsReplayPlaying(false); setSelectedEventIndex(Math.min(executionEvents.length - 1, timelineIndex + 1)); }}>›</button></div>
            </div>
            <div className="timeline-track"><div style={{width: executionEvents.length > 1 ? `${Math.max(0, timelineIndex) / (executionEvents.length - 1) * 100}%` : executionEvents.length ? "100%" : "0%"}}/></div>
            <div className="current-event-card"><div className="event-card-top"><span>{selectedEvent ? selectedEvent.kind.replaceAll(".", " ") : "Waiting for execution"}</span><small>{selectedEvent?.source.line ? `LINE ${selectedEvent.source.line}` : "NO LINE"}</small></div><p>{selectedEvent ? JSON.stringify(selectedEvent.payload) : "Press Run to capture execution events. Use the arrows to inspect the event history."}</p></div>
            <ExecutionTutor event={selectedEvent} index={Math.max(0, timelineIndex)} total={executionEvents.length}
              onPrevious={() => { setIsReplayPlaying(false); setSelectedEventIndex(Math.max(0, timelineIndex - 1)); }}
              onNext={() => { setIsReplayPlaying(false); setSelectedEventIndex(Math.min(executionEvents.length - 1, timelineIndex + 1)); }}
              onPlay={() => { setSelectedEventIndex(0); setIsReplayPlaying(true); }}
              onPause={() => setIsReplayPlaying(false)}
              onReset={() => { setIsReplayPlaying(false); setSelectedEventIndex(executionEvents.length ? 0 : -1); }}
              playing={isReplayPlaying} variables={variableSnapshot} />
            <section className="inspector-section"><div className="section-heading"><strong>VARIABLES</strong><span>{Object.keys(variableSnapshot).length} tracked</span></div>
              {Object.entries(variableSnapshot).length ? <div className="variable-list">{Object.entries(variableSnapshot).map(([name, value]) => <div className="variable-row" key={name}><b>{name}</b><code>{value}</code></div>)}</div> : <div className="section-empty">Variable changes will appear here.</div>}
            </section>
            <section className="inspector-section"><div className="section-heading"><strong>WATCH</strong><span>{watches.length} expressions</span></div><div className="watch-entry"><input aria-label="Watch variable name" value={watchInput} onChange={event => setWatchInput(event.target.value)} onKeyDown={event => { if (event.key === "Enter") addWatch(); }} placeholder="variable name"/><button onClick={addWatch}>Add</button></div>{watches.map(name => <div className="watch-row" key={name}><code>{name}</code><strong>{Object.prototype.hasOwnProperty.call(variableSnapshot,name) ? variableSnapshot[name] : "not in current snapshot"}</strong><button aria-label={`Remove ${name}`} onClick={() => setWatches(current => current.filter(item => item !== name))}>×</button></div>)}</section>
            <section className="inspector-section"><div className="section-heading"><strong>CALL STACK</strong><span>{callStack.length} frames</span></div>
              {callStack.length ? <div className="stack-list">{[...callStack].reverse().map((name, index) => <div className="stack-row" key={index}><span>{String(index + 1).padStart(2, "0")}</span><b>{name}()</b></div>)}</div> : <div className="section-empty">No active function frames at this event.</div>}
            </section>
            <section className="inspector-section event-history-section"><div className="section-heading"><strong>EVENT TIMELINE</strong><span>{executionEvents.length} total</span></div>
              <div className="event-history">{executionEvents.slice(-80).map((event, index) => { const absoluteIndex = executionEvents.length - Math.min(80, executionEvents.length) + index; return <button key={event.sequence} className={absoluteIndex === timelineIndex ? "event-row selected" : "event-row"} onClick={() => setSelectedEventIndex(absoluteIndex)}><span className="event-sequence">{String(event.sequence).padStart(3, "0")}</span><b>{event.kind}</b><small>{event.source.line ? `L${event.source.line}` : "—"}</small></button>; })}{!executionEvents.length && <div className="section-empty">Run Python to populate the execution timeline.</div>}</div>
            </section>
            <section className="inspector-section debugger-section"><div className="section-heading"><strong>DEBUGGER</strong><span>{breakpoints.length} breakpoints</span></div><div className="debugger-actions"><button onClick={toggleBreakpoint}>＋ Breakpoint at line {cursorLine}</button><button onClick={() => setBreakpoints([])}>Clear all</button></div>{breakpoints.map(line => <button className="breakpoint-row" key={line} onClick={() => { editorRef.current?.revealLineInCenter(line); editorRef.current?.setPosition({lineNumber:line,column:1}); }}>● <span>{activeFile.name}</span><b>Line {line}</b><i onClick={event => { event.stopPropagation(); setBreakpoints(current => current.filter(item => item !== line)); }}>×</i></button>)}<p className="debugger-note">Breakpoints are saved as editor markers in this session. They do not pause execution yet; event replay remains post-run inspection.</p></section>
            <section className="inspector-section"><div className="section-heading"><strong>EXPLAIN THIS EVENT</strong><span>LEARNING</span></div><p className="event-explanation">{explanation}</p></section>
            <section className="inspector-section"><div className="section-heading"><strong>GUIDED LESSONS</strong><span>{completedLessons.length}/3 complete</span></div>{lessons.map(lesson => <div className="lesson-row" key={lesson.id}><div><b>{lesson.title}</b><p>{lesson.description}</p></div><button className={completedLessons.includes(lesson.id) ? "lesson-done" : ""} onClick={() => setCompletedLessons(current => current.includes(lesson.id) ? current.filter(id => id !== lesson.id) : [...current, lesson.id])}>{completedLessons.includes(lesson.id) ? "Done" : "Mark done"}</button></div>)}</section>
            <div className="visualizer-footnote">Visual Learning Engine turns captured runtime events into flow diagrams, loop rounds, condition branches and variable-memory cards. Replay inspects recorded events; it does not pause the live runtime.</div>
          </div>
        </div> : <div className="preview-pane">{previewDocument ? <iframe key={previewVersion} ref={previewFrameRef} className="live-preview-frame" title="CodeVision live preview" sandbox="allow-scripts" srcDoc={previewDocument}/> : <div className="preview-placeholder"><AppWindow size={25}/><strong>Live preview</strong><p>Open an HTML, CSS or JavaScript file and press Run to refresh the isolated preview.</p></div>}{files.some(file => file.language === "html") && <HtmlDomTree html={files.find(file => file.language === "html")?.content ?? ""}/>}</div>}
        <div className="inspector-footer"><span>EVENT PROTOCOL</span><b>v1.0.0</b></div>
      </aside>
    </div>
    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}><X size={13}/></button></div>}
  </main>;
}
