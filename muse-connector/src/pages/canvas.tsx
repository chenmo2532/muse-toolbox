import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type NodeKind = "file" | "prompt" | "result";
type CanvasNode = { id: string; kind: NodeKind; title: string; content: string; x: number; y: number; next: string | null };
const key = "muse-toolbox:canvas:v1";
const starter: CanvasNode[] = [
  { id: "input", kind: "file", title: "项目文件", content: "在这里描述输入文件或文件夹", x: 40, y: 70, next: "task" },
  { id: "task", kind: "prompt", title: "处理任务", content: "写下希望 Muse 完成的步骤", x: 330, y: 70, next: "output" },
  { id: "output", kind: "result", title: "预期结果", content: "写下输出格式与检查标准", x: 620, y: 70, next: null },
];
const kinds: NodeKind[] = ["file", "prompt", "result"];

function validNodes(value: unknown): value is CanvasNode[] {
  return Array.isArray(value) && value.length <= 100 && value.every(item => item && typeof item.id === "string" &&
    kinds.includes(item.kind) && typeof item.title === "string" && typeof item.content === "string" &&
    Number.isFinite(item.x) && Number.isFinite(item.y) && (item.next === null || typeof item.next === "string"));
}

export default function Canvas() {
  const { language } = useLanguage();
  const en = language === "en";
  const ja = language === "ja";
  const label = (zh: string, english: string, japanese: string) => en ? english : ja ? japanese : zh;
  const [nodes, setNodes] = useState<CanvasNode[]>(() => {
    try { const saved = JSON.parse(localStorage.getItem(key) ?? "null"); return validNodes(saved) ? saved : starter; }
    catch { return starter; }
  });
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const drag = useRef<{ id: string; startX: number; startY: number; x: number; y: number } | null>(null);
  const active = nodes.find(node => node.id === selected);

  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(nodes)); } catch { /* Private storage may be unavailable. */ } }, [nodes]);
  const update = (id: string, patch: Partial<CanvasNode>) => setNodes(current => current.map(node => node.id === id ? { ...node, ...patch } : node));
  const add = (kind: NodeKind) => {
    const id = crypto.randomUUID();
    setNodes(current => [...current, { id, kind, title: kind === "file" ? label("文件", "File", "ファイル") : kind === "prompt" ? label("任务", "Task", "タスク") : label("结果", "Result", "結果"), content: "", x: 45 + current.length * 35, y: 260 + current.length * 25, next: null }]);
    setSelected(id);
  };
  const remove = (id: string) => { setNodes(current => current.filter(node => node.id !== id).map(node => node.next === id ? { ...node, next: null } : node)); setSelected(null); };
  const exportCanvas = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ format: "muse-toolbox-canvas", version: 1, nodes }, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "muse-toolbox-canvas.json"; anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const importCanvas = async (file?: File) => {
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw Error();
      const data = JSON.parse(await file.text());
      if (data?.format !== "muse-toolbox-canvas" || data.version !== 1 || !validNodes(data.nodes)) throw Error();
      const ids = new Set(data.nodes.map((node: CanvasNode) => node.id));
      if (ids.size !== data.nodes.length || data.nodes.some((node: CanvasNode) => node.next && !ids.has(node.next))) throw Error();
      setNodes(data.nodes); setSelected(null); setMessage(label("画布已导入", "Canvas imported", "キャンバスを読み込みました"));
    } catch { setMessage(label("文件格式无效", "Invalid canvas file", "無効なファイルです")); }
    if (fileRef.current) fileRef.current.value = "";
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const item = drag.current;
    update(item.id, { x: Math.max(0, item.x + event.clientX - item.startX), y: Math.max(0, item.y + event.clientY - item.startY) });
  };

  return <section className="page-stack">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">{label("任务画布", "Task canvas", "タスクキャンバス")}</h2><p className="text-sm text-muted-foreground">{label("设计和保存工作流。当前画布不会执行文件操作或命令。", "Design and save workflows. This canvas does not execute file operations or commands.", "ワークフローを設計・保存します。ファイル操作やコマンドは実行しません。")}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={exportCanvas}><Download data-icon="inline-start" />{label("导出", "Export", "書き出し")}</Button><Button variant="outline" onClick={() => fileRef.current?.click()}><Upload data-icon="inline-start" />{label("导入", "Import", "読み込み")}</Button><input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={event => void importCanvas(event.target.files?.[0])} /></div></div>
    <div className="flex flex-wrap gap-2"><Button size="sm" onClick={() => add("file")}><Plus data-icon="inline-start" />{label("文件节点", "File node", "ファイル")}</Button><Button size="sm" onClick={() => add("prompt")}><Plus data-icon="inline-start" />{label("任务节点", "Task node", "タスク")}</Button><Button size="sm" onClick={() => add("result")}><Plus data-icon="inline-start" />{label("结果节点", "Result node", "結果")}</Button></div>
    {message ? <p role="status" className="text-sm">{message}</p> : null}
    <div className="overflow-auto rounded-xl border bg-muted/20"><div className="relative min-h-[480px] min-w-[940px]" onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">{nodes.map(node => { const target = nodes.find(item => item.id === node.next); return target ? <path key={node.id} d={`M ${node.x + 230} ${node.y + 52} C ${node.x + 265} ${node.y + 52}, ${target.x - 35} ${target.y + 52}, ${target.x} ${target.y + 52}`} fill="none" stroke="currentColor" strokeWidth="2" className="text-primary/60" /> : null; })}</svg>
      {nodes.map(node => <button key={node.id} type="button" onClick={() => setSelected(node.id)} onPointerDown={event => { if (event.button !== 0) return; drag.current = { id: node.id, startX: event.clientX, startY: event.clientY, x: node.x, y: node.y }; event.currentTarget.parentElement?.setPointerCapture(event.pointerId); }} style={{ left: node.x, top: node.y, touchAction: "none" }} className={`absolute w-[230px] rounded-xl border bg-card p-4 text-left shadow-sm ${selected === node.id ? "border-primary ring-2 ring-primary/20" : ""}`}><span className="text-xs text-muted-foreground">{node.kind === "file" ? label("文件", "FILE", "ファイル") : node.kind === "prompt" ? label("任务", "TASK", "タスク") : label("结果", "RESULT", "結果")}</span><strong className="mt-1 block truncate">{node.title}</strong><span className="mt-1 block truncate text-xs text-muted-foreground">{node.content || label("点击编辑", "Click to edit", "クリックして編集")}</span></button>)}
    </div></div>
    {active ? <div className="rounded-xl border bg-card p-4"><div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">{label("编辑节点", "Edit node", "ノードを編集")}</h3><Button variant="ghost" size="sm" onClick={() => remove(active.id)}><Trash2 data-icon="inline-start" />{label("删除", "Delete", "削除")}</Button></div><div className="grid gap-3 sm:grid-cols-2"><label className="text-sm">{label("名称", "Title", "名前")}<Input value={active.title} maxLength={80} onChange={event => update(active.id, { title: event.target.value })} /></label><label className="text-sm">{label("下一步", "Next step", "次のステップ")}<select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={active.next ?? ""} onChange={event => update(active.id, { next: event.target.value || null })}><option value="">{label("无", "None", "なし")}</option>{nodes.filter(node => node.id !== active.id).map(node => <option key={node.id} value={node.id}>{node.title}</option>)}</select></label></div><label className="mt-3 block text-sm">{label("说明", "Details", "詳細")}<textarea className="mt-1 min-h-24 w-full rounded-md border bg-background p-2" value={active.content} maxLength={2000} onChange={event => update(active.id, { content: event.target.value })} /></label></div> : null}
  </section>;
}
