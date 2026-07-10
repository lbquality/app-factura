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
} from "firebase/firestore";
import { Cliente } from "../types";

const COLLECTION_NAME = "clientes";

export const clienteService = {
  // Obtener todos los clientes de un usuario
  obtenerTodos: async (usuarioId: string): Promise<Cliente[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("usuarioId", "==", usuarioId),
      orderBy("nombre", "asc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaCreacion: doc.data().fechaCreacion.toDate(),
    })) as Cliente[];
  },

  // Obtener un cliente por ID
  obtenerPorId: async (id: string): Promise<Cliente | null> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
      id: docSnap.id,
      ...docSnap.data(),
      fechaCreacion: docSnap.data().fechaCreacion.toDate(),
    } as Cliente;
  },

  // Crear un nuevo cliente
  crear: async (cliente: Omit<Cliente, "id" | "fechaCreacion">): Promise<Cliente> => {
    const nuevoCliente = {
      ...cliente,
      fechaCreacion: new Date(),
    };
    const docRef = await addDoc(collection(db, COLLECTION_NAME), nuevoCliente);
    return {
      ...nuevoCliente,
      id: docRef.id,
      fechaCreacion: nuevoCliente.fechaCreacion,
    };
  },

  // Actualizar un cliente
  actualizar: async (id: string, datos: Partial<Omit<Cliente, "id" | "fechaCreacion">>): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, datos);
  },

  // Eliminar un cliente
  eliminar: async (id: string): Promise<void> => {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  },

  // Buscar clientes por nombre
  buscarPorNombre: async (usuarioId: string, nombre: string): Promise<Cliente[]> => {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("usuarioId", "==", usuarioId),
      where("nombre", ">=", nombre),
      where("nombre", "<=", nombre + "\uf8ff"),
      orderBy("nombre")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      fechaCreacion: doc.data().fechaCreacion.toDate(),
    })) as Cliente[];
  },
};
