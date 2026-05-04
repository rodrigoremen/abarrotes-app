-- Habilitar la extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabla de Clientes
CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    telefono TEXT,
    direccion TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 2. Tabla de Productos
CREATE TABLE productos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    gramaje_litros TEXT, -- Gramaje o Litros (ej: "600ml", "1kg")
    descripcion TEXT,
    codigo_barras TEXT,
    stock INTEGER NOT NULL DEFAULT 0,
    costo_proveedor NUMERIC(10, 2) NOT NULL DEFAULT 0, -- Lo que le cuesta al dueño
    precio_publico NUMERIC(10, 2) NOT NULL DEFAULT 0,   -- Precio de venta unitario
    precio_mayoreo NUMERIC(10, 2) NOT NULL DEFAULT 0,   -- Precio por caja
    piezas_por_caja INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. Tabla de Órdenes
CREATE TABLE ordenes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0,
    estado TEXT NOT NULL DEFAULT 'pendiente', -- pendiente, completada, cancelada
    notas TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. Tabla de Items de la Orden (Detalle)
CREATE TABLE items_orden (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    orden_id UUID REFERENCES ordenes(id) ON DELETE CASCADE,
    producto_id UUID REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL,
    tipo_precio TEXT NOT NULL DEFAULT 'unitario', -- 'unitario' o 'mayoreo'
    precio_aplicado NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Políticas de Row Level Security (RLS) básicas
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE ordenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE items_orden ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir todo a anonimo temporalmente" ON clientes FOR ALL USING (true);
CREATE POLICY "Permitir todo a anonimo temporalmente" ON productos FOR ALL USING (true);
CREATE POLICY "Permitir todo a anonimo temporalmente" ON ordenes FOR ALL USING (true);
CREATE POLICY "Permitir todo a anonimo temporalmente" ON items_orden FOR ALL USING (true);
