import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type {
  MusicAiGenerationProviderModel,
  MusicAiPromptTemplate,
  MusicAiStylePreset,
} from '../types/music';
import { musicService } from '../services/musicService';
import { ErrorState, LoadingState } from '../components/common/PageState';

type CreateMode = 'simple' | 'custom';

export function CreatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillPrompt = searchParams.get('prompt') ?? '';
  const prefillStyle = searchParams.get('style') ?? '';
  const prefillLyrics = searchParams.get('lyrics') ?? '';
  const prefillModeParam = searchParams.get('mode') ?? '';
  const referenceDriveUri = searchParams.get('referenceDriveUri') ?? '';
  const referenceTitle = searchParams.get('referenceTitle') ?? '';

  const initialGenerationMode =
    prefillModeParam === 'extend' ? 'arrangement' : prefillModeParam === 'cover' ? 'reference_to_music' : undefined;

  const [mode, setMode] = useState<CreateMode>(prefillLyrics || initialGenerationMode ? 'custom' : 'simple');
  const [prompt, setPrompt] = useState(prefillPrompt);
  const [lyrics, setLyrics] = useState(prefillLyrics);
  const [title, setTitle] = useState(referenceTitle);
  const [styleTagsText, setStyleTagsText] = useState(prefillStyle);
  const [instrumental, setInstrumental] = useState(false);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [seedText, setSeedText] = useState('');
  const [providerCode, setProviderCode] = useState('suno');
  const [providerModel, setProviderModel] = useState('chirp-v4');
  const [durationSeconds, setDurationSeconds] = useState(30);
  const [variantCount, setVariantCount] = useState(2);
  const [generationMode, setGenerationMode] = useState<string>(initialGenerationMode ?? 'text_to_music');

  const [presets, setPresets] = useState<MusicAiStylePreset[]>([]);
  const [templates, setTemplates] = useState<MusicAiPromptTemplate[]>([]);
  const [models, setModels] = useState<MusicAiGenerationProviderModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedModel = useMemo(
    () => models.find((m) => m.modelName === providerModel && m.providerCode === providerCode) ?? models[0],
    [models, providerCode, providerModel],
  );

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [presetList, templateList, modelList] = await Promise.all([
        musicService.listStylePresets(),
        musicService.listPromptTemplates(),
        musicService.listProviderModels(undefined, 'active'),
      ]);
      setPresets(presetList);
      setTemplates(templateList);
      setModels(modelList);
      const firstActive = modelList.find((m) => m.status === 'active') ?? modelList[0];
      if (firstActive) {
        setProviderCode(firstActive.providerCode);
        setProviderModel(firstActive.modelName);
        setDurationSeconds(
          Math.min(Math.max(30, firstActive.minDurationSeconds), firstActive.maxDurationSeconds),
        );
        setVariantCount(Math.min(2, firstActive.maxVariantCount));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load creation options');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!selectedModel) return;
    setDurationSeconds((prev) => Math.min(Math.max(prev, selectedModel.minDurationSeconds), selectedModel.maxDurationSeconds));
    setVariantCount((prev) => Math.min(Math.max(1, prev), selectedModel.maxVariantCount));
  }, [selectedModel]);

  const applyPreset = (preset: MusicAiStylePreset) => {
    setStyleTagsText((prev) => {
      const existing = prev.split(',').map((s) => s.trim()).filter(Boolean);
      const merged = Array.from(new Set([...existing, ...preset.styleTags]));
      return merged.join(', ');
    });
    if (preset.promptHint && mode === 'simple' && !prompt) {
      setPrompt(preset.promptHint);
    }
  };

  const applyTemplate = (template: MusicAiPromptTemplate) => {
    if (mode === 'custom' && !instrumental) {
      setLyrics((prev) => (prev ? prev : template.templateText));
    }
    setPrompt(template.templateText);
  };

  const parseStyleTags = () => {
    const tags = styleTagsText.split(',').map((s) => s.trim()).filter(Boolean);
    if (instrumental && !tags.includes('instrumental')) tags.push('instrumental');
    return Array.from(new Set(tags));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const finalPrompt = (mode === 'simple' ? prompt : prompt || title || lyrics).trim();
    const finalLyrics = mode === 'custom' && !instrumental ? lyrics.trim() : '';
    if (!finalPrompt && !finalLyrics) {
      setSubmitError(mode === 'simple' ? 'Describe the song you want to create.' : 'Add lyrics or a title/prompt for your song.');
      return;
    }
    if (!providerCode || !providerModel) {
      setSubmitError('Choose a provider model first.');
      return;
    }
    try {
      setSubmitting(true);
      setSubmitError(null);
      const createMode =
        generationMode === 'arrangement' || generationMode === 'reference_to_music'
          ? generationMode
          : mode === 'custom' && finalLyrics
            ? 'lyrics_to_music'
            : 'text_to_music';
      const created = await musicService.createGeneration({
        prompt: finalPrompt || finalLyrics.slice(0, 120),
        lyricsPrompt: finalLyrics || undefined,
        styleTags: parseStyleTags(),
        generationMode: createMode as
          | 'text_to_music'
          | 'lyrics_to_music'
          | 'reference_to_music'
          | 'stem_generation'
          | 'arrangement'
          | 'voice_to_song',
        providerCode,
        providerModel,
        referenceDriveUri: referenceDriveUri || undefined,
        requestedDurationSeconds: durationSeconds,
        variantCount,
        negativePrompt: negativePrompt.trim() || undefined,
        seed: seedText.trim() ? Number(seedText) : undefined,
      });
      navigate(`/generations/${created.id}`, { state: { generation: created } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Creation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading studio…" />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const minDuration = selectedModel?.minDurationSeconds ?? 10;
  const maxDuration = selectedModel?.maxDurationSeconds ?? 240;
  const maxVariants = selectedModel?.maxVariantCount ?? 4;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Create</h1>
        <p className="page-subtitle">
          Describe a song or write your own lyrics. <Link to="/generations" aria-label="View my creations">My creations →</Link>
        </p>
      </header>

      {referenceDriveUri && (
        <div className="banner" role="status">
          {prefillModeParam === 'extend' ? 'Extending' : prefillModeParam === 'cover' ? 'Covering' : 'Using reference'}:{' '}
          <strong>{referenceTitle || referenceDriveUri}</strong>
        </div>
      )}

      <div className="mode-tabs" role="tablist" aria-label="Creation mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'simple'}
          className={`tab-button ${mode === 'simple' ? 'tab-button-active' : ''}`}
          onClick={() => setMode('simple')}
        >
          Simple
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'custom'}
          className={`tab-button ${mode === 'custom' ? 'tab-button-active' : ''}`}
          onClick={() => {
            setMode('custom');
            if (generationMode === 'text_to_music' || generationMode === 'lyrics_to_music') {
              setGenerationMode('lyrics_to_music');
            }
          }}
        >
          Custom
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="create-form">
        {mode === 'simple' ? (
          <div className="form-field">
            <label htmlFor="create-prompt">Describe your song</label>
            <textarea
              id="create-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A chill electronic song about the first sunrise after a long winter…"
              rows={4}
              required
            />
          </div>
        ) : (
          <>
            <div className="form-field">
              <label htmlFor="create-title">Title</label>
              <input
                id="create-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Song title"
              />
            </div>
            <div className="form-field">
              <label htmlFor="create-prompt-custom">Prompt</label>
              <textarea
                id="create-prompt-custom"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Style / mood description used as the main prompt"
                rows={2}
              />
            </div>
            <div className="form-field">
              <label htmlFor="create-lyrics">Lyrics</label>
              <textarea
                id="create-lyrics"
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder="[Verse]&#10;Write your lyrics here…"
                rows={8}
                disabled={instrumental}
              />
              {instrumental && <p className="field-hint">Instrumental tracks have no lyrics.</p>}
            </div>
          </>
        )}

        <div className="form-field">
          <label htmlFor="create-style-tags">Style tags (comma separated)</label>
          <input
            id="create-style-tags"
            type="text"
            value={styleTagsText}
            onChange={(e) => setStyleTagsText(e.target.value)}
            placeholder="electronic, chill, uplifting"
          />
        </div>

        {presets.length > 0 && (
          <div className="form-field">
            <span className="form-label">Style presets</span>
            <div className="chip-row" aria-label="Style presets">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="chip"
                  aria-label={`Apply style preset ${preset.title}`}
                  onClick={() => applyPreset(preset)}
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {templates.length > 0 && (
          <div className="form-field">
            <label htmlFor="create-template">Prompt template</label>
            <div className="chip-row" aria-label="Prompt templates">
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className="chip"
                  aria-label={`Apply prompt template ${template.title}`}
                  onClick={() => applyTemplate(template)}
                >
                  {template.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="checkbox-field" htmlFor="create-instrumental">
          <input
            id="create-instrumental"
            type="checkbox"
            checked={instrumental}
            onChange={(e) => setInstrumental(e.target.checked)}
          />
          Instrumental (no vocals)
        </label>

        {referenceDriveUri && (
          <div className="form-field">
            <label htmlFor="create-generation-mode">Reference mode</label>
            <select
              id="create-generation-mode"
              value={generationMode}
              onChange={(e) => setGenerationMode(e.target.value)}
              className="select-input"
            >
              <option value="reference_to_music">Cover (reference_to_music)</option>
              <option value="arrangement">Extend (arrangement)</option>
              <option value="text_to_music">Text to music</option>
              <option value="lyrics_to_music">Lyrics to music</option>
            </select>
          </div>
        )}

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="create-provider">Provider</label>
            <select
              id="create-provider"
              value={providerCode}
              onChange={(e) => {
                setProviderCode(e.target.value);
                const first = models.find((m) => m.providerCode === e.target.value);
                if (first) setProviderModel(first.modelName);
              }}
              className="select-input"
            >
              {Array.from(new Set(models.map((m) => m.providerCode))).map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
              {models.length === 0 && <option value="suno">suno</option>}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="create-model">Model</label>
            <select
              id="create-model"
              value={providerModel}
              onChange={(e) => setProviderModel(e.target.value)}
              className="select-input"
            >
              {models
                .filter((m) => m.providerCode === providerCode)
                .map((m) => (
                  <option key={m.id} value={m.modelName}>
                    {m.displayName} ({m.modelName})
                  </option>
                ))}
              {models.length === 0 && <option value="chirp-v4">chirp-v4</option>}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="create-duration">Duration (seconds)</label>
            <input
              id="create-duration"
              type="number"
              min={minDuration}
              max={maxDuration}
              value={durationSeconds}
              onChange={(e) => setDurationSeconds(Number(e.target.value))}
              aria-describedby="duration-hint"
            />
            <p className="field-hint" id="duration-hint">
              {minDuration}–{maxDuration}s for {selectedModel?.displayName ?? providerModel}
            </p>
          </div>
          <div className="form-field">
            <label htmlFor="create-variants">Variants</label>
            <input
              id="create-variants"
              type="number"
              min={1}
              max={maxVariants}
              value={variantCount}
              onChange={(e) => setVariantCount(Number(e.target.value))}
              aria-describedby="variants-hint"
            />
            <p className="field-hint" id="variants-hint">
              Max {maxVariants}
            </p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="create-negative">Negative prompt (advanced)</label>
            <input
              id="create-negative"
              type="text"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="Avoid…"
            />
          </div>
          <div className="form-field">
            <label htmlFor="create-seed">Seed (advanced)</label>
            <input
              id="create-seed"
              type="number"
              value={seedText}
              onChange={(e) => setSeedText(e.target.value)}
              placeholder="Optional"
            />
          </div>
        </div>

        {submitError && (
          <div className="error-inline" role="alert">
            {submitError}
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-large" disabled={submitting} aria-label="Create music">
          {submitting ? 'Creating…' : '✨ Create'}
        </button>
      </form>
    </div>
  );
}
