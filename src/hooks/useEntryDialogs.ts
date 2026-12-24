import { useState } from 'react';

type Panel = 'guide' | 'import' | null;

// Radix keeps a closing dialog mounted during its exit animation. Keep its
// place until focus is released, including when the guide leads into import.
export function useEntryDialogs(showGuide: boolean) {
  const [flow, setFlow] = useState<{ active: Panel; requested: Panel }>(() => {
    const first = showGuide ? 'guide' : null;
    return { active: first, requested: first };
  });
  function request(panel: Panel) {
    setFlow(previous => ({ active: previous.active ?? panel, requested: panel }));
  }
  function afterExit(panel: Exclude<Panel, null>) {
    setFlow(previous =>
      previous.active === panel && previous.requested !== panel
        ? { active: previous.requested, requested: previous.requested }
        : previous,
    );
  }
  return {
    guide: flow.active === 'guide' && flow.requested === 'guide',
    importOpen: flow.active === 'import' && flow.requested === 'import',
    busy: flow.active !== null,
    request,
    afterExit,
  };
}
