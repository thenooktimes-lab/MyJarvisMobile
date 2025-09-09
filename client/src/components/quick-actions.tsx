import { CloudSun, Bell, Home, Calculator } from "lucide-react";

export function QuickActions() {
  const actions = [
    {
      id: 'weather',
      icon: CloudSun,
      title: 'Weather',
      action: () => console.log('Get weather')
    },
    {
      id: 'reminders',
      icon: Bell,
      title: 'Reminders',
      action: () => console.log('Set reminder')
    },
    {
      id: 'smart-home',
      icon: Home,
      title: 'Smart Home',
      action: () => console.log('Control devices')
    },
    {
      id: 'calculator',
      icon: Calculator,
      title: 'Calculate',
      action: () => console.log('Open calculator')
    }
  ];

  return (
    <div className="px-4 mb-6" data-testid="quick-actions">
      <h3 className="font-orbitron text-md font-semibold mb-3 holographic-text">
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={action.action}
            className="holographic rounded-lg p-4 text-center glow hover-elevate"
            data-testid={`button-${action.id}`}
          >
            <action.icon className="text-accent text-xl mb-2 mx-auto" />
            <p className="text-sm font-medium">{action.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
