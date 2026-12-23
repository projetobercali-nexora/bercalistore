import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  inputId?: string;
  autoFocus?: boolean;
  trailingSlot?: React.ReactNode;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Procurar por nome, categoria ou característica...',
  inputId = 'bercali-main-search',
  autoFocus = false,
  trailingSlot,
}) => {
  return (
    <div className="relative flex w-full items-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus-within:border-[var(--brand-orange)] focus-within:ring-2 focus-within:ring-[#FF8A00]/20 shadow-[var(--shadow-card)] transition-colors pr-1">
      <label htmlFor={inputId} className="sr-only">
        Pesquisar produtos na Bercali Store
      </label>
      <div className="pointer-events-none flex items-center pl-4 pr-2 text-[var(--text-secondary)] shrink-0">
        <Search className="h-5 w-5" />
      </div>
      <input
        id={inputId}
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="w-full min-w-0 flex-1 min-h-[48px] bg-transparent py-3 pr-1 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
      />
      {value.trim().length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar pesquisa"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}
      {trailingSlot}
    </div>
  );
};
