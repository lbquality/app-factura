import React from "react";
import styled from "styled-components";

const BadgeContainer = styled.span<{ variant: string }>`
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;

  ${({ variant }) => {
    switch (variant) {
      case "pendiente":
        return `
          background-color: #fef3c7;
          color: #92400e;
        `;
      case "pagada":
        return `
          background-color: #d1fae5;
          color: #065f46;
        `;
      case "cancelada":
        return `
          background-color: #fee2e2;
          color: #991b1b;
        `;
      case "vencida":
        return `
          background-color: #fecaca;
          color: #7f1d1d;
        `;
      case "AR":
        return `
          background-color: #dbeafe;
          color: #1e40af;
        `;
      case "UD":
        return `
          background-color: #ede9fe;
          color: #581c87;
        `;
      case "efectivo":
        return `
          background-color: #d1fae5;
          color: #065f46;
        `;
      case "transferencia":
        return `
          background-color: #dbeafe;
          color: #1e40af;
        `;
      case "tarjeta":
        return `
          background-color: #fce7f3;
          color: #9f1239;
        `;
      case "cheque":
        return `
          background-color: #fef3c7;
          color: #92400e;
        `;
      default:
        return `
          background-color: var(--background);
          color: var(--text-secondary);
        `;
    }
  }}
`;

interface BadgeProps {
  variant: "pendiente" | "pagada" | "cancelada" | "vencida" | "AR" | "UD" | "efectivo" | "transferencia" | "tarjeta" | "cheque" | string;
  children: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({ variant, children }) => {
  return <BadgeContainer variant={variant}>{children}</BadgeContainer>;
};

export default Badge;
