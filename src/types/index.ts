// Tipos para Facturación
export interface Cliente {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  cuit: string;
  fechaCreacion: Date;
  usuarioId: string;
}

export interface Factura {
  id: string;
  numero: string;
  clienteId: string;
  clienteNombre: string;
  fechaEmision: Date;
  fechaVencimiento: Date;
  subtotal: number;
  iva: number;
  total: number;
  moneda: 'AR' | 'UD';
  estado: 'pendiente' | 'pagada' | 'cancelada' | 'vencida';
  items: FacturaItem[];
  usuarioId: string;
}

export interface FacturaItem {
  id: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Pago {
  id: string;
  facturaId: string;
  facturaNumero: string;
  clienteId: string;
  clienteNombre: string;
  monto: number;
  moneda: 'AR' | 'UD';
  fechaPago: Date;
  metodoPago: 'efectivo' | 'transferencia' | 'tarjeta' | 'cheque' | 'otro';
  referencia: string;
  usuarioId: string;
}

// Tipos para Gastos
export interface TipoGasto {
  id: string;
  nombre: string;
  descripcion: string;
  usuarioId: string;
}

export interface Gasto {
  id: string;
  tipoId: string;
  tipoNombre: string;
  descripcion: string;
  monto: number;
  moneda: 'AR' | 'UD';
  fecha: Date;
  mes: string; // YYYY-MM
  anio: number;
  proveedor: string;
  comprobante: string;
  usuarioId: string;
}

export interface TipoCambio {
  id: string;
  mes: string; // YYYY-MM
  anio: number;
  valor: number; // Valor de 1 USD en ARS
  fechaConfiguracion: Date;
  usuarioId: string;
}

// Tipos para Autenticación
export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: 'admin' | 'usuario';
  fechaCreacion: Date;
}

// Tipos para el contexto de autenticación
export interface AuthContextType {
  usuario: Usuario | null;
  cargando: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginConGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  registrar: (email: string, password: string, nombre: string) => Promise<void>;
}

// Tipos para estadísticas
export interface EstadisticasFacturacion {
  totalFacturado: number;
  totalPendiente: number;
  totalPagado: number;
  facturasPorEstado: Record<string, number>;
  facturasPorMes: Record<string, number>;
}

export interface EstadisticasGastos {
  totalGastos: number;
  gastosPorTipo: Record<string, number>;
  gastosPorMes: Record<string, number>;
}
