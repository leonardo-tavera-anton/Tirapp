import { Flame, MessageCircle, User } from 'lucide-react';

export type TabRoute = 'discover' | 'matches' | 'profile';

interface NavbarProps {
  activeTab: TabRoute;
  onChangeTab: (tab: TabRoute) => void;
}

export function Navbar({ activeTab, onChangeTab }: NavbarProps) {
  const items: { id: TabRoute; label: string; icon: typeof Flame }[] = [
    { id: 'discover', label: 'Descubrir', icon: Flame },
    { id: 'matches', label: 'Matches', icon: MessageCircle },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-zinc-950/95 border-t border-zinc-800 z-40">
      <div className="max-w-md mx-auto flex justify-around py-2.5">
        {items.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onChangeTab(id)}
              className={`flex flex-col items-center gap-1 text-xs font-medium transition ${
                active ? 'text-rose-500' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}