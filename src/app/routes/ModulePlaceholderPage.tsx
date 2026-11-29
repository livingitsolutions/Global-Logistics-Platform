import { Construction } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Container } from '@/components/ui/Container';
import { Panel } from '@/components/ui/Panel';
import { PlannedTag } from '@/components/ui/PlannedTag';
import { EmptyState } from '@/components/ui/States';
import type { NavItem } from '../navigation';

/**
 * Honest placeholder for a module that is not implemented. It lists the
 * intended scope (roadmap) and offers no controls that could imply
 * functionality.
 */
export function ModulePlaceholderPage({ item }: { readonly item: NavItem }) {
  return (
    <Container>
      <PageHeader title={item.label} eyebrow={<PlannedTag />} description={item.summary} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <EmptyState
            icon={<Construction className="size-5" />}
            title={`${item.label} is not available yet`}
            description="This module has a reserved route and navigation entry only. No records can be viewed, created or changed here."
          />
        </Panel>
        <Panel title="Intended scope" description="Roadmap — not implemented">
          {item.plannedCapabilities.length > 0 ? (
            <ul className="list-disc space-y-1 pl-4 text-sm text-neutral-700 marker:text-neutral-400">
              {item.plannedCapabilities.map((capability) => (
                <li key={capability}>{capability}</li>
              ))}
            </ul>
          ) : null}
          <p className="mt-3 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
            Code boundary: <code className="font-mono text-neutral-700">{item.moduleBoundary}</code>
          </p>
        </Panel>
      </div>
    </Container>
  );
}
