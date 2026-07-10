import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFacturas } from "../hooks/useFacturas";
import { useClientes } from "../hooks/useClientes";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import Alert from "../components/Alert";
import styled from "styled-components";
import { Factura, FacturaItem, Cliente } from "../types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { v4 as uuidv4 } from "uuid";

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
      case "view":
        return `
          background-color: #d1fae5;
          color: #065f46;

          &:hover {
            background-color: #a7f3d0;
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

  textarea {
    resize: vertical;
    min-height: 100px;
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

const ItemsContainer = styled.div`
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1rem;
  margin-bottom: 1rem;
`;

const ItemsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;

  h3 {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text);
  }
`;

const ItemRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--border);

  &:last-child {
    border-bottom: none;
  }

  input, select {
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 0.875rem;
  }
`;

const AddItemButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: var(--background);
  color: var(--primary);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
  justify-content: center;

  &:hover {
    background-color: var(--border);
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

const TotalsContainer = styled.div`
  background-color: var(--background);
  border-radius: var(--radius);
  padding: 1rem;
  margin-top: 1rem;

  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const TotalItem = styled.div`
  text-align: right;

  .label {
    font-size: 0.75rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .value {
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--text);
  }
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

const FacturasPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    facturas,
    cargando,
    error,
    crearFactura,
    actualizarFactura,
    eliminarFactura,
    obtenerProximoNumero,
    calcularTotales,
  } = useFacturas();

  const { clientes } = useClientes();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [facturaEditando, setFacturaEditando] = useState<Factura | null>(null);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    numero: "",
    clienteId: "",
    clienteNombre: "",
    fechaEmision: format(new Date(), "yyyy-MM-dd"),
    fechaVencimiento: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"),
    moneda: "AR" as "AR" | "UD",
    items: [] as FacturaItem[],
  });

  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroCliente, setFiltroCliente] = useState("todos");

  useEffect(() => {
    const cargarProximoNumero = async () => {
      const numero = await obtenerProximoNumero();
      setFormData((prev) => ({ ...prev, numero }));
    };
    cargarProximoNumero();
  }, [obtenerProximoNumero]);

  const abrirModal = async (factura?: Factura) => {
    if (factura) {
      setFacturaEditando(factura);
      setFormData({
        numero: factura.numero,
        clienteId: factura.clienteId,
        clienteNombre: factura.clienteNombre,
        fechaEmision: format(new Date(factura.fechaEmision), "yyyy-MM-dd"),
        fechaVencimiento: format(new Date(factura.fechaVencimiento), "yyyy-MM-dd"),
        moneda: factura.moneda,
        items: factura.items || [],
      });
    } else {
      setFacturaEditando(null);
      const numero = await obtenerProximoNumero();
      setFormData({
        numero,
        clienteId: "",
        clienteNombre: "",
        fechaEmision: format(new Date(), "yyyy-MM-dd"),
        fechaVencimiento: format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd"),
        moneda: "AR",
        items: [],
      });
    }
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setFacturaEditando(null);
    setErrorModal(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "clienteId") {
      const cliente = clientes.find((c) => c.id === value);
      if (cliente) {
        setFormData((prev) => ({ ...prev, clienteNombre: cliente.nombre }));
      }
    }
  };

  const handleItemChange = (index: number, field: keyof FacturaItem, value: string | number) => {
    setFormData((prev) => {
      const nuevosItems = [...prev.items];
      nuevosItems[index] = { ...nuevosItems[index], [field]: value };
      
      // Recalcular subtotal si cambian cantidad o precio
      if (field === "cantidad" || field === "precioUnitario") {
        const cantidad = nuevosItems[index].cantidad || 0;
        const precioUnitario = nuevosItems[index].precioUnitario || 0;
        nuevosItems[index].subtotal = cantidad * precioUnitario;
      }
      
      return { ...prev, items: nuevosItems };
    });
  };

  const agregarItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: uuidv4(),
          descripcion: "",
          cantidad: 1,
          precioUnitario: 0,
          subtotal: 0,
        },
      ],
    }));
  };

  const eliminarItem = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    if (!formData.clienteId) {
      setErrorModal("Por favor, selecciona un cliente");
      return;
    }

    if (formData.items.length === 0) {
      setErrorModal("Por favor, agrega al menos un item");
      return;
    }

    // Validar que todos los items tengan descripcion y precio
    const itemsInvalidos = formData.items.filter(
      (item) => !item.descripcion.trim() || item.precioUnitario <= 0
    );
    
    if (itemsInvalidos.length > 0) {
      setErrorModal("Todos los items deben tener una descripción y un precio válido");
      return;
    }

    const { subtotal, iva, total } = calcularTotales(formData.items);

    try {
      const nuevaFactura: Omit<Factura, "id"> = {
        ...formData,
        subtotal,
        iva,
        total,
        estado: "pendiente",
        usuarioId: "", // Se completará en el servicio
      };

      if (facturaEditando) {
        await actualizarFactura(facturaEditando.id, nuevaFactura);
      } else {
        await crearFactura(nuevaFactura);
      }
      cerrarModal();
    } catch (err) {
      setErrorModal("Error al guardar la factura. Por favor, inténtalo de nuevo.");
    }
  };

  const handleEliminar = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar esta factura?")) {
      try {
        await eliminarFactura(id);
      } catch (err) {
        alert("Error al eliminar la factura. Por favor, inténtalo de nuevo.");
      }
    }
  };

  const handleVerPagos = (facturaId: string) => {
    navigate(`/facturas/${facturaId}/pagos`);
  };

  const facturasFiltradas = facturas.filter((factura) => {
    if (filtroEstado !== "todos" && factura.estado !== filtroEstado) {
      return false;
    }
    if (filtroCliente !== "todos" && factura.clienteId !== filtroCliente) {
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

  const { subtotal, iva, total } = calcularTotales(formData.items);

  return (
    <PageContainer>
      <PageHeader>
        <h1>Facturas</h1>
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
          Nueva Factura
        </Button>
      </PageHeader>

      {error && <Alert variant="error" message={error} onClose={() => {}} />}

      <FilterContainer>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="todos">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="pagada">Pagada</option>
          <option value="cancelada">Cancelada</option>
          <option value="vencida">Vencida</option>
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
      </FilterContainer>

      {cargando ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          Cargando facturas...
        </div>
      ) : facturasFiltradas.length > 0 ? (
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Fecha Emisión</th>
                <th>Fecha Vencimiento</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {facturasFiltradas.map((factura) => (
                <tr key={factura.id}>
                  <td>{factura.numero}</td>
                  <td>{factura.clienteNombre}</td>
                  <td>{formatearFecha(factura.fechaEmision)}</td>
                  <td>{formatearFecha(factura.fechaVencimiento)}</td>
                  <td>{formatearMonto(factura.total, factura.moneda)}</td>
                  <td>
                    <Badge variant={factura.estado}>{factura.estado}</Badge>
                  </td>
                  <td className="table-actions">
                    <ActionButton
                      variant="view"
                      onClick={() => handleVerPagos(factura.id)}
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
                          d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15A2.25 2.25 0 002.25 6.75v10.5A2.25 2.25 0 004.5 19.5z"
                        />
                      </svg>
                      Pagos
                    </ActionButton>
                    <ActionButton
                      variant="edit"
                      onClick={() => abrirModal(factura)}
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
                      onClick={() => handleEliminar(factura.id)}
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
          <EmptyState.Title>No hay facturas registradas</EmptyState.Title>
          <EmptyState.Description>
            Empieza creando tu primera factura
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
            Nueva Factura
          </Button>
        </EmptyState>
      )}

      <Modal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        title={facturaEditando ? "Editar Factura" : "Nueva Factura"}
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
              {facturaEditando ? "Guardar Cambios" : "Crear Factura"}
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
              <label htmlFor="numero">Número de Factura</label>
              <input
                type="text"
                id="numero"
                name="numero"
                value={formData.numero}
                onChange={handleChange}
                readOnly
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="fechaEmision">Fecha Emisión</label>
              <input
                type="date"
                id="fechaEmision"
                name="fechaEmision"
                value={formData.fechaEmision}
                onChange={handleChange}
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="fechaVencimiento">Fecha Vencimiento</label>
              <input
                type="date"
                id="fechaVencimiento"
                name="fechaVencimiento"
                value={formData.fechaVencimiento}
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
              >
                <option value="AR">Pesos Argentinos ($AR)</option>
                <option value="UD">Dólares Estadounidenses ($UD)</option>
              </select>
            </FormGroup>
          </FormRow>

          <FormGroup>
            <label htmlFor="clienteId">Cliente *</label>
            <select
              id="clienteId"
              name="clienteId"
              value={formData.clienteId}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona un cliente</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nombre}
                </option>
              ))}
            </select>
          </FormGroup>

          <ItemsContainer>
            <ItemsHeader>
              <h3>Items</h3>
              <AddItemButton type="button" onClick={agregarItem}>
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
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
                Agregar Item
              </AddItemButton>
            </ItemsHeader>

            {formData.items.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "1rem",
                  color: "var(--text-muted)",
                }}
              >
                No hay items agregados
              </div>
            ) : (
              formData.items.map((item, index) => (
                <ItemRow key={item.id}>
                  <input
                    type="text"
                    placeholder="Descripción"
                    value={item.descripcion}
                    onChange={(e) =>
                      handleItemChange(index, "descripcion", e.target.value)
                    }
                  />
                  <input
                    type="number"
                    placeholder="Cantidad"
                    value={item.cantidad}
                    onChange={(e) =>
                      handleItemChange(index, "cantidad", parseFloat(e.target.value) || 0)
                    }
                    min="1"
                    step="1"
                  />
                  <div style={{ position: "relative" }}>
                    <span
                      style={{
                        position: "absolute",
                        left: "0.5rem",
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
                      placeholder="Precio Unitario"
                      value={item.precioUnitario}
                      onChange={(e) =>
                        handleItemChange(index, "precioUnitario", parseFloat(e.target.value) || 0)
                      }
                      min="0"
                      step="0.01"
                      style={{ paddingLeft: "1.5rem" }}
                    />
                  </div>
                  <input
                    type="text"
                    value={formatearMonto(item.subtotal, formData.moneda)}
                    readOnly
                    style={{ backgroundColor: "var(--background)" }}
                  />
                  <button
                    type="button"
                    onClick={() => eliminarItem(item.id)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--danger)",
                      padding: "0.25rem",
                    }}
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
                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.466 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0L16.17 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.466 0a48.108 48.108 0 00-3.478-.397"
                      />
                    </svg>
                  </button>
                </ItemRow>
              ))
            )}
          </ItemsContainer>

          <TotalsContainer>
            <TotalItem>
              <div className="label">Subtotal</div>
              <div className="value">{formatearMonto(subtotal, formData.moneda)}</div>
            </TotalItem>
            <TotalItem>
              <div className="label">IVA (21%)</div>
              <div className="value">{formatearMonto(iva, formData.moneda)}</div>
            </TotalItem>
            <TotalItem>
              <div className="label">Total</div>
              <div className="value">{formatearMonto(total, formData.moneda)}</div>
            </TotalItem>
          </TotalsContainer>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default FacturasPage;
