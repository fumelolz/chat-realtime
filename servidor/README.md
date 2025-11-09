# Servidor de Chat en Tiempo Real

Servidor Node.js con Express y Socket.IO para chat en tiempo real.

## Instalación

```bash
npm install
```

## Ejecución

```bash
# Modo producción
npm start

# Modo desarrollo (con nodemon)
npm run dev
```

El servidor se ejecutará en `http://localhost:3000`

## Características

- Comunicación bidireccional en tiempo real
- Notificaciones de conexión/desconexión
- Historial de mensajes persistente
- Color único por usuario
- Contador de usuarios conectados
- Indicador de "usuario escribiendo"
- Reconexión automática

## Eventos Socket.IO

### Cliente → Servidor
- `registrar-usuario`: Registrar nombre de usuario
- `chat`: Enviar mensaje
- `escribiendo`: Notificar que está escribiendo

### Servidor → Cliente
- `usuario-registrado`: Confirmación de registro
- `historial`: Envío del historial de mensajes
- `chat`: Mensaje nuevo
- `notificacion`: Notificación de conexión/desconexión
- `usuarios-conectados`: Número de usuarios conectados
- `usuario-escribiendo`: Alguien está escribiendo
