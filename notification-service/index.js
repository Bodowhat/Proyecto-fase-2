// 📁 notification-service/index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

// Configuración de WebSockets (Socket.io)
const io = new Server(server, {
  cors: {
    origin: "*", // Permite conexión desde cualquier lado (Frontend)
    methods: ["GET", "POST"]
  }
});

// Endpoint que recibe la orden desde el Project-Service
app.post('/notify', (req, res) => {
  const { type, message } = req.body;
  console.log(`[NOTIFICACIÓN RECIBIDA] ${type}: ${message}`);
  
  // Enviar el mensaje a todos los navegadores conectados
  io.emit('server_notification', {
    type,
    message,
    timestamp: new Date()
  });
  
  res.json({ success: true });
});

io.on('connection', (socket) => {
  console.log('Cliente conectado al socket:', socket.id);
});

const PORT = 5002;
server.listen(PORT, () => {
  console.log(`Servicio de Notificaciones corriendo en puerto ${PORT}`);
});