const path = require('path');
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'cambia_esta_clave_en_el_env',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60
  }
}));

const usarConexionWindows = (process.env.DB_TRUSTED_CONNECTION || 'true').toLowerCase() === 'true';

const dbConfig = {
  server: process.env.DB_SERVER || 'localhost\\SQLEXPRESS',
  database: process.env.DB_DATABASE || 'SistemaCursos',
  driver: 'msnodesqlv8',
  options: {
    trustedConnection: usarConexionWindows,
    trustServerCertificate: true
  }
};

if (!usarConexionWindows) {
  dbConfig.user = process.env.DB_USER;
  dbConfig.password = process.env.DB_PASSWORD;
}

async function getPool() {
  return await sql.connect(dbConfig);
}

function validarTexto(valor) {
  return valor && valor.toString().trim().length > 0;
}

function requiereSesion(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ ok: false, mensaje: 'Debe iniciar sesión.' });
  }
  next();
}

app.post('/api/registro', async (req, res) => {
  try {
    let { nombres, apellidos, correo, contrasena, rol } = req.body;

    if (![nombres, apellidos, correo, contrasena, rol].every(validarTexto)) {
      return res.status(400).json({ ok: false, mensaje: 'Todos los campos son obligatorios.' });
    }

    rol = rol.trim().toLowerCase();

    if (!['estudiante', 'instructor'].includes(rol)) {
      return res.status(400).json({ ok: false, mensaje: 'Rol no válido.' });
    }

    const pool = await getPool();

    const rolResult = await pool.request()
      .input('nombreRol', sql.VarChar(30), rol)
      .query('SELECT id_rol FROM Roles WHERE nombre_rol = @nombreRol AND estado = 1');

    if (rolResult.recordset.length === 0) {
      return res.status(400).json({ ok: false, mensaje: 'El rol no existe en la base de datos.' });
    }

    const existe = await pool.request()
      .input('correo', sql.VarChar(120), correo.trim().toLowerCase())
      .query('SELECT id_usuario FROM Usuarios WHERE correo = @correo');

    if (existe.recordset.length > 0) {
      return res.status(409).json({ ok: false, mensaje: 'El correo ya está registrado.' });
    }

    const hash = await bcrypt.hash(contrasena, 10);

    await pool.request()
      .input('nombres', sql.VarChar(80), nombres.trim())
      .input('apellidos', sql.VarChar(80), apellidos.trim())
      .input('correo', sql.VarChar(120), correo.trim().toLowerCase())
      .input('hash', sql.VarChar(255), hash)
      .input('idRol', sql.Int, rolResult.recordset[0].id_rol)
      .query(`
        INSERT INTO Usuarios (nombres, apellidos, correo, contrasena_hash, id_rol)
        VALUES (@nombres, @apellidos, @correo, @hash, @idRol)
      `);

    res.json({ ok: true, mensaje: 'Usuario registrado correctamente.' });
  } catch (error) {
    console.error('Error en registro:', error.message);
    res.status(500).json({ ok: false, mensaje: 'Error en registro.', detalle: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    if (![correo, contrasena].every(validarTexto)) {
      return res.status(400).json({ ok: false, mensaje: 'Ingrese correo y contraseña.' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('correo', sql.VarChar(120), correo.trim().toLowerCase())
      .query(`
        SELECT u.id_usuario, u.nombres, u.apellidos, u.correo, u.contrasena_hash,
               r.nombre_rol AS rol, u.fecha_registro
        FROM Usuarios u
        INNER JOIN Roles r ON u.id_rol = r.id_rol
        WHERE u.correo = @correo AND u.estado = 1
      `);

    if (result.recordset.length === 0) {
      return res.status(401).json({ ok: false, mensaje: 'Correo o contraseña incorrectos.' });
    }

    const usuario = result.recordset[0];
    const claveValida = await bcrypt.compare(contrasena, usuario.contrasena_hash);

    if (!claveValida) {
      return res.status(401).json({ ok: false, mensaje: 'Correo o contraseña incorrectos.' });
    }

    req.session.usuario = {
      id_usuario: usuario.id_usuario,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      correo: usuario.correo,
      rol: usuario.rol,
      fecha_registro: usuario.fecha_registro
    };

    res.json({ ok: true, mensaje: 'Inicio de sesión correcto.', usuario: req.session.usuario });
  } catch (error) {
    console.error('Error en login:', error.message);
    res.status(500).json({ ok: false, mensaje: 'Error en login.', detalle: error.message });
  }
});

app.get('/api/perfil', requiereSesion, (req, res) => {
  res.json({ ok: true, usuario: req.session.usuario });
});

app.put('/api/perfil', requiereSesion, async (req, res) => {
  try {
    const { nombres, apellidos, correo, contrasena } = req.body;

    if (![nombres, apellidos, correo].every(validarTexto)) {
      return res.status(400).json({ ok: false, mensaje: 'Nombre, apellido y correo son obligatorios.' });
    }

    const pool = await getPool();

    const correoExiste = await pool.request()
      .input('correo', sql.VarChar(120), correo.trim().toLowerCase())
      .input('idUsuario', sql.Int, req.session.usuario.id_usuario)
      .query('SELECT id_usuario FROM Usuarios WHERE correo = @correo AND id_usuario <> @idUsuario');

    if (correoExiste.recordset.length > 0) {
      return res.status(409).json({ ok: false, mensaje: 'Ese correo ya está usado por otro usuario.' });
    }

    const request = pool.request()
      .input('idUsuario', sql.Int, req.session.usuario.id_usuario)
      .input('nombres', sql.VarChar(80), nombres.trim())
      .input('apellidos', sql.VarChar(80), apellidos.trim())
      .input('correo', sql.VarChar(120), correo.trim().toLowerCase());

    if (validarTexto(contrasena)) {
      const hash = await bcrypt.hash(contrasena, 10);
      await request
        .input('hash', sql.VarChar(255), hash)
        .query(`
          UPDATE Usuarios
          SET nombres = @nombres,
              apellidos = @apellidos,
              correo = @correo,
              contrasena_hash = @hash
          WHERE id_usuario = @idUsuario
        `);
    } else {
      await request.query(`
        UPDATE Usuarios
        SET nombres = @nombres,
            apellidos = @apellidos,
            correo = @correo
        WHERE id_usuario = @idUsuario
      `);
    }

    req.session.usuario.nombres = nombres.trim();
    req.session.usuario.apellidos = apellidos.trim();
    req.session.usuario.correo = correo.trim().toLowerCase();

    res.json({ ok: true, mensaje: 'Datos actualizados correctamente.', usuario: req.session.usuario });
  } catch (error) {
    console.error('Error al actualizar perfil:', error.message);
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar perfil.', detalle: error.message });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true, mensaje: 'Sesión cerrada correctamente.' });
  });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM Roles');

    res.json({ ok: true, roles: result.recordset });
  } catch (error) {
    console.error('Error al probar la base de datos:', error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor activo en http://localhost:${PORT}`);
});
