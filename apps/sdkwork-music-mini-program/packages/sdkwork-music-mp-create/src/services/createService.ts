import type { CreateGenerationInput, MusicApiPort } from "@sdkwork/music-mp-core";
export interface MusicCreateFormState { generationMode: string; prompt: string; lyricsPrompt: string; styleTags: string[]; instrumental: boolean; durationSeconds: number; providerModel: string; variantCount: number; }
export function createDefaultCreateFormState(): MusicCreateFormState { return { generationMode: "simple", prompt: "", lyricsPrompt: "", styleTags: ["pop"], instrumental: false, durationSeconds: 30, providerModel: "", variantCount: 1 }; }
export function buildGenerationCommand(form: MusicCreateFormState): CreateGenerationInput {
  return { prompt: form.prompt.trim(), lyricsPrompt: form.generationMode === "custom" ? form.lyricsPrompt.trim() : undefined, styleTags: [...form.styleTags], generationMode: form.generationMode, providerModel: form.providerModel || undefined, requestedDurationSeconds: form.durationSeconds, variantCount: form.variantCount, instrumental: form.instrumental };
}
export function buildExtendCoverPrefill(input: { title?: string; prompt?: string }): MusicCreateFormState {
  const base = createDefaultCreateFormState();
  return { ...base, prompt: input.prompt ?? (input.title ? `Extend: ${input.title}` : "") };
}
export const GENERATION_TERMINAL_STATUSES: readonly string[] = ["succeeded", "failed", "cancelled"];
export function isGenerationTerminal(status: string | undefined): boolean { return status !== undefined && GENERATION_TERMINAL_STATUSES.includes(status); }
export async function loadCreatePageOptions(api: MusicApiPort) {
  const [stylePresets, providerModels, myGenerations] = await Promise.all([api.listStylePresets(), api.listProviderModels(), api.listGenerations()]);
  return { form: createDefaultCreateFormState(), stylePresets: stylePresets.map((s) => ({ id: s.id, title: s.title, slug: s.slug ?? "", selected: false })), providerModels: providerModels.map((m) => ({ id: m.id, label: m.displayName ?? m.modelName ?? m.id })), myGenerations: myGenerations.map((g) => ({ id: g.id, title: g.prompt ?? "Generation", status: g.status ?? "" })) };
}
export async function submitGeneration(api: MusicApiPort, form: MusicCreateFormState) { return api.createGeneration(buildGenerationCommand(form)); }
export async function loadGenerationPageData(api: MusicApiPort, generationId?: string) {
  const task = generationId ? await api.getGeneration(generationId) : ((await api.listGenerations())[0] ?? (await api.createGeneration({ prompt: "Demo generation", generationMode: "simple" })));
  return { generation: { id: task.id, title: task.prompt ?? "Generation", status: task.status ?? "", generationMode: task.generationMode ?? "", prompt: task.prompt ?? "" }, terminal: isGenerationTerminal(task.status), variants: (task.variants ?? []).map((v) => ({ id: v.id, title: v.title ?? v.id, durationText: `${v.durationSeconds ?? 30}s` })) };
}
