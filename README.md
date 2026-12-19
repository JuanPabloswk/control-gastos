# Control de gastos

App web/PWA para **ingresar tu sueldo**, **repartirlo en categorías** (Servicios, Comida, Ocio, etc.) y **registrar gastos**.

## Flujo

1. **Inicio** — define el sueldo del mes.
2. **Categorías** — asigna presupuesto a cada partida y crea categorías personalizadas.
3. **Gasto** (+) — anota cada egreso en la categoría correspondiente.
4. **Ajustes** — moneda, respaldo JSON, reinicio de mes.

Los datos se guardan en el navegador (IndexedDB + respaldo local). Funciona offline como PWA.

## Desarrollo

```bash
npm install
npm run dev
```

Proyecto en: `C:\Users\juan pablo calderon\ahorros-multisistema`

## Publicar en Vercel (teléfono / HTTPS)

### A) Con GitHub (recomendado)

1. Crea un repositorio vacío en [github.com](https://github.com) (por ejemplo `control-gastos`).
2. En la carpeta del proyecto:

   ```bash
   git init
   git add .
   git commit -m "Control de gastos PWA"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/control-gastos.git
   git push -u origin main
   ```

3. Entra en [vercel.com](https://vercel.com) → **Add New…** → **Project** → importa el repo.
4. Vercel detecta Vite; deja **Build Command** `npm run build` y **Output** `dist` (o usa `vercel.json`).
5. **Deploy**. Te dará una URL `https://tu-proyecto.vercel.app`.

En el móvil: abre esa URL → **Instalar aplicación** (Android) o **Añadir a inicio** (iPhone).

### B) Sin GitHub (CLI)

```bash
npm i -g vercel
vercel login
npm run build
vercel --prod
```

Sigue las preguntas; la primera vez enlaza el proyecto a tu cuenta Vercel.

### Actualizar la app publicada

Tras cambiar código: `git push` (si usas GitHub) o `vercel --prod` (si usas CLI). Vercel vuelve a construir y publicar solo.