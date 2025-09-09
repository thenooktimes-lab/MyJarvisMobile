import { Circle } from "lucide-react";

export function JarvisHeader() {
  return (
    <header className="relative p-4 text-center" data-testid="jarvis-header">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent"></div>
      <div className="relative z-10">
        <div className="w-16 h-16 mx-auto mb-2 arc-reactor rounded-full flex items-center justify-center">
          <Circle className="text-accent text-2xl fill-current" />
        </div>
        <h1 className="font-orbitron text-2xl font-bold text-glow holographic-text">
          J.A.R.V.I.S
        </h1>
        <p className="text-muted-foreground font-light">
          Just A Rather Very Intelligent System
        </p>
      </div>
    </header>
  );
}
