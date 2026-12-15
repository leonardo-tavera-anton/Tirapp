import { motion } from 'framer-motion';
import { Flame, MessageCircle, User } from 'lucide-react';

export type TabRoute = 'discover' | 'matches' | 'profile';

interface NavbarProps {
  activeTab: TabRoute;
  unreadMatchesCount?: number;
  onChangeTab: (tab: TabRoute) => void;
}

export function Navbar({
  activeTab,
  unreadMatchesCount = 0,
  onChangeTab,
}: NavbarProps) {
  const items: { id: TabRoute; label: string; icon: typeof Flame }[] = [
    { id: 'discover', label: 'Descubrir', icon: Flame },
    { id: 'matches', label: 'Matches', icon: MessageCircle },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-800/80 z-40">
      <div className="max-w-md mx-auto flex justify-around items-center py-2 px-2">
        {items.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              className="relative flex flex-col items-center justify-center py-1.5 px-5 rounded-2xl text-xs font-medium transition-colors"
            >
              {active && (
                <motion.span
                  layoutId="activeNavPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-rose-500/15 border border-rose-500/30"
                />
              )}

              <span className="relative z-10 flex flex-col items-center gap-1">
                <span className="relative">
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      active
                        ? 'text-rose-500 scale-105'
                        : 'text-zinc-400 group-hover:text-zinc-200'
                    }`}
                  />
                  {id === 'matches' && unreadMatchesCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadMatchesCount}
                    </span>
                  )}
                </span>
                <span
                  className={
                    active ? 'text-rose-400 font-semibold' : 'text-zinc-400'
                  }
                >
                  {label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}