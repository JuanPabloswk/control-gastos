# Almacenamiento de datos

## Cómo funciona hoy (recomendado para el móvil / PWA)

La app guarda todo en **IndexedDB** en el navegador del dispositivo (una base local integrada, más capaz que `localStorage`).

- Funciona **sin servidor**, incluso **sin internet** tras la primera carga con conexión (la PWA guarda en caché la app con un service worker).
- Los datos **no** son un archivo `.db` dentro de la carpeta del proyecto: el navegador no permite escribir ahí por seguridad.
- Puedes **exportar/importar JSON** desde Ajustes (respaldo manual).

Al abrir la app, si encuentra datos viejos en `localStorage`, los **migra automáticamente** a IndexedDB.

## Opción avanzada: archivo SQLite en el proyecto (Docker)

Si quieres un archivo físico en disco (`data/control-gastos.db`) para abrirlo con herramientas SQLite o tener copia en la PC:

```bash
cd server
npm install
npm run dev
```

O con contenedor:

```bash
docker compose up --build
```

API:

- `GET http://localhost:3001/api/health`
- `GET /api/state` — lee el JSON guardado
- `PUT /api/state` — guarda el cuerpo JSON completo

El archivo queda en `data/control-gastos.db`.

**Nota:** La PWA en el celular **aún no está conectada** a esta API (haría falta red y la PC encendida). Esta API sirve como respaldo central en casa o para un futuro sincronizado. El uso diario en el móvil sigue siendo IndexedDB.

## Comparación rápida

| Enfoque | Dónde vive | Móvil offline | Archivo en carpeta |
|---------|------------|---------------|---------------------|
| IndexedDB (actual) | En el teléfono/PC | Sí | No |
| SQLite + Docker | `data/*.db` | Solo si hay API en red | Sí |
| JSON exportado | Donde lo guardes tú | Sí (importar) | Sí (manual) |