# 🧙‍♂️ DnD Character Creator · 🎲

> Creador de personajes para Dungeons & Dragons (5e) orientado a web. Permite gestionar raza/clase, competencias, **armas (CRUD)**, conjuros y más — pensado para iterar fácil el front.

<p align="center">
  <a href="https://nodejs.org/"><img alt="Node 18+" src="https://img.shields.io/badge/node-≥18-339933?logo=node.js&logoColor=white"></a>
  <a href="#"><img alt="React" src="https://img.shields.io/badge/react-18-61DAFB?logo=react&logoColor=111"></a>
  <a href="#"><img alt="Vite" src="https://img.shields.io/badge/vite-5-646CFF?logo=vite&logoColor=white"></a>
  <a href="#"><img alt="License" src="https://img.shields.io/badge/license-MIT-blue"></a>
  <a href="#"><img alt="PRs" src="https://img.shields.io/badge/PRs-welcome-ff69b4.svg"></a>
</p>

> _Si usas ChatGPT Projects, sube también la **Guía rápida del proyecto** para que la IA conozca el mapa de carpetas y el stack._

---

## ✨ Características

- **Wizard** de creación de personaje (pasos por raza/clase/competencias).
- **CRUD de Armas**: crear, leer, actualizar y eliminar.
- **Conjuros**: listado/selección por nivel y tipo.
- **Validaciones** básicas (habilidades, proficiencias, idiomas, herramientas).
- Integración lista para **Firebase/Firestore** (seed e imports de datos del SRD).
- Diseño modular por **componentes** y utilidades.
- Scripts listos para desarrollo, build y (opcional) preview.

> Nota: Algunas funciones (p. ej., seed de datos) pueden vivir como scripts Node independientes.

---

## 🧱 Stack

- **Frontend:** React + (Vite) + TypeScript/JavaScript
- **Routing:** React Router (si está presente)
- **Estilos:** Tailwind CSS o CSS modular (según configuración)
- **Datos:** Firebase/Firestore (opcional, si configuras `.env`)
- **Herramientas:** ESLint, Prettier (si están configurados)

> El proyecto detecta normalmente `npm run dev`, `build` y `preview`. Ajusta los comandos a tu gestor (npm/pnpm/yarn).

---

## 🗂️ Estructura del proyecto (resumen)

```
root/
├─ src/
│  ├─ components/        # UI reutilizable (formularios, tablas, modales, etc.)
│  ├─ pages/             # Páginas/rutas principales
│  ├─ firebase/          # SDK y funciones de datos (p. ej., getAllSpells)
│  ├─ utils/             # Helpers/validaciones/formateadores
│  ├─ hooks/             # Hooks personalizados
│  ├─ styles/            # Tailwind/CSS global
│  ├─ assets/            # Íconos e imágenes
│  ├─ main.(ts|tsx|js)   # Entry de la app (ReactDOM/createRoot)
│  └─ App.(ts|tsx|js)    # Layout y enrutamiento
├─ public/               # Estáticos
├─ package.json
├─ tsconfig.json         # si usas TS
├─ vite.config.*         # si usas Vite
└─ README.md
```

> Los nombres exactos pueden variar; el objetivo es que la navegación sea obvia para quien lea el repo.

---

## 🚀 Puesta en marcha

### Requisitos
- **Node.js ≥ 18**
- npm/pnpm/yarn (elige uno)

### Instalación
```bash
# clona el repo
git clone <URL_DE_TU_REPO>
cd dnd-character-creator

# instala dependencias
npm install
```

### Variables de entorno (opcional para Firebase)
Crea un archivo `.env` en la raíz (o `.env.local`) con los valores de tu proyecto. Con Vite, las claves comienzan con `VITE_`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Scripts útiles
```bash
npm run dev       # desarrollo
npm run build     # build de producción
npm run preview   # servir el build localmente (si usas Vite)
# otros scripts disponibles pueden estar en package.json (lint, test, etc.)
```

---

## 🧭 Cómo funciona (visión general)

1. **App/Router** monta la aplicación y define las rutas/páginas principales.
2. **Wizard de personaje** agrupa pasos como:
   - Selección de raza/clase.
   - Competencias: idiomas, herramientas, armaduras, armas, habilidades.
   - Gestión de **armas** (CRUD).
   - Selección de **conjuros** (orden por nivel/alfabético).
3. **Capa de datos**:
   - Funciones en `src/firebase/` (si está configurado) para leer/escribir datos (p. ej., conjuros SRD).
   - Alternativamente, datos locales/mock mientras desarrollas.
4. **UI y estado**:
   - Componentes en `src/components/` para formularios y listas.
   - Hooks/utilidades en `src/hooks` y `src/utils` para lógica compartida (validaciones, formateos).
5. **Estilos**:
   - Tailwind/CSS global desde `src/styles/` e importado en el entry (`main.tsx`/`main.jsx`).

---

## 🔍 Modelos y tipos (ejemplo)

```ts
// src/types/weapon.ts
export type Arma = {
  nombre: string;
  tipoDaño: string;           // 'Cortante', 'Perforante', 'Fuego', etc.
  habilidadAtaque: string;    // STR | DEX | ...
  cantidadDado: number;       // 1, 2, 3...
  tipoDado: string;           // d4 | d6 | d8 | d10 | d12 | d20
};

// src/types/spell.ts
export type SpellEntry = { spellId: string; name: string; level: number };
```

> Los nombres pueden variar; usa esto como referencia mínima para entender el dominio.

---

## 🧪 Pruebas manuales rápidas

- **Dev:** `npm run dev` y abre `http://localhost:5173` (Vite por defecto).
- **Crear personaje:** completa los pasos del wizard. Guarda cambios.
- **Armas:** crea/edita/elimina armas y verifica que persisten/validan.
- **Conjuros:** filtra/ordena y selecciona. Comprueba niveles y restricciones.
- **Build:** `npm run build` + `npm run preview` → revisa que todo cargue sin errores.

---

## 🛠️ Contribuir

- Sigue un commit breve y consistente. Si usas tu formato:
  - `[U] scope: resumen en imperativo`
  - Ej.: `[U] armas: recupera CRUD de armas`
- O usa Conventional Commits:
  - `feat(scope): agrega X`, `fix(scope): corrige Y`, `refactor(scope): ...`

> Mantén los cambios atómicos y evita “WIP”.

---

## 📦 Despliegue

- **Static Hosting** (Vite):  
  `npm run build` genera `/dist`. Sube ese artefacto a tu hosting (Netlify, Vercel Static, GitHub Pages, etc.).
- **Firebase Hosting** (opcional):  
  Instala Firebase CLI y configura `firebase.json`. Luego: `firebase deploy`.

---

## 🧯 Troubleshooting

- **No arranca dev:** puerto ocupado → usa `--port 5173` o cierra procesos previos.
- **CSS no aplica:** confirma que el CSS/Tailwind esté importado en el entry.
- **Imports rotos:** revisa alias en `tsconfig.json`/`vite.config.*` (`@/*`) y ajusta rutas.
- **Build falla por types:** ejecuta `tsc --noEmit` o revisa la config de TypeScript.

---

## 🖼️ Capturas

Agrega screenshots o GIFs en `docs/` y referencia aquí:

```
![Wizard](docs/wizard.png)
![Gestión de Armas](docs/weapons.png)
```

---

## 📝 Licencia

[MIT](LICENSE).  
SRD 5e © Wizards of the Coast — respeta las licencias/recursos que utilices.

---

## ❤️ Agradecimientos

- Comunidad D&D
- Jonathan (Libreria digital)
- A mi mismo

- Javier (Aun no hace nada)
