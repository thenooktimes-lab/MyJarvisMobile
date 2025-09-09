import { Home, History, Smartphone, Settings } from "lucide-react";

interface BottomNavigationProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export function BottomNavigation({ currentPage, onPageChange }: BottomNavigationProps) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'devices', icon: Smartphone, label: 'Devices' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-lg border-t border-border z-40" data-testid="bottom-navigation">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`flex flex-col items-center p-2 transition-colors ${
              currentPage === item.id ? 'text-accent' : 'text-muted-foreground'
            }`}
            data-testid={`nav-${item.id}`}
          >
            <item.icon className="text-lg mb-1 w-5 h-5" />
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
