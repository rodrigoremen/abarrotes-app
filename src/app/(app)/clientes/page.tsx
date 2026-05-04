'use client';

import { useState } from 'react';
import { Search, MapPin, Phone, UserPlus, Loader2, AlertCircle, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useClients } from '@/lib/react-query/useClients';
import { AddClientDialog } from '@/components/features/clientes/AddClientDialog';
import { motion, AnimatePresence } from 'framer-motion';

export default function ClientesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: clients, isLoading, isError } = useClients();

  const filteredClients = (clients || []).filter(c => 
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-full bg-white dark:bg-zinc-950 pb-20">
      <div className="sticky top-0 z-30 bg-white dark:bg-zinc-950 px-4 pb-3 pt-safe border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex h-14 items-center mb-2">
           <h1 className="text-2xl font-black text-zinc-900 dark:text-white">Clientes</h1>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            type="search"
            placeholder="Buscar por nombre..."
            className="pl-10 w-full bg-zinc-100 dark:bg-zinc-900 border-none rounded-2xl h-11 focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="p-4 space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-400 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Cargando clientes...</p>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-destructive space-y-3 px-6 text-center">
            <AlertCircle className="h-10 w-10" />
            <p className="text-sm font-medium">Error al cargar clientes</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredClients.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-zinc-400 space-y-3"
              >
                <User className="h-12 w-12 stroke-[1.5] opacity-20" />
                <p className="text-sm font-medium">No hay clientes registrados</p>
              </motion.div>
            ) : (
              filteredClients.map((cliente, index) => (
                <motion.div
                  key={cliente.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border-zinc-100 shadow-sm rounded-2xl overflow-hidden hover:border-primary/20 transition-colors">
                    <CardContent className="p-4">
                      <h3 className="font-bold text-zinc-900 dark:text-white mb-3">{cliente.nombre}</h3>
                      
                      <div className="space-y-2">
                        {cliente.telefono && (
                          <div className="flex items-center text-xs font-medium text-zinc-500">
                            <Phone className="h-3.5 w-3.5 mr-2 text-primary/60 shrink-0" />
                            {cliente.telefono}
                          </div>
                        )}
                        {cliente.direccion && (
                          <div className="flex items-start text-xs font-medium text-zinc-500">
                            <MapPin className="h-3.5 w-3.5 mr-2 text-primary/60 shrink-0 mt-0.5" />
                            <span className="line-clamp-2">{cliente.direccion}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        )}
      </div>

      <AddClientDialog />
    </div>
  );
}
