# Chat en Tiempo Real con Socket.IO

Aplicación de chat en tiempo real utilizando Socket.IO, Node.js/Express y Angular.

## Descripción

Este proyecto implementa un sistema de chat completo con comunicación bidireccional en tiempo real entre múltiples clientes y un servidor central. Utiliza WebSockets a través de Socket.IO para mantener conexiones persistentes y permitir el intercambio instantáneo de mensajes.

## Características

### Funcionalidades Obligatorias
- **Mensajes en tiempo real**: Los mensajes se transmiten instantáneamente a todos los usuarios conectados
- **Notificaciones de conexión/desconexión**: Se notifica cuando un usuario entra o sale del chat
- **Historial de mensajes**: El servidor mantiene un historial que se carga al ingresar al chat
- **Nombre de usuario**: Cada mensaje muestra el nombre del usuario que lo envió
- **Interfaz funcional y clara**: Diseño moderno, intuitivo y responsive

### Funcionalidades Avanzadas
- **Color único por usuario**: Cada usuario tiene un color asignado aleatoriamente para fácil identificación
- **Contador de usuarios conectados**: Muestra el número de usuarios activos en tiempo real
- **Historial persistente**: Los mensajes se guardan en un archivo JSON en el servidor
- **Indicador de "escribiendo"**: Muestra cuando otro usuario está escribiendo un mensaje
- **Reconexión automática**: Socket.IO gestiona automáticamente las reconexiones

## Arquitectura del Proyecto

```
chat-realtime/
├── servidor/               # Backend Node.js + Socket.IO
│   ├── server.js          # Servidor principal con lógica de Socket.IO
│   ├── package.json       # Dependencias del servidor
│   ├── historial.json     # Historial de mensajes (generado automáticamente)
│   └── README.md          # Documentación del servidor
│
└── chat-cliente/      # Frontend Angular
    ├── src/
    │   ├── app/
    │   │   ├── components/
    │   │   │   ├── login/      # Componente de inicio de sesión
    │   │   │   └── chat/       # Componente de chat
    │   │   ├── services/
    │   │   │   └── socket.ts   # Servicio de Socket.IO con RxJS
    │   │   ├── app.ts          # Componente raíz
    │   │   ├── app.html        # Template principal
    │   │   └── app.scss        # Estilos principales
    │   ├── index.html
    │   └── styles.scss         # Estilos globales
    ├── angular.json
    └── package.json
```

## Instalación y Ejecución

### Requisitos Previos
- Node.js (v18 o superior)
- npm (v9 o superior)
- Angular CLI (v19 o superior)

### 1. Instalar Dependencias

#### Servidor
```bash
cd servidor
npm install
```

#### Cliente
```bash
cd chat-cliente
npm install
```

### 2. Ejecutar la Aplicación

#### Paso 1: Iniciar el Servidor
```bash
cd servidor
npm start
```
El servidor se ejecutará en `http://localhost:3000`

#### Paso 2: Iniciar el Cliente Angular
En otra terminal:
```bash
cd chat-cliente
npm start
```
El cliente se ejecutará en `http://localhost:4200`

### 3. Usar la Aplicación

1. Abre tu navegador en `http://localhost:4200`
2. Ingresa un nombre de usuario
3. ¡Comienza a chatear!
4. Para probar el chat en tiempo real, abre múltiples ventanas/pestañas del navegador

## Tecnologías Utilizadas

### Backend
- **Node.js**: Entorno de ejecución de JavaScript
- **Express**: Framework web minimalista
- **Socket.IO**: Librería para comunicación en tiempo real
- **CORS**: Middleware para permitir peticiones cross-origin

### Frontend
- **Angular 19**: Framework de frontend moderno
- **TypeScript**: Superset tipado de JavaScript
- **Socket.IO Client**: Cliente de Socket.IO para el navegador
- **RxJS**: Librería para programación reactiva
- **SCSS**: Preprocesador CSS

## Eventos Socket.IO

### Cliente → Servidor
| Evento | Parámetros | Descripción |
|--------|-----------|-------------|
| `registrar-usuario` | `nombre: string` | Registrar un nuevo usuario en el chat |
| `chat` | `mensaje: string` | Enviar un mensaje al chat |
| `escribiendo` | `estado: boolean` | Notificar si está escribiendo |

### Servidor → Cliente
| Evento | Parámetros | Descripción |
|--------|-----------|-------------|
| `usuario-registrado` | `Usuario` | Confirmación de registro con info del usuario |
| `historial` | `Mensaje[]` | Envío del historial de mensajes |
| `chat` | `Mensaje` | Nuevo mensaje recibido |
| `notificacion` | `Notificacion` | Notificación de conexión/desconexión |
| `usuarios-conectados` | `number` | Número de usuarios conectados |
| `usuario-escribiendo` | `{usuario, escribiendo}` | Alguien está escribiendo |

## Estructura de Datos

### Usuario
```typescript
{
  id: string;           // Socket ID
  nombre: string;       // Nombre del usuario
  color: string;        // Color único en formato hexadecimal
  conectadoEn: string;  // Timestamp ISO de conexión
}
```

### Mensaje
```typescript
{
  id: number;          // Timestamp único
  usuario: string;     // Nombre del usuario
  color: string;       // Color del usuario
  mensaje: string;     // Contenido del mensaje
  timestamp: string;   // Timestamp ISO
}
```

### Notificación
```typescript
{
  tipo: 'conexion' | 'desconexion';
  mensaje: string;     // Descripción de la notificación
  timestamp: string;   // Timestamp ISO
  color: string;       // Color del usuario
}
```