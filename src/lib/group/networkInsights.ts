type NetworkData = {
  members: readonly { id: string; name: string; stats: { messages: number } }[];
  network: { edges: readonly { source: string; target: string; count: number }[] };
};

export type NetworkLabel = {
  id: string;
  kind: string;
  icon: string;
  title: string;
  description: string;
  evidence: string;
  memberIds: string[];
};
export type NetworkInsights = {
  memberLabels: Map<string, NetworkLabel[]>;
  pairLabels: Map<string, NetworkLabel>;
  highlights: NetworkLabel[];
};

export function interactionPairKey(a: string, b: string) {
  return JSON.stringify(a < b ? [a, b] : [b, a]);
}

const COPY = {
  sea: ['🌊', '海王营业中', '你不是在聊天，你是在给鱼塘排班。'],
  oneWay: ['🐶', '舔狗已上线', '你负责主动，TA负责让你继续主动。'],
  cp: ['💞', 'CP 请就位', '互动这么密，嘴还挺严。'],
  exclusive: ['🔒', '公屏当私聊', '群里这么多人，硬是被你俩聊成了二人世界。'],
  popular: ['✨', '群聊万人迷', '别人在找话题，你在被大家找。'],
  mutual: ['🌡️', '中央空调', '谁都聊得热乎，谁也别急着自作多情。'],
  special: ['👀', '特别关心露馅', '平时惜字如金，遇到TA消息就不值钱了。'],
  social: ['🤝', '社交悍匪', '别人进群潜水，你进群铺满关系网。'],
} as const;
type Kind = keyof typeof COPY;
const PRIORITY: Record<Kind, number> = {
  exclusive: 100, oneWay: 90, cp: 80, mutual: 75,
  sea: 70, popular: 65, special: 60, social: 50,
};
const sum = (values: Iterable<number>) => [...values].reduce((total, value) => total + value, 0);
function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (!sorted.length) return 0;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// 使用完整的有向引用网络，图上只展示前 14 人不会影响标签判断。
export function buildNetworkInsights(data: NetworkData): NetworkInsights {
  const members = new Map(data.members.map(member => [member.id, member]));
  const outgoing = new Map<string, Map<string, number>>();
  const incoming = new Map<string, Map<string, number>>();
  const add = (map: Map<string, Map<string, number>>, a: string, b: string, count: number) => {
    const contacts = map.get(a) || new Map<string, number>();
    contacts.set(b, (contacts.get(b) || 0) + count);
    map.set(a, contacts);
  };
  for (const edge of data.network.edges) {
    if (edge.source === edge.target || !members.has(edge.source) || !members.has(edge.target) ||
      !Number.isFinite(edge.count) || edge.count <= 0) continue;
    add(outgoing, edge.source, edge.target, edge.count);
    add(incoming, edge.target, edge.source, edge.count);
  }
  const totals = new Map(data.members.map(member => [member.id,
    sum(outgoing.get(member.id)?.values() || []) + sum(incoming.get(member.id)?.values() || []),
  ]));
  const activeCount = [...totals.values()].filter(total => total > 0).length;
  const messageMedian = median(data.members.map(member => member.stats.messages).filter(count => count > 0));
  const memberLabels = new Map<string, NetworkLabel[]>();
  const pairLabels = new Map<string, NetworkLabel>();
  const candidates: { label: NetworkLabel; priority: number; strength: number }[] = [];
  const label = (kind: Kind, memberIds: string[], evidence: string, strength: number) => {
    const [icon, title, description] = COPY[kind];
    const result: NetworkLabel = {
      id: JSON.stringify([kind, ...memberIds]), kind, icon, title, description, evidence, memberIds,
    };
    candidates.push({ label: result, priority: PRIORITY[kind], strength });
    for (const id of memberIds) {
      const labels = memberLabels.get(id) || [];
      labels.push(result);
      memberLabels.set(id, labels);
    }
    return result;
  };
  for (const member of data.members) {
    const out = outgoing.get(member.id) || new Map<string, number>();
    const received = incoming.get(member.id) || new Map<string, number>();
    const outTotal = sum(out.values());
    const inTotal = sum(received.values());
    const partners = new Set([...out.keys(), ...received.keys()]);
    const frequentOut = [...out].filter(([, count]) => count >= 3);
    const mutual = [...out].filter(([id, count]) => {
      const reverse = received.get(id) || 0;
      return count >= 3 && reverse >= 3 && Math.min(count, reverse) / Math.max(count, reverse) >= 0.5;
    });
    const main = [...out].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    if (main && main[1] >= 5 && main[1] / outTotal >= 0.6 && (received.get(main[0]) || 0) / main[1] <= 0.25) {
      const oneWay = label('oneWay', [member.id], `向${members.get(main[0])!.name}引用回复 ${main[1]} 次，对方回引 ${received.get(main[0]) || 0} 次。`, main[1]);
      pairLabels.set(interactionPairKey(member.id, main[0]), oneWay);
    } else if (main && main[1] >= 5 && main[1] / outTotal >= 0.75 && out.size <= 2 && member.stats.messages <= messageMedian) {
      label('special', [member.id], `${Math.round(main[1] / outTotal * 100)}% 的主动引用回复给了${members.get(main[0])!.name}（${main[1]} 次）。`, main[1]);
    }
    if (mutual.length >= 3 && outTotal + inTotal >= 24) {
      label('mutual', [member.id], `与 ${mutual.length} 位群友均有至少 3 次双向引用回复。`, mutual.length);
    } else if (frequentOut.length >= 3 && outTotal >= 15) {
      label('sea', [member.id], `主动引用回复 ${outTotal} 次，向 ${frequentOut.length} 位群友各回复至少 3 次。`, frequentOut.length);
    }
    const admirers = [...received.values()].filter(count => count >= 2).length;
    if (admirers >= 3 && inTotal >= 10) {
      label('popular', [member.id], `收到 ${inTotal} 次引用回复，${admirers} 位群友各回应至少 2 次。`, inTotal);
    }
    if (partners.size >= Math.max(5, Math.ceil(activeCount * 0.4)) && outTotal + inTotal >= 20) {
      label('social', [member.id], `与 ${partners.size} 位群友建立引用互动，共 ${outTotal + inTotal} 次。`, partners.size);
    }
  }
  const pairs = new Map<string, { a: string; b: string; total: number }>();
  for (const [a, contacts] of outgoing) {
    for (const [b, count] of contacts) {
      const key = interactionPairKey(a, b);
      const pair = pairs.get(key) || { a: a < b ? a : b, b: a < b ? b : a, total: 0 };
      pair.total += count;
      pairs.set(key, pair);
    }
  }
  const frequentThreshold = Math.max(10, median([...pairs.values()].map(pair => pair.total)));
  for (const [key, pair] of pairs) {
    const forward = outgoing.get(pair.a)?.get(pair.b) || 0;
    const reverse = outgoing.get(pair.b)?.get(pair.a) || 0;
    // 单向刷屏不算 CP；双方都要有足够互动，且频率至少达到全群组合的中位数。
    if (forward < 3 || reverse < 3 || pair.total < frequentThreshold || Math.min(forward, reverse) / Math.max(forward, reverse) < 0.5) continue;
    const exclusive = pair.total / totals.get(pair.a)! >= 0.7 && pair.total / totals.get(pair.b)! >= 0.7;
    const evidence = `${members.get(pair.a)!.name} → ${members.get(pair.b)!.name} ${forward} 次，反向 ${reverse} 次${exclusive ? '；双方至少 70% 的引用互动都发生在彼此之间' : ''}。`;
    pairLabels.set(key, label(exclusive ? 'exclusive' : 'cp', [pair.a, pair.b], evidence, pair.total));
  }
  candidates.sort((a, b) => b.priority - a.priority || b.strength - a.strength || a.label.id.localeCompare(b.label.id));
  const order = new Map(candidates.map((candidate, index) => [candidate.label.id, index]));
  for (const [id, labels] of memberLabels) {
    memberLabels.set(id, labels.sort((a, b) => order.get(a.id)! - order.get(b.id)!));
  }
  const seen = new Set<string>();
  const highlights = candidates.filter(candidate => {
    if (seen.has(candidate.label.kind)) return false;
    seen.add(candidate.label.kind);
    return true;
  }).slice(0, 4).map(candidate => candidate.label);
  return { memberLabels, pairLabels, highlights };
}
