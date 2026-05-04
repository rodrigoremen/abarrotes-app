export interface Product {
  id: string;
  nombre: string;
  gramaje_litros?: string;
  descripcion?: string;
  codigo_barras?: string;
  stock: number;
  costo_proveedor: number;
  precio_publico: number;
  precio_mayoreo: number;
  piezas_por_caja: number;
  created_at?: string;
}

export interface Client {
  id: string;
  nombre: string;
  telefono?: string;
  direccion?: string;
  created_at?: string;
}

export interface Order {
  id: string;
  cliente_id: string;
  total: number;
  estado: 'pendiente' | 'completada' | 'cancelada';
  notas?: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  orden_id: string;
  producto_id: string;
  cantidad: number;
  tipo_precio: 'unitario' | 'mayoreo';
  precio_aplicado: number;
  subtotal: number;
}
