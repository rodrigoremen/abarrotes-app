import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { Order, OrderItem } from '@/types';

export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ordenes')
        .select('*, clientes(nombre)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ order, items }: { 
      order: Omit<Order, 'id' | 'created_at'>, 
      items: Omit<OrderItem, 'id' | 'orden_id'>[] 
    }) => {
      // 1. Insertar la orden
      const { data: orderData, error: orderError } = await supabase
        .from('ordenes')
        .insert([order])
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Insertar los items asociados
      const itemsToInsert = items.map(item => ({
        ...item,
        orden_id: orderData.id
      }));

      const { error: itemsError } = await supabase
        .from('items_orden')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      return orderData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] }); // Para actualizar stock
    },
  });
}
