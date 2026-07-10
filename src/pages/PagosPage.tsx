import React, { useState, useEffect } from "react";
import { usePagos } from "../hooks/useFacturas";
import { useFacturas } from "../hooks/useFacturas";
import { useClientes } from "../hooks/useClientes";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import Alert from "../components/Alert";
import styled from "styled-components";
import { Pago, Factura } from "../types";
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

const PagosPage: React.FC = () => {
  const {
    pagos,
    cargando,
    error,
    crearPago,
    actualizarPago,
    eliminarPago,
    obtenerPagosPorFactura,
  } = usePagos();

  const { facturas } = useFacturas();
  const { clientes } = useClientes();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [pagoEditando, setPagoEditando] = useState<Pago | null>(null);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    facturaId: "",
    facturaNumero: "",
    clienteId: "",
    clienteNombre: "",
    monto: 0,
    moneda: "AR" as "AR" | "UD",
    fechaPago: format(new Date(), "yyyy-MM-dd"),
    metodoPago: "efectivo" as "efectivo" | "transferencia" | "tarjeta" | "cheque" | "otro",
    referencia: "",
  });

  const [filtroFactura, setFiltroFactura] = useState("todos");
  const [filtroCliente, setFiltroCliente] = useState("todos");
  const [filtroMetodo, setFiltroMetodo] = useState("todos");

  useEffect(() => {
    if (formData.facturaId) {
      const factura = facturas.find((f) => f.id === formData.facturaId);
      if (factura) {
        setFormData((prev) => ({
          ...prev,
          facturaNumero: factura.numero,
          clienteId: factura.clienteId,
          clienteNombre: factura.clienteNombre,
          moneda: factura.moneda,
        }));
      }
    }
  }, [formData.facturaId, facturas]);

  const abrirModal = (pago?: Pago) => {
    if (pago) {
      setPagoEditando(pago);
      setFormData({
        facturaId: pago.facturaId,
        facturaNumero: pago.facturaNumero,
        clienteId: pago.clienteId,
        clienteNombre: pago.clienteNombre,
        monto: pago.monto,
        moneda: pago.moneda,
        fechaPago: format(new Date(pago.fechaPago), "yyyy-MM-dd"),
        metodoPago: pago.metodoPago,
        referencia: pago.referencia,
      });
    } else {
      setPagoEditando(null);
      setFormData({
        facturaId: "",
        facturaNumero: "",
        clienteId: "",
        clienteNombre: "",
        monto: 0,
        moneda: "AR",
        fechaPago: format(new Date(), "yyyy-MM-dd"),
        metodoPago: "efectivo",
        referencia: "",
      });
    }
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setPagoEditando(null);
    setErrorModal(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    if (!formData.facturaId) {
      setErrorModal("Por favor, selecciona una factura");
      return;
    }

    if (formData.monto <= 0) {
      setErrorModal("El monto debe ser mayor a cero");
      return;
    }

    try {
      const nuevoPago: Omit<Pago, "id"> = {
        ...formData,
        usuarioId: "", // Se completará en el servicio
      };

      if (pagoEditando) {
        await actualizarPago(pagoEditando.id, nuevoPago);
      } else {
        await crearPago(nuevoPago);
      }
      cerrarModal();
    } catch (err) {
      setErrorModal("Error al guardar el pago. Por favor, inténtalo de nuevo.");
    }
  };

  const handleEliminar = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este pago?")) {
      try {
        await eliminarPago(id);
      } catch (err) {
        alert("Error al eliminar el pago. Por favor, inténtalo de nuevo.");
      }
    }
  };

  const pagosFiltrados = pagos.filter((pago) => {
    if (filtroFactura !== "todos" && pago.facturaId !== filtroFactura) {
      return false;
    }
    if (filtroCliente !== "todos" && pago.clienteId !== filtroCliente) {
      return false;
    }
    if (filtroMetodo !== "todos" && pago.metodoPago !== filtroMetodo) {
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

  const metodosPago = [
    { value: "efectivo", label: "Efectivo" },
    { value: "transferencia", label: "Transferencia" },
    { value: "tarjeta", label: "Tarjeta" },
    { value: "cheque", label: "Cheque" },
    { value: "otro", label: "Otro" },
  ];

  return (
    <PageContainer>
      <PageHeader>
        <h1>Pagos</h1>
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
          Nuevo Pago
        </Button>
      </PageHeader>

      {error && <Alert variant="error" message={error} onClose={() => {}} />}

      <FilterContainer>
        <select
          value={filtroFactura}
          onChange={(e) => setFiltroFactura(e.target.value)}
        >
          <option value="todos">Todas las facturas</option>
          {facturas.map((factura) => (
            <option key={factura.id} value={factura.id}>
              {factura.numero} - {factura.clienteNombre}
            </option>
          ))}
        </select>

        <select
          value={filtroCliente}
          onChange={(e) => setFiltroCliente(e.target.value)}
        >
          <option value="todos">Todos los clientes</option>
          {clientes.map((cliente) => (
            <option key={cliente.id} value={cliente.id}>
              {cliente.nombre}
            </option>
          ))}
        </select>

        <select
          value={filtroMetodo}
          onChange={(e) => setFiltroMetodo(e.target.value)}
        >
          <option value="todos">Todos los métodos</option>
          {metodosPago.map((metodo) => (
            <option key={metodo.value} value={metodo.value}>
              {metodo.label}
            </option>
          ))}
        </select>
      </FilterContainer>

      {cargando ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          Cargando pagos...
        </div>
      ) : pagosFiltrados.length > 0 ? (
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <th>Factura</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Monto</th>
                <th>Método</th>
                <th>Referencia</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagosFiltrados.map((pago) => (
                <tr key={pago.id}>
                  <td>{pago.facturaNumero}</td>
                  <td>{pago.clienteNombre}</td>
                  <td>{formatearFecha(pago.fechaPago)}</td>
                  <td>{formatearMonto(pago.monto, pago.moneda)}</td>
                  <td>
                    <Badge variant={pago.metodoPago}>{pago.metodoPago}</Badge>
                  </td>
                  <td>{pago.referencia}</td>
                  <td className="table-actions">
                    <ActionButton
                      variant="edit"
                      onClick={() => abrirModal(pago)}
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
                      onClick={() => handleEliminar(pago.id)}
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
          <EmptyState.Title>No hay pagos registrados</EmptyState.Title>
          <EmptyState.Description>
            Empieza registrando tu primer pago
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
            Nuevo Pago
          </Button>
        </EmptyState>
      )}

      <Modal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        title={pagoEditando ? "Editar Pago" : "Nuevo Pago"}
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
              {pagoEditando ? "Guardar Cambios" : "Registrar Pago"}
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
          <FormGroup>
            <label htmlFor="facturaId">Factura *</label>
            <select
              id="facturaId"
              name="facturaId"
              value={formData.facturaId}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona una factura</option>
              {facturas
                .filter((f) => f.estado !== "cancelada")
                .map((factura) => (
                  <option key={factura.id} value={factura.id}>
                    {factura.numero} - {factura.clienteNombre} - {formatearMonto(factura.total, factura.moneda)}
                  </option>
                ))}
            </select>
          </FormGroup>

          <FormRow>
            <FormGroup>
              <label htmlFor="fechaPago">Fecha de Pago</label>
              <input
                type="date"
                id="fechaPago"
                name="fechaPago"
                value={formData.fechaPago}
                onChange={handleChange}
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="moneda">Moneda</label>
              <select
                id="moneda"
                name="moneda"
                value={formData.moneda}
                onChange={handleChange}
                disabled={!!formData.facturaId}
              >
                <option value="AR">Pesos Argentinos ($AR)</option>
                <option value="UD">Dólares Estadounidenses ($UD)</option>
              </select>
            </FormGroup>
          </FormRow>

          <FormRow>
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

            <FormGroup>
              <label htmlFor="metodoPago">Método de Pago *</label>
              <select
                id="metodoPago"
                name="metodoPago"
                value={formData.metodoPago}
                onChange={handleChange}
                required
              >
                {metodosPago.map((metodo) => (
                  <option key={metodo.value} value={metodo.value}>
                    {metodo.label}
                  </option>
                ))}
              </select>
            </FormGroup>
          </FormRow>

          <FormGroup>
            <label htmlFor="referencia">Referencia</label>
            <input
              type="text"
              id="referencia"
              name="referencia"
              value={formData.referencia}
              onChange={handleChange}
              placeholder="Número de comprobante, referencia bancaria, etc."
            />
          </FormGroup>

          {formData.clienteNombre && (
            <FormGroup>
              <label>Cliente</label>
              <input
                type="text"
                value={formData.clienteNombre}
                readOnly
                style={{ backgroundColor: "var(--background)" }}
              />
            </FormGroup>
          )}
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default PagosPage;
