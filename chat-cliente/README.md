# Cliente Angular - Chat en Tiempo Real

Cliente de chat desarrollado con Angular 19 y Socket.IO Client.

##  Instalación

```bash
npm install
```

##  Ejecución

```bash
# Modo desarrollo
npm start
# o
ng serve
```

La aplicación se ejecutará en `http://localhost:4200`

##  Conexión al Servidor

Asegúrate de que el servidor esté ejecutándose en `http://localhost:3000`

Para cambiar la URL del servidor, edita `src/app/services/socket.ts`:
```typescript
private readonly SERVER_URL = 'http://localhost:3000';
```

##  Estructura del Proyecto

- `src/app/components/login/` - Componente de inicio de sesión
- `src/app/components/chat/` - Componente principal del chat
- `src/app/services/socket.ts` - Servicio de Socket.IO con RxJS

##  Tecnologías

- Angular 19
- TypeScript
- Socket.IO Client
- RxJS
- SCSS
