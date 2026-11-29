import { Badge } from './Badge';
import type { Tone } from './tone';

export interface StatusBadgeProps {
  readonly label: string;
  readonly tone: Tone;
}

/** Status indicator: tinted surface + dot + text label. */
export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}
