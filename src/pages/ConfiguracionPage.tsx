import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useTipoCambio } from "../hooks/useGastos";
import { useTiposGasto } from "../hooks/useGastos";
import Modal from "../components/Modal";
import Alert from "../components/Alert";
import styled from "styled-components";
import { TipoCambio } from "../types";
import { format } from "date-fns";

const PageContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const PageHeader = styled.div`
  margin-bottom: 1.5rem;

  h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: var(--text);
  }
`;

const Section = styled.div`
  background-color: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  padding: 1.5rem;
  margin-bottom: 1.5rem;

  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border);

    h2 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text);
    }
  }

  &-description {
    color: var(--text-secondary);
    font-size: 0.875rem;
    margin-bottom: 1.5rem;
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
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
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

const TableContainer = styled.div`
  overflow: hidden;
  border-radius: var(--radius);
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

const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
  margin-top: 1rem;
`;

const ConfiguracionPage: React.FC = () => {
  const { usuario, logout } = useAuth();
  const {
    tiposCambio,
    cargando: cargandoTiposCambio,
    guardarTipoCambio,
  } = useTipoCambio();

  const {
    tipos,
    cargando: cargandoTipos,
    eliminarTipo,
  } = useTiposGasto();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tipoCambioEditando, setTipoCambioEditando] = useState<TipoCambio | null>(null);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    mes: format(new Date(), "yyyy-MM"),
    valor: 0,
  });

  useEffect(() => {
    if (tipoCambioEditando) {
      setFormData({
        mes: tipoCambioEditando.mes,
        valor: tipoCambioEditando.valor,
      });
    }
  }, [tipoCambioEditando]);

  const abrirModal = (tipoCambio?: TipoCambio) => {
    if (tipoCambio) {
      setTipoCambioEditando(tipoCambio);
    } else {
      setTipoCambioEditando(null);
      setFormData({
        mes: format(new Date(), "yyyy-MM"),
        valor: 0,
      });
    }
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setTipoCambioEditando(null);
    setErrorModal(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorModal(null);

    if (formData.valor <= 0) {
      setErrorModal("El valor debe ser mayor a cero");
      return;
    }

    try {
      await guardarTipoCambio(formData.mes, formData.valor);
      cerrarModal();
    } catch (err) {
      setErrorModal("Error al guardar el tipo de cambio. Por favor, inténtalo de nuevo.");
    }
  };

  const handleEliminarTipo = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este tipo de gasto?")) {
      try {
        await eliminarTipo(id);
      } catch (err) {
        alert("Error al eliminar el tipo de gasto. Por favor, inténtalo de nuevo.");
      }
    }
  };

  const handleEliminarTipoCambio = async (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres eliminar este tipo de cambio?")) {
      try {
        // Eliminar el tipo de cambio (en el servicio ya está implementado)
        // Por ahora, solo mostramos un mensaje
        alert("Funcionalidad de eliminación de tipo de cambio no implementada aún");
      } catch (err) {
        alert("Error al eliminar el tipo de cambio. Por favor, inténtalo de nuevo.");
      }
    }
  };

  const formatearMonto = (monto: number) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(monto);
  };

  const formatearFecha = (fecha: Date) => {
    return format(fecha, "dd/MM/yyyy");
  };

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

  if (cargandoTiposCambio || cargandoTipos) {
    return (
      <PageContainer>
        <div style={{ textAlign: "center", padding: "3rem" }}>
          Cargando configuración...
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader>
        <h1>Configuración</h1>
      </PageHeader>

      <Section>
        <Section.Header>
          <h2>Perfil de Usuario</h2>
        </Section.Header>
        <Section.Description>
          Información de tu cuenta
        </Section.Description>

        <Form>
          <FormRow>
            <FormGroup>
              <label>Nombre</label>
              <input
                type="text"
                value={usuario?.nombre || ""}
                readOnly
                style={{ backgroundColor: "var(--background)" }}
              />
            </FormGroup>

            <FormGroup>
              <label>Email</label>
              <input
                type="email"
                value={usuario?.email || ""}
                readOnly
                style={{ backgroundColor: "var(--background)" }}
              />
            </FormGroup>

            <FormGroup>
              <label>Rol</label>
              <input
                type="text"
                value={usuario?.rol || ""}
                readOnly
                style={{ backgroundColor: "var(--background)" }}
              />
            </FormGroup>
          </FormRow>

          <Button type="button" onClick={logout}>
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
                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75c.621 0 1.125-.504 1.125-1.125V9.75c0-.621-.504-1.125-1.125-1.125H12z"
              />
            </svg>
            Cerrar Sesión
          </Button>
        </Form>
      </Section>

      <Section>
        <Section.Header>
          <h2>Tipos de Cambio</h2>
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
            Nuevo Tipo de Cambio
          </Button>
        </Section.Header>
        <Section.Description>
          Configura el tipo de cambio para cada mes. Este valor se usa para convertir gastos en dólares a pesos.
        </Section.Description>

        {tiposCambio.length > 0 ? (
          <TableContainer>
            <Table>
              <thead>
                <tr>
                  <th>Mes</th>
                  <th>Valor (1 USD en ARS)</th>
                  <th>Fecha Configuración</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tiposCambio.map((tipoCambio) => (
                  <tr key={tipoCambio.id}>
                    <td>{tipoCambio.mes}</td>
                    <td>{formatearMonto(tipoCambio.valor)}</td>
                    <td>{formatearFecha(tipoCambio.fechaConfiguracion)}</td>
                    <td>
                      <ActionButton
                        onClick={() => abrirModal(tipoCambio)}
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
                        onClick={() => handleEliminarTipoCambio(tipoCambio.id)}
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
          <div style={{ textAlign: "center", padding: "1rem" }}>
            <p>No hay tipos de cambio configurados</p>
          </div>
        )}
      </Section>

      <Section>
        <Section.Header>
          <h2>Tipos de Gasto</h2>
        </Section.Header>
        <Section.Description>
          Administra los tipos de gasto para categorizar tus gastos mensuales.
        </Section.Description>

        {tipos.length > 0 ? (
          <TableContainer>
            <Table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {tipos.map((tipo) => (
                  <tr key={tipo.id}>
                    <td>{tipo.nombre}</td>
                    <td>{tipo.descripcion}</td>
                    <td>
                      <ActionButton
                        variant="danger"
                        onClick={() => handleEliminarTipo(tipo.id)}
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
          <div style={{ textAlign: "center", padding: "1rem" }}>
            <p>No hay tipos de gasto configurados</p>
          </div>
        )}
      </Section>

      <Modal
        isOpen={modalAbierto}
        onClose={cerrarModal}
        title={tipoCambioEditando ? "Editar Tipo de Cambio" : "Nuevo Tipo de Cambio"}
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
              {tipoCambioEditando ? "Guardar Cambios" : "Guardar Tipo de Cambio"}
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
            <label htmlFor="mes">Mes *</label>
            <select
              id="mes"
              name="mes"
              value={formData.mes}
              onChange={handleChange}
              required
            >
              {meses.map((mes) => (
                <option key={mes.value} value={mes.value}>
                  {mes.label}
                </option>
              ))}
            </select>
          </FormGroup>

          <FormGroup>
            <label htmlFor="valor">Valor (1 USD en ARS) *</label>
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
                $
              </span>
              <input
                type="number"
                id="valor"
                name="valor"
                value={formData.valor}
                onChange={handleChange}
                min="0"
                step="0.01"
                style={{ paddingLeft: "1.5rem" }}
                required
              />
            </div>
            <span className="hint">Valor del dólar al inicio del mes</span>
          </FormGroup>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default ConfiguracionPage;
