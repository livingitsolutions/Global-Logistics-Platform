import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { FormField, Select, TextInput } from '@/components/ui/FormField';

export interface FilterOption<V extends string> {
  readonly value: V;
  readonly label: string;
}

export interface FilterBarProps<V extends string> {
  readonly query: string;
  readonly onQueryChange: (value: string) => void;
  readonly queryLabel: string;
  readonly queryPlaceholder?: string;
  readonly filterLabel: string;
  readonly filterValue: V;
  readonly filterOptions: readonly FilterOption<V>[];
  readonly onFilterChange: (value: V) => void;
  readonly trailing?: ReactNode;
  /** Validation errors for the query field. */
  readonly queryErrors?: readonly string[] | undefined;
}

/** Search + single-select filter row placed above a table or chart. */
export function FilterBar<V extends string>({
  query,
  onQueryChange,
  queryLabel,
  queryPlaceholder,
  filterLabel,
  filterValue,
  filterOptions,
  onFilterChange,
  trailing,
  queryErrors,
}: FilterBarProps<V>) {
  return (
    <div role="search" className="flex flex-wrap items-start gap-3">
      <FormField label={queryLabel} hideLabel errors={queryErrors} className="min-w-48 flex-1 sm:max-w-xs">
        {(control) => (
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-neutral-400" />
            <TextInput
              {...control}
              type="search"
              value={query}
              maxLength={80}
              placeholder={queryPlaceholder}
              onChange={(event) => {
                onQueryChange(event.target.value);
              }}
              className="pl-8"
            />
          </div>
        )}
      </FormField>
      <FormField label={filterLabel} hideLabel className="w-44">
        {(control) => (
          <Select
            {...control}
            value={filterValue}
            onChange={(event) => {
              const next = filterOptions.find((option) => option.value === event.target.value);
              if (next) onFilterChange(next.value);
            }}
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        )}
      </FormField>
      {trailing ? <div className="ml-auto">{trailing}</div> : null}
    </div>
  );
}
