import React, { useState } from "react";
import { useClientes } from "../hooks/useClientes";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import Alert from "../components/Alert";
import styled from "styled-components";
import { Cliente } from "../types";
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

const SearchContainer = styled.div`
  margin-bottom: 1.5rem;
  position: relative;

  input {
    width: 100%;
    max-width: 400px;
    padding: 0.75rem 1rem 0.75rem 2.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    font-size: 0.875rem;

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  svg {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    color: var(--text-muted);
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

  input, select {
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

const ClientesPage: React.FC = () => {
  const {
    clientes,
    cargando,
    error,
    crearCliente,
    actualizarCliente,
    eliminarCliente,
    buscarClientes,
  } = useClientes();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [clientesFiltrados, setClientesFiltrados] = useState<Cliente[]>([]);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    cuit: "",
  });

  React.useEffect(() => {
    if (busqueda.trim() === "") {
      setClientesFiltrados(clientes);
    } else {
      const timer = setTimeout(async () => {
        const resultados = await buscarClientes(busqueda);
        setClientesFiltrados(resultados);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [busqueda, clientes, buscarClientes]);

  React.useEffect(() => {
    setClientesFiltrados(clientes);
  }, [clientes]);

  const abrirModal = (cliente?: Cliente) => {
    if (cliente) {
      setClienteEditando(cliente);
      setFormData({
        nombre: cliente.nombre,
        email: cliente.email,
        telefono: cliente.telefono,
        direccion: cliente.direccion,
        cuit: cliente.cuit,
      });
    } else {
      setClienteEditando(null);
      setFormData({
        nombre: "",
        email: "",
        telefono: "",
        direccion: "",
        cuit: "",
      });
    }
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setClienteEditando(null);
    setFormData({
      nombre: "",
      email: "",
      telefono: "",
      direccion: "",
      cuit: "",
    });
    setErrorModal(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    try {
      if (clienteEditando) {
        await actualizarCliente(clienteEditando.id, formData);
      } else {
        await crearCliente(formData);
      }
      cerrarModal();
    } catch (err) {
      setErrorModal("Error al guardar el cliente. Por favor, inténtalo de nuevo.");
    }
  };

  const handleEliminar = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este cliente?")) {
      try {
        await eliminarCliente(id);
      } catch (err) {
        alert("Error al eliminar el cliente. Por favor, inténtalo de nuevo.");
      }
    }
  };

  const formatearFecha = (fecha: Date) => {
    return format(fecha, "dd 'de' MMMM 'de' yyyy", { locale: es });
  };

  return (
    <PageContainer>
      <PageHeader>
        <h1>Clientes</h1>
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
          Nuevo Cliente
        </Button>
      </PageHeader>

      {error && <Alert variant="error" message={error} onClose={() => {}} />}

      <SearchContainer>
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
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <input
          type="text"
          placeholder="Buscar clientes..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </SearchContainer>

      {cargando ? (
        <div style={{ textAlign: "center", padding: "3rem" }}>
          Cargando clientes...
        </div>
      ) : clientesFiltrados.length > 0 ? (
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>CUIT</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.nombre}</td>
                  <td>{cliente.email}</td>
                  <td>{cliente.telefono}</td>
                  <td>{cliente.cuit}</td>
                  <td>{formatearFecha(cliente.fechaCreacion)}</td>
                  <td className="table-actions">
                    <ActionButton
                      variant="edit"
                      onClick={() => abrirModal(cliente)}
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
                      onClick={() => handleEliminar(cliente.id)}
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
          <EmptyState.Title>No hay clientes registrados</EmptyState.Title>
          <EmptyState.Description>
            Empieza agregando tu primer cliente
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
            Nuevo Cliente
          </Button>
        </EmptyState>
      )}

      <Modal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        title={clienteEditando ? "Editar Cliente" : "Nuevo Cliente"}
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
              {clienteEditando ? "Guardar Cambios" : "Crear Cliente"}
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
            <label htmlFor="nombre">Nombre *</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Juan Pérez"
              required
            />
          </FormGroup>

          <FormRow>
            <FormGroup>
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="juan@email.com"
                required
              />
            </FormGroup>

            <FormGroup>
              <label htmlFor="telefono">Teléfono</label>
              <input
                type="tel"
                id="telefono"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="+54 11 1234-5678"
              />
            </FormGroup>
          </FormRow>

          <FormGroup>
            <label htmlFor="direccion">Dirección</label>
            <input
              type="text"
              id="direccion"
              name="direccion"
              value={formData.direccion}
              onChange={handleChange}
              placeholder="Calle Falsa 123"
            />
          </FormGroup>

          <FormGroup>
            <label htmlFor="cuit">CUIT</label>
            <input
              type="text"
              id="cuit"
              name="cuit"
              value={formData.cuit}
              onChange={handleChange}
              placeholder="20-12345678-9"
            />
            <span className="hint">Formato: XX-XXXXXXXX-X</span>
          </FormGroup>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ClientesPage;
