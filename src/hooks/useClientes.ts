import { useState, useEffect, useCallback } from "react";
import { clienteService } from "../services/clienteService";
import { Cliente } from "../types";
import { useAuth } from "../context/AuthContext";

export const useClientes = () => {
  const { usuario } = useAuth();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cargarClientes = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await clienteService.obtenerTodos(usuario.id);
      setClientes(data);
    } catch (err) {
      setError("Error al cargar los clientes");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarClientes();
  }, [cargarClientes]);

  const crearCliente = async (cliente: Omit<Cliente, "id" | "fechaCreacion">) => {
    try {
      const nuevoCliente = await clienteService.crear({
        ...cliente,
        usuarioId: usuario!.id,
      });
      setClientes((prev) => [...prev, nuevoCliente].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      return nuevoCliente;
    } catch (err) {
      setError("Error al crear el cliente");
      throw err;
    }
  };

  const actualizarCliente = async (id: string, datos: Partial<Omit<Cliente, "id" | "fechaCreacion">>) => {
    try {
      await clienteService.actualizar(id, datos);
      setClientes((prev) =>
        prev.map((cliente) =>
          cliente.id === id ? { ...cliente, ...datos } : cliente
        )
      );
    } catch (err) {
      setError("Error al actualizar el cliente");
      throw err;
    }
  };

  const eliminarCliente = async (id: string) => {
    try {
      await clienteService.eliminar(id);
      setClientes((prev) => prev.filter((cliente) => cliente.id !== id));
    } catch (err) {
      setError("Error al eliminar el cliente");
      throw err;
    }
  };

  const buscarClientes = async (nombre: string) => {
    if (!usuario) return [];
    
    try {
      const resultados = await clienteService.buscarPorNombre(usuario.id, nombre);
      return resultados;
    } catch (err) {
      setError("Error al buscar clientes");
      return [];
    }
  };

  return {
    clientes,
    cargando,
    error,
    cargarClientes,
    crearCliente,
    actualizarCliente,
    eliminarCliente,
    buscarClientes,
  };
};
