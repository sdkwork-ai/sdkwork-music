import { musicHomeEnUs } from "./en-US/music/home/home";
import { musicSearchEnUs } from "./en-US/music/search/search";
import { musicCreateEnUs } from "./en-US/music/create/create";
import { musicLibraryEnUs } from "./en-US/music/library/library";
import { musicProfileEnUs } from "./en-US/music/profile/profile";
import { musicPlayerEnUs } from "./en-US/music/player/player";
import { musicDiscoverEnUs } from "./en-US/music/discover/discover";
import { musicGenerationEnUs } from "./en-US/music/generation/generation";
import { musicHomeZhCn } from "./zh-CN/music/home/home";
import { musicSearchZhCn } from "./zh-CN/music/search/search";
import { musicCreateZhCn } from "./zh-CN/music/create/create";
import { musicLibraryZhCn } from "./zh-CN/music/library/library";
import { musicProfileZhCn } from "./zh-CN/music/profile/profile";
import { musicPlayerZhCn } from "./zh-CN/music/player/player";
import { musicDiscoverZhCn } from "./zh-CN/music/discover/discover";
import { musicGenerationZhCn } from "./zh-CN/music/generation/generation";

export const MUSIC_MP_MESSAGES: Record<string, Record<string, string>> = {
  "en-US": { ...musicHomeEnUs, ...musicSearchEnUs, ...musicCreateEnUs, ...musicLibraryEnUs, ...musicProfileEnUs, ...musicPlayerEnUs, ...musicDiscoverEnUs, ...musicGenerationEnUs },
  "zh-CN": { ...musicHomeZhCn, ...musicSearchZhCn, ...musicCreateZhCn, ...musicLibraryZhCn, ...musicProfileZhCn, ...musicPlayerZhCn, ...musicDiscoverZhCn, ...musicGenerationZhCn },
};
export function resolveMusicMpMessage(locale: string, key: string): string {
  const table = MUSIC_MP_MESSAGES[locale] ?? MUSIC_MP_MESSAGES["en-US"] ?? {};
  return table[key] ?? key;
}
export function resolveMusicMpLocale(language: string | undefined): string { return /^zh/iu.test(language ?? "") ? "zh-CN" : "en-US"; }
