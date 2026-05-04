import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Registrar una fuente con estilo mono para el ticket
Font.register({
  family: 'Courier',
  src: 'https://fonts.gstatic.com/s/courierprime/v9/u-4n0qiW_PsWWAd_Rje-hOfvS8f1.ttf'
});

const styles = StyleSheet.create({
  page: {
    padding: 10,
    fontSize: 9,
    fontFamily: 'Courier',
    width: 226, // Aprox 80mm
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 10,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomStyle: 'dashed',
    borderBottomColor: '#000000',
    paddingBottom: 5,
  },
  businessName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  ticketType: {
    fontSize: 10,
    fontWeight: 'bold',
    backgroundColor: '#000',
    color: '#fff',
    padding: 2,
    marginTop: 4,
    textAlign: 'center',
  },
  info: {
    fontSize: 8,
    marginBottom: 2,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomStyle: 'dashed',
    borderBottomColor: '#000000',
    marginVertical: 5,
  },
  itemRow: {
    flexDirection: 'column',
    marginBottom: 5,
  },
  itemMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemDetail: {
    fontSize: 7,
    color: '#333',
  },
  totalContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopStyle: 'dashed',
    borderTopColor: '#000000',
    paddingTop: 5,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  grandTotal: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  footer: {
    marginTop: 15,
    alignItems: 'center',
    fontSize: 8,
  }
});

interface OrderItem {
  nombre: string;
  cantidad: number;
  precio_aplicado: number;
  subtotal: number;
  costo_proveedor?: number; // Opcional para el ticket de proveedor
}

interface OrderData {
  id: string;
  cliente: {
    nombre: string;
    telefono?: string;
  };
  items: OrderItem[];
  total_publico: number;
  total_proveedor: number;
  fecha: string;
}

const TicketPage = ({ data, mode }: { data: OrderData, mode: 'publico' | 'proveedor' }) => {
  const isSupplier = mode === 'proveedor';
  const total = isSupplier ? data.total_proveedor : data.total_publico;

  return (
    <Page size={{ width: 226 }} style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.businessName}>ABARROTES EL SOCIO</Text>
        <Text style={styles.info}>Calle Principal #123, Centro</Text>
        <Text style={styles.info}>Tel: 555-0123</Text>
        <Text style={styles.ticketType}>
          {isSupplier ? 'TICKET CONTROL (COSTOS)' : 'TICKET DE VENTA'}
        </Text>
      </View>

      <View style={{ marginBottom: 10 }}>
        <Text style={styles.info}>Folio: {data.id.substring(0,8).toUpperCase()}</Text>
        <Text style={styles.info}>Fecha: {data.fecha}</Text>
        <Text style={styles.info}>Cliente: {data.cliente.nombre}</Text>
      </View>

      <View style={styles.divider} />
      
      <View>
        <Text style={{ fontSize: 8, marginBottom: 5 }}>PRODUCTO          CANT    TOTAL</Text>
        {data.items.map((item, index) => {
          const price = isSupplier ? (item.costo_proveedor || 0) : item.precio_aplicado;
          const subtotal = price * item.cantidad;
          
          return (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemMain}>
                <Text style={{ width: '60%' }}>{item.nombre.toUpperCase()}</Text>
                <Text style={{ width: '15%', textAlign: 'center' }}>{item.cantidad}</Text>
                <Text style={{ width: '25%', textAlign: 'right' }}>${subtotal.toFixed(2)}</Text>
              </View>
              <Text style={styles.itemDetail}>
                {isSupplier ? 'Costo Unit:' : 'Precio Unit:'} ${price.toFixed(2)}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.totalContainer}>
        <View style={[styles.totalRow, styles.grandTotal]}>
          <Text>TOTAL {isSupplier ? 'COSTO' : ''}:</Text>
          <Text>${total.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        {isSupplier ? (
          <Text>USO INTERNO - PROHIBIDA SU VENTA</Text>
        ) : (
          <>
            <Text>¡GRACIAS POR SU COMPRA!</Text>
            <Text style={{ marginTop: 2 }}>ESTA NO ES UNA FACTURA FISCAL</Text>
          </>
        )}
      </View>
    </Page>
  );
};

export const OrderPDF = ({ data }: { data: OrderData }) => (
  <Document>
    {/* Ticket para el Cliente */}
    <TicketPage data={data} mode="publico" />
    
    {/* Ticket para el Proveedor/Dueño */}
    <TicketPage data={data} mode="proveedor" />
  </Document>
);
