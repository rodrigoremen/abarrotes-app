'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import { useCreateProduct } from '@/lib/react-query/useProducts';
import { Loader2 } from 'lucide-react';

const productSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio'),
  gramaje_litros: z.string().optional(),
  costo_proveedor: z.coerce.number().min(0, 'El costo no puede ser negativo'),
  precio_publico: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  precio_mayoreo: z.coerce.number().min(0, 'El precio no puede ser negativo'),
  piezas_por_caja: z.coerce.number().int().min(1, 'Mínimo 1 pieza'),
  stock_inicial: z.coerce.number().int().min(0, 'No puede haber stock negativo'),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function AddProductDialog() {
  const [open, setOpen] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      nombre: '',
      gramaje_litros: '',
      costo_proveedor: 0,
      precio_publico: 0,
      precio_mayoreo: 0,
      piezas_por_caja: 1,
      stock_inicial: 0,
    },
  });

  const createProduct = useCreateProduct();

  const onSubmit = (data: any) => {
    const { stock_inicial, ...rest } = data;
    createProduct.mutate({
      ...rest,
      stock: stock_inicial,
    }, {
      onSuccess: () => {
        setOpen(false);
        reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg z-40 bg-primary hover:bg-primary/90 flex items-center justify-center text-white outline-none border-none transition-transform active:scale-95"
          >
            <Plus className="h-6 w-6" />
          </button>
        }
      />
      <DialogContent className="sm:max-w-[425px] rounded-t-3xl sm:rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Nuevo Producto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del Producto</Label>
            <Input id="nombre" placeholder="Ej: Coca Cola 600ml" {...register('nombre')} />
            {errors.nombre && <p className="text-xs text-destructive">{errors.nombre.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gramaje">Gramaje / Litros</Label>
              <Input id="gramaje" placeholder="600ml, 1kg..." {...register('gramaje_litros')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock Inicial</Label>
              <Input id="stock" type="number" {...register('stock_inicial')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="costo_prov">Costo Proveedor ($)</Label>
              <Input id="costo_prov" type="number" step="0.01" {...register('costo_proveedor')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="precio_pub">Precio Público ($)</Label>
              <Input id="precio_pub" type="number" step="0.01" {...register('precio_publico')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t pt-4">
            <div className="space-y-2">
              <Label htmlFor="piezas">Piezas x Caja</Label>
              <Input id="piezas" type="number" {...register('piezas_por_caja')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="precio_may">Precio Mayoreo ($)</Label>
              <Input id="precio_may" type="number" step="0.01" {...register('precio_mayoreo')} />
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button type="submit" className="w-full h-12 text-base font-bold" disabled={createProduct.isPending}>
              {createProduct.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</>
              ) : (
                'Guardar Producto'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
