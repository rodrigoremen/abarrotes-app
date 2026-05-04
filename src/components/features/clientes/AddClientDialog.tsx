'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { UserPlus, Loader2 } from 'lucide-react';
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
import { useCreateClient } from '@/lib/react-query/useClients';

const clientSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio'),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;

export function AddClientDialog() {
  const [open, setOpen] = useState(false);
  const createClient = useCreateClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      nombre: '',
      telefono: '',
      direccion: '',
    },
  });

  const onSubmit = (data: ClientFormValues) => {
    createClient.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        reset();
      },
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
            <UserPlus className="h-6 w-6" />
          </button>
        }
      />
      <DialogContent className="sm:max-w-[425px] rounded-t-3xl sm:rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Nuevo Cliente</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre del Cliente</Label>
            <Input
              id="nombre"
              placeholder="Ej. Miscelánea La Pasadita"
              className="h-12 rounded-xl border-zinc-200"
              {...register('nombre')}
            />
            {errors.nombre && (
              <p className="text-xs text-red-500">{errors.nombre.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="telefono">Teléfono</Label>
            <Input
              id="telefono"
              placeholder="Ej. 55 1234 5678"
              className="h-12 rounded-xl border-zinc-200"
              {...register('telefono')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Input
              id="direccion"
              placeholder="Ej. Calle Morelos #123"
              className="h-12 rounded-xl border-zinc-200"
              {...register('direccion')}
            />
          </div>

          <DialogFooter className="pt-4">
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-bold rounded-xl"
              disabled={createClient.isPending}
            >
              {createClient.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Guardando...</>
              ) : (
                'Guardar Cliente'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
