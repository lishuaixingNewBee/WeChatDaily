import { readAvatar } from './chat';

export const GROUP_AVATAR_SESSION_KEY = 'lidabenshi-group-avatars-v1';
export type GroupAvatarMap = Record<string, string>;

export function loadGroupAvatars(
  storage?: Pick<Storage, 'getItem'>,
  currentReportKey?: string,
): GroupAvatarMap {
  const result: GroupAvatarMap = Object.create(null);
  try {
    const saved: unknown = JSON.parse(storage?.getItem(GROUP_AVATAR_SESSION_KEY) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return result;
    const canonical: [string, string][] = [];
    for (const [key, value] of Object.entries(saved)) {
      const image = readAvatar(value);
      if (!image) continue;
      let legacy: unknown;
      try { legacy = JSON.parse(key); } catch { /* 群 ID 无需是 JSON。 */ }
      if (Array.isArray(legacy) && legacy.length === 2 && typeof legacy[0] === 'string') {
        if (!result[legacy[0]] || key === currentReportKey) result[legacy[0]] = image;
      } else {
        canonical.push([key, image]);
      }
    }
    for (const [id, image] of canonical) result[id] = image;
  } catch {
    /* 会话存储禁用或损坏时继续使用报告内的头像。 */
  }
  return result;
}

export function saveGroupAvatars(
  storage: Pick<Storage, 'setItem'> | undefined,
  avatars: GroupAvatarMap,
): boolean {
  try {
    if (!storage) return false;
    storage.setItem(GROUP_AVATAR_SESSION_KEY, JSON.stringify(avatars));
    return true;
  } catch {
    return false;
  }
}
