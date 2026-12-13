import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type {
  MusicAiGenerationProviderModel,
  MusicAiPromptTemplate,
  MusicAiStylePreset,
} from '../types/music';
import { musicService } from '../services/musicService';
import { newIdempotencyKey } from '../runtime/musicClient';

type CreateMode = 'simple' | 'custom';
type GenerationKind = 'create' | 'extend' | 'cover';

const FALLBACK_STYLES = ['pop', 'lo-fi', 'electronic', 'rock', 'ambient', 'hip-hop'];

export function CreatePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const submittingRef = useRef(false);

  const [mode, setMode] = useState<CreateMode>(params.get('mode') === 'extend' || params.get('mode') === 'cover' ? 'custom' : 'simple');
  const [kind, setKind] = useState<GenerationKind>(
    params.get('mode') === 'extend' ? 'extend' : params.get('mode') === 'cover' ? 'cover' : 'create',
  );
  const [prompt, setPrompt] = useState(params.get('prompt') ?? '');
  const [lyrics, setLyrics] = useState(params.get('lyrics') ?? '');
  const [styleText, setStyleText] = useState(params.get('style') ?? '');
  const [instrumental, setInstrumental] = useState(false);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [seedText, setSeedText] = useState('');
  const [duration, setDuration] = useState(120);
  const [variants, setVariants] = useState(2);
  const [referenceDriveUri, setReferenceDriveUri] = useState(params.get('referenceDriveUri') ?? '');
  const [providerModel, setProviderModel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [presets, setPresets] = useState<MusicAiStylePreset[]>([]);
  const [templates, setTemplates] = useState<MusicAiPromptTemplate[]>([]);
  const [models, setModels] = useState<MusicAiGenerationProviderModel[]>([]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [styleData, templateData, modelData] = await Promise.all([
        musicService.listStylePresets('active'),
        musicService.listPromptTemplates('active'),
        musicService.listGenerationProviderModels({ status: 'active' }),
      ]);
      if (cancelled) return;
      setPresets(styleData);
      setTemplates(templateData);
      setModels(modelData);
      const first = modelData[0];
      if (first) setProviderModel((prev) => prev || `${first.providerCode}:${first.modelName}`);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedModel = useMemo(
    () => models.find((m) => `${m.providerCode}:${m.modelName}` === providerModel) ?? models[0],
    [models, providerModel],
  );

  const styleChips = useMemo(() => {
    const fromPresets = presets.flatMap((p) => p.styleTags);
    return Array.from(new Set([...fromPresets, ...FALLBACK_STYLES])).slice(0, 14);
  }, [presets]);

  function toggleStyle(tag: string) {
    const current = styleText.split(',').map((s) => s.trim()).filter(Boolean);
    const next = current.includes(tag) ? current.filter((s) => s !== tag) : [...current, tag];
    setStyleText(next.join(', '));
  }

  function applyTemplate(template: MusicAiPromptTemplate) {
    const text = template.templateText.replace(/\{topic\}/g, prompt.trim() || 'my story');
    if (mode === 'custom' && lyrics.trim()) {
      setLyrics((prev) => (prev ? `${prev}\n${text}` : text));
    } else {
      setPrompt(text);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submittingRef.current) return;
    setError(null);

    const effectivePrompt = mode === 'simple' ? prompt.trim() : lyrics.trim() ? lyrics.trim() : prompt.trim();
    if (!effectivePrompt) {
      setError(mode === 'custom' ? 'Add lyrics or a prompt to create your song.' : 'Describe your song to create it.');
      return;
    }
    if (mode === 'custom' && !instrumental && !lyrics.trim() && !prompt.trim()) {
      setError('Add lyrics, or switch on Instrumental.');
      return;
    }
    if ((kind === 'extend' || kind === 'cover') && !referenceDriveUri.trim()) {
      setError('Extend / Cover needs a reference track. Pick it from a track page first.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const styleTags = styleText.split(',').map((s) => s.trim()).filter(Boolean);
      const task = await musicService.createGeneration(
        {
          prompt: mode === 'simple' ? effectivePrompt : prompt.trim() || effectivePrompt,
          lyricsPrompt: mode === 'custom' && !instrumental ? lyrics.trim() || undefined : undefined,
          styleTags,
          generationMode:
            kind === 'cover' || referenceDriveUri.trim()
              ? 'reference_to_music'
              : mode === 'custom' && lyrics.trim()
                ? 'lyrics_to_music'
                : 'text_to_music',
          providerCode: selectedModel?.providerCode ?? 'suno',
          providerModel: selectedModel?.modelName ?? 'chirp-v4',
          referenceDriveUri: referenceDriveUri.trim() || undefined,
          requestedDurationSeconds: duration,
          variantCount: variants,
          seed: seedText.trim() ? Number(seedText.trim()) : undefined,
          negativePrompt: negativePrompt.trim() || undefined,
          providerOptions: {
            ...(kind !== 'create' ? { sunoMode: kind } : {}),
            ...(instrumental ? { instrumental: true } : {}),
          },
        },
        newIdempotencyKey('generation-create'),
      );
      navigate(`/generations/${task.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start generation. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="page create-page">
      <header className="page-header">
        <p className="eyebrow">✦ AI Song Creator</p>
        <h1>Create</h1>
      </header>

      <div className="segmented" role="tablist" aria-label="Create mode">
        <button type="button" role="tab" aria-selected={mode === 'simple'} className={mode === 'simple' ? 'seg active' : 'seg'} onClick={() => setMode('simple')}>
          Simple
        </button>
        <button type="button" role="tab" aria-selected={mode === 'custom'} className={mode === 'custom' ? 'seg active' : 'seg'} onClick={() => setMode('custom')}>
          Custom
        </button>
      </div>

      <div className="segmented" role="tablist" aria-label="Generation kind">
        {(['create', 'extend', 'cover'] as GenerationKind[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            className={kind === k ? 'seg active' : 'seg'}
            onClick={() => setKind(k)}
          >
            {k === 'create' ? 'Create' : k === 'extend' ? 'Extend' : 'Cover'}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="create-form" noValidate>
        {mode === 'simple' ? (
          <label className="field">
            <span>Describe your song</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A dreamy synth-pop song about driving home at golden hour…"
              rows={4}
              maxLength={500}
            />
          </label>
        ) : (
          <>
            <label className="field">
              <span>Song title / prompt</span>
              <input type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Title or one-line idea" maxLength={120} />
            </label>
            <label className="field">
              <span>Lyrics</span>
              <textarea
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder={"[Verse]\nWrite your lyrics here…"}
                rows={7}
                disabled={instrumental}
              />
            </label>
            <label className="switch-row">
              <input type="checkbox" checked={instrumental} onChange={(e) => setInstrumental(e.target.checked)} />
              <span>Instrumental (no vocals)</span>
            </label>
          </>
        )}

        <div className="field">
          <span>Styles</span>
          <div className="chip-row">
            {styleChips.map((tag) => {
              const active = styleText.split(',').map((s) => s.trim()).includes(tag);
              return (
                <button key={tag} type="button" className={`chip${active ? ' active' : ''}`} onClick={() => toggleStyle(tag)} aria-pressed={active}>
                  {tag}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={styleText}
            onChange={(e) => setStyleText(e.target.value)}
            placeholder="pop, upbeat, summer"
            aria-label="Style tags, comma separated"
          />
          {presets.length > 0 ? (
            <div className="preset-row">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="preset-card"
                  onClick={() => setStyleText(preset.styleTags.join(', '))}
                >
                  <strong>{preset.title}</strong>
                  {preset.promptHint ? <small>{preset.promptHint}</small> : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {templates.length > 0 ? (
          <div className="field">
            <span>Prompt templates</span>
            <div className="chip-row">
              {templates.map((template) => (
                <button key={template.id} type="button" className="chip" onClick={() => applyTemplate(template)}>
                  {template.title}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <label className="field">
          <span>Model</span>
          <select value={providerModel} onChange={(e) => setProviderModel(e.target.value)} aria-label="Provider model">
            {models.length === 0 ? (
              <option value="suno:chirp-v4">Suno Chirp v4</option>
            ) : (
              models.map((m) => (
                <option key={m.id} value={`${m.providerCode}:${m.modelName}`}>
                  {m.displayName} ({m.providerCode})
                </option>
              ))
            )}
          </select>
        </label>

        <div className="field-grid">
          <label className="field">
            <span>Duration</span>
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} aria-label="Duration in seconds">
              {[30, 60, 120, 180, 240].map((s) => (
                <option key={s} value={s}>{s}s</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Variants</span>
            <select value={variants} onChange={(e) => setVariants(Number(e.target.value))} aria-label="Number of variants">
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Negative prompt (avoid)</span>
          <input type="text" value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} placeholder="e.g. no heavy metal, no autotune" />
        </label>

        <label className="field">
          <span>Seed (advanced, optional)</span>
          <input type="number" value={seedText} onChange={(e) => setSeedText(e.target.value)} placeholder="Leave blank for random" inputMode="numeric" />
        </label>

        {kind !== 'create' || referenceDriveUri ? (
          <label className="field">
            <span>Reference track (drive URI)</span>
            <input type="text" value={referenceDriveUri} onChange={(e) => setReferenceDriveUri(e.target.value)} placeholder="drive://… reference audio" />
          </label>
        ) : null}

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <button type="submit" className="btn primary block" disabled={submitting} aria-busy={submitting}>
          {submitting ? 'Starting generation…' : kind === 'create' ? '✦ Create song' : kind === 'extend' ? '✦ Extend song' : '✦ Cover song'}
        </button>
      </form>
    </div>
  );
}
