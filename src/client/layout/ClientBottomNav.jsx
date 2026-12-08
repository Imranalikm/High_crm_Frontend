import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { CandlestickChart, House, User, Wallet } from 'lucide-react';

const ITEMS = [
  { label: 'Home', to: '/client', Icon: House, match: (p) => p === '/client' || p === '/client/' },
  { label: 'Trade', to: '/client/trading', Icon: CandlestickChart, match: (p) => p.startsWith('/client/trading') || p.startsWith('/client/accounts') },
  { label: 'Wallet', to: '/client/finance/wallets', Icon: Wallet, match: (p) => p.startsWith('/client/finance') },
  { label: 'Account', to: '/client/account/overview', Icon: User, match: (p) => p.startsWith('/client/account') },
];

/** Floating pill navigation for phones: the four things clients reach for most. */
export function ClientBottomNav() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-[80] flex justify-center px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] pointer-events-none md:hidden"
    >
      <ul className="pointer-events-auto flex items-center gap-1 rounded-full border border-border/50 bg-surface/90 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {ITEMS.map(({ label, to, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={to}>
              <NavLink
                to={to}
                aria-label={label}
                aria-current={active ? 'page' : undefined}
                className={`flex h-11 items-center justify-center gap-2 rounded-full transition-all duration-300 ${active ? 'bg-brand px-4 text-text-on-accent' : 'w-11 text-text-muted hover:text-text'}`}
              >
                <Icon size={19} strokeWidth={active ? 2.3 : 1.9} />
                {active && <span className="text-[12.5px] font-semibold">{label}</span>}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
