import { GeneratedFile } from '../../types/builder';
import { GenContext, GeneratorModule } from '../types';

export function readmeFile(ctx: GenContext, modules: GeneratorModule[] = []): GeneratedFile {
  const { isIt, content, stack, template, graphicStyle, colorPattern, repoSlug, branch, ghUser, scriptFilename, github } = ctx;
  // Astro con server: l'adapter decide il formato; Vercel/Netlify riconoscono Astro, Cloudflare usa un Worker
  const moduleSections = modules.map((m) => m.readme?.(ctx) ?? '').join('');
  const astroServer = ctx.skeleton === 'astro' && ctx.hasBackend;
  // Cosas que se descubrieron desplegando de verdad: el repositorio nuevo no aparece si la app de GitHub
  // del hosting tiene el acceso limitado, y en Vercel las variables solo se aplican a los despliegues nuevos
  const hostName = github.deployPlatform === 'vercel' ? 'Vercel' : github.deployPlatform === 'netlify' ? 'Netlify' : github.deployPlatform === 'cloudflare' ? 'Cloudflare' : '';
  // Cloudflare (verificado en la Fase 7.3): los secretos se aplican al momento y sobreviven a los despliegues
  // desde Git; el adapter pide un KV `SESSION` que Wrangler crea solo en el primer despliegue
  const cloudflareServer = astroServer && github.deployPlatform === 'cloudflare';
  const cloudflareNoteIt = cloudflareServer
    ? `\n>\n> Se nel menu non vedi **Workers & Pages**, cercalo con la ricerca della dashboard (sta a livello di account, non dentro un dominio).\n>\n> Le chiavi segrete vanno nel Worker, in **Settings → Variables and Secrets** (tipo *Secret*), oppure con \`npx wrangler secret put NOME\`. Si applicano subito, senza rifare il deploy, e restano anche nei deploy successivi da \`git push\`.\n>\n> Al primo deploy Cloudflare crea da solo uno spazio KV \`${repoSlug}-session\`: lo chiede l’adapter di Astro per le sessioni (il sito non lo usa; rientra nel piano gratuito). Il sito sarà su \`https://${repoSlug}.<tuo-sottodominio>.workers.dev\`.`
    : '';
  const cloudflareNoteEs = cloudflareServer
    ? `\n>\n> Si en el menú no ves **Workers & Pages**, búscalo con el buscador del panel (está a nivel de cuenta, no dentro de un dominio).\n>\n> Las claves secretas van en el Worker, en **Settings → Variables and Secrets** (tipo *Secret*), o con \`npx wrangler secret put NOMBRE\`. Se aplican al momento, sin volver a desplegar, y se mantienen en los despliegues siguientes desde \`git push\`.\n>\n> En el primer despliegue Cloudflare crea solo un espacio KV \`${repoSlug}-session\`: lo pide el adapter de Astro para las sesiones (el sitio no lo usa; entra en el plan gratuito). El sitio quedará en \`https://${repoSlug}.<tu-subdominio>.workers.dev\`.`
    : '';
  // Render (verificado en la Fase 7.4): la cadena External exige SSL y el esquema/admin se crean desde el equipo
  const nodeDb = github.deployPlatform === 'node-server' && stack.includesDatabase;
  const nodeNoteIt = nodeDb
    ? `\n\n> **Database su Render (verificato):** nel servizio web usa la stringa **Internal** del database come \`DATABASE_URL\`${ctx.auth ? ' e aggiungi anche \`SESSION_SECRET\` (lo stesso valore del tuo \`.env\`, senza non funziona \`/admin\`)' : ''}. Per creare le tabelle${ctx.auth ? ' e l’amministratore' : ''} dal tuo computer metti nel \`.env\` la stringa **External** e **aggiungi \`?sslmode=require\`** in fondo (Render rifiuta le connessioni senza SSL: «SSL/TLS required»), poi esegui \`npm run db:init\`${ctx.auth ? ' e \`npm run admin:create -- tua@email.com\`' : ''}. Dopo ogni \`git push\` il servizio si ripubblica da solo.`
    : '';
  const nodeNoteEs = nodeDb
    ? `\n\n> **Base de datos en Render (verificado):** en el servicio web usa la cadena **Internal** de la base de datos como \`DATABASE_URL\`${ctx.auth ? ' y añade también \`SESSION_SECRET\` (el mismo valor de tu \`.env\`; sin él \`/admin\` no funciona)' : ''}. Para crear las tablas${ctx.auth ? ' y el administrador' : ''} desde tu equipo pon en el \`.env\` la cadena **External** y **añade \`?sslmode=require\`** al final (Render rechaza las conexiones sin SSL: «SSL/TLS required»), y ejecuta \`npm run db:init\`${ctx.auth ? ' y \`npm run admin:create -- tu@email.com\`' : ''}. Tras cada \`git push\` el servicio se vuelve a publicar solo.`
    : '';
  const hostNoteIt = hostName
    ? `\n\n> Se il repository non compare nell’elenco di **Import Git Repository**, l’app di ${hostName} ha l’accesso limitato ai repository scelti: su GitHub apri **Settings → Applications → ${hostName} → Configure** e aggiungilo in **Repository access**.${github.deployPlatform === 'vercel' ? '\n>\n> Su Vercel le variabili d’ambiente si applicano **solo ai nuovi deploy**: dopo averne aggiunta o cambiata una, rifai il deploy (Deployments → ⋯ → Redeploy).' : ''}${github.deployPlatform === 'netlify' ? '\n>\n> Su Netlify le variabili d’ambiente si applicano **solo ai nuovi deploy**: dopo averne aggiunta o cambiata una, rifai il deploy (Deploys → Trigger deploy).\n>\n> Se aprendo il sito ti chiede di accedere a Netlify, il sito è protetto: in **Project configuration → Access & security** (o nelle impostazioni del team) imposta l’accesso dei visitatori come pubblico.\n>\n> Con il piano gratuito e un repository privato, Netlify può bloccare i deploy che partono da `git push` con «Build blocked: Unrecognized Git contributor». Apri il deploy bloccato (Deploys) e associa il contributore al tuo utente del team: dal deploy successivo la build parte da sola.' : ''}${cloudflareNoteIt}`
    : '';
  const hostNoteEs = hostName
    ? `\n\n> Si el repositorio no aparece en la lista de **Import Git Repository**, la app de ${hostName} tiene el acceso limitado a los repositorios elegidos: en GitHub abre **Settings → Applications → ${hostName} → Configure** y añádelo en **Repository access**.${github.deployPlatform === 'vercel' ? '\n>\n> En Vercel las variables de entorno se aplican **solo a los despliegues nuevos**: tras añadir o cambiar una, vuelve a desplegar (Deployments → ⋯ → Redeploy).' : ''}${github.deployPlatform === 'netlify' ? '\n>\n> En Netlify las variables de entorno se aplican **solo a los despliegues nuevos**: tras añadir o cambiar una, vuelve a desplegar (Deploys → Trigger deploy).\n>\n> Si al abrir el sitio te pide iniciar sesión en Netlify, el sitio está protegido: en **Project configuration → Access & security** (o en los ajustes del equipo) deja el acceso de visitantes como público.\n>\n> Con el plan gratuito y un repositorio privado, Netlify puede bloquear los despliegues que salen de un `git push` con «Build blocked: Unrecognized Git contributor». Abre el despliegue bloqueado (Deploys) y asocia el contributor con tu usuario del equipo: desde el siguiente despliegue la compilación arranca sola.' : ''}${cloudflareNoteEs}`
    : '';
  return {
      path: 'README.md',
      language: 'markdown',
      description: isIt
        ? 'Documentazione passo dopo passo per installazione, GitHub e deploy.'
        : 'Documentación paso a paso de instalación, exportación a GitHub y despliegue.',
      content: isIt
        ? `# ${content.brandName}

${content.tagline}

## Architettura tecnica selezionata

- **Stack**: ${stack.name}
- **Frontend**: ${stack.frontend}
- **Backend**: ${stack.backend}
- **Database**: ${stack.database}
- **Modello**: ${template.name}
- **Stile grafico**: ${graphicStyle.name} · ${colorPattern.name}

## Avvio in locale

\`\`\`bash
npm install
npm run dev
\`\`\`

## Esportazione su GitHub passo dopo passo

1. Crea un repository vuoto chiamato \`${repoSlug}\` su https://github.com/new (senza README né .gitignore).
2. Esegui questi comandi dentro la cartella del progetto:

\`\`\`bash
git init
git add .
git commit -m "Versione iniziale di ${content.brandName}"
git branch -M ${branch}
git remote add origin https://github.com/${ghUser}/${repoSlug}.git
git push -u origin ${branch}
\`\`\`

In alternativa puoi avviare lo script automatizzato incluso:

\`\`\`bash
chmod +x ${scriptFilename}
./${scriptFilename}
\`\`\`

## Pubblicazione (${github.deployPlatform})

${
  github.deployPlatform === 'node-server'
    ? `1. Su un hosting Node (Render, Railway…) crea un servizio web collegato a \`${ghUser}/${repoSlug}\`.\n2. Comando di build: \`npm install && npm run build\` · Comando di avvio: \`npm start\`.\n3. Il server ascolta sulla porta indicata dalla variabile \`PORT\` (la impostano i provider).${stack.includesDatabase ? '\n4. Aggiungi la variabile \`DATABASE_URL\` con la stringa di connessione PostgreSQL (es. Neon) ed esegui \`npm run db:init\` (vedi la sezione Database PostgreSQL).' : ''}`
    : github.deployPlatform === 'github-pages'
    ? `1. Apri il repository su GitHub → **Settings** → **Pages**.\n2. In **Build and deployment / Source**, seleziona **GitHub Actions**.\n3. Il workflow \`.github/workflows/deploy.yml\` pubblicherà automaticamente il sito su \`https://${ghUser}.github.io/${repoSlug}/\`.`
    : astroServer && github.deployPlatform === 'cloudflare'
    ? `1. Su Cloudflare apri **Workers & Pages** → **Create** → **Import a repository** e scegli \`${ghUser}/${repoSlug}\`.\n2. Comando di build: \`npm run build\` · Comando di deploy: \`npx wrangler deploy\`.\n3. In alternativa, dal tuo computer: \`npm run deploy\` (richiede \`npx wrangler login\`).`
    : astroServer
    ? `1. Accedi al tuo account **${github.deployPlatform.toUpperCase()}** e scegli **Import Git Repository**.\n2. Seleziona \`${ghUser}/${repoSlug}\`: Astro viene riconosciuto in automatico (build \`npm run build\`), e l’adapter pubblica la pagina e l’endpoint \`/api/contact\`.`
    : `1. Accedi al tuo account **${github.deployPlatform.toUpperCase()}** e scegli **Import Git Repository**.\n2. Seleziona \`${ghUser}/${repoSlug}\`.\n3. Comando di build: \`npm run build\` · Cartella di output: \`dist\`.`
}
${hostNoteIt}${nodeNoteIt}
${moduleSections}`
        : `# ${content.brandName}

${content.tagline}

## Arquitectura técnica seleccionada

- **Stack**: ${stack.name}
- **Frontend**: ${stack.frontend}
- **Backend**: ${stack.backend}
- **Base de datos**: ${stack.database}
- **Plantilla**: ${template.name}
- **Estilo gráfico**: ${graphicStyle.name} · ${colorPattern.name}

## Ejecución local

\`\`\`bash
npm install
npm run dev
\`\`\`

## Exportar a GitHub paso a paso

1. Crea un repositorio vacío llamado \`${repoSlug}\` en https://github.com/new (sin README ni .gitignore).
2. Ejecuta los siguientes comandos dentro de esta carpeta:

\`\`\`bash
git init
git add .
git commit -m "Versión inicial de ${content.brandName}"
git branch -M ${branch}
git remote add origin https://github.com/${ghUser}/${repoSlug}.git
git push -u origin ${branch}
\`\`\`

También puedes ejecutar el script automatizado incluido:

\`\`\`bash
chmod +x ${scriptFilename}
./${scriptFilename}
\`\`\`

## Despliegue (${github.deployPlatform})

${
  github.deployPlatform === 'node-server'
    ? `1. En un hosting Node (Render, Railway…) crea un servicio web conectado a \`${ghUser}/${repoSlug}\`.\n2. Comando de compilación: \`npm install && npm run build\` · Comando de arranque: \`npm start\`.\n3. El servidor escucha en el puerto de la variable \`PORT\` (la definen los proveedores).${stack.includesDatabase ? '\n4. Añade la variable \`DATABASE_URL\` con la cadena de conexión PostgreSQL (p. ej. Neon) y ejecuta \`npm run db:init\` (ver la sección Base de datos PostgreSQL).' : ''}`
    : github.deployPlatform === 'github-pages'
    ? `1. Abre tu repositorio en GitHub → **Settings** → **Pages**.\n2. En **Build and deployment / Source**, selecciona **GitHub Actions**.\n3. El flujo \`.github/workflows/deploy.yml\` publicará automáticamente tu web en \`https://${ghUser}.github.io/${repoSlug}/\`.`
    : astroServer && github.deployPlatform === 'cloudflare'
    ? `1. En Cloudflare abre **Workers & Pages** → **Create** → **Import a repository** y elige \`${ghUser}/${repoSlug}\`.\n2. Comando de compilación: \`npm run build\` · Comando de despliegue: \`npx wrangler deploy\`.\n3. También desde tu equipo: \`npm run deploy\` (requiere \`npx wrangler login\`).`
    : astroServer
    ? `1. Accede a tu cuenta de **${github.deployPlatform.toUpperCase()}** y elige **Import Git Repository**.\n2. Selecciona \`${ghUser}/${repoSlug}\`: Astro se detecta automáticamente (compilación \`npm run build\`) y el adaptador publica la página y el endpoint \`/api/contact\`.`
    : `1. Accede a tu cuenta de **${github.deployPlatform.toUpperCase()}** y elige **Import Git Repository**.\n2. Selecciona \`${ghUser}/${repoSlug}\`.\n3. Comando de compilación: \`npm run build\` · Directorio de salida: \`dist\`.`
}
${hostNoteEs}${nodeNoteEs}
${moduleSections}`,
  };
}
