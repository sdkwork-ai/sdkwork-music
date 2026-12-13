import { useEffect, useRef, useState } from "react";

export interface MusicTask {
  id: string;
  prompt: string;
  style: string;
  status: "processing" | "completed" | "failed";
  progress: number;
  audioUrl?: string;
  coverUrl?: string;
  title?: string;
}

export interface AIMusicPageProps {
  /** Host-injected generation backed by the generated app SDK. */
  onGenerate?: (input: {
    prompt: string;
    lyrics: string;
    styleTags: string[];
    instrumental: boolean;
    mode: "simple" | "custom";
  }) => Promise<MusicTask>;
  onPlayTask?: (task: MusicTask) => void;
  initialTasks?: MusicTask[];
}

const QUICK_STYLES = ["pop", "lo-fi", "rock", "electronic", "hip-hop", "jazz", "folk", "classical"];

/**
 * Suno-aligned AI music creation page for mobile React hosts.
 *
 * Without a host handler the page runs in demo mode: submissions create a
 * local task whose progress advances to completion, which keeps the shared
 * package usable in previews. Hosts wire `onGenerate` to the music app SDK
 * (`generations.create` + polling `generations.retrieve`) for real renders.
 */
export function AIMusicPage({ onGenerate, onPlayTask, initialTasks }: AIMusicPageProps) {
  const [mode, setMode] = useState<"create" | "library">("create");
  const [simpleMode, setSimpleMode] = useState(true);
  const [instrumental, setInstrumental] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [style, setStyle] = useState("pop");
  const [tasks, setTasks] = useState<MusicTask[]>(initialTasks ?? []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearInterval(id)), []);

  async function handleGenerate() {
    if (submitting || prompt.trim() === "") {
      setError(prompt.trim() === "" ? "Describe the song you want to create." : null);
      return;
    }
    setSubmitting(true);
    setError(null);
    const input = {
      prompt: prompt.trim(),
      lyrics: lyrics.trim(),
      styleTags: [style],
      instrumental,
      mode: simpleMode ? ("simple" as const) : ("custom" as const),
    };
    try {
      const task = onGenerate
        ? await onGenerate(input)
        : {
            id: `demo-${Date.now()}`,
            prompt: input.prompt,
            style,
            status: "processing" as const,
            progress: 5,
            title: input.prompt.slice(0, 48),
          };
      setTasks((prev) => [task, ...prev]);
      setMode("library");
      if (!onGenerate) {
        const timer = window.setInterval(() => {
          setTasks((prev) =>
            prev.map((item) => {
              if (item.id !== task.id) return item;
              const progress = Math.min(100, item.progress + 20);
              return { ...item, progress, status: progress >= 100 ? "completed" : "processing" };
            }),
          );
        }, 700);
        timers.current.push(timer);
        window.setTimeout(() => window.clearInterval(timer), 4200);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-full flex-col bg-[#121212] text-white">
      <div className="flex items-center gap-2 px-4 pt-4" role="tablist" aria-label="AI music">
        {(["create", "library"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mode === tab}
            onClick={() => setMode(tab)}
            className={`rounded-full px-4 py-2 text-sm ${mode === tab ? "bg-white font-semibold text-black" : "bg-white/10 text-white/70"}`}
          >
            {tab === "create" ? "Create" : "My songs"}
          </button>
        ))}
      </div>

      {mode === "create" ? (
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
          <div className="flex gap-2" role="tablist" aria-label="Creation mode">
            <button
              type="button"
              role="tab"
              aria-selected={simpleMode}
              onClick={() => setSimpleMode(true)}
              className={`flex-1 rounded-xl border px-3 py-3 text-left ${simpleMode ? "border-purple-400 bg-purple-500/20" : "border-white/10 bg-[#222]"}`}
            >
              <span className="block font-semibold">Simple</span>
              <span className="text-xs text-white/50">Describe it, Suno-style generation does the rest</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!simpleMode}
              onClick={() => setSimpleMode(false)}
              className={`flex-1 rounded-xl border px-3 py-3 text-left ${!simpleMode ? "border-purple-400 bg-purple-500/20" : "border-white/10 bg-[#222]"}`}
            >
              <span className="block font-semibold">Custom</span>
              <span className="text-xs text-white/50">Your lyrics + style of music</span>
            </button>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-medium">Song description</span>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="A dreamy synth-pop song about driving through a neon city at night…"
              className="h-24 w-full resize-none rounded-2xl border border-white/10 bg-[#222] p-4 outline-none placeholder:text-white/30 focus:border-purple-400"
            />
          </label>

          {!simpleMode && !instrumental ? (
            <label className="block">
              <span className="mb-2 block text-sm font-medium">
                Lyrics <span className="text-xs text-white/40">optional</span>
              </span>
              <textarea
                value={lyrics}
                onChange={(event) => setLyrics(event.target.value)}
                placeholder="Write or paste your lyrics…"
                className="h-28 w-full resize-none rounded-2xl border border-white/10 bg-[#222] p-4 outline-none placeholder:text-white/30 focus:border-purple-400"
              />
            </label>
          ) : null}

          <div>
            <span className="mb-2 block text-sm font-medium">Style of music</span>
            <div className="flex flex-wrap gap-2">
              {QUICK_STYLES.map((candidate) => (
                <button
                  key={candidate}
                  type="button"
                  aria-pressed={style === candidate}
                  onClick={() => setStyle(candidate)}
                  className={`rounded-full px-3 py-2 text-sm ${style === candidate ? "bg-white font-medium text-black" : "bg-[#222] text-white/70"}`}
                >
                  {candidate}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl bg-[#222] px-4 py-3">
            <span className="text-sm font-medium">Instrumental</span>
            <input
              type="checkbox"
              checked={instrumental}
              onChange={(event) => setInstrumental(event.target.checked)}
              aria-label="Instrumental"
            />
          </label>

          {error ? (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            disabled={submitting}
            onClick={handleGenerate}
            className="w-full rounded-full bg-white py-4 font-bold text-black disabled:opacity-50"
          >
            {submitting ? "Creating…" : "Create song"}
          </button>
          {!onGenerate ? <p className="text-center text-xs text-white/40">Demo mode — connect the music app SDK to render real audio.</p> : null}
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
          {tasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center text-white/40">
              <p>No songs yet</p>
              <button
                type="button"
                onClick={() => setMode("create")}
                className="mt-4 rounded-full bg-white/10 px-5 py-2 text-sm text-white/80"
              >
                Create your first song
              </button>
            </div>
          ) : (
            tasks.map((task) => (
              <article key={task.id} className="rounded-2xl bg-[#222] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{task.title ?? task.prompt}</h3>
                    <p className="truncate text-xs text-white/50">
                      {task.style} · {task.status}
                    </p>
                  </div>
                  {task.status === "completed" ? (
                    <button
                      type="button"
                      onClick={() => onPlayTask?.(task)}
                      className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black"
                    >
                      Play
                    </button>
                  ) : null}
                </div>
                {task.status === "processing" ? (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/40" aria-label={`Progress ${task.progress}%`}>
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: `${task.progress}%` }} />
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>
      )}
    </div>
  );
}
