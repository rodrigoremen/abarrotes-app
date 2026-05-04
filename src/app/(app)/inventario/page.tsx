'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/features/inventario/ProductCard';
import { AddProductDialog } from '@/components/features/inventario/AddProductDialog';
import { motion, AnimatePresence } from 'framer-motion';
import { useProducts } from '@/lib/react-query/useProducts';
import { Loader2, AlertCircle } from 'lucide-react';

export default function InventarioPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: products, isLoading, isError, error } = useProducts();

  const filteredProducts = (products || []).filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.codigo_barras?.includes(searchTerm)
  );

  return (
    <div className="flex flex-col min-h-full bg-white dark:bg-zinc-950 pb-20">
      <div className="sticky top-0 z-30 bg-white dark:bg-zinc-950 px-4 pb-3 pt-1 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              type="search"
              placeholder="Buscar producto..."
              className="pl-10 w-full bg-zinc-100 dark:bg-zinc-900 border-none rounded-2xl h-11 focus-visible:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="shrink-0 rounded-2xl h-11 w-11 border-zinc-200 dark:border-zinc-800">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div className="p-4 space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-400 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm">Cargando inventario...</p>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-destructive space-y-3 px-6 text-center">
            <AlertCircle className="h-10 w-10" />
            <p className="text-sm font-medium">Error al conectar con Supabase. Verifica tus credenciales en .env.local</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredProducts.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-20 text-zinc-400 space-y-3"
              >
                <Package className="h-12 w-12 stroke-[1.5] opacity-20" />
                <p className="text-sm font-medium">No se encontraron productos</p>
              </motion.div>
            ) : (
              filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        )}
      </div>

      <AddProductDialog />
    </div>
  );
}
