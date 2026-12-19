import type { GroupMember } from '@/lib/group/reportSchema';
import { useId, useState } from 'react';

export function NetworkAvatar({
  member,
  radius,
  selected,
  color,
}: {
  member: GroupMember;
  radius: number;
  selected: boolean;
  color: string;
}) {
  const clipId = `network-avatar-${useId().replaceAll(':', '')}`;
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const avatar =
    member.avatar && failedSource !== member.avatar ? member.avatar : null;
  return (
    <g className="network-avatar">
      <title>{member.name}</title>
      <defs>
        <clipPath id={clipId}>
          <circle r={radius} />
        </clipPath>
      </defs>
      <circle r={radius} fill={avatar ? '#fff' : color} />
      {avatar ? (
        <image
          className="network-avatar-image"
          href={avatar}
          x={-radius}
          y={-radius}
          width={radius * 2}
          height={radius * 2}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
          onError={() => setFailedSource(avatar)}
        />
      ) : (
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fill="#fff"
          fontSize="16"
        >
          {[...member.name][0]}
        </text>
      )}
      <circle
        r={radius}
        fill="none"
        stroke={selected ? '#5d8fd3' : '#fff'}
        strokeWidth={selected ? 3 : 2.5}
      />
    </g>
  );
}
