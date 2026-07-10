import { useState, useEffect, useCallback } from "react";
import { gastoService, tipoGastoService, tipoCambioService } from "../services/gastoService";
import { Gasto, TipoGasto, TipoCambio } from "../types";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";

export const useTiposGasto = () => {
  const { usuario } = useAuth();
  const [tipos, setTipos] = useState<TipoGasto[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cargarTipos = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await tipoGastoService.obtenerTodos(usuario.id);
      setTipos(data);
    } catch (err) {
      setError("Error al cargar los tipos de gasto");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarTipos();
  }, [cargarTipos]);

  const crearTipo = async (tipo: Omit<TipoGasto, "id">) => {
    try {
      const nuevoTipo = await tipoGastoService.crear({
        ...tipo,
        usuarioId: usuario!.id,
      });
      setTipos((prev) => [...prev, nuevoTipo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      return nuevoTipo;
    } catch (err) {
      setError("Error al crear el tipo de gasto");
      throw err;
    }
  };

  const actualizarTipo = async (id: string, datos: Partial<Omit<TipoGasto, "id">>) => {
    try {
      await tipoGastoService.actualizar(id, datos);
      setTipos((prev) =>
        prev.map((tipo) =>
          tipo.id === id ? { ...tipo, ...datos } : tipo
        )
      );
    } catch (err) {
      setError("Error al actualizar el tipo de gasto");
      throw err;
    }
  };

  const eliminarTipo = async (id: string) => {
    try {
      await tipoGastoService.eliminar(id);
      setTipos((prev) => prev.filter((tipo) => tipo.id !== id));
    } catch (err) {
      setError("Error al eliminar el tipo de gasto");
      throw err;
    }
  };

  return {
    tipos,
    cargando,
    error,
    cargarTipos,
    crearTipo,
    actualizarTipo,
    eliminarTipo,
  };
};

export const useGastos = () => {
  const { usuario } = useAuth();
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cargarGastos = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await gastoService.obtenerTodos(usuario.id);
      setGastos(data);
    } catch (err) {
      setError("Error al cargar los gastos");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarGastos();
  }, [cargarGastos]);

  const cargarGastosPorMes = async (mes: string) => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await gastoService.obtenerPorMes(usuario.id, mes);
      setGastos(data);
    } catch (err) {
      setError("Error al cargar los gastos del mes");
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const crearGasto = async (gasto: Omit<Gasto, "id" | "mes" | "anio">) => {
    try {
      const nuevoGasto = await gastoService.crear({
        ...gasto,
        usuarioId: usuario!.id,
      });
      setGastos((prev) => [nuevoGasto, ...prev]);
      return nuevoGasto;
    } catch (err) {
      setError("Error al crear el gasto");
      throw err;
    }
  };

  const actualizarGasto = async (id: string, datos: Partial<Omit<Gasto, "id" | "mes" | "anio">>) => {
    try {
      await gastoService.actualizar(id, datos);
      setGastos((prev) =>
        prev.map((gasto) =>
          gasto.id === id ? { ...gasto, ...datos } : gasto
        )
      );
    } catch (err) {
      setError("Error al actualizar el gasto");
      throw err;
    }
  };

  const eliminarGasto = async (id: string) => {
    try {
      await gastoService.eliminar(id);
      setGastos((prev) => prev.filter((gasto) => gasto.id !== id));
    } catch (err) {
      setError("Error al eliminar el gasto");
      throw err;
    }
  };

  const obtenerResumenPorMes = async (mes: string) => {
    if (!usuario) return null;
    return gastoService.obtenerResumenPorMes(usuario.id, mes);
  };

  return {
    gastos,
    cargando,
    error,
    cargarGastos,
    cargarGastosPorMes,
    crearGasto,
    actualizarGasto,
    eliminarGasto,
    obtenerResumenPorMes,
  };
};

export const useTipoCambio = () => {
  const { usuario } = useAuth();
  const [tipoCambio, setTipoCambio] = useState<TipoCambio | null>(null);
  const [tiposCambio, setTiposCambio] = useState<TipoCambio[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cargarTipoCambioActual = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await tipoCambioService.obtenerActual(usuario.id);
      setTipoCambio(data);
    } catch (err) {
      setError("Error al cargar el tipo de cambio");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  const cargarTodosTiposCambio = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await tipoCambioService.obtenerTodos(usuario.id);
      setTiposCambio(data);
    } catch (err) {
      setError("Error al cargar los tipos de cambio");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarTipoCambioActual();
    cargarTodosTiposCambio();
  }, [cargarTipoCambioActual, cargarTodosTiposCambio]);

  const guardarTipoCambio = async (mes: string, valor: number) => {
    if (!usuario) return null;
    
    try {
      const nuevoTipoCambio = await tipoCambioService.guardar({
        usuarioId: usuario.id,
        mes,
        anio: parseInt(mes.split("-")[0]),
        valor,
      });
      setTipoCambio(nuevoTipoCambio);
      setTiposCambio((prev) => [nuevoTipoCambio, ...prev.filter(t => t.mes !== mes)]);
      return nuevoTipoCambio;
    } catch (err) {
      setError("Error al guardar el tipo de cambio");
      throw err;
    }
  };

  const convertirUDaAR = async (montoUD: number, mes: string): Promise<number> => {
    if (!usuario) return 0;
    return tipoCambioService.convertirUDaAR(usuario.id, montoUD, mes);
  };

  return {
    tipoCambio,
    tiposCambio,
    cargando,
    error,
    cargarTipoCambioActual,
    cargarTodosTiposCambio,
    guardarTipoCambio,
    convertirUDaAR,
  };
};
