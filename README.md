# Margora Stage CDN

MVP de herramienta para inyectar secciones 3D en landing pages mediante Custom Elements.

## Estructura del Proyecto

Este es un monorepo usando npm workspaces con las siguientes aplicaciones:

- **`/apps/api-config`**: Backend con NestJS, GraphQL y TypeORM (PostgreSQL)
- **`/apps/cdn-engine`**: Orchestrator en Vanilla JS para detectar y cargar secciones
- **`/packages/ui-components`**: Librería de Web Components usando Lit

## Requisitos

- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL (para el backend)

## Instalación

```bash
npm install
```

## Configuración

### Base de Datos PostgreSQL con Docker (Recomendado)

1. **Inicia PostgreSQL con Docker Compose:**

```bash
docker-compose up -d
```

Esto creará un contenedor de PostgreSQL con:
- Usuario: `postgres`
- Contraseña: `postgres`
- Base de datos: `margora_cdn`
- Puerto: `5432`

2. **Verifica que el contenedor esté corriendo:**

```bash
docker ps
```

Deberías ver el contenedor `margora-postgres` en ejecución.

3. **Crea el archivo `.env` en `apps/api-config/`:**

```bash
cd apps/api-config
cp env.example .env
```

El archivo `.env` ya tiene las credenciales correctas para Docker. No necesitas modificarlo.

4. **Para detener PostgreSQL:**

```bash
docker-compose down
```

5. **Para detener y eliminar los datos:**

```bash
docker-compose down -v
```

### Base de Datos PostgreSQL (Instalación Local)

Si prefieres usar una instalación local de PostgreSQL:

1. Asegúrate de tener PostgreSQL instalado y corriendo
2. Crea un archivo `.env` en `apps/api-config/` basado en `env.example`
3. Edita el archivo `.env` con tus credenciales de PostgreSQL
4. Crea la base de datos:

```sql
CREATE DATABASE margora_cdn;
```

## Desarrollo

### Backend (API Config)

**La aplicación funciona sin base de datos por defecto** usando datos en memoria (modo mock).

```bash
npm run dev:api
```

El servidor GraphQL estará disponible en `http://localhost:3000/graphql`

**Modo Mock (sin base de datos):**
- No requiere PostgreSQL ni Docker
- Usa datos en memoria predefinidos
- Perfecto para desarrollo y pruebas
- Los datos se reinician al reiniciar el servidor

**Modo con Base de Datos (opcional):**
Si quieres usar PostgreSQL, configura las variables de entorno:
- `DB_PASSWORD` - Si está configurada, usará PostgreSQL
- Si no está configurada, usará modo mock automáticamente

### CDN Engine

```bash
npm run dev:cdn
```

Esto iniciará un servidor Vite en `http://localhost:5173` que sirve el CDN engine.

### UI Components

```bash
cd packages/ui-components
npm run dev
```

Esto iniciará un servidor Vite en `http://localhost:5174` que sirve los componentes UI.

**Importante:** Para desarrollo, necesitas tener 3 servidores corriendo:
1. **API Backend** (puerto 3000): `npm run dev:api`
2. **CDN Engine** (puerto 5173): `npm run dev:cdn`
3. **UI Components** (puerto 5174): `cd packages/ui-components && npm run dev`

## Uso

### 1. Configurar un dominio en la base de datos

```sql
INSERT INTO domains (origin, configuration, active) 
VALUES (
  'http://localhost:5173',
  '{"hero": {"title": "Mi Landing", "subtitle": "Bienvenido", "buttonText": "Comenzar"}}'::jsonb,
  true
);
```

### 2. Incluir el CDN Engine en tu HTML

**Para desarrollo:**

```html
<script type="module" data-api="http://localhost:3000/graphql">
  import { initMargoraStage } from 'http://localhost:5173/src/index.ts';
  initMargoraStage('http://localhost:3000/graphql', 'http://localhost:5174');
</script>
```

**Para producción (después de build):**

```html
<script type="module" data-api="http://localhost:3000/graphql">
  import { initMargoraStage } from 'https://tu-cdn.com/cdn-engine/index.js';
  initMargoraStage('http://localhost:3000/graphql', 'https://tu-cdn.com');
</script>
```

### 3. Usar el Custom Element

```html
<mrg-stage section="hero">
  <!-- Contenido adicional opcional -->
</mrg-stage>
```

## GraphQL Schema

### Query: getDomainConfig

Obtiene la configuración completa de un dominio.

```graphql
query GetDomainConfig($origin: String!) {
  getDomainConfig(origin: $origin) {
    id
    origin
    configuration
    active
  }
}
```

### Query: getSectionConfig

Obtiene la configuración de una sección específica.

```graphql
query GetSectionConfig($origin: String!, $section: String!) {
  getSectionConfig(origin: $origin, section: $section)
}
```

## Despliegue en Railway

1. Conecta tu repositorio a Railway
2. Configura las variables de entorno:
   - `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
   - `PORT` (opcional, default: 3000)
   - `NODE_ENV=production`
3. Railway detectará automáticamente el `railway.json` y desplegará el backend

## Estructura de Configuración

La configuración de cada dominio se almacena como JSON en la columna `configuration`:

```json
{
  "hero": {
    "title": "Welcome",
    "subtitle": "Subtitle text",
    "buttonText": "Get Started",
    "buttonLink": "#",
    "backgroundColor": "#0a0a0a",
    "cubeColor": "#00d4ff",
    "cubeRotationSpeed": 0.01
  }
}
```

## Licencia

MIT
