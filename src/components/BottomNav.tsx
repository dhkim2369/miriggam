import { Home, PawPrint, PlusCircle, Trophy } from 'lucide-react';
import { ScreenId } from '../types';

interface BottomNavProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const NAV_ITEMS: {
  id: Extract<ScreenId, 'home' | 'create' | 'league' | 'guardian'>;
  label: string;
  Icon: typeof Home;
}[] = [
  { id: 'home', label: '홈', Icon: Home },
  { id: 'create', label: '미션 추가', Icon: PlusCircle },
  { id: 'league', label: '리그', Icon: Trophy },
  { id: 'guardian', label: '나의 수호자', Icon: PawPrint },
];

export function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="shrink-0 w-full bg-[#FCF9F2] border-t border-[#E8E1D3] px-2 pt-2 pb-3"
    >
      <div className="grid grid-cols-4 items-center">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = currentScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] py-1 rounded-xl transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#3B6291]'
                  : 'text-[#6B6D72] hover:text-[#1E2024]'
              }`}
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.1 : 1.7}
                fill={id === 'guardian' && isActive ? 'currentColor' : 'none'}
              />
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
