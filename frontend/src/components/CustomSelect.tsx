import { useEffect, useRef, useState } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
}

/**
 * Theme-matched dropdown component avoiding native OS blue option highlights.
 */
export function CustomSelect({ value, onChange, options }: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A2D2B] bg-[#0B0D0C] text-[#F7F5EF] text-sm flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-[#E8BD59] transition"
      >
        <span>{selected?.label}</span>
        <svg
          className={`w-4 h-4 text-[#92938D] transition-transform ${
            open ? 'rotate-180 text-[#E8BD59]' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 bg-[#171A18] border border-[#2A2D2B] rounded-xl shadow-2xl overflow-hidden z-50 py-1">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-sm transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-[#E8BD59] text-[#0B0D0C] font-semibold'
                    : 'text-[#F7F5EF] hover:bg-[#E8BD59]/15 hover:text-[#E8BD59]'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <span className="text-xs">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
