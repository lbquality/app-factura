import { db } from "../firebase/config";
import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  writeBatch,
} from "firebase/firestore";
import { Factura, FacturaItem, Pago } from "../types";
import { v4 as uuidv4 } from "uuid";

const COLLECTION_NAME = "facturas";
const PAGOS_COLLECTION = "pagos";

export const facturaService = {
  // Obtener todas las facturas de un usuario
  obtenerTodos: async (usuarioId: string): Promise<Factura[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("usuarioId", "==", usuarioId),
      orderBy("fechaEmision", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaEmision: doc.data().fechaEmision.toDate(),
      fechaVencimiento: doc.data().fechaVencimiento.toDate(),
      items: doc.data().items || [],
    })) as Factura[];
  },

  // Obtener facturas por estado
  obtenerPorEstado: async (usuarioId: string, estado: string): Promise<Factura[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("usuarioId", "==", usuarioId),
      where("estado", "==", estado),
      orderBy("fechaEmision", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaEmision: doc.data().fechaEmision.toDate(),
      fechaVencimiento: doc.data().fechaVencimiento.toDate(),
      items: doc.data().items || [],
    })) as Factura[];
  },

  // Obtener facturas por cliente
  obtenerPorCliente: async (usuarioId: string, clienteId: string): Promise<Factura[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("usuarioId", "==", usuarioId),
      where("clienteId", "==", clienteId),
      orderBy("fechaEmision", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaEmision: doc.data().fechaEmision.toDate(),
      fechaVencimiento: doc.data().fechaVencimiento.toDate(),
      items: doc.data().items || [],
    })) as Factura[];
  },

  // Obtener una factura por ID
  obtenerPorId: async (id: string): Promise<Factura | null> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
      id: docSnap.id,
      ...docSnap.data(),
      fechaEmision: docSnap.data().fechaEmision.toDate(),
      fechaVencimiento: docSnap.data().fechaVencimiento.toDate(),
      items: docSnap.data().items || [],
    } as Factura;
  },

  // Crear una nueva factura
  crear: async (factura: Omit<Factura, "id">): Promise<Factura> => {
    const nuevaFactura = {
      ...factura,
      items: factura.items || [],
    };
    const docRef = await addDoc(collection(db, COLLECTION_NAME), nuevaFactura);
    return {
      ...nuevaFactura,
      id: docRef.id,
    };
  },

  // Actualizar una factura
  actualizar: async (id: string, datos: Partial<Omit<Factura, "id">>): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, datos);
  },

  // Eliminar una factura
  eliminar: async (id: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  },

  // Obtener el próximo número de factura
  obtenerProximoNumero: async (usuarioId: string): Promise<string> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("usuarioId", "==", usuarioId),
      orderBy("numero", "desc"),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return "0001-00000001";
    }
    
    const ultimoNumero = querySnapshot.docs[0].data().numero as string;
    const partes = ultimoNumero.split("-");
    let prefijo = partes[0];
    let numero = parseInt(partes[1], 10);
    
    // Si el prefijo no tiene formato YYYY, usar el año actual
    if (prefijo.length !== 4 || !/^\d{4}$/.test(prefijo)) {
      prefijo = new Date().getFullYear().toString();
      numero = 0;
    }
    
    const anioActual = new Date().getFullYear().toString();
    if (prefijo !== anioActual) {
      prefijo = anioActual;
      numero = 0;
    }
    
    numero++;
    return `${prefijo}-${numero.toString().padStart(8, "0")}`;
  },

  // Calcular totales de una factura
  calcularTotales: (items: FacturaItem[]): { subtotal: number; iva: number; total: number } => {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const iva = subtotal * 0.21; // IVA 21%
    const total = subtotal + iva;
    return { subtotal, iva, total };
  },
};

// Servicio de pagos
export const pagoService = {
  // Obtener todos los pagos de un usuario
  obtenerTodos: async (usuarioId: string): Promise<Pago[]> => {
    const q = query(
      collection(db, PAGOS_COLLECTION),
      where("usuarioId", "==", usuarioId),
      orderBy("fechaPago", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaPago: doc.data().fechaPago.toDate(),
    })) as Pago[];
  },

  // Obtener pagos por factura
  obtenerPorFactura: async (facturaId: string): Promise<Pago[]> => {
    const q = query(
      collection(db, PAGOS_COLLECTION),
      where("facturaId", "==", facturaId),
      orderBy("fechaPago", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaPago: doc.data().fechaPago.toDate(),
    })) as Pago[];
  },

  // Obtener pagos por cliente
  obtenerPorCliente: async (usuarioId: string, clienteId: string): Promise<Pago[]> => {
    const q = query(
      collection(db, PAGOS_COLLECTION),
      where("usuarioId", "==", usuarioId),
      where("clienteId", "==", clienteId),
      orderBy("fechaPago", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaPago: doc.data().fechaPago.toDate(),
    })) as Pago[];
  },

  // Crear un nuevo pago
  crear: async (pago: Omit<Pago, "id">): Promise<Pago> => {
    const nuevoPago = {
      ...pago,
    };
    const docRef = await addDoc(collection(db, PAGOS_COLLECTION), nuevoPago);
    
    // Actualizar el estado de la factura si el pago cubre el total
    const factura = await facturaService.obtenerPorId(pago.facturaId);
    if (factura) {
      const pagos = await pagoService.obtenerPorFactura(pago.facturaId);
      const totalPagado = pagos.reduce((sum, p) => sum + p.monto, 0);
      
      if (totalPagado >= factura.total) {
        await facturaService.actualizar(factura.id, { estado: "pagada" });
      } else if (totalPagado > 0 && factura.estado === "pendiente") {
        await facturaService.actualizar(factura.id, { estado: "pagada" });
      }
    }
    
    return {
      ...nuevoPago,
      id: docRef.id,
    };
  },

  // Actualizar un pago
  actualizar: async (id: string, datos: Partial<Omit<Pago, "id">>): Promise<void> => {
    const docRef = doc(db, PAGOS_COLLECTION, id);
    await updateDoc(docRef, datos);
  },

  // Eliminar un pago
  eliminar: async (id: string): Promise<void> => {
    const docRef = doc(db, PAGOS_COLLECTION, id);
    await deleteDoc(docRef);
  },

  // Obtener el total pagado de una factura
  obtenerTotalPagado: async (facturaId: string): Promise<number> => {
    const pagos = await pagoService.obtenerPorFactura(facturaId);
    return pagos.reduce((sum, pago) => sum + pago.monto, 0);
  },
};
