require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path'); // Necesario para servir las fotos de evidencia

// Importación de Rutas existentes y nuevas
const ticketsRouter = require('./routes/tickets');
const assetsRouter = require('./routes/assets');
const usersRouter = require('./routes/users');
const exportRouter = require('./routes/export');
const reportRoutes = require('./routes/reportRoutes'); // Nueva ruta de Excel

const { startPoissonScheduler } = require('./services/poissonService');

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Middleware ────────────────────────────────────────────
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));

// Servir archivos estáticos (Para que puedas ver las fotos de evidencia en el navegador)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use(express.json({ limit: '5mb' })); // Aumentado a 5mb para metadatos de imágenes
app.use(express.urlencoded({ extended: true }));

// Request logger (Monitoreo técnico)
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// ─── Routes ───────────────────────────────────────────────
app.use('/tickets', ticketsRouter);
app.use('/assets', assetsRouter);
app.use('/users', usersRouter);
app.use('/export', exportRouter);
app.use('/reports', reportRoutes); // Registro de la nueva ruta de Excel

// Health check mejorado
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'GMAO Backend API - Elite Edition',
        version: '1.1.0',
        timestamp: new Date().toISOString(),
    });
});

// API root info (Actualizado con nuevos endpoints)
app.get('/', (_req, res) => {
    res.json({
        name: 'GMAO API',
        status: 'Active',
        modules: {
            maintenance: '/tickets',
            inventory: '/assets',
            analytics: '/reports/export' // Endpoint para el Excel
        }
    });
});

// ─── 404 Handler ──────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// ─── Global Error Handler ─────────────────────────────────
app.use((err, _req, res, _next) => {
    console.error('[GMAO Error Log]', err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
        trace: process.env.NODE_ENV === 'development' ? err.stack : null
    });
});

// ─── Start Server ─────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 GMAO Server running on http://localhost:${PORT}`);
    console.log(`📡 Dashboard Analytics: http://localhost:${PORT}/reports/export`);

    // Iniciar generador aleatorio de fallas (Simulación Operativa)
    try {
        startPoissonScheduler();
        console.log(`🎲 Poisson Failure Simulator: ACTIVE`);
    } catch (e) {
        console.error(`⚠️ Error starting Poisson Service:`, e.message);
    }
});

module.exports = app;