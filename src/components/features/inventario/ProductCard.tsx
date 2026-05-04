import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Plus, Minus, Scale, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/types';
import { useUpdateStock } from '@/lib/react-query/useProducts';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const updateStock = useUpdateStock();
  
  const handleStockChange = (amount: number) => {
    const newStock = Math.max(0, product.stock + amount);
    updateStock.mutate({ id: product.id, newStock });
  };
  const stockColor = product.stock > 10 
    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' 
    : product.stock > 0 
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' 
      : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400';

  return (
    <Card className="shadow-sm border-zinc-200 overflow-hidden">
      <CardHeader className="p-4 pb-2">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 leading-tight">
              {product.nombre}
            </h3>
            <div className="flex items-center gap-2">
              {product.gramaje_litros && (
                <div className="flex items-center text-[10px] text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded italic">
                  <Scale className="h-2.5 w-2.5 mr-1" />
                  {product.gramaje_litros}
                </div>
              )}
              {product.codigo_barras && (
                <p className="text-[10px] text-zinc-400 font-mono">#{product.codigo_barras}</p>
              )}
            </div>
          </div>
          <Badge variant="secondary" className={`font-bold ${stockColor} border-none`}>
            {product.stock}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-2">
        <div className="grid grid-cols-3 gap-2">
          <div className="flex flex-col border-r border-zinc-100 pr-2">
            <span className="text-[9px] text-zinc-400 uppercase font-bold">Costo Prov.</span>
            <span className="font-medium text-zinc-600 dark:text-zinc-400">${product.costo_proveedor.toFixed(2)}</span>
          </div>
          <div className="flex flex-col pl-1 border-r border-zinc-100 pr-2">
            <span className="text-[9px] text-primary uppercase font-bold">P. Público</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">${product.precio_publico.toFixed(2)}</span>
          </div>
          <div className="flex flex-col pl-1">
            <span className="text-[9px] text-emerald-600 dark:text-emerald-400 uppercase font-bold">Mayoreo</span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">${product.precio_mayoreo.toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-3 pt-0 border-t border-zinc-50 bg-zinc-50/30 dark:bg-zinc-900/10 flex justify-between gap-2 relative">
        {updateStock.isPending && (
          <div className="absolute inset-0 bg-white/50 dark:bg-zinc-950/50 flex items-center justify-center z-10 backdrop-blur-[1px]">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
          </div>
        )}
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 h-9 text-xs font-semibold hover:bg-rose-50 hover:text-rose-600 transition-colors"
          onClick={() => handleStockChange(-1)}
          disabled={updateStock.isPending}
        >
          <Minus className="h-3.5 w-3.5 mr-1.5" /> Quitar
        </Button>
        <div className="w-px h-4 bg-zinc-200" />
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 h-9 text-xs font-semibold hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
          onClick={() => handleStockChange(1)}
          disabled={updateStock.isPending}
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" /> Agregar
        </Button>
      </CardFooter>
    </Card>
  );
}
