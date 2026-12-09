# Unidos en Fe: cómo ponerla en marcha (gratis, sin cuenta de Claude)

Son unos 20 minutos y se hace una sola vez. Conviene hacerlo desde la computadora.

## 1. Crear la base de datos en Firebase
1. Entrá a https://console.firebase.google.com con tu cuenta de Google y tocá **Crear proyecto**. Nombre: `unidos-en-fe`. Podés desactivar Google Analytics.
2. En el menú: **Compilación > Authentication > Comenzar**. En "Proveedores de acceso" activá **Google** y **Anónimo**.
3. **Compilación > Firestore Database > Crear base de datos**. Elegí la ubicación `southamerica-east1 (São Paulo)` y **modo de producción**.
4. En Firestore, pestaña **Reglas**: borrá lo que hay, pegá el contenido del archivo `firestore.rules`, cambiá `tu-email@gmail.com` por tu email de Google y tocá **Publicar**.
5. Andá a la rueda ⚙ **Configuración del proyecto > Tus apps** y tocá el ícono **</>** (Web). Ponele un nombre y registrala (no hace falta Hosting).
6. Te muestra un bloque `firebaseConfig`. Copiá esos datos en el archivo `firebase-config.js` (reemplazá cada `PEGAR_ACA`) y poné tu email en `ADMIN_PRINCIPAL`.

## 2. Publicarla en GitHub Pages
1. En https://github.com tocá **New repository**. Nombre: `unidos-en-fe`, **Public**, y crealo.
2. Tocá **uploading an existing file** y subí **todos** los archivos de esta carpeta (index.html, app.js, firebase-config.js, manifest.webmanifest, sw.js, icon-192.png, icon-512.png). Tocá **Commit changes**.
3. En el repositorio: **Settings > Pages**. En "Source" elegí **Deploy from a branch**, rama **main**, carpeta **/(root)** y **Save**.
4. En uno o dos minutos la app queda en: `https://TU-USUARIO.github.io/unidos-en-fe/`

## 3. Permitir el ingreso desde ese link
En Firebase: **Authentication > Configuración > Dominios autorizados > Agregar dominio** y poné `TU-USUARIO.github.io`.

## 4. Usarla
- Entrá al link, tocá **Entrar con Google** con tu email: vas a ser el administrador principal.
- En **Ajustes** cargá el horario (viernes 22:00, hora de Perú), el link del Meet y los demás administradores (con su email de Google).
- Pasale el link al grupo. Cada uno entra con Google o **sin cuenta**, se registra y elige su país.
- **Instalar en el celular:** abrir el link en Chrome y tocar **Instalar app** (o menú ⋮ > Agregar a la pantalla principal).
- **Notificaciones:** en el Inicio, **Activar notificaciones**. Con la app abierta o en segundo plano, avisa cuando un administrador toca "Estamos en vivo".

## Bueno saber
- Todo es gratis con el plan Spark de Firebase (alcanza de sobra para un grupo).
- Los PDF de las enseñanzas se suben a Google Drive y en la app se pega el link (compartido como "Cualquier persona con el enlace").
- Los datos de la versión anterior (la de Claude) no se pasan solos: el horario y lo demás se cargan de nuevo.
- Los datos de `firebase-config.js` no son secretos: la seguridad la dan las reglas del paso 1.4.

## Avisos con la app cerrada (notificaciones push)

1. **Plan Blaze:** Consola de Firebase > ⚙ > Uso y facturación > Detalles y configuración > Modificar plan > **Blaze**. Cargá la tarjeta y creá una alerta de presupuesto de USD 1.
2. **Clave de notificaciones:** ⚙ Configuración del proyecto > **Cloud Messaging** > Certificados push web > **Generar par de claves**. Copiá la clave y pegala en `firebase-config.js`, en `VAPID_KEY`.
3. **Subir el programa de avisos** desde https://shell.cloud.google.com (con tu cuenta de Google):
   ```
   git clone https://github.com/ahiopardini1522-sys/unidos-en-fe.git
   cd unidos-en-fe/functions && npm install && cd ..
   npx firebase-tools login --no-localhost
   npx firebase-tools deploy --only functions,firestore:rules --project unidos-en-fe
   ```
4. En la app, cada persona toca **Activar notificaciones** (en el menú de su cuenta). En iPhone, primero hay que instalar la app en la pantalla de inicio.
