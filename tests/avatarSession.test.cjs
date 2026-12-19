const assert = require('node:assert/strict');
const { loadGroupAvatars, saveGroupAvatars, GROUP_AVATAR_SESSION_KEY } = require('../.cache/group-schema/avatarSession.js');
const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aD1QAAAAASUVORK5CYII=';
const values = new Map();
const storage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, value) };

assert.equal(saveGroupAvatars(storage, { family: image }), true);
assert.equal(loadGroupAvatars(storage, JSON.stringify(['family', 'day1'])).family, image);
assert.equal(loadGroupAvatars(storage, JSON.stringify(['family', 'day2'])).family, image, '同一群的另一份报告复用头像');
assert.equal(loadGroupAvatars(storage, JSON.stringify(['other', 'day2'])).other, undefined, '不同群不会串头像');
assert.equal(loadGroupAvatars({ getItem: () => null }).family, undefined, '新会话没有上一会话的头像');

storage.setItem(GROUP_AVATAR_SESSION_KEY, JSON.stringify({
  [JSON.stringify(['family', 'old'])]: image,
  [JSON.stringify(['other', 'old'])]: 'https://example.test/other.webp',
}));
assert.equal(loadGroupAvatars(storage).family, image, '兼容会话内旧版报告键');
assert.equal(loadGroupAvatars(storage).other, 'https://example.test/other.webp');
assert.equal(saveGroupAvatars(storage, { ...loadGroupAvatars(storage), family: 'https://example.test/new.webp' }), true);
assert.equal(loadGroupAvatars(storage).family, 'https://example.test/new.webp');
for (const value of ['broken', 'null', '[]', '{"bad":"javascript:alert(1)"}']) {
  storage.setItem(GROUP_AVATAR_SESSION_KEY, value);
  assert.equal(Object.keys(loadGroupAvatars(storage)).length, 0, '异常缓存不影响加载');
}
assert.equal(Object.keys(loadGroupAvatars({ getItem() { throw new Error('blocked'); } })).length, 0);
assert.equal(saveGroupAvatars({ setItem() { throw new Error('quota'); } }, { family: image }), false, '无法保存时返回失败，避免虚假成功提示');
console.log('群头像会话验证通过：刷新、跨报告复用、群隔离、新会话、旧键兼容和存储失败。');
