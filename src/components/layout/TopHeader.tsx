'use client';

import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function TopHeader() {
  const pathname = usePathname();

  let title = 'Abarrotes App';
  if (pathname.startsWith('/inventario')) title = 'Inventario';
  if (pathname.startsWith('/ordenes/nueva')) title = 'Nueva Orden';
  else if (pathname.startsWith('/ordenes')) title = 'Historial de Órdenes';
  if (pathname.startsWith('/clientes')) title = 'Clientes';

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full bg-white dark:bg-zinc-950 pt-safe",
      pathname !== '/inventario' && "border-b"
    )}>
      <div className="flex h-14 items-center px-4">
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
    </header>
  );
}
