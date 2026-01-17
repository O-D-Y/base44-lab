import { Link, Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Target,
  CreditCard,
  Sparkles,
  Eye,
  Eraser,
  Coins,
  Home,
  Settings,
  BarChart3
} from "lucide-react";

const navigation = [
  { name: "Home", href: "/", icon: Home },
  {
    name: "Stretch Goals",
    icon: Target,
    children: [
      { name: "Preview", href: "/stretch-goals" },
      { name: "Editor", href: "/stretch-goals/editor" },
    ]
  },
  {
    name: "Subscription Plans",
    icon: CreditCard,
    children: [
      { name: "Pricing", href: "/subscription-plans/pricing" },
      { name: "Account", href: "/subscription-plans/account" },
      { name: "Admin", href: "/subscription-plans/admin" },
    ]
  },
  { name: "Particle Canvas", href: "/particle-canvas", icon: Sparkles },
  { name: "Eyes Follow", href: "/eyes", icon: Eye },
  { name: "Scratch Off", href: "/scratch-off", icon: Eraser },
  { name: "Coin Flip", href: "/coin-flip", icon: Coins },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border">
        <div className="flex h-full flex-col">
          {/* Logo/Title */}
          <div className="flex h-16 items-center border-b border-border px-6">
            <h1 className="text-xl font-bold">Base44 Lab</h1>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {navigation.map((item) => {
              if (item.children) {
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-muted-foreground">
                      {item.icon && <item.icon className="h-4 w-4" />}
                      {item.name}
                    </div>
                    <div className="ml-4 space-y-1">
                      {item.children.map((child) => {
                        const isActive = location.pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            to={child.href}
                            className={cn(
                              "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                              isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            {child.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.icon && <item.icon className="h-4 w-4" />}
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="border-t border-border p-4">
            <p className="text-xs text-muted-foreground">
              React Playground for Base44
            </p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <main className="min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
