import { topicSchema, type GroupReport } from './reportSchema';

type Topic = GroupReport['topics'][number];
type Dated = { id: string; day: string; person?: number };
export type WallTopic = { title: string; summary: string; count: number; days: number; firstDay: string; people: number[] };

export function yearWallTopics(report: GroupReport, year: string, rows: Map<string, Dated>, roster: Map<string,number>): WallTopic[] {
  const groups = new Map<string, {title:string; summary:string; evidence:Set<string>; people:Set<number>; dates:Set<string>}>();
  function add(t:Topic, onlyDay?:string) {
    const title=t.title.trim();
    const refs=new Set(t.evidenceIds);
    const hits=Array.from(refs, id=>rows.get(id)).filter((r):r is Dated=>!!r && (!onlyDay || r.day===onlyDay));
    if (!title || !hits.length) return;
    let g=groups.get(title);
    if (!g) { g={title,summary:'',evidence:new Set(),people:new Set(),dates:new Set()}; groups.set(title,g); }
    // A mixed-year topic's full roster and summary may describe another year.
    if(hits.length===refs.size){
      if(!g.summary && t.summary) g.summary=t.summary;
      for(const id of t.memberIds ?? []) { const i=roster.get(id); if(i!==undefined) g.people.add(i); }
    }
    for(const r of hits) { g.evidence.add(r.id); g.dates.add(r.day); if(r.person!==undefined)g.people.add(r.person); }
  }
  for(const t of report.topics) add(t);
  const daily=report.extensions?.dailyReports;
  if(Array.isArray(daily)) for(const d of daily){
    if(typeof d?.date!=='string'||!d.date.startsWith(year+'-')||!Array.isArray(d.topics))continue;
    for(const entry of d.topics){const t=topicSchema.safeParse(entry);if(t.success)add(t.data,d.date);}
  }
  return Array.from(groups.values(),g=>({title:g.title,summary:g.summary,count:g.evidence.size,days:g.dates.size,
    firstDay:[...g.dates].sort()[0],people:[...g.people]})).sort((a,b)=>b.days-a.days||b.count-a.count);
}
