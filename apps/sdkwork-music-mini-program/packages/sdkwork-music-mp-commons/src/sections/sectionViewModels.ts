export interface MusicListRowViewModel { id: string; title: string; subtitle: string; durationText?: string; }
export function buildSectionRows(items: readonly { id: string; title: string; subtitle?: string; durationText?: string }[]): MusicListRowViewModel[] {
  return items.map((i) => ({ id: i.id, title: i.title, subtitle: i.subtitle ?? "", durationText: i.durationText }));
}
