const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: { 
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(express.json());

// Almacenamiento en memoria
const usuarios = new Map(); // Mapeo de socket.id -> usuario
const historialMensajes = [];
const HISTORIAL_FILE = path.join(__dirname, 'historial.json');

// Cargar historial si existe
if (fs.existsSync(HISTORIAL_FILE)) {
  try {
    const data = fs.readFileSync(HISTORIAL_FILE, 'utf8');
    const loaded = JSON.parse(data);
    historialMensajes.push(...loaded);
    console.log(`Historial cargado: ${historialMensajes.length} mensajes`);
  } catch (err) {
    console.error('Error al cargar historial:', err);
  }
}

// Función para guardar historial
function guardarHistorial() {
  try {
    fs.writeFileSync(HISTORIAL_FILE, JSON.stringify(historialMensajes, null, 2));
  } catch (err) {
    console.error('Error al guardar historial:', err);
  }
}

// Generar color único para cada usuario
function generarColor() {
  const colores = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
    '#FF8FA3', '#6C5CE7', '#00B894', '#FDCB6E', '#E17055'
  ];
  return colores[Math.floor(Math.random() * colores.length)];
}

// Función para emitir la lista de usuarios a todos los clientes
function emitirListaUsuarios() {
  const listaUsuarios = Array.from(usuarios.values()).map(usuario => ({
    id: usuario.id,
    nombre: usuario.nombre,
    color: usuario.color,
    conectadoEn: usuario.conectadoEn
  }));
  
  io.emit('lista-usuarios', listaUsuarios);
}

// Evento de conexión
io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id);

  // Enviar historial al nuevo usuario
  socket.emit('historial', historialMensajes);

  // Usuario se registra con nombre
  socket.on('registrar-usuario', (nombre) => {
    const usuario = {
      id: socket.id,
      nombre: nombre || `Usuario_${socket.id.substring(0, 4)}`,
      color: generarColor(),
      conectadoEn: new Date().toISOString()
    };
    
    usuarios.set(socket.id, usuario);
    
    console.log(`Usuario registrado: ${usuario.nombre}`);
    
    // Enviar info del usuario
    socket.emit('usuario-registrado', usuario);
    
    // Notificar a todos los usuarios conectados
    const notificacion = {
      tipo: 'conexion',
      mensaje: `${usuario.nombre} se ha unido al chat`,
      timestamp: new Date().toISOString(),
      color: usuario.color
    };
    
    io.emit('notificacion', notificacion);
    
    // Enviar número de usuarios conectados
    io.emit('usuarios-conectados', usuarios.size);
    
    // Emitir lista actualizada de usuarios
    emitirListaUsuarios();
  });

  // Recibir mensaje de chat
  socket.on('chat', (mensaje) => {
    const usuario = usuarios.get(socket.id);
    
    if (!usuario) {
      socket.emit('error', 'Debes registrarte primero');
      return;
    }

    const mensajeCompleto = {
      id: Date.now(),
      usuario: usuario.nombre,
      color: usuario.color,
      mensaje: mensaje,
      timestamp: new Date().toISOString()
    };

    // Agregar al historial
    historialMensajes.push(mensajeCompleto);
    
    // Mantener solo los últimos 100 mensajes
    if (historialMensajes.length > 100) {
      historialMensajes.shift();
    }
    
    // Guardar historial en archivo
    guardarHistorial();

    console.log(`${usuario.nombre}: ${mensaje}`);

    // Enviar a todos los clientes
    io.emit('chat', mensajeCompleto);
  });

  // Usuario está escribiendo
  socket.on('escribiendo', (escribiendo) => {
    const usuario = usuarios.get(socket.id);
    if (usuario) {
      socket.broadcast.emit('usuario-escribiendo', {
        usuario: usuario.nombre,
        escribiendo: escribiendo
      });
    }
  });

  // Desconexión
  socket.on('disconnect', () => {
    const usuario = usuarios.get(socket.id);
    
    if (usuario) {
      console.log(`Cliente desconectado: ${usuario.nombre}`);
      
      // Notificar desconexión
      const notificacion = {
        tipo: 'desconexion',
        mensaje: `${usuario.nombre} ha salido del chat`,
        timestamp: new Date().toISOString(),
        color: usuario.color
      };
      
      io.emit('notificacion', notificacion);
      
      // Eliminar usuario
      usuarios.delete(socket.id);
      
      // Actualizar número de usuarios
      io.emit('usuarios-conectados', usuarios.size);
      
      // Emitir lista actualizada de usuarios
      emitirListaUsuarios();
    } else {
      console.log('Cliente desconectado:', socket.id);
    }
  });
});

// Endpoint de salud
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    usuariosConectados: usuarios.size,
    mensajesHistorial: historialMensajes.length
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor Socket.IO corriendo en http://localhost:${PORT}`);
  console.log(`Usuarios conectados: 0`);
});
