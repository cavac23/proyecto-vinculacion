# Proyecto de Vinculación - Módulo 1 Usuarios

Este proyecto corresponde al módulo de usuarios del sistema de cursos. Incluye registro de usuarios, inicio de sesión, perfil, edición de datos y cierre de sesión.

## Tecnologías utilizadas

- Node.js
- Express
- SQL Server Express
- HTML
- CSS
- JavaScript
- Git y GitHub para trabajo colaborativo

## Estructura del proyecto

```txt
PROYECTO_VINCULACION/
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
├── README.md
├── SQL/
│   └── 01_crear_base_modulo1.sql
└── public/
    ├── index.html
    ├── login.html
    ├── registro.html
    ├── perfil.html
    ├── cursos.html
    ├── estudiante.html
    ├── instructor.html
    ├── app.js
    ├── styles.css
    └── img/
```

## Instalación

1. Abrir SQL Server Management Studio.
2. Ejecutar el archivo:

```txt
SQL/01_crear_base_modulo1.sql
```

3. Abrir esta carpeta en Visual Studio Code.
4. Instalar dependencias:

```bash
npm install
```

5. Copiar el archivo `.env.example`, pegarlo en la misma carpeta y cambiarle el nombre a `.env`.
6. Revisar los datos de conexión en el archivo `.env`.

Ejemplo para SQL Server Express local con autenticación de Windows:

```env
DB_SERVER=localhost\SQLEXPRESS
DB_DATABASE=SistemaCursos
DB_TRUSTED_CONNECTION=true
```

7. Iniciar el servidor:

```bash
npm start
```

8. Abrir en el navegador:

```txt
http://localhost:3000
```

## Trabajo con Git y GitHub

Para subir el proyecto por primera vez:

```bash
git init
git add .
git commit -m "Primer avance del proyecto de vinculacion"
git branch -M main
git remote add origin URL_DEL_REPOSITORIO
git push -u origin main
```

Para trabajar en equipo:

```bash
git pull
git add .
git commit -m "Descripcion del cambio realizado"
git push
```

## Importante

No subir el archivo `.env` a GitHub porque contiene datos de conexión y claves. Para eso se usa `.env.example`, que sirve como guía para los demás integrantes.

Este módulo solo trabaja con usuarios y roles. No crea cursos, lecciones, inscripciones, progreso ni reportes.
