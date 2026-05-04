'use client';

import { useState, useMemo } from 'react';
import { ShoppingCart, User, Plus, Minus, Trash2, ArrowRight, Search, Loader2, ReceiptText, CheckCircle2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { useProducts } from '@/lib/react-query/useProducts';
import { useClients } from '@/lib/react-query/useClients';
import { useCreateOrder } from '@/lib/react-query/useOrders';
import { Product, Client } from '@/types';
import { pdf } from '@react-pdf/renderer';
import { OrderPDF } from '@/components/features/ordenes/OrderPDF';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CartItem extends Product {
  cantidad: number;
  tipo_precio: 'unitario' | 'mayoreo';
}

export default function NuevaOrdenPage() {
  const { data: products } = useProducts();
  const { data: clients } = useClients();
  const createOrder = useCreateOrder();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isClientDialogOpen, setIsClientDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [clientSearch, setClientSearch] = useState('');

  const filteredProducts = (products || []).filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredClients = (clients || []).filter(c => 
    c.nombre.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const total = useMemo(() => {
    return cart.reduce((acc, item) => {
      const price = item.tipo_precio === 'mayoreo' ? item.precio_mayoreo : item.precio_publico;
      return acc + (price * item.cantidad);
    }, 0);
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...product, cantidad: 1, tipo_precio: 'unitario' }];
    });
    setIsAddingProduct(false);
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.cantidad + delta);
        return { ...item, cantidad: newQty };
      }
      return item;
    }));
  };

  const togglePriceType = (id: string) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, tipo_precio: item.tipo_precio === 'unitario' ? 'mayoreo' : 'unitario' };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleFinishOrder = async () => {
    if (!selectedClient || cart.length === 0) return;

    const total_proveedor = cart.reduce((acc, item) => acc + (item.costo_proveedor * item.cantidad), 0);

    const orderDataForDB = {
      order: {
        cliente_id: selectedClient.id,
        total,
        estado: 'completada' as const,
        notas: `Venta directa - ${new Date().toLocaleTimeString()}`
      },
      items: cart.map(item => ({
        producto_id: item.id,
        cantidad: item.cantidad,
        tipo_precio: item.tipo_precio,
        precio_aplicado: item.tipo_precio === 'mayoreo' ? item.precio_mayoreo : item.precio_publico,
        subtotal: (item.tipo_precio === 'mayoreo' ? item.precio_mayoreo : item.precio_publico) * item.cantidad
      }))
    };

    try {
      const order = await createOrder.mutateAsync(orderDataForDB);
      
      // Generar PDF y abrir en nueva pestaña
      const blob = await pdf(
        <OrderPDF data={{
          id: order.id,
          cliente: { 
            nombre: selectedClient.nombre,
            telefono: selectedClient.telefono
          },
          items: cart.map((cartItem, idx) => ({
            nombre: cartItem.nombre,
            cantidad: cartItem.cantidad,
            precio_aplicado: orderDataForDB.items[idx].precio_aplicado,
            subtotal: orderDataForDB.items[idx].subtotal,
            costo_proveedor: cartItem.costo_proveedor
          })),
          total_publico: total,
          total_proveedor,
          fecha: new Date().toLocaleString()
        }} />
      ).toBlob();
      
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      
      // Limpiar carrito
      setCart([]);
      setSelectedClient(null);
    } catch (error) {
      console.error('Error al crear orden:', error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-950 pb-32">
      <div className="p-4 space-y-4">
        {/* Selector de Cliente */}
        <Dialog open={isClientDialogOpen} onOpenChange={setIsClientDialogOpen}>
          <DialogTrigger
            render={
              <button type="button" className="w-full text-left outline-none">
                <Card className="border-zinc-100 shadow-sm cursor-pointer hover:bg-zinc-50 transition-colors">
                  <CardHeader className="p-4 pb-2">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Cliente</h3>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-primary/10 p-2 rounded-xl">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-bold text-zinc-900">
                            {selectedClient ? selectedClient.nombre : 'Seleccionar Cliente'}
                          </p>
                          {selectedClient?.telefono && (
                            <p className="text-xs text-zinc-500">{selectedClient.telefono}</p>
                          )}
                        </div>
                      </div>
                      <span className="text-primary text-xs font-bold px-3 py-1 bg-primary/5 rounded-lg">
                        {selectedClient ? 'Cambiar' : 'Buscar'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </button>
            }
          />
          <DialogContent className="p-0 sm:max-w-md">
            <DialogHeader className="p-4 border-b">
              <DialogTitle>Seleccionar Cliente</DialogTitle>
            </DialogHeader>
            <div className="p-4">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input 
                  placeholder="Buscar cliente..." 
                  className="pl-10 rounded-xl"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
              </div>
              <div className="max-h-[400px] overflow-y-auto px-1 pb-4">
                {filteredClients.length === 0 ? (
                  <div className="text-center py-8 text-zinc-400">
                    <User className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No se encontraron clientes</p>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {filteredClients.map(client => {
                      const isSelected = selectedClient?.id === client.id;
                      return (
                        <button
                          key={client.id}
                          className={cn(
                            "w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-200 text-left outline-none",
                            isSelected 
                              ? "bg-primary/5 border-primary shadow-sm ring-1 ring-primary/20" 
                              : "bg-white border-zinc-100 hover:border-zinc-200 active:scale-[0.98]"
                          )}
                          onClick={() => setSelectedClient(client)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
                              isSelected ? "bg-primary text-white" : "bg-zinc-100 text-zinc-400"
                            )}>
                              <User className="h-5 w-5" />
                            </div>
                            <div>
                              <p className={cn(
                                "font-bold text-sm",
                                isSelected ? "text-primary" : "text-zinc-900"
                              )}>
                                {client.nombre}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <Phone className="h-3 w-3 text-zinc-400" />
                                <p className="text-xs text-zinc-500 font-medium">{client.telefono || 'Sin número'}</p>
                              </div>
                            </div>
                          </div>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="h-6 w-6 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/20"
                            >
                              <CheckCircle2 className="h-4 w-4 text-white" />
                            </motion.div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter className="p-4 pt-2">
              <Button 
                className="w-full h-12 text-base font-bold rounded-2xl shadow-lg shadow-primary/10" 
                onClick={() => setIsClientDialogOpen(false)} 
              >
                Confirmar Selección
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Lista de Productos en el Carrito */}
        <div className="flex items-center justify-between mt-6 mb-2 px-1">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" /> 
            Carrito ({cart.length})
          </h2>
          <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
            <DialogTrigger
              render={
                <button 
                  type="button"
                  className="inline-flex items-center justify-center gap-1.5 px-3 h-9 text-xs font-bold rounded-xl bg-zinc-100 text-zinc-900 hover:bg-zinc-200 transition-colors border-none outline-none"
                >
                  <Plus className="h-4 w-4 text-primary" /> Añadir Producto
                </button>
              }
            />
            <DialogContent className="p-0 sm:max-w-md">
              <DialogHeader className="p-4 border-b">
                <DialogTitle>Añadir al Carrito</DialogTitle>
              </DialogHeader>
              <div className="p-4">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <Input 
                    placeholder="Buscar por nombre o código..." 
                    className="pl-10 rounded-xl"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="max-h-[400px] overflow-y-auto space-y-2">
                  {filteredProducts.map(product => (
                    <div 
                      key={product.id}
                      className="flex items-center justify-between p-3 border rounded-xl hover:bg-zinc-50 transition-colors cursor-pointer"
                      onClick={() => addToCart(product)}
                    >
                      <div>
                        <p className="font-bold text-sm">{product.nombre}</p>
                        <p className="text-xs text-zinc-500">${product.precio_publico.toFixed(2)} unit. / ${product.precio_mayoreo.toFixed(2)} caja</p>
                      </div>
                      <Plus className="h-5 w-5 text-primary" />
                    </div>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {cart.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-12 text-center text-zinc-400 flex flex-col items-center gap-3"
              >
                <ShoppingCart className="h-10 w-10 opacity-20" />
                <p className="text-sm">El carrito está vacío</p>
              </motion.div>
            ) : (
              cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card className="border-zinc-100 shadow-sm overflow-hidden">
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-sm leading-tight mb-2">{item.nombre}</h4>
                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={item.tipo_precio === 'mayoreo' ? 'default' : 'outline'} 
                              className={`text-[10px] py-0 px-2 h-5 cursor-pointer select-none transition-colors ${item.tipo_precio === 'mayoreo' ? 'bg-secondary hover:bg-secondary/80 text-secondary-foreground border-none' : 'bg-white text-zinc-500 border-zinc-200'}`}
                              onClick={() => togglePriceType(item.id)}
                            >
                              {item.tipo_precio === 'mayoreo' ? 'Precio Mayoreo' : 'Precio Unitario'}
                            </Badge>
                            <span className="text-xs font-medium text-zinc-400">
                              ${(item.tipo_precio === 'mayoreo' ? item.precio_mayoreo : item.precio_publico).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <span className="text-sm font-bold text-zinc-900">
                            ${((item.tipo_precio === 'mayoreo' ? item.precio_mayoreo : item.precio_publico) * item.cantidad).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-zinc-50">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-9 w-9 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        
                        <div className="flex items-center gap-4 bg-zinc-50 border border-zinc-100 rounded-2xl p-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-xl bg-white shadow-sm border border-zinc-100"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-bold w-5 text-center">{item.cantidad}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-xl bg-white shadow-sm border border-zinc-100"
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Resumen Fijo Abajo */}
      <div className="fixed bottom-[64px] left-0 right-0 bg-white dark:bg-zinc-950 border-t border-zinc-100 p-4 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] z-40">
        <div className="flex justify-between items-center mb-4 px-2">
          <span className="text-zinc-400 font-bold text-xs uppercase tracking-widest">Total de la Orden</span>
          <span className="text-2xl font-black text-primary">${total.toFixed(2)}</span>
        </div>
        <Button 
          className="w-full h-14 text-lg font-black shadow-lg shadow-primary/20 rounded-2xl group transition-all active:scale-95 disabled:opacity-50"
          onClick={handleFinishOrder}
          disabled={!selectedClient || cart.length === 0 || createOrder.isPending}
        >
          {createOrder.isPending ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <>
              Finalizar Venta <ReceiptText className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

