import type {
  MusicAiGenerationTask,
  MusicAiGenerationVariant,
  MusicMediaResource,
  MusicTrack,
} from '../types/music';

export function audioUrl(resource?: MusicMediaResource): string | undefined {
  if (!resource) return undefined;
  const url = resource.uri ?? resource.url ?? resource.publicUrl;
  return url && url.length > 0 ? url : undefined;
}

export function trackAudioUrl(track?: MusicTrack | null): string | undefined {
  return track ? audioUrl(track.audio) : undefined;
}

export function formatDuration(seconds: number | undefined | null): string {
  const total = Math.max(0, Math.floor(seconds ?? 0));
  const minutes = Math.floor(total / 60);
  const remaining = total % 60;
  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
}

export function formatDate(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getDeviceId(): string {
  const key = 'sdkwork-music-device-id';
  try {
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;
    const created = `pc-web-${newIdempotencyKey()}`;
    window.localStorage.setItem(key, created);
    return created;
  } catch {
    return 'pc-web-demo-device';
  }
}

export function variantToTrack(
  variant: MusicAiGenerationVariant,
  task?: MusicAiGenerationTask,
): MusicTrack {
  return {
    id: variant.audioAssetId ?? variant.id,
    tenantId: variant.tenantId,
    artistId: 'ai',
    artistName: 'AI',
    slug: variant.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || variant.id,
    title: variant.title || task?.prompt || 'AI generation',
    durationSeconds: variant.durationSeconds ?? task?.requestedDurationSeconds ?? 30,
    status: 'published',
    audio: variant.audio,
  };
}

export function trackReferenceUri(track: MusicTrack): string | undefined {
  return trackAudioUrl(track);
}
