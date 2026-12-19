const assert = require('node:assert/strict');
const {
  viewFromHash,
  hashForView,
  REPORT_VIEWS,
} = require('../.cache/group-schema/navigation.js');
for (const view of REPORT_VIEWS) {
  assert.equal(viewFromHash(hashForView(view)), view);
  assert.equal(viewFromHash(`${hashForView(view)}?x=1`), view);
}
assert.equal(viewFromHash('#/unknown'), 'daily');
assert.equal(viewFromHash(''), 'daily');
assert.equal(hashForView('unknown'), '#/daily');
console.log('Hash 路由映射验证通过。');
