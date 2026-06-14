import { Sparkles, LayoutDashboard, Compass, KeyRound } from 'lucide-react';

interface HeaderProps {
  isAdminMode: boolean;
  onModeChange: (admin: boolean) => void;
  isAdminAuthenticated: boolean;
  onLogout: () => void;
}

export default function Header({ isAdminMode, onModeChange, isAdminAuthenticated, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-rose-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div 
          className="flex cursor-pointer items-center gap-2.5 transition-opacity hover:opacity-90"
          onClick={() => onModeChange(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-500 via-pink-500 to-violet-600 shadow-md shadow-rose-200">
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              She Can<span className="text-rose-500">.</span>
            </span>
            <p className="text-[10px] font-medium tracking-wider text-slate-400 uppercase">Foundation</p>
          </div>
        </div>

        {/* Navigation & Mode Toggles */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onModeChange(false)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 ${
              !isAdminMode
                ? 'bg-rose-50 text-rose-600 shadow-xs ring-1 ring-rose-200/50'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span className="hidden sm:inline">Join Her Journey</span>
            <span className="sm:hidden">Portal</span>
          </button>

          {isAdminAuthenticated ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onModeChange(true)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 ${
                  isAdminMode
                    ? 'bg-violet-50 text-violet-600 shadow-xs ring-1 ring-violet-200/50'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </button>
              <button
                onClick={onLogout}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-50 transition-all duration-200"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => onModeChange(true)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 ${
                isAdminMode
                  ? 'bg-violet-50 text-violet-600 shadow-xs ring-1 ring-violet-200/50'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              <span>Admin Access</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
