import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useFacturas } from "../hooks/useFacturas";
import { usePagos } from "../hooks/usePagos";
import { useGastos } from "../hooks/useGastos";
import { useTipoCambio } from "../hooks/useGastos";
import styled from "styled-components";
import Badge from "../components/Badge";
import { Factura, Pago, Gasto } from "../types";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const WelcomeSection = styled.div`
  margin-bottom: 2rem;

  h1 {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--text);
    margin-bottom: 0.5rem;
  }

  p {
    color: var(--text-secondary);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background-color: var(--surface);
  border-radius: var(--radius);
  padding: 1.25rem;
  box-shadow: var(--shadow);

  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.75rem;
  }

  &-label {
    font-size: 0.75rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  &-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: var(--text);
  }

  &-icon {
    width: 40px;
    height: 40px;
    border-radius: var(--radius);
    display: flex;
    align-items: center;
    justify-content: center;

    svg {
      width: 20px;
      height: 20px;
    }

    &-primary {
      background-color: rgba(37, 99, 235, 0.1);
      color: var(--primary);
    }

    &-success {
      background-color: rgba(16, 185, 129, 0.1);
      color: var(--success);
    }

    &-warning {
      background-color: rgba(245, 158, 11, 0.1);
      color: var(--warning);
    }

    &-danger {
      background-color: rgba(239, 68, 68, 0.1);
      color: var(--danger);
    }
  }

  &-change {
    font-size: 0.75rem;
    margin-top: 0.25rem;

    &-positive {
      color: var(--success);
    }

    &-negative {
      color: var(--danger);
    }
  }
`;

const Section = styled.div`
  margin-bottom: 2rem;

  &-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;

    h2 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text);
    }

    a {
      font-size: 0.875rem;
      color: var(--primary);
      font-weight: 500;

      &:hover {
        text-decoration: underline;
      }
    }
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
    }
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem 1rem;

  &-icon {
    width: 64px;
    height: 64px;
    margin: 0 auto 1rem;
    color: var(--text-muted);
  }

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

const DashboardPage: React.FC = () => {
  const { usuario } = useAuth();
  const { facturas, cargando: cargandoFacturas } = useFacturas();
  const { pagos, cargando: cargandoPagos } = usePagos();
  const { gastos, cargando: cargandoGastos } = useGastos();
  const { tipoCambio, cargando: cargandoTipoCambio } = useTipoCambio();

  const [facturasRecientes, setFacturasRecientes] = useState<Factura[]>([]);
  const [pagosRecientes, setPagosRecientes] = useState<Pago[]>([]);
  const [gastosRecientes, setGastosRecientes] = useState<Gasto[]>([]);

  useEffect(() => {
    if (facturas.length > 0) {
      setFacturasRecientes(facturas.slice(0, 5));
    }
  }, [facturas]);

  useEffect(() => {
    if (pagos.length > 0) {
      setPagosRecientes(pagos.slice(0, 5));
    }
  }, [pagos]);

  useEffect(() => {
    if (gastos.length > 0) {
      setGastosRecientes(gastos.slice(0, 5));
    }
  }, [gastos]);

  const calcularTotalesFacturacion = () => {
    const totalFacturado = facturas.reduce((sum, f) => sum + f.total, 0);
    const totalPendiente = facturas
      .filter((f) => f.estado === "pendiente")
      .reduce((sum, f) => sum + f.total, 0);
    const totalPagado = facturas
      .filter((f) => f.estado === "pagada")
      .reduce((sum, f) => sum + f.total, 0);
    const facturasVencidas = facturas.filter(
      (f) => f.estado === "pendiente" && new Date(f.fechaVencimiento) < new Date()
    ).length;

    return { totalFacturado, totalPendiente, totalPagado, facturasVencidas };
  };

  const calcularTotalesGastos = () => {
    const totalAR = gastos
      .filter((g) => g.moneda === "AR")
      .reduce((sum, g) => sum + g.monto, 0);
    const totalUD = gastos
      .filter((g) => g.moneda === "UD")
      .reduce((sum, g) => sum + g.monto, 0);

    return { totalAR, totalUD };
  };

  const { totalFacturado, totalPendiente, totalPagado, facturasVencidas } =
    calcularTotalesFacturacion();
  const { totalAR, totalUD } = calcularTotalesGastos();

  const formatearMonto = (monto: number, moneda: string = "AR") => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: moneda === "UD" ? "USD" : "ARS",
    }).format(monto);
  };

  const formatearFecha = (fecha: Date) => {
    return format(fecha, "dd 'de' MMMM 'de' yyyy", { locale: es });
  };

  if (cargandoFacturas || cargandoPagos || cargandoGastos || cargandoTipoCambio) {
    return (
      <DashboardContainer>
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <div style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
            Cargando dashboard...
          </div>
        </div>
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <WelcomeSection>
        <h1>¡Bienvenido, {usuario?.nombre}!</h1>
        <p>Resumen de tu actividad reciente</p>
      </WelcomeSection>

      <StatsGrid>
        <StatCard>
          <StatCard.Header>
            <StatCard.Label>Total Facturado</StatCard.Label>
            <StatCard.Icon className="stat-card-icon-primary">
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
                  d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.826-1.106-2.156 0-2.982l.879-.659m7.5 0a48.667 48.667 0 00-7.5 0"
                />
              </svg>
            </StatCard.Icon>
          </StatCard.Header>
          <StatCard.Value>{formatearMonto(totalFacturado)}</StatCard.Value>
        </StatCard>

        <StatCard>
          <StatCard.Header>
            <StatCard.Label>Pendiente de Cobro</StatCard.Label>
            <StatCard.Icon className="stat-card-icon-warning">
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
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </StatCard.Icon>
          </StatCard.Header>
          <StatCard.Value>{formatearMonto(totalPendiente)}</StatCard.Value>
          {facturasVencidas > 0 && (
            <StatCard.Change className="stat-card-change-negative">
              {facturasVencidas} factura(s) vencida(s)
            </StatCard.Change>
          )}
        </StatCard>

        <StatCard>
          <StatCard.Header>
            <StatCard.Label>Total Cobrado</StatCard.Label>
            <StatCard.Icon className="stat-card-icon-success">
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
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </StatCard.Icon>
          </StatCard.Header>
          <StatCard.Value>{formatearMonto(totalPagado)}</StatCard.Value>
        </StatCard>

        <StatCard>
          <StatCard.Header>
            <StatCard.Label>Total Gastos</StatCard.Label>
            <StatCard.Icon className="stat-card-icon-danger">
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
                  d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.826-1.106-2.156 0-2.982l.879-.659m7.5 0a48.667 48.667 0 00-7.5 0"
                />
              </svg>
            </StatCard.Icon>
          </StatCard.Header>
          <StatCard.Value>
            {formatearMonto(totalAR)} / {formatearMonto(totalUD, "UD")}
          </StatCard.Value>
          {tipoCambio && (
            <StatCard.Change className="stat-card-change">
              1 USD = {formatearMonto(tipoCambio.valor, "AR")}
            </StatCard.Change>
          )}
        </StatCard>
      </StatsGrid>

      <Section>
        <Section.Header>
          <h2>Facturas Recientes</h2>
          <a href="/facturas">Ver todas</a>
        </Section.Header>

        {facturasRecientes.length > 0 ? (
          <TableContainer>
            <Table>
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {facturasRecientes.map((factura) => (
                  <tr key={factura.id}>
                    <td>{factura.numero}</td>
                    <td>{factura.clienteNombre}</td>
                    <td>{format(new Date(factura.fechaEmision), "dd/MM/yyyy")}</td>
                    <td>{formatearMonto(factura.total, factura.moneda)}</td>
                    <td>
                      <Badge variant={factura.estado}>{factura.estado}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableContainer>
        ) : (
          <EmptyState>
            <EmptyState.Title>No hay facturas recientes</EmptyState.Title>
            <EmptyState.Description>
              Empieza creando tu primera factura
            </EmptyState.Description>
            <a href="/facturas/nueva" className="btn btn-primary">
              Crear Factura
            </a>
          </EmptyState>
        )}
      </Section>

      <Section>
        <Section.Header>
          <h2>Pagos Recientes</h2>
          <a href="/pagos">Ver todos</a>
        </Section.Header>

        {pagosRecientes.length > 0 ? (
          <TableContainer>
            <Table>
              <thead>
                <tr>
                  <th>Factura</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Monto</th>
                  <th>Método</th>
                </tr>
              </thead>
              <tbody>
                {pagosRecientes.map((pago) => (
                  <tr key={pago.id}>
                    <td>{pago.facturaNumero}</td>
                    <td>{pago.clienteNombre}</td>
                    <td>{format(new Date(pago.fechaPago), "dd/MM/yyyy")}</td>
                    <td>{formatearMonto(pago.monto, pago.moneda)}</td>
                    <td>
                      <Badge variant={pago.metodoPago}>{pago.metodoPago}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableContainer>
        ) : (
          <EmptyState>
            <EmptyState.Title>No hay pagos recientes</EmptyState.Title>
            <EmptyState.Description>
              Los pagos aparecerán aquí cuando registres uno
            </EmptyState.Description>
          </EmptyState>
        )}
      </Section>

      <Section>
        <Section.Header>
          <h2>Gastos Recientes</h2>
          <a href="/gastos">Ver todos</a>
        </Section.Header>

        {gastosRecientes.length > 0 ? (
          <TableContainer>
            <Table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Fecha</th>
                  <th>Monto</th>
                </tr>
              </thead>
              <tbody>
                {gastosRecientes.map((gasto) => (
                  <tr key={gasto.id}>
                    <td>{gasto.tipoNombre}</td>
                    <td>{gasto.descripcion}</td>
                    <td>{format(new Date(gasto.fecha), "dd/MM/yyyy")}</td>
                    <td>{formatearMonto(gasto.monto, gasto.moneda)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </TableContainer>
        ) : (
          <EmptyState>
            <EmptyState.Title>No hay gastos recientes</EmptyState.Title>
            <EmptyState.Description>
              Empieza registrando tus primeros gastos
            </EmptyState.Description>
            <a href="/gastos/nuevo" className="btn btn-primary">
              Registrar Gasto
            </a>
          </EmptyState>
        )}
      </Section>
    </DashboardContainer>
  );
};

export default DashboardPage;
