# Gestor de Facturación y Gastos

Una aplicación completa para gestionar facturas de clientes, pagos y gastos mensuales con soporte para múltiples divisas ($AR y $UD).

## Características

### 📋 Módulo de Facturación
- **Clientes**: Registro, edición y eliminación de clientes
- **Facturas**: Creación de facturas con múltiples items, cálculo automático de subtotal, IVA (21%) y total
- **Pagos**: Registro de pagos asociados a facturas con diferentes métodos (efectivo, transferencia, tarjeta, cheque)
- **Estados**: Seguimiento de estados (pendiente, pagada, cancelada, vencida)
- **Números de factura**: Generación automática con formato YYYY-NNNNNNNN

### 💰 Módulo de Gastos
- **Tipos de gasto**: Categorización personalizable (alquiler, servicios, compras, etc.)
- **Registro de gastos**: Con descripción, proveedor, comprobante y fecha
- **Multi-divisa**: Soporte para Pesos Argentinos ($AR) y Dólares Estadounidenses ($UD)
- **Tipo de cambio**: Configuración mensual del valor del dólar para conversiones

### 📊 Dashboard
- Resumen de facturación (total facturado, pendiente, cobrado)
- Resumen de gastos por moneda
- Facturas, pagos y gastos recientes
- Alertas de facturas vencidas

### 🔐 Autenticación
- Registro con email y contraseña
- Inicio de sesión con Google
- Protección de rutas
- Gestión de sesión

## Tecnologías

- **Frontend**: React 18 + TypeScript + Vite
- **Estilos**: Styled Components
- **Base de datos**: Firebase Firestore
- **Autenticación**: Firebase Authentication
- **Hosting**: Firebase Hosting
- **Ruteo**: React Router DOM v6
- **Utilidades**: date-fns, UUID

## Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Cuenta de Google con Firebase
- Firebase CLI instalado (`npm install -g firebase-tools`)

## Configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/lbquality/app-factura.git
cd app-factura
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar Firebase

#### Crear proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita los siguientes servicios:
   - Authentication (con Google y Email/Password)
   - Firestore Database
   - Hosting

#### Configurar Firestore

1. Ve a Firestore Database
2. Crea una base de datos en modo "producción"
3. Configura las reglas de seguridad (ver sección de reglas)

#### Obtener credenciales

1. Ve a Configuración del proyecto > Configuración general
2. Desplázate hacia abajo a "Tus aplicaciones"
3. Registra una aplicación web
4. Copia las credenciales

#### Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_bucket.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

### 4. Configurar Firebase CLI

```bash
# Iniciar sesión
firebase login

# Inicializar proyecto (si no está inicializado)
firebase init

# Selecciona:
# - Hosting: Configure and deploy Firebase Hosting sites
# - Firestore: Deploy rules and create indexes

# Para Hosting, selecciona:
# - Tu proyecto de Firebase
# - ¿Qué do you want to use as your public directory? dist
# - Configure as a single-page app (rewrite all URLs to /index.html)? Yes
# - Set up automatic builds and deploys with GitHub? No
```

### 5. Configurar reglas de Firestore

Crea un archivo `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios
    match /usuarios/{usuarioId} {
      allow read, write: if request.auth != null && request.auth.uid == usuarioId;
    }

    // Clientes
    match /clientes/{clienteId} {
      allow read: if request.auth != null && 
        (resource.data.usuarioId == request.auth.uid || 
         get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == "admin");
      allow create, update, delete: if request.auth != null && 
        request.resource.data.usuarioId == request.auth.uid;
    }

    // Facturas
    match /facturas/{facturaId} {
      allow read: if request.auth != null && 
        (resource.data.usuarioId == request.auth.uid || 
         get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == "admin");
      allow create, update, delete: if request.auth != null && 
        request.resource.data.usuarioId == request.auth.uid;
    }

    // Pagos
    match /pagos/{pagoId} {
      allow read: if request.auth != null && 
        (resource.data.usuarioId == request.auth.uid || 
         get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == "admin");
      allow create, update, delete: if request.auth != null && 
        request.resource.data.usuarioId == request.auth.uid;
    }

    // Gastos
    match /gastos/{gastoId} {
      allow read: if request.auth != null && 
        (resource.data.usuarioId == request.auth.uid || 
         get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == "admin");
      allow create, update, delete: if request.auth != null && 
        request.resource.data.usuarioId == request.auth.uid;
    }

    // Tipos de Gasto
    match /tiposGasto/{tipoId} {
      allow read: if request.auth != null && 
        (resource.data.usuarioId == request.auth.uid || 
         get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == "admin");
      allow create, update, delete: if request.auth != null && 
        request.resource.data.usuarioId == request.auth.uid;
    }

    // Tipos de Cambio
    match /tiposCambio/{tipoCambioId} {
      allow read: if request.auth != null && 
        (resource.data.usuarioId == request.auth.uid || 
         get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == "admin");
      allow create, update, delete: if request.auth != null && 
        request.resource.data.usuarioId == request.auth.uid;
    }
  }
}
```

Despliega las reglas:

```bash
firebase deploy --only firestore:rules
```

## Ejecución

### Desarrollo local

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Emuladores de Firebase

```bash
npm run emulate
```

- Hosting: `http://localhost:5000`
- Firestore: `http://localhost:8080`
- Authentication: `http://localhost:9099`
- UI de emuladores: `http://localhost:4000`

### Build para producción

```bash
npm run build
```

### Despliegue en Firebase

```bash
npm run deploy
```

## Estructura del Proyecto

```
app-factura/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Alert.tsx
│   │   ├── Badge.tsx
│   │   ├── Layout.tsx
│   │   ├── Modal.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── firebase/
│   │   └── config.ts
│   ├── hooks/
│   │   ├── useClientes.ts
│   │   ├── useFacturas.ts
│   │   └── useGastos.ts
│   ├── pages/
│   │   ├── ClientesPage.tsx
│   │   ├── ConfiguracionPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── FacturasPage.tsx
│   │   ├── GastosPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── PagosPage.tsx
│   │   └── RegisterPage.tsx
│   ├── services/
│   │   ├── authService.ts
│   │   ├── clienteService.ts
│   │   ├── facturaService.ts
│   │   └── gastoService.ts
│   ├── styles/
│   │   ├── GlobalStyles.ts
│   │   └── styled.d.ts
│   ├── types/
│   │   └── index.ts
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example
├── .firebaserc
├── .gitignore
├── firebase.json
├── index.html
├── package.json
├── README.md
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Colecciones de Firestore

### usuarios
```json
{
  "id": "string",
  "email": "string",
  "nombre": "string",
  "rol": "admin" | "usuario",
  "fechaCreacion": "timestamp"
}
```

### clientes
```json
{
  "id": "string",
  "nombre": "string",
  "email": "string",
  "telefono": "string",
  "direccion": "string",
  "cuit": "string",
  "fechaCreacion": "timestamp",
  "usuarioId": "string"
}
```

### facturas
```json
{
  "id": "string",
  "numero": "string",
  "clienteId": "string",
  "clienteNombre": "string",
  "fechaEmision": "timestamp",
  "fechaVencimiento": "timestamp",
  "subtotal": "number",
  "iva": "number",
  "total": "number",
  "moneda": "AR" | "UD",
  "estado": "pendiente" | "pagada" | "cancelada" | "vencida",
  "items": [
    {
      "id": "string",
      "descripcion": "string",
      "cantidad": "number",
      "precioUnitario": "number",
      "subtotal": "number"
    }
  ],
  "usuarioId": "string"
}
```

### pagos
```json
{
  "id": "string",
  "facturaId": "string",
  "facturaNumero": "string",
  "clienteId": "string",
  "clienteNombre": "string",
  "monto": "number",
  "moneda": "AR" | "UD",
  "fechaPago": "timestamp",
  "metodoPago": "efectivo" | "transferencia" | "tarjeta" | "cheque" | "otro",
  "referencia": "string",
  "usuarioId": "string"
}
```

### gastos
```json
{
  "id": "string",
  "tipoId": "string",
  "tipoNombre": "string",
  "descripcion": "string",
  "monto": "number",
  "moneda": "AR" | "UD",
  "fecha": "timestamp",
  "mes": "string", // YYYY-MM
  "anio": "number",
  "proveedor": "string",
  "comprobante": "string",
  "usuarioId": "string"
}
```

### tiposGasto
```json
{
  "id": "string",
  "nombre": "string",
  "descripcion": "string",
  "usuarioId": "string"
}
```

### tiposCambio
```json
{
  "id": "string",
  "mes": "string", // YYYY-MM
  "anio": "number",
  "valor": "number", // Valor de 1 USD en ARS
  "fechaConfiguracion": "timestamp",
  "usuarioId": "string"
}
```

## Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o envía un pull request.

## Licencia

MIT
