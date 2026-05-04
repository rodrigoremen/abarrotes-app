'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PackageSearch, FileText, Users, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Inventario',
      href: '/inventario',
      icon: PackageSearch,
    },
    {
      name: 'Nueva Orden',
      href: '/ordenes/nueva',
      icon: ShoppingCart,
    },
    {
      name: 'Órdenes',
      href: '/ordenes',
      icon: FileText,
    },
    {
      name: 'Clientes',
      href: '/clientes',
      icon: Users,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 pb-safe">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50'
              )}
            >
              <Icon
                className={cn('h-6 w-6', isActive && 'fill-primary/20')}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
