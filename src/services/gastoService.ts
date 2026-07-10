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
  limit,
} from "firebase/firestore";
import { Gasto, TipoGasto, TipoCambio } from "../types";
import { format, startOfMonth, endOfMonth } from "date-fns";

export const tipoGastoService = {
  // Obtener todos los tipos de gasto de un usuario
  obtenerTodos: async (usuarioId: string): Promise<TipoGasto[]> => {
    const q = query(
      collection(db, "tiposGasto"),
      where("usuarioId", "==", usuarioId),
      orderBy("nombre", "asc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as TipoGasto[];
  },

  // Obtener un tipo de gasto por ID
  obtenerPorId: async (id: string): Promise<TipoGasto | null> => {
    const docRef = doc(db, "tiposGasto", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as TipoGasto;
  },

  // Crear un nuevo tipo de gasto
  crear: async (tipo: Omit<TipoGasto, "id">): Promise<TipoGasto> => {
    const docRef = await addDoc(collection(db, "tiposGasto"), tipo);
    return {
      ...tipo,
      id: docRef.id,
    };
  },

  // Actualizar un tipo de gasto
  actualizar: async (id: string, datos: Partial<Omit<TipoGasto, "id">>): Promise<void> => {
    const docRef = doc(db, "tiposGasto", id);
    await updateDoc(docRef, datos);
  },

  // Eliminar un tipo de gasto
  eliminar: async (id: string): Promise<void> => {
    const docRef = doc(db, "tiposGasto", id);
    await deleteDoc(docRef);
  },
};

export const gastoService = {
  // Obtener todos los gastos de un usuario
  obtenerTodos: async (usuarioId: string): Promise<Gasto[]> => {
    const q = query(
      collection(db, "gastos"),
      where("usuarioId", "==", usuarioId),
      orderBy("fecha", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fecha: doc.data().fecha.toDate(),
    })) as Gasto[];
  },

  // Obtener gastos por mes
  obtenerPorMes: async (usuarioId: string, mes: string): Promise<Gasto[]> => {
    const q = query(
      collection(db, "gastos"),
      where("usuarioId", "==", usuarioId),
      where("mes", "==", mes),
      orderBy("fecha", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fecha: doc.data().fecha.toDate(),
    })) as Gasto[];
  },

  // Obtener gastos por tipo
  obtenerPorTipo: async (usuarioId: string, tipoId: string): Promise<Gasto[]> => {
    const q = query(
      collection(db, "gastos"),
      where("usuarioId", "==", usuarioId),
      where("tipoId", "==", tipoId),
      orderBy("fecha", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fecha: doc.data().fecha.toDate(),
    })) as Gasto[];
  },

  // Obtener un gasto por ID
  obtenerPorId: async (id: string): Promise<Gasto | null> => {
    const docRef = doc(db, "gastos", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
      id: docSnap.id,
      ...docSnap.data(),
      fecha: docSnap.data().fecha.toDate(),
    } as Gasto;
  },

  // Crear un nuevo gasto
  crear: async (gasto: Omit<Gasto, "id" | "mes" | "anio">): Promise<Gasto> => {
    const fecha = new Date(gasto.fecha);
    const mes = format(fecha, "yyyy-MM");
    const anio = fecha.getFullYear();
    
    const nuevoGasto = {
      ...gasto,
      mes,
      anio,
      fecha,
    };
    const docRef = await addDoc(collection(db, "gastos"), nuevoGasto);
    return {
      ...nuevoGasto,
      id: docRef.id,
    };
  },

  // Actualizar un gasto
  actualizar: async (id: string, datos: Partial<Omit<Gasto, "id" | "mes" | "anio">>): Promise<void> => {
    const docRef = doc(db, "gastos", id);
    
    // Si se actualiza la fecha, recalcular mes y año
    if (datos.fecha) {
      const fecha = new Date(datos.fecha);
      datos.mes = format(fecha, "yyyy-MM");
      datos.anio = fecha.getFullYear();
    }
    
    await updateDoc(docRef, datos);
  },

  // Eliminar un gasto
  eliminar: async (id: string): Promise<void> => {
    const docRef = doc(db, "gastos", id);
    await deleteDoc(docRef);
  },

  // Obtener resumen de gastos por mes
  obtenerResumenPorMes: async (usuarioId: string, mes: string): Promise<{
    totalAR: number;
    totalUD: number;
    porTipo: Record<string, { totalAR: number; totalUD: number }>;
  }> => {
    const gastos = await gastoService.obtenerPorMes(usuarioId, mes);
    
    const resumen: {
      totalAR: number;
      totalUD: number;
      porTipo: Record<string, { totalAR: number; totalUD: number }>;
    } = {
      totalAR: 0,
      totalUD: 0,
      porTipo: {},
    };

    gastos.forEach((gasto) => {
      if (gasto.moneda === "AR") {
        resumen.totalAR += gasto.monto;
      } else {
        resumen.totalUD += gasto.monto;
      }

      if (!resumen.porTipo[gasto.tipoNombre]) {
        resumen.porTipo[gasto.tipoNombre] = { totalAR: 0, totalUD: 0 };
      }

      if (gasto.moneda === "AR") {
        resumen.porTipo[gasto.tipoNombre].totalAR += gasto.monto;
      } else {
        resumen.porTipo[gasto.tipoNombre].totalUD += gasto.monto;
      }
    });

    return resumen;
  },
};

export const tipoCambioService = {
  // Obtener el tipo de cambio para un mes específico
  obtenerPorMes: async (usuarioId: string, mes: string): Promise<TipoCambio | null> => {
    const q = query(
      collection(db, "tiposCambio"),
      where("usuarioId", "==", usuarioId),
      where("mes", "==", mes)
    );
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) return null;
    
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaConfiguracion: doc.data().fechaConfiguracion.toDate(),
    }))[0] as TipoCambio;
  },

  // Obtener todos los tipos de cambio de un usuario
  obtenerTodos: async (usuarioId: string): Promise<TipoCambio[]> => {
    const q = query(
      collection(db, "tiposCambio"),
      where("usuarioId", "==", usuarioId),
      orderBy("mes", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaConfiguracion: doc.data().fechaConfiguracion.toDate(),
    })) as TipoCambio[];
  },

  // Crear o actualizar el tipo de cambio para un mes
  guardar: async (tipoCambio: Omit<TipoCambio, "id">): Promise<TipoCambio> => {
    const q = query(
      collection(db, "tiposCambio"),
      where("usuarioId", "==", tipoCambio.usuarioId),
      where("mes", "==", tipoCambio.mes)
    );
    
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      // Actualizar existente
      const docRef = doc(db, "tiposCambio", querySnapshot.docs[0].id);
      await updateDoc(docRef, {
        valor: tipoCambio.valor,
        fechaConfiguracion: new Date(),
      });
      return {
        ...tipoCambio,
        id: querySnapshot.docs[0].id,
        fechaConfiguracion: new Date(),
      };
    } else {
      // Crear nuevo
      const nuevoTipoCambio = {
        ...tipoCambio,
        fechaConfiguracion: new Date(),
      };
      const docRef = await addDoc(collection(db, "tiposCambio"), nuevoTipoCambio);
      return {
        ...nuevoTipoCambio,
        id: docRef.id,
      };
    }
  },

  // Obtener el tipo de cambio actual (para el mes actual)
  obtenerActual: async (usuarioId: string): Promise<TipoCambio | null> => {
    const mesActual = format(new Date(), "yyyy-MM");
    return tipoCambioService.obtenerPorMes(usuarioId, mesActual);
  },

  // Convertir monto de UD a AR usando el tipo de cambio
  convertirUDaAR: async (usuarioId: string, montoUD: number, mes: string): Promise<number> => {
    const tipoCambio = await tipoCambioService.obtenerPorMes(usuarioId, mes);
    if (!tipoCambio) {
      throw new Error(`No se encontró el tipo de cambio para el mes ${mes}`);
    }
    return montoUD * tipoCambio.valor;
  },
};
