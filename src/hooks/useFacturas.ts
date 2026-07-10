import { useState, useEffect, useCallback } from "react";
import { facturaService, pagoService } from "../services/facturaService";
import { Factura, Pago, FacturaItem } from "../types";
import { useAuth } from "../context/AuthContext";

export const useFacturas = () => {
  const { usuario } = useAuth();
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cargarFacturas = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await facturaService.obtenerTodos(usuario.id);
      setFacturas(data);
    } catch (err) {
      setError("Error al cargar las facturas");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarFacturas();
  }, [cargarFacturas]);

  const crearFactura = async (factura: Omit<Factura, "id">) => {
    try {
      const nuevaFactura = await facturaService.crear(factura);
      setFacturas((prev) => [nuevaFactura, ...prev]);
      return nuevaFactura;
    } catch (err) {
      setError("Error al crear la factura");
      throw err;
    }
  };

  const actualizarFactura = async (id: string, datos: Partial<Omit<Factura, "id">>) => {
    try {
      await facturaService.actualizar(id, datos);
      setFacturas((prev) =>
        prev.map((factura) =>
          factura.id === id ? { ...factura, ...datos } : factura
        )
      );
    } catch (err) {
      setError("Error al actualizar la factura");
      throw err;
    }
  };

  const eliminarFactura = async (id: string) => {
    try {
      await facturaService.eliminar(id);
      setFacturas((prev) => prev.filter((factura) => factura.id !== id));
    } catch (err) {
      setError("Error al eliminar la factura");
      throw err;
    }
  };

  const obtenerProximoNumero = async (): Promise<string> => {
    if (!usuario) return "";
    return facturaService.obtenerProximoNumero(usuario.id);
  };

  const calcularTotales = (items: FacturaItem[]): { subtotal: number; iva: number; total: number } => {
    return facturaService.calcularTotales(items);
  };

  return {
    facturas,
    cargando,
    error,
    cargarFacturas,
    crearFactura,
    actualizarFactura,
    eliminarFactura,
    obtenerProximoNumero,
    calcularTotales,
  };
};

export const usePagos = () => {
  const { usuario } = useAuth();
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cargarPagos = useCallback(async () => {
    if (!usuario) return;
    
    setCargando(true);
    setError(null);
    
    try {
      const data = await pagoService.obtenerTodos(usuario.id);
      setPagos(data);
    } catch (err) {
      setError("Error al cargar los pagos");
      console.error(err);
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarPagos();
  }, [cargarPagos]);

  const crearPago = async (pago: Omit<Pago, "id">) => {
    try {
      const nuevoPago = await pagoService.crear(pago);
      setPagos((prev) => [nuevoPago, ...prev]);
      return nuevoPago;
    } catch (err) {
      setError("Error al crear el pago");
      throw err;
    }
  };

  const actualizarPago = async (id: string, datos: Partial<Omit<Pago, "id">>) => {
    try {
      await pagoService.actualizar(id, datos);
      setPagos((prev) =>
        prev.map((pago) =>
          pago.id === id ? { ...pago, ...datos } : pago
        )
      );
    } catch (err) {
      setError("Error al actualizar el pago");
      throw err;
    }
  };

  const eliminarPago = async (id: string) => {
    try {
      await pagoService.eliminar(id);
      setPagos((prev) => prev.filter((pago) => pago.id !== id));
    } catch (err) {
      setError("Error al eliminar el pago");
      throw err;
    }
  };

  const obtenerPagosPorFactura = async (facturaId: string): Promise<Pago[]> => {
    try {
      return await pagoService.obtenerPorFactura(facturaId);
    } catch (err) {
      setError("Error al obtener pagos de la factura");
      return [];
    }
  };

  const obtenerTotalPagado = async (facturaId: string): Promise<number> => {
    try {
      return await pagoService.obtenerTotalPagado(facturaId);
    } catch (err) {
      setError("Error al obtener el total pagado");
      return 0;
    }
  };

  return {
    pagos,
    cargando,
    error,
    cargarPagos,
    crearPago,
    actualizarPago,
    eliminarPago,
    obtenerPagosPorFactura,
    obtenerTotalPagado,
  };
};
