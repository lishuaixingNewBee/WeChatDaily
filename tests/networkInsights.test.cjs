const assert = require('node:assert/strict');
const { buildNetworkInsights, interactionPairKey } = require('../.cache/group-schema/networkInsights.js');

const edge = (source, target, count) => ({ source, target, count });
const data = (edges, ids = ['a', 'b', 'c', 'd', 'e', 'f']) => ({
  members: ids.map(id => ({ id, name: id.toUpperCase(), stats: { messages: 20 } })),
  network: { edges },
});
const kinds = (insights, id) => (insights.memberLabels.get(id) || []).map(label => label.kind);

// 少量接话、零次数、自我引用、未知成员不会被包装成关系结论。
const sparse = buildNetworkInsights(data([
  edge('a', 'b', 2), edge('b', 'a', 1), edge('a', 'a', 100),
  edge('a', 'c', 0), edge('missing', 'a', 80),
]));
assert.equal(sparse.highlights.length, 0);
assert.equal(sparse.memberLabels.size, 0);
assert.equal(sparse.pairLabels.size, 0);

// 方向与归属：主动发出者拿单向标签，被回复者不被反向归类。
const oneWay = buildNetworkInsights(data([edge('a', 'b', 10), edge('b', 'a', 1)]));
assert.ok(kinds(oneWay, 'a').includes('oneWay'));
assert.ok(!kinds(oneWay, 'b').includes('oneWay'));
assert.equal(oneWay.pairLabels.get(interactionPairKey('a', 'b')).title, '舔狗已上线');
assert.ok(!kinds(oneWay, 'a').includes('cp'));
assert.ok(!kinds(oneWay, 'a').includes('exclusive'));

// 单向大流量不算 CP；双向足量且集中于彼此才算公屏当私聊。
assert.equal(buildNetworkInsights(data([edge('a', 'b', 100)])).pairLabels.get(interactionPairKey('a', 'b')).kind, 'oneWay');
const exclusive = buildNetworkInsights(data([edge('a', 'b', 6), edge('b', 'a', 6)]));
assert.equal(exclusive.pairLabels.get(interactionPairKey('a', 'b')).kind, 'exclusive');
assert.equal(kinds(exclusive, 'a')[0], 'exclusive');
assert.equal(kinds(exclusive, 'b')[0], 'exclusive');
const cp = buildNetworkInsights(data([
  edge('a', 'b', 6), edge('b', 'a', 6), edge('a', 'c', 6), edge('b', 'd', 6),
]));
assert.equal(cp.pairLabels.get(interactionPairKey('b', 'a')).kind, 'cp');
assert.match(cp.pairLabels.get(interactionPairKey('a', 'b')).evidence, /A → B 6 次，反向 6 次/);
const skewed = buildNetworkInsights(data([edge('a', 'b', 20), edge('b', 'a', 3)]));
assert.ok(!kinds(skewed, 'a').some(kind => kind === 'cp' || kind === 'exclusive'));

// 多个方向都有足够记录时再区分广泛主动和广泛双向互动。
const sea = buildNetworkInsights(data([edge('a', 'b', 5), edge('a', 'c', 5), edge('a', 'd', 5)]));
assert.ok(kinds(sea, 'a').includes('sea'));
const smallerSea = buildNetworkInsights(data([edge('a', 'b', 3), edge('a', 'c', 3), edge('a', 'd', 3)]));
assert.ok(kinds(smallerSea, 'a').includes('sea'), '三人各三次，无需累计十五次');
assert.ok(!kinds(buildNetworkInsights(data([edge('a', 'b', 3), edge('a', 'c', 3)])), 'a').includes('sea'), '仍须三位不同对象');
const mutual = buildNetworkInsights(data(['b', 'c', 'd'].flatMap(id => [edge('a', id, 4), edge(id, 'a', 4)])));
assert.ok(kinds(mutual, 'a').includes('mutual'));
assert.ok(!kinds(mutual, 'a').includes('sea'), '同一人不同时贴海王和中央空调');
const popular = buildNetworkInsights(data(['b', 'c', 'd'].map(id => edge(id, 'a', 4))));
assert.ok(kinds(popular, 'a').includes('popular'));
assert.ok(!kinds(popular, 'a').includes('sea'));
const smallerPopular = buildNetworkInsights(data(['b', 'c', 'd'].map(id => edge(id, 'a', 2))));
assert.ok(kinds(smallerPopular, 'a').includes('popular'), '收到三人各两次，累计六次即可');
assert.ok(!kinds(buildNetworkInsights(data([edge('b', 'a', 3), edge('c', 'a', 3)])), 'a').includes('popular'), '仍须三位不同回应者');
const social = buildNetworkInsights(data(['b', 'c', 'd', 'e', 'f'].map(id => edge('a', id, 4))));
assert.ok(kinds(social, 'a').includes('social'));

const specialData = data([edge('a', 'b', 5), edge('b', 'a', 2)]);
specialData.members[0].stats.messages = 5;
assert.ok(kinds(buildNetworkInsights(specialData), 'a').includes('special'));

// 聚合重复方向；输入顺序不会改变标签，也不会修改导入数据。
const duplicated = data([edge('a', 'b', 3), edge('a', 'b', 3), edge('b', 'a', 6)]);
const before = JSON.stringify(duplicated);
const aggregated = buildNetworkInsights(duplicated);
assert.equal(aggregated.pairLabels.get(interactionPairKey('a', 'b')).kind, 'exclusive');
assert.match(aggregated.pairLabels.get(interactionPairKey('a', 'b')).evidence, /6 次，反向 6 次/);
assert.equal(JSON.stringify(duplicated), before);
assert.deepEqual(aggregated.highlights, buildNetworkInsights(data([...duplicated.network.edges].reverse())).highlights);
assert.notEqual(interactionPairKey('a-b', 'c'), interactionPairKey('a', 'b-c'));

// 完整网络参与判断，成员超过图上的 14 人限制时也不能遗漏关系。
const manyIds = ['a', ...Array.from({ length: 18 }, (_, i) => `m${i}`)];
const full = buildNetworkInsights(data(manyIds.slice(1).map(id => edge('a', id, 4)), manyIds));
assert.ok(kinds(full, 'a').includes('sea'));
assert.match(full.memberLabels.get('a').find(label => label.kind === 'sea').evidence, /18 位/);
assert.equal(new Set(full.highlights.map(label => label.kind)).size, full.highlights.length);
assert.ok(full.highlights.length <= 4);
console.log('互动标签检查通过：方向、双向频率、集中度、低样本、重复边、完整网络与输入保护。');
