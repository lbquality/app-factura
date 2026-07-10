import React, { useState, useEffect } from "react";
import { useGastos, useTiposGasto, useTipoCambio } from "../hooks/useGastos";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import Alert from "../components/Alert";
import styled from "styled-components";
import { Gasto, TipoGasto } from "../types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;

  h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--text);
  }
`;

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: var(--primary);
  color: white;
  border: none;
  border-radius: var(--radius);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--primary-dark);
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;

  select, input {
    padding: 0.625rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 0.875rem;
    background-color: var(--surface);

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  select {
    min-width: 150px;
  }
`;

const TableContainer = styled.div`
  background-color: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;

  th, td {
    padding: 0.75rem 1rem;
    text-align: left;
    border-bottom: 1px solid var(--border);
  }

  th {
    background-color: var(--background);
    font-weight: 600;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-secondary);
  }

  tr:hover {
    background-color: var(--background);
  }

  &-actions {
    white-space: nowrap;

    button {
      margin-right: 0.25rem;
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
    }
  }
`;

const ActionButton = styled.button<{ variant?: string }>`
  padding: 0.25rem 0.5rem;
  border-radius: var(--radius);
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;

  ${({ variant }) => {
    switch (variant) {
      case "danger":
        return `
          background-color: #fee2e2;
          color: #991b1b;

          &:hover {
            background-color: #fecaca;
          }
        `;
      case "edit":
        return `
          background-color: #dbeafe;
          color: #1e40af;

          &:hover {
            background-color: #bfdbfe;
          }
        `;
      default:
        return `
          background-color: var(--background);
          color: var(--text-secondary);

          &:hover {
            background-color: var(--border);
          }
        `;
    }
  }}

  svg {
    width: 14px;
    height: 14px;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  label {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text);
  }

  input, select, textarea {
    padding: 0.625rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 0.875rem;

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  .hint {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .error {
    font-size: 0.75rem;
    color: var(--danger);
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
  margin-top: 1rem;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem 1rem;

  &-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text);
    margin-bottom: 0.5rem;
  }

  &-description {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin-bottom: 1.5rem;
  }
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const StatCard = styled.div`
  background-color: var(--surface);
  border-radius: var(--radius);
  padding: 1.25rem;
  box-shadow: var(--shadow);

  &-label {
    font-size: 0.75rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.25rem;
  }

  &-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--text);
  }

  &-currency {
    font-size: 0.875rem;
    color: var(--text-muted);
    margin-left: 0.25rem;
  }
`;

const TipoCambioContainer = styled.div`
  background-color: var(--surface);
  border-radius: var(--radius);
  padding: 1rem;
  box-shadow: var(--shadow);
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;

  &-info {
    display: flex;
    align-items: center;
    gap: 1rem;

    &-label {
      font-size: 0.875rem;
      color: var(--text-secondary);
    }

    &-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--primary);
    }
  }

  &-actions {
    display: flex;
    gap: 0.5rem;
  }
`;

const GastosPage: React.FC = () => {
  const {
    gastos,
    cargando: cargandoGastos,
    error: errorGastos,
    crearGasto,
    actualizarGasto,
    eliminarGasto,
    cargarGastosPorMes,
    obtenerResumenPorMes,
  } = useGastos();

  const {
    tipos,
    cargando: cargandoTipos,
    error: errorTipos,
    crearTipo,
  } = useTiposGasto();

  const {
    tipoCambio,
    cargando: cargandoTipoCambio,
    guardarTipoCambio,
  } = useTipoCambio();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [gastoEditando, setGastoEditando] = useState<Gasto | null>(null);
  const [modalTipoAbierto, setModalTipoAbierto] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    tipoId: "",
    tipoNombre: "",
    descripcion: "",
    monto: 0,
    moneda: "AR" as "AR" | "UD",
    fecha: format(new Date(), "yyyy-MM-dd"),
    proveedor: "",
    comprobante: "",
  });

  const [nuevoTipoNombre, setNuevoTipoNombre] = useState("");
  const [nuevoTipoDescripcion, setNuevoTipoDescripcion] = useState("");

  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroMoneda, setFiltroMoneda] = useState("todos");
  const [mesSeleccionado, setMesSeleccionado] = useState(
    format(new Date(), "yyyy-MM")
  );
  const [nuevoTipoCambio, setNuevoTipoCambio] = useState("");

  useEffect(() => {
    cargarGastosPorMes(mesSeleccionado);
  }, [mesSeleccionado, cargarGastosPorMes]);

  useEffect(() => {
    if (gastoEditando) {
      setFormData({
        tipoId: gastoEditando.tipoId,
        tipoNombre: gastoEditando.tipoNombre,
        descripcion: gastoEditando.descripcion,
        monto: gastoEditando.monto,
        moneda: gastoEditando.moneda,
        fecha: format(new Date(gastoEditando.fecha), "yyyy-MM-dd"),
        proveedor: gastoEditando.proveedor,
        comprobante: gastoEditando.comprobante,
      });
    }
  }, [gastoEditando]);

  const abrirModal = (gasto?: Gasto) => {
    if (gasto) {
      setGastoEditando(gasto);
    } else {
      setGastoEditando(null);
      setFormData({
        tipoId: "",
        tipoNombre: "",
        descripcion: "",
        monto: 0,
        moneda: "AR",
        fecha: format(new Date(), "yyyy-MM-dd"),
        proveedor: "",
        comprobante: "",
      });
    }
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setGastoEditando(null);
    setErrorModal(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "tipoId") {
      const tipo = tipos.find((t) => t.id === value);
      if (tipo) {
        setFormData((prev) => ({ ...prev, tipoNombre: tipo.nombre }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    if (!formData.tipoId) {
      setErrorModal("Por favor, selecciona un tipo de gasto");
      return;
    }

    if (formData.monto <= 0) {
      setErrorModal("El monto debe ser mayor a cero");
      return;
    }

    try {
      const nuevoGasto: Omit<Gasto, "id" | "mes" | "anio"> = {
        ...formData,
        usuarioId: "", // Se completará en el servicio
      };

      if (gastoEditando) {
        await actualizarGasto(gastoEditando.id, nuevoGasto);
      } else {
        await crearGasto(nuevoGasto);
      }
      cerrarModal();
      cargarGastosPorMes(mesSeleccionado);
    } catch (err) {
      setErrorModal("Error al guardar el gasto. Por favor, inténtalo de nuevo.");
    }
  };

  const handleEliminar = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este gasto?")) {
      try {
        await eliminarGasto(id);
      } catch (err) {
        alert("Error al eliminar el gasto. Por favor, inténtalo de nuevo.");
      }
    }
  };

  const handleCrearTipo = async () => {
    if (!nuevoTipoNombre.trim()) {
      alert("Por favor, ingresa un nombre para el tipo de gasto");
      return;
    }

    try {
      await crearTipo({
        nombre: nuevoTipoNombre,
        descripcion: nuevoTipoDescripcion,
        usuarioId: "", // Se completará en el servicio
      });
      setNuevoTipoNombre("");
      setNuevoTipoDescripcion("");
      setModalTipoAbierto(false);
    } catch (err) {
      alert("Error al crear el tipo de gasto. Por favor, inténtalo de nuevo.");
    }
  };

  const handleGuardarTipoCambio = async () => {
    if (!nuevoTipoCambio || isNaN(parseFloat(nuevoTipoCambio))) {
      alert("Por favor, ingresa un valor válido para el tipo de cambio");
      return;
    }

    try {
      await guardarTipoCambio(mesSeleccionado, parseFloat(nuevoTipoCambio));
      setNuevoTipoCambio("");
    } catch (err) {
      alert("Error al guardar el tipo de cambio. Por favor, inténtalo de nuevo.");
    }
  };

  const gastosFiltrados = gastos.filter((gasto) => {
    if (filtroTipo !== "todos" && gasto.tipoId !== filtroTipo) {
      return false;
    }
    if (filtroMoneda !== "todos" && gasto.moneda !== filtroMoneda) {
      return false;
    }
    return true;
  });

  const formatearMonto = (monto: number, moneda: string = "AR") => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: moneda === "UD" ? "USD" : "ARS",
    }).format(monto);
  };

  const formatearFecha = (fecha: Date) => {
    return format(fecha, "dd/MM/yyyy");
  };

  const calcularResumen = () => {
    const totalAR = gastosFiltrados
      .filter((g) => g.moneda === "AR")
      .reduce((sum, g) => sum + g.monto, 0);
    const totalUD = gastosFiltrados
      .filter((g) => g.moneda === "UD")
      .reduce((sum, g) => sum + g.monto, 0);

    return { totalAR, totalUD };
  };

  const { totalAR, totalUD } = calcularResumen();

  const meses = [
    { value: "2024-01", label: "Enero 2024" },
    { value: "2024-02", label: "Febrero 2024" },
    { value: "2024-03", label: "Marzo 2024" },
    { value: "2024-04", label: "Abril 2024" },
    { value: "2024-05", label: "Mayo 2024" },
    { value: "2024-06", label: "Junio 2024" },
    { value: "2024-07", label: "Julio 2024" },
    { value: "2024-08", label: "Agosto 2024" },
    { value: "2024-09", label: "Septiembre 2024" },
    { value: "2024-10", label: "Octubre 2024" },
    { value: "2024-11", label: "Noviembre 2024" },
    { value: "2024-12", label: "Diciembre 2024" },
    { value: "2025-01", label: "Enero 2025" },
    { value: "2025-02", label: "Febrero 2025" },
    { value: "2025-03", label: "Marzo 2025" },
    { value: "2025-04", label: "Abril 2025" },
    { value: "2025-05", label: "Mayo 2025" },
    { value: "2025-06", label: "Junio 2025" },
    { value: "2025-07", label: "Julio 2025" },
    { value: "2025-08", label: "Agosto 2025" },
    { value: "2025-09", label: "Septiembre 2025" },
    { value: "2025-10", label: "Octubre 2025" },
    { value: "2025-11", label: "Noviembre 2025" },
    { value: "2025-12", label: "Diciembre 2025" },
  ];

  if (cargandoGastos || cargandoTipos || cargandoTipoCambio) {
    return (
      <PageContainer>
        <div style={{ textAlign: "center", padding: "3rem" }}>
          Cargando gastos...
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader>
        <h1>Gastos</h1>
        <Button onClick={() => abrirModal()}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.5 21.75c-2.636 0-5.056-.845-7.086-2.284l-.001-.109z"
            />
          </svg>
          Nuevo Gasto
        </Button>
      </PageHeader>

      {(errorGastos || errorTipos) && (
        <Alert
          variant="error"
          message={errorGastos || errorTipos || ""}
          onClose={() => {}}
        />
      )}

      <TipoCambioContainer>
        <div className="tipo-cambio-info">
          <span className="tipo-cambio-info-label">Tipo de cambio para {mesSeleccionado}:</span>
          {tipoCambio ? (
            <span className="tipo-cambio-info-value">
              1 USD = {formatearMonto(tipoCambio.valor, "AR")}
            </span>
          ) : (
            <span style={{ color: "var(--warning)" }}>
              No configurado
            </span>
          )}
        </div>
        <div className="tipo-cambio-actions">
          <select
            value={mesSeleccionado}
            onChange={(e) => setMesSeleccionado(e.target.value)}
          >
            {meses.map((mes) => (
              <option key={mes.value} value={mes.value}>
                {mes.label}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Nuevo tipo de cambio"
            value={nuevoTipoCambio}
            onChange={(e) => setNuevoTipoCambio(e.target.value)}
            step="0.01"
            min="0"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGuardarTipoCambio}
          >
            Guardar Tipo de Cambio
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setModalTipoAbierto(true)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              style={{ width: "18px", height: "18px" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.5 21.75c-2.636 0-5.056-.845-7.086-2.284l-.001-.109z"
              />
            </svg>
            Tipos de Gasto
          </button>
        </div>
      </TipoCambioContainer>

      <StatsContainer>
        <StatCard>
          <div className="stat-card-label">Total en Pesos</div>
          <div className="stat-card-value">
            {formatearMonto(totalAR)}
            <span className="stat-card-currency">AR</span>
          </div>
        </StatCard>
        <StatCard>
          <div className="stat-card-label">Total en Dólares</div>
          <div className="stat-card-value">
            {formatearMonto(totalUD, "UD")}
            <span className="stat-card-currency">UD</span>
          </div>
        </StatCard>
        {tipoCambio && totalUD > 0 && (
          <StatCard>
            <div className="stat-card-label">Total en Pesos (UD convertidos)</div>
            <div className="stat-card-value">
              {formatearMonto(totalUD * tipoCambio.valor)}
              <span className="stat-card-currency">AR</span>
            </div>
          </StatCard>
        )}
      </StatsContainer>

      <FilterContainer>
        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
        >
          <option value="todos">Todos los tipos</option>
          {tipos.map((tipo) => (
            <option key={tipo.id} value={tipo.id}>
              {tipo.nombre}
            </option>
          ))}
        </select>

        <select
          value={filtroMoneda}
          onChange={(e) => setFiltroMoneda(e.target.value)}
        >
          <option value="todos">Todas las monedas</option>
          <option value="AR">Pesos Argentinos ($AR)</option>
          <option value="UD">Dólares Estadounidenses ($UD)</option>
        </select>
      </FilterContainer>

      {gastosFiltrados.length > 0 ? (
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Descripción</th>
                <th>Proveedor</th>
                <th>Monto</th>
                <th>Comprobante</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {gastosFiltrados.map((gasto) => (
                <tr key={gasto.id}>
                  <td>{formatearFecha(gasto.fecha)}</td>
                  <td>{gasto.tipoNombre}</td>
                  <td>{gasto.descripcion}</td>
                  <td>{gasto.proveedor}</td>
                  <td>
                    <Badge variant={gasto.moneda}>{formatearMonto(gasto.monto, gasto.moneda)}</Badge>
                  </td>
                  <td>{gasto.comprobante}</td>
                  <td className="table-actions">
                    <ActionButton
                      variant="edit"
                      onClick={() => abrirModal(gasto)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
                        />
                      </svg>
                      Editar
                    </ActionButton>
                    <ActionButton
                      variant="danger"
                      onClick={() => handleEliminar(gasto.id)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.466 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0L16.17 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.466 0a48.108 48.108 0 00-3.478-.397"
                        />
                      </svg>
                      Eliminar
                    </ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableContainer>
      ) : (
        <EmptyState>
          <EmptyState.Title>No hay gastos registrados</EmptyState.Title>
          <EmptyState.Description>
            Empieza registrando tu primer gasto
          </EmptyState.Description>
          <Button onClick={() => abrirModal()}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.5 21.75c-2.636 0-5.056-.845-7.086-2.284l-.001-.109z"
              />
            </svg>
            Nuevo Gasto
          </Button>
        </EmptyState>
      )}

      <Modal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        title={gastoEditando ? "Editar Gasto" : "Nuevo Gasto"}
        footer={
          <ModalFooter>
            <button
              type="button"
              className="btn btn-outline"
              onClick={cerrarModal}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSubmit}
            >
              {gastoEditando ? "Guardar Cambios" : "Registrar Gasto"}
            </button>
          </ModalFooter>
        }
      >
        {errorModal && (
          <Alert
            variant="error"
            message={errorModal}
            onClose={() => setErrorModal(null)}
          />
        )}
        <Form onSubmit={handleSubmit}>
          <FormRow>
            <FormGroup>
              <label htmlFor="fecha">Fecha *</label>
              <input
                type="date"
                id="fecha"
                name="fecha"
                value={formData.fecha}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="tipoId">Tipo de Gasto *</label>
              <select
                id="tipoId"
                name="tipoId"
                value={formData.tipoId}
                onChange={handleChange}
                required
              >
                <option value="">Selecciona un tipo</option>
                {tipos.map((tipo) => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.nombre}
                  </option>
                ))}
              </select>
            </FormGroup>
          </FormRow>

          <FormGroup>
            <label htmlFor="descripcion">Descripción *</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              placeholder="Descripción del gasto"
              required
            />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <label htmlFor="proveedor">Proveedor</label>
              <input
                type="text"
                id="proveedor"
                name="proveedor"
                value={formData.proveedor}
                onChange={handleChange}
                placeholder="Nombre del proveedor"
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="comprobante">Comprobante</label>
              <input
                type="text"
                id="comprobante"
                name="comprobante"
                value={formData.comprobante}
                onChange={handleChange}
                placeholder="Número de factura o comprobante"
              />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <label htmlFor="moneda">Moneda *</label>
              <select
                id="moneda"
                name="moneda"
                value={formData.moneda}
                onChange={handleChange}
                required
              >
                <option value="AR">Pesos Argentinos ($AR)</option>
                <option value="UD">Dólares Estadounidenses ($UD)</option>
              </select>
            </FormGroup>

            <FormGroup>
              <label htmlFor="monto">Monto *</label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "0.75rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                  }}
                >
                  {formData.moneda}
                </span>
                <input
                  type="number"
                  id="monto"
                  name="monto"
                  value={formData.monto}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  style={{ paddingLeft: "1.5rem" }}
                  required
                />
              </div>
            </FormGroup>
          </FormRow>
        </Form>
      </Modal>

      <Modal
        isOpen={modalTipoAbierto}
        onClose={() => setModalTipoAbierto(false)}
        title="Nuevo Tipo de Gasto"
        footer={
          <ModalFooter>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setModalTipoAbierto(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCrearTipo}
            >
              Crear Tipo
            </button>
          </ModalFooter>
        }
      >
        <Form>
          <FormGroup>
            <label htmlFor="nuevoTipoNombre">Nombre *</label>
            <input
              type="text"
              id="nuevoTipoNombre"
              value={nuevoTipoNombre}
              onChange={(e) => setNuevoTipoNombre(e.target.value)}
              placeholder="Ej: Alquiler, Servicios, Compras"
              required
            />
          </FormGroup>

          <FormGroup>
            <label htmlFor="nuevoTipoDescripcion">Descripción</label>
            <textarea
              id="nuevoTipoDescripcion"
              value={nuevoTipoDescripcion}
              onChange={(e) => setNuevoTipoDescripcion(e.target.value)}
              placeholder="Descripción opcional del tipo de gasto"
            />
          </FormGroup>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default GastosPage;
