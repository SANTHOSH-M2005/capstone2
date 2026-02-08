"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { User, Wallet, Diamond, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();

  const routes = [
    { href: "/", label: "Home" },
    { href: "/discover", label: "Discover", icon: Search },
    { href: "/results", label: "Collections", icon: Diamond },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/50 transition-all">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Diamond className="w-6 h-6 text-primary" />
          </div>
          <span className="text-2xl font-serif font-bold tracking-tight">LuxeJewels</span>
        </Link>
        
        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary relative py-1",
                pathname === route.href ? "text-primary font-bold" : "text-muted-foreground"
              )}
            >
              <span className="flex items-center gap-2">
                 {route.icon && <route.icon className="w-4 h-4" />}
                 {route.label}
              </span>
              {pathname === route.href && (
                <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary rounded-full" />
              )}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
            <Wallet className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
            <User className="w-5 h-5" />
          </Button>
          <div className="md:hidden">
            {/* Mobile Menu Trigger Placeholder */}
            <Button size="sm" variant="outline">Menu</Button>
          </div>
        </div>
      </div>
    </header>
  );
}
