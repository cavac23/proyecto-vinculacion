// ===== MENSAJES =====
const mensaje = document.getElementById('mensaje');

function mostrarMensaje(texto, tipo = 'exito') {
  if (!mensaje) return;
  mensaje.textContent = texto;
  mensaje.className = tipo; // aplica clase CSS según tipo
  mensaje.style.display = 'block';

  // Ocultar automáticamente después de unos segundos
  setTimeout(() => {
    mensaje.style.display = 'none';
  }, 4000);
}

// ===== CONSUMO API =====
async function consumirAPI(url, metodo = 'GET', datos = null) {
  const opciones = {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include'
  };

  if (datos) {
    opciones.body = JSON.stringify(datos);
  }

  console.log('Enviando a:', url, datos);
  const respuesta = await fetch(url, opciones);
  console.log('Respuesta del servidor:', respuesta);

  const data = await respuesta.json();
  if (!respuesta.ok) throw new Error(data.mensaje || 'Error en la petición');
  return data;
}

// ===== REGISTRO =====
const formRegistro = document.getElementById('formRegistro');
if (formRegistro) {
  formRegistro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
      nombres: document.getElementById('nombres').value,
      apellidos: document.getElementById('apellidos').value,
      correo: document.getElementById('correo').value,
      contrasena: document.getElementById('contrasena').value,
      rol: document.getElementById('rol').value
    };

    try {
      const data = await consumirAPI('/api/registro', 'POST', datos);
      mostrarMensaje(data.mensaje, 'exito');
      formRegistro.reset();
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  });
}

// ===== LOGIN =====
const formLogin = document.getElementById('formLogin');
if (formLogin) {
  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
      correo: document.getElementById('correoLogin').value,
      contrasena: document.getElementById('contrasenaLogin').value
    };

    try {
      const data = await consumirAPI('/api/login', 'POST', datos);
      mostrarMensaje(data.mensaje, 'exito');
      setTimeout(() => window.location.href = 'perfil.html', 800);
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  });
}

// ===== PERFIL =====
const formPerfil = document.getElementById('formPerfil');
if (formPerfil) {
  cargarPerfil();

  async function cargarPerfil() {
    try {
      const data = await consumirAPI('/api/perfil');
      const u = data.usuario;
      document.getElementById('perfilNombres').value = u.nombres;
      document.getElementById('perfilApellidos').value = u.apellidos;
      document.getElementById('perfilCorreo').value = u.correo;
      document.getElementById('perfilRol').value = u.rol;
      document.getElementById('perfilFecha').value = new Date(u.fecha_registro).toLocaleString();
    } catch (error) {
      window.location.href = 'login.html';
    }
  }

  formPerfil.addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
      nombres: document.getElementById('perfilNombres').value,
      apellidos: document.getElementById('perfilApellidos').value,
      correo: document.getElementById('perfilCorreo').value,
      contrasena: document.getElementById('perfilContrasena').value
    };

    try {
      const data = await consumirAPI('/api/perfil', 'PUT', datos);
      mostrarMensaje(data.mensaje, 'exito');
      document.getElementById('perfilContrasena').value = '';
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  });
}

// ===== LOGOUT =====
const btnCerrar = document.getElementById('btnCerrar');
if (btnCerrar) {
  btnCerrar.addEventListener('click', async () => {
    await consumirAPI('/api/logout', 'POST');
    window.location.href = 'login.html';
  });
}

// ===== SLIDER AUTOMÁTICO =====
let slideIndex = 0;

function mostrarSlides() {
  const slides = document.getElementsByClassName("slides");

  if (slides.length === 0) return;

  for (let i = 0; i < slides.length; i++) {
    slides[i].style.display = "none";
  }

  slideIndex++;

  if (slideIndex > slides.length) {
    slideIndex = 1;
  }

  slides[slideIndex - 1].style.display = "block";

  setTimeout(mostrarSlides, 4000);
}

mostrarSlides();

// ===== CHAT ASISTENTE =====
function abrirChat() {
  const chatBox = document.getElementById('chatBox');
  if (chatBox) {
    chatBox.style.display = 'block';
  }
}

function cerrarChat() {
  const chatBox = document.getElementById('chatBox');
  if (chatBox) {
    chatBox.style.display = 'none';
  }
}

// ===== Registro dinámico en registro.html =====
const selectRol = document.getElementById('rol');
const formEstudiante = document.getElementById('form-estudiante');
const formInstructor = document.getElementById('form-instructor');

if (selectRol) {
  selectRol.addEventListener('change', () => {
    if (selectRol.value === 'estudiante') {
      formEstudiante.style.display = 'block';
      formInstructor.style.display = 'none';
    } else if (selectRol.value === 'instructor') {
      formInstructor.style.display = 'block';
      formEstudiante.style.display = 'none';
    } else {
      formEstudiante.style.display = 'none';
      formInstructor.style.display = 'none';
    }
  });
}

// Envío Estudiante
if (formEstudiante) {
  formEstudiante.addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = {
  rol: 'estudiante',
  nombres: document.getElementById('nombreEst').value,
  apellidos: document.getElementById('apellidoEst').value,
  correo: document.getElementById('correoEst').value,
  contrasena: document.getElementById('contrasenaEst').value
};
    try {
      await consumirAPI('/api/registro', 'POST', datos);
      window.location.href = 'estudiante.html'; // redirige a página de estudiantes
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  });
}

// Envío Instructor
if (formInstructor) {
  formInstructor.addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = {
      rol: 'instructor',
      nombres: document.getElementById('nombreInst').value,
      apellidos: document.getElementById('apellidoInst').value,
      correo: document.getElementById('correoInst').value,
      contrasena: document.getElementById('contrasenaInst').value
    };
    try {
      await consumirAPI('/api/registro', 'POST', datos);
      mostrarMensaje('Instructor registrado correctamente.', 'exito');
      formInstructor.reset();
      formInstructor.style.display = 'none';
      selectRol.value = '';
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  });
}

