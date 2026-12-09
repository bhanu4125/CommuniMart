import React, { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

export interface SearchSuggestion {
  _id: string;
  title: string;
  category: string;
  price: number;
}

interface DebouncedSearchBarProps {
  value: string;
  onDebouncedChange: (term: string) => void;
  suggestions?: SearchSuggestion[];
  onSelectSuggestion?: (suggestion: SearchSuggestion) => void;
  placeholder?: string;
}

export const DebouncedSearchBar: React.FC<DebouncedSearchBarProps> = ({
  value,
  onDebouncedChange,
  suggestions = [],
  onSelectSuggestion,
  placeholder = 'Search sourdough, drill, tutor, headphones...'
}) => {
  const [input, setInput] = useState(value);
  const [focused, setFocused] = useState(false);
  const debouncedInput = useDebounce(input, 250);

  useEffect(() => {
    onDebouncedChange(debouncedInput);
  }, [debouncedInput, onDebouncedChange]);

  const matchingSuggestions =
    input.trim().length >= 2
      ? suggestions
          .filter((item) => item.title.toLowerCase().includes(input.trim().toLowerCase()))
          .slice(0, 6)
      : [];

  return (
    <div className="relative w-full">
      <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={input}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setFocused(false);
        }}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
      {input && (
        <button
          type="button"
          onClick={() => setInput('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {focused && matchingSuggestions.length > 0 && (
        <ul className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl py-1.5 z-40">
          {matchingSuggestions.map((item) => (
            <li key={item._id}>
              <button
                type="button"
                onMouseDown={() => {
                  setInput(item.title);
                  setFocused(false);
                  onSelectSuggestion?.(item);
                }}
                className="w-full px-4 py-2 text-left flex items-center justify-between text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 transition"
              >
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {item.title}
                </span>
                <span className="text-[11px] text-teal-600 font-bold ml-2 shrink-0">
                  {item.price === 0 ? 'Free' : `₹${item.price}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
