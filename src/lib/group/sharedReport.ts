const reportsBase = 'https://gordanlee.cn/ai/WeChatDaily/';
const reportParam = 'source';

function splitHash(url: URL) {
  const hash = url.hash;
  const delimiter = hash.indexOf('?');
  return delimiter < 0
    ? { route: hash, query: new URLSearchParams() }
    : { route: hash.slice(0, delimiter), query: new URLSearchParams(hash.slice(delimiter + 1)) };
}

export function sharedReportKey(url: URL): string | null {
  return url.searchParams.get(reportParam) ?? splitHash(url).query.get(reportParam);
}

export function sharedReportFile(key: string): URL | null {
  if (!key.trim() || key === '.' || key === '..' || /[/\\\x00-\x1f\x7f]/.test(key)) return null;
  return new URL(encodeURIComponent(key) + '.json', reportsBase);
}

export function sharedReportPage(url: URL, key: string | null): URL {
  const copy = new URL(url);
  if (key === null) copy.searchParams.delete(reportParam);
  else if (!copy.searchParams.has(reportParam)) copy.searchParams.set(reportParam, key);
  const { route, query } = splitHash(copy);
  if (query.has(reportParam)) {
    query.delete(reportParam);
    copy.hash = route + (query.size ? '?' + query : '');
  }
  return copy;
}
