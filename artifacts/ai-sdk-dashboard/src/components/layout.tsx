import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Bot, Code2, Database, LayoutDashboard, Menu, X, Download, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/playground", label: "Playground", icon: Bot },
  { href: "/models", label: "Models", icon: Database },
  { href: "/install", label: "Install", icon: Download },
  { href: "/docs", label: "Documentation", icon: Code2 },
  { href: "/faq", label: "FAQ", icon: HelpCircle },
];

function NavLinks({ location, onNavigate }: { location: string; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 px-4 space-y-1">
      {navItems.map((item) => {
        const isActive = location === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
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
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <div className="flex min-h-screen bg-background text-foreground dark">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r border-border bg-card flex-shrink-0 flex-col">
        <div className="p-6">
          <div className="flex items-center gap-2 text-primary font-bold text-lg">
            <div className="bg-primary text-primary-foreground p-1.5 rounded">
              <Bot size={20} />
            </div>
            <span>AI SDK</span>
          </div>
        </div>
        <NavLinks location={location} />
        <div className="p-4 border-t border-border mt-auto">
          <div className="text-xs text-muted-foreground flex items-center justify-between">
            <span>SDK Version</span>
            <span className="font-mono bg-muted px-1.5 py-0.5 rounded">1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-card border-r border-border flex flex-col transition-transform duration-300 md:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-2 text-primary font-bold text-lg">
            <div className="bg-primary text-primary-foreground p-1.5 rounded">
              <Bot size={20} />
            </div>
            <span>AI SDK</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setMobileOpen(false)}
            data-testid="button-close-mobile-nav"
          >
            <X size={18} />
          </Button>
        </div>
        <NavLinks location={location} onNavigate={() => setMobileOpen(false)} />
        <div className="p-4 border-t border-border mt-auto">
          <div className="text-xs text-muted-foreground flex items-center justify-between">
            <span>SDK Version</span>
            <span className="font-mono bg-muted px-1.5 py-0.5 rounded">1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="md:hidden flex items-center gap-3 px-4 h-14 border-b border-border bg-card flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setMobileOpen(true)}
            data-testid="button-open-mobile-nav"
          >
            <Menu size={20} />
          </Button>
          <div className="flex items-center gap-2 text-primary font-bold">
            <div className="bg-primary text-primary-foreground p-1 rounded">
              <Bot size={16} />
            </div>
            <span>AI SDK</span>
          </div>
        </header>

        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
