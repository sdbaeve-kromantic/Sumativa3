const express  = require('express');
const jwt      = require('jsonwebtoken');
const clientes = require('./src/clientes');
const auth     = require('./src/authMiddleware');
require('dotenv').config();

const app = express();
app.use(express.json());

// Ruta de autenticación
app.post('/auth/login', (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password)
    return res.status(400).json({ ok: false, mensaje: 'usuario y password son obligatorios' });

  // Verificar credenciales contra las variables de entorno
  if (usuario !== process.env.API_USER || password !== process.env.API_PASSWORD)
    return res.status(401).json({ ok: false, mensaje: 'Credenciales incorrectas' });

  // Generar token con expiración de 2 horas
  const token = jwt.sign({ usuario }, process.env.JWT_SECRET, { expiresIn: '2h' });

  res.json({ ok: true, token });
});

// Rutas protegidas para clientes
app.use('/api/clientes', auth, clientes);

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Servidor corriendo en puerto ${process.env.PORT || 3000}`);
});
