import type { GroupMember } from '@/lib/group/reportSchema';
import { List, MessageCircle } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { EvidenceLink } from './shared';

const tabs = [
  { id: 'traits', label: '客观表达特点', Icon: List },
  { id: 'community', label: '群友眼中的 TA', Icon: MessageCircle },
] as const;

type ProfileTab = (typeof tabs)[number]['id'];
type MemberProfile = NonNullable<GroupMember['profile']>;

export function MemberProfileTabs({ profile, onEvidence }: {
  profile: MemberProfile;
  onEvidence: (ids: string[]) => void;
}) {
  const [active, setActive] = useState<ProfileTab>('traits');
  const id = useId();
  const buttons = useRef<Partial<Record<ProfileTab, HTMLButtonElement | null>>>({});

  return (
    <section className="member-profile-details" aria-label="表达特点与群友印象">
      <div className="profile-detail-tabs" role="tablist" aria-label="表达特点与群友印象">
        {tabs.map(({ id: tab, label, Icon }, index) => (
          <button
            key={tab}
            ref={node => { buttons.current[tab] = node; }}
            id={`${id}-tab-${tab}`}
            type="button"
            role="tab"
            aria-controls={`${id}-panel-${tab}`}
            aria-selected={active === tab}
            tabIndex={active === tab ? 0 : -1}
            onClick={() => setActive(tab)}
            onKeyDown={event => {
              const next = event.key === 'Home' ? 0
                : event.key === 'End' ? tabs.length - 1
                : event.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length
                : event.key === 'ArrowRight' ? (index + 1) % tabs.length : -1;
              if (next < 0) return;
              event.preventDefault();
              const target = tabs[next].id;
              setActive(target);
              buttons.current[target]?.focus();
            }}
          >
            <Icon size={14} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ id: tab }) => (
        <div
          className="profile-detail-panel"
          key={tab}
          id={`${id}-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${tab}`}
          hidden={active !== tab}
          tabIndex={0}
        >
          {tab === 'traits' ? (
            profile.traits.length ? <div className="profile-traits">
              {profile.traits.map(trait => (
                <article key={trait.label}>
                  <header className="profile-detail-heading">
                    <strong>{trait.label}</strong>
                    <EvidenceLink ids={trait.evidenceIds} onEvidence={onEvidence} />
                  </header>
                  <p>{trait.description}</p>
                </article>
              ))}
            </div> : <p className="profile-detail-empty">当前记录中没有足够明确的表达特点。</p>
          ) : (
            <div className="profile-community">
              <p>{profile.communityView || '当前记录中没有足够明确的他人评价。'}</p>
              {profile.communityView && (
                <EvidenceLink ids={profile.communityEvidenceIds} onEvidence={onEvidence} />
              )}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
