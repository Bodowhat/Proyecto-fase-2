// 📁 project-service/index.js
const express = require('express');
const cors = require('cors');
const axios = require('axios'); // Para comunicar microservicios
const app = express();

app.use(cors());
app.use(express.json());

// Base de datos simulada en memoria
let proyectos = [];

// Endpoint para VER proyectos
app.get('/api/proyectos', (req, res) => {
    res.json(proyectos);
});

// Endpoint para CREAR proyectos
app.post('/api/proyectos', async (req, res) => {
    const nuevoProyecto = { id: Date.now(), ...req.body };
    proyectos.push(nuevoProyecto);

    // --- AQUÍ OCURRE LA MAGIA DE MICROSERVICIOS ---
    try {
        // "notification-service" es el nombre que le daremos en Docker
        await axios.post('http://notification-service:5002/notify', {
            type: 'NUEVO_PROYECTO',
            message: `Se ha creado el proyecto: ${nuevoProyecto.nombre}`
        });
        console.log("Notificación enviada exitosamente.");
    } catch (error) {
        console.error("Error: No se pudo conectar con el servicio de notificaciones.");
    }
    // ----------------------------------------------

    res.json(nuevoProyecto);
});

// Endpoint para ELIMINAR proyectos
app.delete('/api/proyectos/:id', async (req, res) => {
    const { id } = req.params;
    proyectos = proyectos.filter(p => p.id != id);

    // Avisar eliminación
    try {
        await axios.post('http://notification-service:5002/notify', {
            type: 'ELIMINACION',
            message: `Un proyecto ha sido eliminado.`
        });
    } catch (error) {}

    res.json({ message: 'Eliminado' });
});

const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Servicio de Proyectos corriendo en puerto ${PORT}`);
});