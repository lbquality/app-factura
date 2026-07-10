import { createGlobalStyle } from "styled-components";

export const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  :root {
    --primary: #2563eb;
    --primary-dark: #1d4ed8;
    --primary-light: #3b82f6;
    --secondary: #7c3aed;
    --success: #10b981;
    --warning: #f59e0b;
    --danger: #ef4444;
    --background: #f8fafc;
    --surface: #ffffff;
    --border: #e2e8f0;
    --text: #1e293b;
    --text-secondary: #64748b;
    --text-muted: #94a3b8;
    --shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    --radius: 8px;
    --radius-lg: 12px;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: var(--background);
    color: var(--text);
    line-height: 1.5;
    min-height: 100vh;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    cursor: pointer;
    border: none;
    background: none;
    font-family: inherit;
  }

  input, select, textarea {
    font-family: inherit;
    font-size: inherit;
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: var(--radius);
    font-size: 0.875rem;
    font-weight: 500;
    transition: all 0.2s ease;
    white-space: nowrap;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    &-primary {
      background-color: var(--primary);
      color: white;

      &:hover:not(:disabled) {
        background-color: var(--primary-dark);
      }
    }

    &-secondary {
      background-color: var(--secondary);
      color: white;

      &:hover:not(:disabled) {
        background-color: #6d28d9;
      }
    }

    &-outline {
      background-color: transparent;
      border: 1px solid var(--border);
      color: var(--text);

      &:hover:not(:disabled) {
        background-color: var(--background);
      }
    }

    &-danger {
      background-color: var(--danger);
      color: white;

      &:hover:not(:disabled) {
        background-color: #dc2626;
      }
    }

    &-ghost {
      background-color: transparent;
      color: var(--text-secondary);

      &:hover:not(:disabled) {
        background-color: var(--background);
        color: var(--text);
      }
    }

    &-sm {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
    }

    &-lg {
      padding: 0.75rem 1.5rem;
      font-size: 1rem;
    }

    &-icon {
      padding: 0.5rem;
      width: 2.25rem;
      height: 2.25rem;
    }
  }

  .input {
    width: 100%;
    padding: 0.625rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background-color: var(--surface);
    color: var(--text);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    &:disabled {
      background-color: var(--background);
      cursor: not-allowed;
    }

    &-error {
      border-color: var(--danger);
    }
  }

  .select {
    width: 100%;
    padding: 0.625rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background-color: var(--surface);
    color: var(--text);
    cursor: pointer;

    &:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }
  }

  .card {
    background-color: var(--surface);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow);
    padding: 1.5rem;

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);

      h2, h3 {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
      }
    }

    &-body {
      padding: 1rem 0;
    }

    &-footer {
      padding-top: 1rem;
      border-top: 1px solid var(--border);
      margin-top: 1rem;
    }
  }

  .table {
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
  }

  .badge {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 500;

    &-pendiente {
      background-color: #fef3c7;
      color: #92400e;
    }

    &-pagada {
      background-color: #d1fae5;
      color: #065f46;
    }

    &-cancelada {
      background-color: #fee2e2;
      color: #991b1b;
    }

    &-vencida {
      background-color: #fecaca;
      color: #7f1d1d;
    }

    &-AR {
      background-color: #dbeafe;
      color: #1e40af;
    }

    &-UD {
      background-color: #ede9fe;
      color: #581c87;
    }
  }

  .alert {
    padding: 0.75rem 1rem;
    border-radius: var(--radius);
    margin-bottom: 1rem;

    &-info {
      background-color: #dbeafe;
      color: #1e40af;
      border: 1px solid #3b82f6;
    }

    &-success {
      background-color: #d1fae5;
      color: #065f46;
      border: 1px solid #10b981;
    }

    &-warning {
      background-color: #fef3c7;
      color: #92400e;
      border: 1px solid #f59e0b;
    }

    &-error {
      background-color: #fee2e2;
      color: #991b1b;
      border: 1px solid #ef4444;
    }
  }

  .modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 1rem;

    &-content {
      background-color: var(--surface);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      width: 100%;
      max-width: 500px;
      max-height: 90vh;
      overflow-y: auto;
    }

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border);

      h2 {
        font-size: 1.25rem;
        font-weight: 600;
      }
    }

    &-body {
      padding: 1.5rem;
    }

    &-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--border);
    }
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 1rem;

    &-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;

      label {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--text);
      }

      .hint {
        font-size: 0.75rem;
        color: var(--text-muted);
      }

      .error {
        font-size: 0.75rem;
        color: var(--danger);
      }
    }

    &-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
  }

  .navbar {
    background-color: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 0.75rem 0;
    position: sticky;
    top: 0;
    z-index: 100;

    &-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    &-brand {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--primary);
    }

    &-menu {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    &-user {
      display: flex;
      align-items: center;
      gap: 0.75rem;

      &-name {
        font-size: 0.875rem;
        color: var(--text-secondary);
      }

      &-avatar {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background-color: var(--primary);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: 600;
      }
    }
  }

  .sidebar {
    width: 250px;
    background-color: var(--surface);
    border-right: 1px solid var(--border);
    height: calc(100vh - 65px);
    position: fixed;
    left: 0;
    top: 65px;
    overflow-y: auto;

    &-item {
      padding: 0.75rem 1rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--text-secondary);
      transition: all 0.2s ease;
      border-left: 3px solid transparent;

      &:hover {
        background-color: var(--background);
        color: var(--text);
      }

      &-active {
        background-color: var(--background);
        color: var(--primary);
        border-left-color: var(--primary);
      }

      &-icon {
        width: 20px;
        height: 20px;
      }
    }
  }

  .main-content {
    margin-left: 250px;
    padding: 1.5rem;
    min-height: calc(100vh - 65px);
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-bottom: 1.5rem;

    .stat-card {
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
    }
  }

  .empty-state {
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
  }

  .currency-input {
    position: relative;

    &-prefix {
      position: absolute;
      left: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: 0.875rem;
    }

    input {
      padding-left: 2.5rem;
    }
  }

  .date-input {
    position: relative;

    input[type="date"] {
      padding-right: 2.5rem;
    }

    &-icon {
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
    }
  }

  @media (max-width: 768px) {
    .sidebar {
      width: 100%;
      height: auto;
      position: relative;
      top: 0;
      border-right: none;
      border-bottom: 1px solid var(--border);
    }

    .sidebar-item {
      justify-content: center;
      padding: 0.5rem;
    }

    .main-content {
      margin-left: 0;
      padding: 1rem;
    }

    .navbar-menu {
      display: none;
    }

    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .table {
      display: block;
      overflow-x: auto;
    }
  }
`;
