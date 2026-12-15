# Tirapp

Aplicacion web de citas creada con React, TypeScript y Vite. Los usuarios pueden registrarse, completar su perfil, descubrir personas, enviar likes o passes y hablar con sus coincidencias.

## Tecnologias

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Supabase para autenticacion, base de datos, almacenamiento y chat en tiempo real
- Zustand para el estado de autenticacion

## Que necesitas instalar

### 1. Node.js

Instala Node.js desde <https://nodejs.org/>.

Para este proyecto se recomienda una version de Node.js compatible con Vite 8:

- Node.js 20.19 o superior dentro de la rama 20
- Node.js 22.12 o superior

Puedes comprobarlo con:

```powershell
node --version
npm --version
```

npm se instala junto con Node.js.

### 2. Git

Instala Git desde <https://git-scm.com/>.

Comprueba la instalacion:

```powershell
git --version
```

## Descargar e instalar el proyecto

### Windows

Abre PowerShell y ejecuta:

```powershell
git clone https://github.com/leonardo-tavera-anton/Tirapp.git
cd Tirapp
npm install
```

Si ya descargaste el proyecto y tienes una terminal abierta dentro de su carpeta, solo necesitas:

```powershell
npm install
```

### macOS o Linux

```bash
git clone https://github.com/leonardo-tavera-anton/Tirapp.git
cd Tirapp
npm install
```

## Configurar Supabase

La aplicacion necesita un proyecto de Supabase. Crea uno en <https://supabase.com/>.

Luego abre **Project Settings > API** y copia:

- **Project URL**
- **Publishable key** o **anon key**

En la carpeta principal del proyecto, crea un archivo llamado `.env` con este contenido:

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica
```

Si tienes el proyecto ya configurado, puedes copiar el ejemplo:

```powershell
Copy-Item .env.example .env
```

Despues reemplaza los dos valores dentro de `.env`.

> Nunca uses ni publiques la `service_role key`. Solo utiliza la clave publica o publishable key de Supabase.

El proyecto Supabase debe tener configurados:

- Autenticacion por correo electronico
- Las tablas `profiles`, `swipes`, `matches` y `messages`
- Las politicas RLS necesarias para cada tabla
- El bucket publico `avatars` para las fotos
- Realtime habilitado para la tabla `messages`, si quieres recibir mensajes sin recargar

Tambien debes tener habilitado el proveedor de correo en **Authentication > Providers > Email**.

## Ejecutar Tirapp

Desde la carpeta principal del proyecto:

```powershell
npm run dev
```

Abre en el navegador la direccion mostrada por Vite. Normalmente es:

```text
http://localhost:5173
```

Para detener el servidor, pulsa `Ctrl+C` en la terminal.

## Comandos principales

| Comando | Para que sirve |
| --- | --- |
| `npm install` | Instala todas las dependencias |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Revisa TypeScript y genera la version de produccion |
| `npm run preview` | Abre localmente la version generada en `dist` |
| `npm run lint` | Revisa errores y advertencias del codigo |

Para probar la version de produccion:

```powershell
npm run build
npm run preview
```

## Problemas frecuentes

### El servidor no inicia

Comprueba Node.js:

```powershell
node --version
```

Si tienes una version antigua, actualiza Node.js y vuelve a ejecutar:

```powershell
npm install
npm run dev
```

### Aparece un error de Supabase o las variables no se cargan

Comprueba que existe el archivo `.env` en la raiz del proyecto y que contiene:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Despues reinicia el servidor con `Ctrl+C` y `npm run dev`.

### No puedo registrarme o iniciar sesion

Revisa en Supabase:

1. Que Email este habilitado.
2. Que la URL y la clave publicadas sean las del proyecto correcto.
3. Que Confirm email no este bloqueando el flujo durante las pruebas locales.

### No aparecen perfiles o coincidencias

Revisa que las tablas `profiles`, `swipes` y `matches` existan y que sus politicas RLS permitan consultar y escribir los datos necesarios.

### No puedo subir fotos

Revisa que exista un bucket llamado `avatars`, que sea publico y que permita a los usuarios subir su propia imagen.

## Estructura del proyecto

```text
src/
  components/  Componentes visuales reutilizables
  pages/       Pantallas de la aplicacion
  services/    Conexion y operaciones con Supabase
  store/       Estado global de autenticacion
  types/       Tipos compartidos de TypeScript
  App.tsx      Enrutamiento principal de la aplicacion
  main.tsx     Punto de entrada de React
```
