// 📁 tests/load-test.js
const http = require('http');

// Configuración de la prueba
const TOTAL_PETICIONES = 100; // Número de "usuarios" simultáneos
let completadas = 0;
let errores = 0;
const tiempoInicio = Date.now();

console.log(`🚀 INICIANDO PRUEBA DE CARGA: ${TOTAL_PETICIONES} peticiones concurrentes...`);

for (let i = 0; i < TOTAL_PETICIONES; i++) {
    // Datos falsos para enviar
    const data = JSON.stringify({ 
        nombre: `Prueba Carga ${i}`, 
        descripcion: 'Test automático' 
    });

    const options = {
        hostname: 'localhost',
        port: 5001, // Atacamos al Project Service
        path: '/api/proyectos',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = http.request(options, (res) => {
        // Si el servidor responde OK (200)
        if (res.statusCode === 200) {
            completadas++;
        } else {
            errores++;
        }
        verificarProgreso();
    });

    req.on('error', (e) => {
        errores++;
        verificarProgreso();
    });

    // Enviar la petición
    req.write(data);
    req.end();
}

function verificarProgreso() {
    // Si ya terminaron todas (bien o mal)
    if (completadas + errores === TOTAL_PETICIONES) {
        const tiempoTotal = (Date.now() - tiempoInicio) / 1000;
        
        console.log(`\n📊 --- RESULTADOS DE RENDIMIENTO ---`);
        console.log(`Tiempo Total:      ${tiempoTotal} segundos`);
        console.log(`Peticiones/Seg:    ${(TOTAL_PETICIONES / tiempoTotal).toFixed(2)} req/s`);
        console.log(`Exitosas:          ${completadas}`);
        console.log(`Fallidas:          ${errores}`);
        console.log(`-----------------------------------\n`);
    }
}