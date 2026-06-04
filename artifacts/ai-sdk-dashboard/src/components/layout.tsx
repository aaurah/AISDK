import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Bot, Code2, Database, LayoutDashboard } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  const navItems = [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/playground", label: "Playground", icon: Bot },
    { href: "/models", label: "Models", icon: Database },
    { href: "/docs", label: "Documentation", icon: Code2 },
  ];

  return (
    <div className="flex min-h-screen bg-background text-foreground dark">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex-shrink-0 flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2 text-primary font-bold text-lg">
            <div className="bg-primary text-primary-foreground p-1.5 rounded">
              <Bot size={20} />
            </div>
            <span>AI SDK</span>
          </div>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-secondary text-secondary-foreground font-medium"
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border mt-auto">
          <div className="text-xs text-muted-foreground flex items-center justify-between">
            <span>SDK Version</span>
            <span className="font-mono bg-muted px-1.5 py-0.5 rounded">1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
