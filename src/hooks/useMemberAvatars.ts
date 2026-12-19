import { readAvatar } from '@/lib/group/chat';
import type { GroupReport } from '@/lib/group/reportSchema';
import { useEffect, useMemo, useState } from 'react';

const STORAGE = 'lidabenshi-avatars-v1';
const NAME_STORAGE = 'lidabenshi-member-names-v1';
const GROUP_STORAGE = 'lidabenshi-group-avatars-v1';
export function useMemberAvatars(
  report: GroupReport,
  notify: (text: string) => void,
) {
  const [avatarMap, setAvatarMap] = useState<
    Record<string, Record<string, string>>
  >({});
  const [groupAvatarMap, setGroupAvatarMap] = useState<Record<string, string>>(
    {},
  );
  const [nameMap, setNameMap] = useState<
    Record<string, Record<string, string>>
  >({});
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(NAME_STORAGE) || '{}',
      );
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        const clean: Record<string, Record<string, string>> = {};
        for (const [key, items] of Object.entries(saved)) {
          if (!items || typeof items !== 'object' || Array.isArray(items))
            continue;
          clean[key] = Object.fromEntries(
            Object.entries(items).flatMap(([id, name]) =>
              typeof name === 'string' &&
              name.trim() &&
              Array.from(name.trim()).length <= 40
                ? [[id, name.trim()]]
                : [],
            ),
          );
        }
        setNameMap(clean);
      }
    } catch {
      /* 存储不可用时仍可修改当前报告。 */
    }
  }, []);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE) || '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        const clean: Record<string, Record<string, string>> = {};
        for (const [groupId, items] of Object.entries(saved))
          if (items && typeof items === 'object' && !Array.isArray(items))
            clean[groupId] = Object.fromEntries(
              Object.entries(items).flatMap(([id, value]) => {
                const avatar = readAvatar(value);
                return avatar ? [[id, avatar]] : [];
              }),
            );
        setAvatarMap(clean);
      }
    } catch {
      /* 头像存储不可用时，仍支持当前会话。 */
    }
  }, []);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(GROUP_STORAGE) || '{}',
      );
      if (saved && typeof saved === 'object' && !Array.isArray(saved))
        setGroupAvatarMap(
          Object.fromEntries(
            Object.entries(saved).flatMap(([key, value]) => {
              const image = readAvatar(value);
              return image ? [[key, image]] : [];
            }),
          ),
        );
    } catch {
      /* 存储不可用时仍可在当前会话上传。 */
    }
  }, []);
  const reportKey = JSON.stringify([report.group.id, report.reportId]);
  const overrides = avatarMap[reportKey] || {};
  const visibleReport = useMemo(
    () => ({
      ...report,
      group: {
        ...report.group,
        avatar: groupAvatarMap[reportKey] || report.group.avatar,
      },
      members: report.members.map(m => ({
        ...m,
        name: nameMap[reportKey]?.[m.id] || m.name,
        avatar:
          avatarMap[JSON.stringify([report.group.id, report.reportId])]?.[
            m.id
          ] || m.avatar,
      })),
    }),
    [report, avatarMap, groupAvatarMap, nameMap, reportKey],
  );
  function updateNickname(id: string, value: string) {
    const name = value.trim();
    if (
      !report.members.some(m => m.id === id) ||
      !name ||
      Array.from(name).length > 40
    )
      return;
    const next = {
      ...nameMap,
      [reportKey]: { ...nameMap[reportKey], [id]: name },
    };
    setNameMap(next);
    try {
      localStorage.setItem(NAME_STORAGE, JSON.stringify(next));
      notify('昵称已更新，所有页面和下载的 JSON 会同步使用。');
    } catch {
      notify('昵称已更新；浏览器缓存不可用，请下载 JSON 保存。');
    }
  }
  function updateAvatar(id: string, value: string | null) {
    if (
      !report.members.some(m => m.id === id) ||
      (value !== null && !readAvatar(value))
    )
      return;
    const items = { ...overrides };
    if (value) items[id] = value;
    else delete items[id];
    const next = { ...avatarMap, [reportKey]: items };
    setAvatarMap(next);
    try {
      localStorage.setItem(STORAGE, JSON.stringify(next));
      notify(
        value ? '头像已更新，导出 JSON 时会一并保存。' : '已移除补充头像。',
      );
    } catch {
      notify('头像已显示；浏览器存储空间不足，请导出报告保存。');
    }
  }
  function updateGroupAvatar(value: string) {
    const image = readAvatar(value);
    if (!image) {
      notify('请选择有效的群头像图片。');
      return;
    }
    const next = { ...groupAvatarMap, [reportKey]: image };
    setGroupAvatarMap(next);
    try {
      localStorage.setItem(GROUP_STORAGE, JSON.stringify(next));
      notify('群头像已更新，会随完整报告 JSON 一起下载。');
    } catch {
      notify('群头像已显示；浏览器存储空间不足，请下载 JSON 保存。');
    }
  }
  return {
    visibleReport,
    overrides,
    updateAvatar,
    updateGroupAvatar,
    updateNickname,
  };
}
