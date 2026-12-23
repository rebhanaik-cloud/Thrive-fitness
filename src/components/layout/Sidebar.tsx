import React from 'react';
import {
  Home,
  Footprints,
  Dumbbell,
  Apple,
  CalendarDays,
  Timer,
  Sparkles,
  Trophy,
  LineChart,
  UserRound,
  CalendarHeart,
  HeartHandshake,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { NavModuleId } from '../../types/thrive';
import { NAV_MODULES } from '../../data/seedData';
import { ThriveWordmark } from '../brand/ThriveLogo';

interface SidebarProps {
  activeModule: NavModuleId;
  onSelect: (id: NavModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  gender?: 'male' | 'female';
}

const ICONS: Record<NavModuleId, React.ComponentType<{ className?: string }>> = {
  dashboard: Home,
  'run-move': Footprints,
  'exercise-studio': Dumbbell,
  nutrition: Apple,
  'academic-balance': CalendarDays,
  'focus-study': Timer,
  'ai-coach': Sparkles,
  'mental-health': HeartHandshake,
  challenges: Trophy,
  analytics: LineChart,
  profile: UserRound,
  'period-tracker': CalendarHeart,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  gender,
}) => {
  const navContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      {/* Brand row */}
      <div
        className={`flex items-center ${
          collapsed && !isMobile ? 'justify-center px-3' : 'justify-between px-5'
        } pt-6 pb-7`}
      >
        <button
          type="button"
          onClick={() => {
            onSelect('dashboard');
            if (isMobile) onCloseMobile();
          }}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4EFF]/40 rounded-xl"
        >
          <ThriveWordmark collapsed={collapsed && !isMobile} />
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-xl text-[#6E648C] hover:bg-[#ECE7FF]/70 hover:text-[#24194A] transition-colors cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-[#968DB3] hover:bg-[#ECE7FF]/70 hover:text-[#4E31E0] transition-colors cursor-pointer"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_MODULES.filter((mod) => mod.id !== 'period-tracker' || gender === 'female').map((mod) => {
          const Icon = ICONS[mod.id];
          const isActive = activeModule === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                onSelect(mod.id);
                if (isMobile) onCloseMobile();
              }}
              title={collapsed && !isMobile ? mod.label : undefined}
              className={`w-full flex items-center ${
                collapsed && !isMobile ? 'justify-center px-2' : 'px-3.5'
              } py-2.5 rounded-2xl text-[14px] font-medium transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#ECE7FF] text-[#4E31E0] shadow-[0_6px_16px_-10px_rgba(91,61,245,0.45)]'
                  : 'text-[#564B73] hover:bg-[#F3EEFF]/80 hover:text-[#24194A]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-[#5B3DF5]' : 'text-[#7C729B]'
                }`}
              />
              {(!collapsed || isMobile) && (
                <span className="ml-3 truncate">{mod.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Expand toggle when collapsed on desktop */}
      {!isMobile && collapsed && (
        <div className="px-3 pb-5 pt-2 flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-2.5 rounded-xl text-[#7C729B] hover:bg-[#ECE7FF]/70 hover:text-[#4E31E0] transition-colors cursor-pointer"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {(!collapsed || isMobile) && (
        <div className="p-4 mt-auto">
          <div className="rounded-2xl bg-gradient-to-br from-[#F4EFFF] to-[#FCEAF6] border border-[#E5DCFA] p-4">
            <p className="text-xs font-semibold text-[#24194A]">Daily AI Briefing</p>
            <p className="text-[11px] text-[#6E648C] mt-1 leading-relaxed">
              Ask your AI Coach for tailored workout pacing and recovery ideas.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelect('ai-coach');
                if (isMobile) onCloseMobile();
              }}
              className="mt-3 w-full py-2 rounded-xl bg-[#24194A] text-white text-xs font-medium hover:bg-[#332564] transition-colors cursor-pointer"
            >
              Open AI Coach
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 bg-white/80 backdrop-blur-xl border-r border-[#EAE4FA] transition-[width] duration-200 ease-out sticky top-0 h-screen ${
          collapsed ? 'w-[78px]' : 'w-[248px]'
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1E1638]/25 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[82vw] bg-white h-full shadow-2xl border-r border-[#EAE4FA] z-10">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
