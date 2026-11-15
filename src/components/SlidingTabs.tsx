import { ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface SlidingTabItem<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: number;
}

interface SlidingTabsProps<T extends string> {
  items: Array<SlidingTabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  darkMode: boolean;
  containerClassName?: string;
  activeTextClassName?: string;
}

export default function SlidingTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  darkMode,
  containerClassName = '',
  activeTextClassName,
}: SlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeBtn = buttonRefs.current[value];
    if (!activeBtn) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [value]);

  useLayoutEffect(() => {
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator, items]);

  const resolvedActiveText =
    activeTextClassName ?? (darkMode ? 'text-white' : 'text-zinc-900');

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center gap-1 rounded-xl p-1 ${
        darkMode ? 'bg-zinc-900' : 'bg-stone-200/70'
      } ${containerClassName}`}
    >
      {indicator.ready && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1 bottom-1 rounded-lg shadow-sm transition-all duration-300 ease-out ${
            darkMode ? 'bg-zinc-800' : 'bg-white'
          }`}
          style={{
            transform: `translateX(${indicator.left - 4}px)`,
            width: `${indicator.width}px`,
          }}
        />
      )}

      {items.map(item => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            ref={el => {
              buttonRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`relative z-10 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50 sm:text-sm ${
              active
                ? resolvedActiveText
                : darkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-stone-600 hover:text-zinc-900'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                  darkMode ? 'bg-amber-400/20 text-amber-300' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
