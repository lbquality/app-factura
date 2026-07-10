import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  signInWithPopup,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth, googleProvider, db } from "../firebase/config";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { Usuario } from "../types";

// Convertir Firebase User a nuestro tipo Usuario
const convertirUsuario = async (user: User): Promise<Usuario | null> => {
  if (!user) return null;

  const usuarioDoc = await getDoc(doc(db, "usuarios", user.uid));
  
  if (usuarioDoc.exists()) {
    return usuarioDoc.data() as Usuario;
  }

  // Si no existe en Firestore, crear uno básico
  const nuevoUsuario: Usuario = {
    id: user.uid,
    email: user.email || "",
    nombre: user.displayName || user.email?.split("@")[0] || "Usuario",
    rol: "usuario",
    fechaCreacion: new Date(),
  };

  await setDoc(doc(db, "usuarios", user.uid), nuevoUsuario);
  return nuevoUsuario;
};

export const authService = {
  // Registrar con email y password
  registrar: async (email: string, password: string, nombre: string): Promise<Usuario> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const nuevoUsuario: Usuario = {
      id: user.uid,
      email,
      nombre,
      rol: "usuario",
      fechaCreacion: new Date(),
    };

    await setDoc(doc(db, "usuarios", user.uid), nuevoUsuario);
    return nuevoUsuario;
  },

  // Iniciar sesión con email y password
  login: async (email: string, password: string): Promise<Usuario> => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const usuario = await convertirUsuario(userCredential.user);
    if (!usuario) throw new Error("Usuario no encontrado");
    return usuario;
  },

  // Iniciar sesión con Google
  loginConGoogle: async (): Promise<Usuario> => {
    const result = await signInWithPopup(auth, googleProvider);
    const usuario = await convertirUsuario(result.user);
    if (!usuario) throw new Error("Usuario no encontrado");
    return usuario;
  },

  // Cerrar sesión
  logout: async (): Promise<void> => {
    await signOut(auth);
  },

  // Suscribirse a cambios de autenticación
  onAuthChange: (callback: (usuario: Usuario | null) => void) => {
    return onAuthStateChanged(auth, async (user) => {
      const usuario = user ? await convertirUsuario(user) : null;
      callback(usuario);
    });
  },
};
