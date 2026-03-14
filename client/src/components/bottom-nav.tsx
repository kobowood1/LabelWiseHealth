import { useLocation } from "wouter";
import { Home, BarChart3, UserCircle, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/dashboard", icon: BarChart3, label: "Dashboard" },
  { href: "/profile", icon: UserCircle, label: "Profile" },
];

export default function BottomNav() {
  const [location, setLocation] = useLocation();
  const { logoutMutation } = useAuth();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass border-t border-white/20 shadow-[0_-4px_30px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2"
           style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = location === href;
          return (
            <button
              key={href}
              onClick={() => setLocation(href)}
              className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all duration-300 btn-press ${
                isActive
                  ? "text-primary scale-105"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 transition-all duration-300 ${isActive ? "stroke-[2.5px]" : ""}`} />
                {isActive && (
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary animate-scale-in" />
                )}
              </div>
              <span className={`text-[10px] font-medium transition-all duration-300 ${isActive ? "font-semibold" : ""}`}>
                {label}
              </span>
            </button>
          );
        })}

        <button
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all duration-300 text-muted-foreground hover:text-rose-500 btn-press"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-[10px] font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
}
