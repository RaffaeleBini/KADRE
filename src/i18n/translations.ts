export type Locale = 'es' | 'it';

export interface AppTranslations {
  metaTitle: string;
  topBar: {
    navProcess: string;
    navArchitectures: string;
    navGithub: string;
    steps: {
      discovery: string;
      template: string;
      style: string;
      content: string;
      export: string;
    };
    toLightMode: string;
    toDarkMode: string;
    lightLabel: string;
    darkLabel: string;
    createWeb: string;
    reset: string;
    resetTitle: string;
    languageLabel: string;
  };
  account: {
    login: string;
    loginShort: string;
    menuLabel: string;
    signedInAs: string;
    admin: string;
    invites: string;
    logout: string;
    notice: {
      ok: string;
      notInvited: string;
      cancelled: string;
      error: string;
      unavailable: string;
      dismiss: string;
    };
    invitesDialog: {
      title: string;
      intro: string;
      loginLabel: string;
      loginPlaceholder: string;
      noteLabel: string;
      notePlaceholder: string;
      add: string;
      remove: string;
      removeLabel: string;
      empty: string;
      loggedIn: string;
      notYet: string;
      close: string;
      invalidLogin: string;
      genericError: string;
      added: string;
      removed: string;
    };
    connections: string;
  };
  publish: {
    heading: string;
    loginPrompt: string;
    login: string;
    willCreate: string;
    privateRepo: string;
    publicRepo: string;
    branchLabel: string;
    button: string;
    busy: string;
    stages: { checking: string; creating: string; uploading: string; committing: string };
    successTitle: string;
    successBody: string;
    openRepo: string;
    nextStepTitle: string;
    nextStep: Record<'github-pages' | 'vercel' | 'netlify' | 'cloudflare' | 'node-server', string>;
    importButton: Record<'github-pages' | 'vercel' | 'netlify' | 'cloudflare' | 'node-server', string>;
    accessNote: string;
    accessLink: string;
    preferredHint: string;
    usePreferred: string;
    pagesPrivateWarning: string;
    errors: {
      'image-too-large': string;
      'repo-exists': string;
      'invalid-repo': string;
      'invalid-branch': string;
      'app-not-installed': string;
      'github-reconnect': string;
      unauthenticated: string;
      network: string;
      unknown: string;
    };
    openConnections: string;
    reconnect: string;
    commitMessage: string;
    repoDescription: string;
  };
  connections: {
    title: string;
    intro: string;
    back: string;
    loading: string;
    loadError: string;
    retry: string;
    github: {
      heading: string;
      connectedAs: string;
      expired: string;
      reconnect: string;
      noInstallation: string;
      install: string;
      installMissingSlug: string;
      accessAll: string;
      accessSelected: string;
      manage: string;
      newReposNote: string;
      disconnect: string;
      disconnectTitle: string;
      disconnectBody: string;
      disconnectConfirm: string;
      cancel: string;
      disconnectError: string;
    };
    platforms: {
      heading: string;
      intro: string;
      preferred: string;
      saved: string;
      saveError: string;
      clear: string;
      signup: string;
      pagesNote: string;
      accessNote: string;
      accessLink: string;
    };
    privacy: {
      heading: string;
      intro: string;
      items: string[];
      notStored: string;
      remove: string;
    };
  };
  welcome: {
    kicker: string;
    headline: string;
    subtitle: string;
    startCta: string;
    manualCta: string;
    resumePrefix: string;
    previousDraft: string;
    metaSteps: string;
    metaPreview: string;
    metaOwnership: string;
    heroImgAlt: string;
    heroOverlayKicker: string;
    heroOverlayTitle: string;
    processHeading: string;
    processSubheading: string;
    stages: {
      index: string;
      title: string;
      description: string;
    }[];
    stacksHeading: string;
    stacksSubheading: string;
    supportedArchitectures: {
      name: string;
      stack: string;
      detail: string;
    }[];
    githubCardTitle: string;
    githubCardBody: string;
    githubBullets: string[];
    githubCardCta: string;
  };
  discovery: {
    stepTag: string;
    title: string;
    questionCounter: (current: number, total: number) => string;
    questionTabs: { id: number; short: string; title: string }[];
    multiSelectHint: string;
    liveRecalcHint: string;
    prevBtn: string;
    nextQuestionBtn: string;
    confirmStackBtn: string;
    autoRecommended: string;
    manualSelected: string;
    complexityLabel: string;
    layerFrontend: string;
    layerBackend: string;
    layerDatabase: string;
    layerDeploy: string;
    rationaleHeading: string;
    hideAlternatives: string;
    showAlternatives: string;
    optimalTag: string;
    plannedBadge: string;
    incompatibleBadge: string;
    continueTemplatesBtn: string;
  };
  template: {
    stepTag: string;
    title: string;
    activeStackLabel: string;
    selectBaseHeading: string;
    availableCount: (count: number) => string;
    recommendedTag: string;
    blocksHeading: (name: string) => string;
    blocksSubheading: string;
    activeSectionsCount: (enabled: number, total: number) => string;
    requiredTag: string;
    moveUpAria: (label: string) => string;
    moveDownAria: (label: string) => string;
    activeStatus: string;
    hiddenStatus: string;
    backBtn: string;
    nextBtn: string;
  };
  style: {
    stepTag: string;
    title: string;
    graphicHeading: string;
    radiusLabel: string;
    colorsHeading: string;
    darkAndLightNote: string;
    modeDark: string;
    modeLight: string;
    customAccentLabel: string;
    restoreOriginal: string;
    accentAria: (hex: string) => string;
    backBtn: string;
    nextBtn: string;
  };
  content: {
    stepTag: string;
    title: string;
    syncNote: string;
    tabs: {
      identity: string;
      sections: string;
      media: string;
      import: string;
    };
    brandName: string;
    tagline: string;
    heroEyebrow: string;
    heroHeadline: string;
    heroSubheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    contactEmail: string;
    contactLocation: string;
    featuresTitle: (count: number) => string;
    addBtn: string;
    pillarLabel: (idx: number) => string;
    deletePillarAria: string;
    titlePlaceholder: string;
    descPlaceholder: string;
    newFeatureTitle: string;
    newFeatureDesc: string;
    newFeatureMetric: string;
    catalogTitle: (count: number) => string;
    addItemBtn: string;
    newItemTitle: string;
    newItemCategory: string;
    newItemTag: string;
    newItemDesc: string;
    namePlaceholder: string;
    pricePlaceholder: string;
    deleteItemAria: string;
    faqsTitle: (count: number) => string;
    addFaqBtn: string;
    newFaqQuestion: string;
    newFaqAnswer: string;
    deleteFaqAria: string;
    logoHeading: string;
    uploadLogoBtn: string;
    removeLogoBtn: string;
    logoHint: string;
    heroImageHeading: string;
    heroImageDesc: string;
    uploadHeroBtn: string;
    jsonHeading: string;
    jsonDesc: string;
    downloadJsonBtn: string;
    importJsonBtn: string;
    jsonLoadedOk: (filename: string) => string;
    jsonLoadedError: string;
    presetsUpdatedOk: string;
    sectorPresetsHeading: string;
    sectorLabels: {
      landing: string;
      saas: string;
      ecommerce: string;
      portfolio: string;
      corporate: string;
      editorial: string;
    };
    backBtn: string;
    nextBtn: string;
  };
  preview: {
    liveLabel: string;
    desktop: string;
    tablet: string;
    mobile: string;
  };
  exportStep: {
    stepTag: string;
    title: string;
    filesReady: (count: number, stackName: string) => string;
    repoParamsHeading: string;
    customizesCommands: string;
    ghUserLabel: string;
    ghUserPlaceholder: string;
    ghRepoLabel: string;
    ghRepoPlaceholder: string;
    visibilityLabel: string;
    visibilityPublic: string;
    visibilityPrivate: string;
    branchLabel: string;
    deployPlatformLabel: string;
    platforms: {
      'github-pages': { label: string; note: string };
      vercel: { label: string; note: string };
      netlify: { label: string; note: string };
      cloudflare: { label: string; note: string };
      'node-server': { label: string; note: string };
    };
    packagingBtn: string;
    downloadZipBtn: (repo: string) => string;
    downloadScriptBtn: (filename: string) => string;
    guideHeading: string;
    guideSubheading: string;
    gitStandard: string;
    githubCli: string;
    step1Title: string;
    openGithub: string;
    step1BodyPrefix: string;
    step1BodyMiddle: string;
    step1BodySuffix: string;
    step2Title: string;
    step2BodyPrefix: string;
    step2BodySuffix: string;
    step3Title: string;
    step3BodyGit: (scriptName: string) => string;
    step3BodyGh: string;
    step4Title: (platformLabel: string) => string;
    step4Pages1: string;
    step4Pages2: string;
    step4Pages3Prefix: string;
    step4Pages3Middle: string;
    step4Other1Prefix: string;
    step4Other1Suffix: string;
    step4Other2Prefix: string;
    step4Other2Branch: string;
    step4Other3Build: string;
    step4Other3Out: string;
    step4Other3Db: string;
    step4Node1: string;
    step4AstroAuto: string;
    step4WorkersBuild: string;
    step4WorkersDeploy: string;
    step4Node2Build: string;
    step4Node2Start: string;
    copy: string;
    copied: string;
    copyFile: string;
    fileCopied: string;
    explorerHeading: string;
    linesCount: (n: number) => string;
    backBtn: string;
  };
  footer: {
    left: string;
    rightWelcome: string;
    rightActive: (brand: string) => string;
  };
}

export const TRANSLATIONS: Record<Locale, AppTranslations> = {
  es: {
    metaTitle: 'KADRE — Diseño y Exportación Web Automatizada',
    topBar: {
      navProcess: 'Proceso guiado',
      navArchitectures: 'Arquitecturas',
      navGithub: 'Exportación GitHub',
      steps: {
        discovery: '01. Arquitectura',
        template: '02. Plantilla',
        style: '03. Estilo',
        content: '04. Contenido',
        export: '05. GitHub',
      },
      toLightMode: 'Cambiar a modo claro',
      toDarkMode: 'Cambiar a modo oscuro',
      lightLabel: 'Modo claro',
      darkLabel: 'Modo oscuro',
      createWeb: 'Crear web',
      reset: 'Reiniciar',
      resetTitle: 'Reiniciar configuración del proyecto',
      languageLabel: 'Seleccionar idioma',
    },
    account: {
      login: 'Entrar con GitHub',
      loginShort: 'Entrar',
      menuLabel: 'Menú de la cuenta',
      signedInAs: 'Sesión iniciada como',
      admin: 'Administrador',
      invites: 'Invitaciones',
      logout: 'Cerrar sesión',
      notice: {
        ok: 'Sesión iniciada con GitHub.',
        notInvited:
          'La cuenta de GitHub «{login}» no está en la lista de invitaciones. Pide al profesor que te añada; mientras tanto puedes usar KADRE y descargar el ZIP sin iniciar sesión.',
        cancelled: 'Has cancelado el inicio de sesión en GitHub.',
        error: 'No se ha podido iniciar sesión. Vuelve a intentarlo dentro de un momento.',
        unavailable: 'El inicio de sesión todavía no está disponible.',
        dismiss: 'Cerrar aviso',
      },
      invitesDialog: {
        title: 'Invitaciones',
        intro:
          'Solo las cuentas de GitHub de esta lista pueden iniciar sesión y publicar en GitHub. Sin sesión, KADRE sigue funcionando para todos.',
        loginLabel: 'Usuario de GitHub',
        loginPlaceholder: 'p. ej. ana-rossi',
        noteLabel: 'Nota (opcional)',
        notePlaceholder: 'p. ej. Curso de diciembre',
        add: 'Invitar',
        remove: 'Quitar',
        removeLabel: 'Quitar la invitación de {login}',
        empty: 'Todavía no hay invitaciones.',
        loggedIn: 'Ya ha entrado',
        notYet: 'Aún no ha entrado',
        close: 'Cerrar',
        invalidLogin: 'Ese no es un usuario de GitHub válido.',
        genericError: 'Algo ha fallado. Vuelve a intentarlo.',
        added: '«{login}» invitado.',
        removed: 'Invitación de «{login}» quitada; sesiones cerradas: {n}.',
      },
      connections: 'Conexiones',
    },
    publish: {
      heading: 'Publicar en GitHub',
      loginPrompt: 'Entra con GitHub y KADRE creará el repositorio en tu cuenta con un clic, sin usar la terminal.',
      login: 'Entrar con GitHub',
      willCreate: 'Se creará',
      privateRepo: 'privado',
      publicRepo: 'público',
      branchLabel: 'rama',
      button: 'Crear repositorio y publicar',
      busy: 'Publicando…',
      stages: {
        checking: 'Preparando archivos e imágenes…',
        creating: 'Creando el repositorio en GitHub…',
        uploading: 'Subiendo imágenes ({done}/{total})…',
        committing: 'Guardando el sitio en un único commit…',
      },
      successTitle: 'Repositorio publicado',
      successBody: 'Tu web está en GitHub con un único commit.',
      openRepo: 'Abrir en GitHub',
      nextStepTitle: 'Siguiente paso: desplegar',
      nextStep: {
        'github-pages': 'Activa GitHub Pages en los ajustes del repositorio (fuente: GitHub Actions). El primer despliegue falla hasta que lo actives (GitHub te avisará por email): después, en la pestaña Actions, vuelve a ejecutar el flujo «Desplegar en GitHub Pages».',
        vercel: 'Vercel abre el repositorio ya seleccionado: revisa y pulsa «Deploy».',
        netlify: 'En Netlify elige GitHub y busca el repositorio en la lista.',
        cloudflare: 'En Cloudflare elige «Continue with GitHub» y selecciona el repositorio.',
        'node-server': 'En Render crea un «Web Service» y elige el repositorio. Las variables de entorno están en el README.',
      },
      importButton: {
        'github-pages': 'Abrir ajustes de Pages',
        vercel: 'Importar en Vercel',
        netlify: 'Importar en Netlify',
        cloudflare: 'Importar en Cloudflare',
        'node-server': 'Crear servicio en Render',
      },
      accessNote: 'Si el repositorio no aparece, la app de la plataforma en GitHub solo tiene acceso a algunos repositorios: añádelo desde',
      accessLink: 'las aplicaciones instaladas en GitHub',
      preferredHint: 'Tu plataforma preferida es {platform}.',
      usePreferred: 'Usarla',
      pagesPrivateWarning: 'Con una cuenta gratuita de GitHub, GitHub Pages solo funciona con repositorios públicos. Elige «Público» o otra plataforma.',
      errors: {
        'image-too-large': 'La imagen «{detail}» pesa más de 3 MB: redúcela o descarga el ZIP.',
        'repo-exists': 'Ya tienes un repositorio con ese nombre. Cambia el nombre en el formulario (KADRE nunca sobrescribe un repositorio existente).',
        'invalid-repo': 'Ese nombre de repositorio no es válido para GitHub.',
        'invalid-branch': 'Ese nombre de rama no es válido.',
        'app-not-installed': 'La app de KADRE no está instalada en tu cuenta de GitHub o no puede crear repositorios.',
        'github-reconnect': 'La conexión con GitHub ha caducado. Vuelve a conectar y repite la publicación.',
        unauthenticated: 'Tu sesión ha terminado. Vuelve a entrar con GitHub.',
        network: 'No hay conexión. Comprueba la red y vuelve a intentarlo.',
        unknown: 'GitHub no ha completado la publicación. Si el repositorio se creó vacío, bórralo en GitHub o cambia el nombre y vuelve a intentarlo.',
      },
      openConnections: 'Abrir Conexiones',
      reconnect: 'Volver a conectar',
      commitMessage: 'Sitio inicial generado con KADRE',
      repoDescription: 'Sitio web generado con KADRE',
    },
    connections: {
      title: 'Conexiones',
      intro:
        'Desde aquí KADRE se conecta con tu cuenta de GitHub para crear el repositorio de tu web. Las plataformas de despliegue no necesitan claves: las enlazas tú desde su panel cuando publiques.',
      back: 'Volver a KADRE',
      loading: 'Cargando conexiones…',
      loadError: 'No se han podido cargar las conexiones.',
      retry: 'Reintentar',
      github: {
        heading: 'GitHub',
        connectedAs: 'Conectado como',
        expired: 'La conexión con GitHub ha caducado o se ha revocado. Vuelve a conectar para que KADRE pueda crear repositorios.',
        reconnect: 'Volver a conectar',
        noInstallation:
          'La app de KADRE todavía no está instalada en tu cuenta de GitHub: sin ella KADRE no puede crear repositorios.',
        install: 'Instalar la app de KADRE en GitHub',
        installMissingSlug: 'Pide al profesor el enlace para instalar la app de KADRE.',
        accessAll: 'Acceso a todos los repositorios de {account}',
        accessSelected: 'Acceso a {n} repositorios elegidos de {account}',
        manage: 'Gestionar en GitHub',
        newReposNote: 'Los repositorios que crea KADRE se añaden solos a este acceso.',
        disconnect: 'Desconectar GitHub',
        disconnectTitle: '¿Desconectar GitHub?',
        disconnectBody:
          'KADRE dejará de poder usar tu cuenta de GitHub y se cerrará la sesión. Tus repositorios no se tocan. Para volver, entra de nuevo con GitHub.',
        disconnectConfirm: 'Desconectar',
        cancel: 'Cancelar',
        disconnectError: 'GitHub no ha confirmado la desconexión. Vuelve a intentarlo.',
      },
      platforms: {
        heading: 'Plataformas de despliegue',
        intro:
          'Elige dónde sueles publicar. KADRE no guarda claves de estas plataformas: solo recuerda tu preferida.',
        preferred: 'Plataforma preferida',
        saved: 'Preferencia guardada.',
        saveError: 'No se ha podido guardar la preferencia.',
        clear: 'Sin preferencia',
        signup: 'Crear cuenta gratuita',
        pagesNote: 'Usa tu cuenta de GitHub: se activa en Settings → Pages del repositorio.',
        accessNote:
          'Si al importar un repositorio nuevo no aparece en la lista, la app de esta plataforma en GitHub solo tiene acceso a algunos repositorios: añádelo desde GitHub.',
        accessLink: 'Aplicaciones instaladas en GitHub',
      },
      privacy: {
        heading: 'Privacidad: qué guarda KADRE de ti',
        intro: 'Solo si entras con GitHub. Quien usa KADRE sin iniciar sesión no deja ningún dato en el servidor.',
        items: [
          'Tu usuario de GitHub, tu nombre público y la URL de tu avatar.',
          'El token de acceso a GitHub, cifrado, para crear tus repositorios; se renueva solo y lo borras al desconectar.',
          'Una sesión (solo se guarda su huella) que caduca a los 30 días.',
          'La plataforma de despliegue preferida y un registro de los repositorios que KADRE ha creado por ti (cuenta, nombre y fecha).',
        ],
        notStored: 'No guarda tu correo, tus borradores (se quedan en este navegador) ni claves de ninguna plataforma de despliegue.',
        remove: 'Con «Desconectar GitHub» se revoca el acceso, se borran el token y las sesiones. Para que se borren también el resto de datos, pídeselo al profesor.',
      },
    },
    welcome: {
      kicker: 'Sistema guiado de arquitectura y generación web',
      headline: 'Diseña tu página web paso a paso y expórtala lista para GitHub',
      subtitle:
        'KADRE analiza tus requisitos técnicos para recomendar el stack adecuado, propone plantillas y estilos personalizables, simplifica la carga de contenidos y genera el repositorio completo con instrucciones exactas de despliegue.',
      startCta: 'Comenzar diseño guiado',
      manualCta: 'Manual de uso',
      resumePrefix: 'Reanudar',
      previousDraft: 'Borrador anterior',
      metaSteps: '5 pasos guiados',
      metaPreview: 'Vista previa en tiempo real',
      metaOwnership: 'Código fuente propio sin ataduras',
      heroImgAlt: 'Consola industrial de diseño web y planos arquitectónicos digitales',
      heroOverlayKicker: 'Arquitectura + Diseño + Repositorio',
      heroOverlayTitle: 'Del diagnóstico inicial al primer despliegue en producción',
      processHeading: 'Flujo estructurado en cuatro etapas',
      processSubheading:
        'Cada decisión se refleja inmediatamente en la vista previa y en el código final.',
      stages: [
        {
          index: '01',
          title: 'Diagnóstico técnico',
          description:
            'Responde cinco preguntas clave sobre tu objetivo, servidor, datos y renderizado para identificar la arquitectura óptima.',
        },
        {
          index: '02',
          title: 'Plantillas adaptadas',
          description:
            'Explora estructuras propuestas según tu diagnóstico y activa, oculta o reordena cada bloque de la página.',
        },
        {
          index: '03',
          title: 'Estilo y contenidos',
          description:
            'Selecciona el sistema tipográfico, patrón de colores y carga textos, imágenes o archivos JSON con vista previa en vivo.',
        },
        {
          index: '04',
          title: 'Exportación a GitHub',
          description:
            'Genera el código completo listo para compilar, descarga el paquete del repositorio y sigue la guía paso a paso de despliegue.',
        },
      ],
      stacksHeading: 'Selección automática del stack técnico',
      stacksSubheading:
        'No necesitas decidir a ciegas entre un sitio estático o un servidor completo. El cuestionario técnico evalúa si requieres lógica backend, base de datos o renderizado estático y genera la estructura exacta.',
      supportedArchitectures: [
        {
          name: 'Estática Ultrarrápida (SSG)',
          stack: 'React + Vite + Tailwind',
          detail: 'Cero mantenimiento de servidor y publicación gratuita directa en GitHub Pages.',
        },
        {
          name: 'Aplicación Dinámica (SPA)',
          stack: 'React + TypeScript + JSON',
          detail: 'Navegación instantánea y catálogos interactivos preparados para CMS externo.',
        },
        {
          name: 'Frontend + API Ligera',
          stack: 'React + Express + Rutas API',
          detail: 'Incluye servidor Node.js para procesar formularios, envíos y webhooks seguros.',
        },
        {
          name: 'Full-Stack con Base de Datos',
          stack: 'React + Express + Esquema SQL',
          detail: 'Servidor Node.js con PostgreSQL: guarda los mensajes de contacto y expone un endpoint de ejemplo.',
        },
      ],
      githubCardTitle: 'Entrega lista para GitHub',
      githubCardBody:
        'Al finalizar obtienes el código completo empaquetado con tus imágenes locales, flujo automático de GitHub Actions y un asistente interactivo que genera los comandos Git exactos para tu usuario y repositorio.',
      githubBullets: [
        'Paquete ZIP con código fuente, estilos y recursos multimedia',
        'Script automatizado exportar-github.sh preconfigurado',
        'Guía paso a paso para GitHub Pages, Vercel, Netlify o Cloudflare',
      ],
      githubCardCta: 'Iniciar asistente ahora',
    },
    discovery: {
      stepTag: 'Paso 1 de 5 · Diagnóstico de arquitectura',
      title: 'Definamos el mejor stack técnico para tu proyecto',
      questionCounter: (c, t) => `Pregunta ${c} de ${t}`,
      questionTabs: [
        { id: 0, short: '01. Objetivo', title: '¿Qué tipo de página o solución deseas construir?' },
        { id: 1, short: '02. Servidor', title: '¿Necesitas lógica de servidor o solo frontend?' },
        { id: 2, short: '03. Datos', title: '¿Cómo quieres gestionar y almacenar los datos?' },
        { id: 3, short: '04. Renderizado', title: '¿Qué modelo de carga y rendimiento prefieres?' },
        { id: 4, short: '05. Integraciones', title: '¿Qué capacidades adicionales deseas incluir?' },
      ],
      multiSelectHint: 'Selecciona todas las integraciones que necesites (opcional).',
      liveRecalcHint: 'El panel derecho recalcula tu arquitectura recomendada en tiempo real.',
      prevBtn: 'Anterior',
      nextQuestionBtn: 'Siguiente pregunta',
      confirmStackBtn: 'Confirmar stack y elegir plantilla',
      autoRecommended: 'Stack recomendado automáticamente',
      manualSelected: 'Stack seleccionado manualmente',
      complexityLabel: 'Complejidad',
      layerFrontend: 'Frontend',
      layerBackend: 'Backend / API',
      layerDatabase: 'Persistencia',
      layerDeploy: 'Despliegue ideal',
      rationaleHeading: 'Por qué encaja con tus respuestas',
      hideAlternatives: 'Ocultar otros stacks disponibles',
      showAlternatives: '¿Prefieres elegir otro stack manualmente?',
      optimalTag: 'Óptimo',
      plannedBadge: 'Próximamente',
      incompatibleBadge: 'No disponible',
      continueTemplatesBtn: 'Continuar a plantillas',
    },
    template: {
      stepTag: 'Paso 2 de 5 · Plantillas personalizables',
      title: 'Propuestas de estructura basadas en tu diagnóstico',
      activeStackLabel: 'Stack activo',
      selectBaseHeading: 'Selecciona una plantilla base',
      availableCount: (c) => `${c} plantillas disponibles · Ordenadas por compatibilidad`,
      recommendedTag: 'Recomendada',
      blocksHeading: (name) => `Estructura de bloques de «${name}»`,
      blocksSubheading:
        'Activa, desactiva o reordena las secciones que aparecerán en la página generada.',
      activeSectionsCount: (e, t) => `${e} de ${t} secciones activas`,
      requiredTag: 'Obligatoria',
      moveUpAria: (label) => `Subir ${label}`,
      moveDownAria: (label) => `Bajar ${label}`,
      activeStatus: 'Activa',
      hiddenStatus: 'Oculta',
      backBtn: 'Volver a arquitectura',
      nextBtn: 'Personalizar estilo y colores',
    },
    style: {
      stepTag: 'Paso 3 de 5 · Dirección visual y paleta',
      title: 'Elige el estilo gráfico y patrón de colores',
      graphicHeading: 'Estilo gráfico y tipografía',
      radiusLabel: 'Radio',
      colorsHeading: 'Patrones de colores',
      darkAndLightNote: 'Oscuros y claros',
      modeDark: 'Oscuro',
      modeLight: 'Claro',
      customAccentLabel: 'Ajuste fino de color de acento',
      restoreOriginal: 'Restaurar original',
      accentAria: (hex) => `Color de acento ${hex}`,
      backBtn: 'Volver a plantillas',
      nextBtn: 'Cargar contenidos de la página',
    },
    content: {
      stepTag: 'Paso 4 de 5 · Gestor de contenidos',
      title: 'Carga textos, imágenes y datos de tu sitio',
      syncNote:
        'Todos los cambios se sincronizan al instante con la vista previa y el archivo JSON exportado.',
      tabs: {
        identity: 'Portada',
        sections: 'Bloques',
        media: 'Imágenes',
        import: 'JSON / Presets',
      },
      brandName: 'Nombre de la marca o proyecto',
      tagline: 'Lema o descriptor breve',
      heroEyebrow: 'Antetítulo de portada',
      heroHeadline: 'Titular principal (H1)',
      heroSubheadline: 'Descripción de portada',
      ctaPrimary: 'Botón principal',
      ctaSecondary: 'Botón secundario',
      contactEmail: 'Correo de contacto',
      contactLocation: 'Ubicación / Zona horaria',
      featuresTitle: (c) => `Capacidades / Pilares (${c})`,
      addBtn: 'Añadir',
      pillarLabel: (i) => `Pilar 0${i}`,
      deletePillarAria: 'Eliminar pilar',
      titlePlaceholder: 'Título',
      descPlaceholder: 'Descripción',
      newFeatureTitle: 'Nueva capacidad',
      newFeatureDesc: 'Describe el beneficio concreto para el usuario.',
      newFeatureMetric: 'Estándar',
      catalogTitle: (c) => `Catálogo / Casos destacados (${c})`,
      addItemBtn: 'Añadir elemento',
      newItemTitle: 'Nueva referencia',
      newItemCategory: 'Categoría',
      newItemTag: 'Nuevo',
      newItemDesc: 'Resumen técnico o comercial del elemento.',
      namePlaceholder: 'Nombre',
      pricePlaceholder: 'Precio o año',
      deleteItemAria: 'Eliminar elemento',
      faqsTitle: (c) => `Preguntas frecuentes (${c})`,
      addFaqBtn: 'Añadir pregunta',
      newFaqQuestion: '¿Nueva pregunta frecuente?',
      newFaqAnswer: 'Respuesta clara y directa para tus visitantes.',
      deleteFaqAria: 'Eliminar pregunta',
      logoHeading: 'Logotipo de la marca (opcional)',
      uploadLogoBtn: 'Subir logotipo',
      removeLogoBtn: 'Quitar logotipo',
      logoHint: 'PNG, SVG o WebP',
      heroImageHeading: 'Imagen principal de portada',
      heroImageDesc:
        'Sube tu propia fotografía (se incluirá automáticamente en public/assets/ al exportar) o elige una imagen del estudio.',
      uploadHeroBtn: 'Cargar imagen desde tu equipo',
      jsonHeading: 'Carga masiva mediante JSON',
      jsonDesc:
        'Descarga la estructura actual de contenidos, edítala en cualquier editor o pásala a tu equipo de redacción, y vuelve a subir el archivo JSON aquí.',
      downloadJsonBtn: 'Descargar siteContent.json',
      importJsonBtn: 'Importar JSON',
      jsonLoadedOk: (f) => `Contenidos cargados correctamente desde ${f}.`,
      jsonLoadedError:
        'El archivo JSON no tiene la estructura esperada. Descarga primero la plantilla de ejemplo.',
      presetsUpdatedOk: 'Textos e imágenes de ejemplo actualizados al sector elegido.',
      sectorPresetsHeading: 'Cargar textos de ejemplo por sector',
      sectorLabels: {
        landing: 'Hardware / Producto',
        saas: 'Plataforma SaaS',
        ecommerce: 'Catálogo / Taller',
        portfolio: 'Estudio Arquitectura',
        corporate: 'Industrial B2B',
        editorial: 'Editorial Técnico',
      },
      backBtn: 'Volver a estilo',
      nextBtn: 'Generar código y exportar a GitHub',
    },
    preview: {
      liveLabel: 'Vista previa en vivo',
      desktop: 'Escritorio',
      tablet: 'Tablet',
      mobile: 'Móvil',
    },
    exportStep: {
      stepTag: 'Paso 5 de 5 · Exportación y despliegue en GitHub',
      title: 'Código generado y guía paso a paso de publicación',
      filesReady: (c, s) => `${c} archivos listos · ${s}`,
      repoParamsHeading: 'Parámetros del repositorio GitHub',
      customizesCommands: 'Personaliza comandos',
      ghUserLabel: 'Usuario u organización GitHub',
      ghUserPlaceholder: 'tu-usuario',
      ghRepoLabel: 'Nombre del repositorio',
      ghRepoPlaceholder: 'mi-web',
      visibilityLabel: 'Visibilidad',
      visibilityPublic: 'Público',
      visibilityPrivate: 'Privado',
      branchLabel: 'Rama principal',
      deployPlatformLabel: 'Plataforma de despliegue destino',
      platforms: {
        'github-pages': { label: 'GitHub Pages', note: 'Gratuito vía GitHub Actions' },
        vercel: { label: 'Vercel', note: 'Despliegue instantáneo con vista previa' },
        netlify: { label: 'Netlify', note: 'CDN global y formularios integrados' },
        cloudflare: { label: 'Cloudflare', note: 'Pages (estático) o Workers (con servidor)' },
        'node-server': { label: 'Servidor Node', note: 'Render, Railway u otro hosting Node' },
      },
      packagingBtn: 'Empaquetando proyecto...',
      downloadZipBtn: (repo) => `Descargar paquete ZIP (${repo})`,
      downloadScriptBtn: (filename) => `Descargar script ${filename}`,
      guideHeading: 'Instrucciones paso a paso para GitHub y despliegue',
      guideSubheading:
        'Marca cada paso conforme lo completes. Los comandos ya incluyen tus datos.',
      gitStandard: 'Git estándar',
      githubCli: 'GitHub CLI (gh)',
      step1Title: 'Crear el repositorio vacío en GitHub',
      openGithub: 'Abrir GitHub',
      step1BodyPrefix: 'Crea un nuevo repositorio llamado',
      step1BodyMiddle: 'con visibilidad',
      step1BodySuffix:
        'No marques las casillas de README ni .gitignore (ya vienen incluidos en el paquete).',
      step2Title: 'Descomprimir el paquete y probar en local (opcional)',
      step2BodyPrefix: 'Extrae el ZIP en una carpeta llamada',
      step2BodySuffix: 'y abre una terminal dentro de ella:',
      step3Title: 'Exportar y subir el código a GitHub',
      step3BodyGit: (script) =>
        `Ejecuta estos comandos (o simplemente ejecuta ./${script} en macOS/Linux):`,
      step3BodyGh:
        'Crea el repositorio y sube todos los archivos en un solo paso usando GitHub CLI:',
      step4Title: (plat) => `Activar el despliegue automático en ${plat}`,
      step4Pages1: '1. En tu repositorio de GitHub entra a Settings → Pages.',
      step4Pages2: '2. En el apartado Source, selecciona GitHub Actions.',
      step4Pages3Prefix: '3. El flujo',
      step4Pages3Middle: 'publicará tu web automáticamente en',
      step4Other1Prefix: '1. Inicia sesión en',
      step4Other1Suffix: 'y selecciona Import Git Repository.',
      step4Other2Prefix: '2. Selecciona',
      step4Other2Branch: 'rama',
      step4Other3Build: '3. Comando de compilación:',
      step4Other3Out: 'Carpeta de salida:',
      step4Other3Db: ' Añade también la variable DATABASE_URL en la configuración de entorno.',
      step4Node1: '1. En tu hosting Node (Render, Railway…) crea un servicio web conectado al repositorio',
      step4AstroAuto: '3. Astro se detecta automáticamente: el adaptador publica la página y el endpoint /api/contact.',
      step4WorkersBuild: '3. Se publica como Worker. Comando de compilación:',
      step4WorkersDeploy: 'comando de despliegue:',
      step4Node2Build: '2. Comando de compilación:',
      step4Node2Start: '· Comando de arranque:',
      copy: 'Copiar',
      copied: 'Copiado',
      copyFile: 'Copiar archivo',
      fileCopied: 'Archivo copiado',
      explorerHeading: 'Explorador de código generado',
      linesCount: (n) => `${n} líneas`,
      backBtn: 'Volver a contenidos',
    },
    footer: {
      left: 'KADRE · Generador guiado de arquitectura web y exportación a GitHub',
      rightWelcome: '@2026 Raffaele Bini',
      rightActive: () => '@2026 Raffaele Bini',
    },
  },

  it: {
    metaTitle: 'KADRE — Progettazione ed Esportazione Web Automatizzata',
    topBar: {
      navProcess: 'Processo guidato',
      navArchitectures: 'Architetture',
      navGithub: 'Esportazione GitHub',
      steps: {
        discovery: '01. Architettura',
        template: '02. Modello',
        style: '03. Stile',
        content: '04. Contenuti',
        export: '05. GitHub',
      },
      toLightMode: 'Passa alla modalità chiara',
      toDarkMode: 'Passa alla modalità scura',
      lightLabel: 'Modalità chiara',
      darkLabel: 'Modalità scura',
      createWeb: 'Crea sito',
      reset: 'Reimposta',
      resetTitle: 'Reimposta la configurazione del progetto',
      languageLabel: 'Seleziona lingua',
    },
    account: {
      login: 'Accedi con GitHub',
      loginShort: 'Accedi',
      menuLabel: 'Menu dell’account',
      signedInAs: 'Accesso come',
      admin: 'Amministratore',
      invites: 'Inviti',
      logout: 'Esci',
      notice: {
        ok: 'Accesso con GitHub effettuato.',
        notInvited:
          'L’account GitHub «{login}» non è nella lista degli inviti. Chiedi al docente di aggiungerti; nel frattempo puoi usare KADRE e scaricare lo ZIP senza accedere.',
        cancelled: 'Hai annullato l’accesso a GitHub.',
        error: 'Non è stato possibile accedere. Riprova tra un momento.',
        unavailable: 'L’accesso non è ancora disponibile.',
        dismiss: 'Chiudi avviso',
      },
      invitesDialog: {
        title: 'Inviti',
        intro:
          'Solo gli account GitHub di questa lista possono accedere e pubblicare su GitHub. Senza accesso, KADRE continua a funzionare per tutti.',
        loginLabel: 'Utente GitHub',
        loginPlaceholder: 'es. ana-rossi',
        noteLabel: 'Nota (facoltativa)',
        notePlaceholder: 'es. Corso di dicembre',
        add: 'Invita',
        remove: 'Rimuovi',
        removeLabel: 'Rimuovi l’invito di {login}',
        empty: 'Ancora nessun invito.',
        loggedIn: 'Ha già effettuato l’accesso',
        notYet: 'Non ha ancora effettuato l’accesso',
        close: 'Chiudi',
        invalidLogin: 'Non è un utente GitHub valido.',
        genericError: 'Qualcosa non ha funzionato. Riprova.',
        added: '«{login}» invitato.',
        removed: 'Invito di «{login}» rimosso; sessioni chiuse: {n}.',
      },
      connections: 'Collegamenti',
    },
    publish: {
      heading: 'Pubblica su GitHub',
      loginPrompt: 'Accedi con GitHub e KADRE creerà il repository nel tuo account con un clic, senza usare il terminale.',
      login: 'Accedi con GitHub',
      willCreate: 'Verrà creato',
      privateRepo: 'privato',
      publicRepo: 'pubblico',
      branchLabel: 'branch',
      button: 'Crea il repository e pubblica',
      busy: 'Pubblicazione in corso…',
      stages: {
        checking: 'Preparazione di file e immagini…',
        creating: 'Creazione del repository su GitHub…',
        uploading: 'Caricamento delle immagini ({done}/{total})…',
        committing: 'Salvataggio del sito in un unico commit…',
      },
      successTitle: 'Repository pubblicato',
      successBody: 'Il tuo sito è su GitHub con un unico commit.',
      openRepo: 'Apri su GitHub',
      nextStepTitle: 'Passo successivo: il deploy',
      nextStep: {
        'github-pages': 'Attiva GitHub Pages nelle impostazioni del repository (sorgente: GitHub Actions). Il primo deploy fallisce finché non lo attivi (GitHub ti avvisa per email): poi, nella scheda Actions, rilancia il workflow «Desplegar en GitHub Pages».',
        vercel: 'Vercel apre il repository già selezionato: controlla e premi «Deploy».',
        netlify: 'Su Netlify scegli GitHub e cerca il repository nell’elenco.',
        cloudflare: 'Su Cloudflare scegli «Continue with GitHub» e seleziona il repository.',
        'node-server': 'Su Render crea un «Web Service» e scegli il repository. Le variabili d’ambiente sono nel README.',
      },
      importButton: {
        'github-pages': 'Apri le impostazioni di Pages',
        vercel: 'Importa su Vercel',
        netlify: 'Importa su Netlify',
        cloudflare: 'Importa su Cloudflare',
        'node-server': 'Crea il servizio su Render',
      },
      accessNote: 'Se il repository non compare, l’app della piattaforma su GitHub ha accesso solo ad alcuni repository: aggiungilo da',
      accessLink: 'le applicazioni installate su GitHub',
      preferredHint: 'La tua piattaforma preferita è {platform}.',
      usePreferred: 'Usala',
      pagesPrivateWarning: 'Con un account GitHub gratuito, GitHub Pages funziona solo con repository pubblici. Scegli «Pubblico» o un’altra piattaforma.',
      errors: {
        'image-too-large': 'L’immagine «{detail}» supera i 3 MB: riducila o scarica lo ZIP.',
        'repo-exists': 'Hai già un repository con questo nome. Cambia il nome nel modulo (KADRE non sovrascrive mai un repository esistente).',
        'invalid-repo': 'Questo nome di repository non è valido per GitHub.',
        'invalid-branch': 'Questo nome di branch non è valido.',
        'app-not-installed': 'L’app di KADRE non è installata sul tuo account GitHub o non può creare repository.',
        'github-reconnect': 'Il collegamento con GitHub è scaduto. Ricollegati e ripeti la pubblicazione.',
        unauthenticated: 'La sessione è terminata. Accedi di nuovo con GitHub.',
        network: 'Nessuna connessione. Controlla la rete e riprova.',
        unknown: 'GitHub non ha completato la pubblicazione. Se il repository è stato creato vuoto, cancellalo su GitHub o cambia nome e riprova.',
      },
      openConnections: 'Apri Collegamenti',
      reconnect: 'Ricollega',
      commitMessage: 'Sito iniziale generato con KADRE',
      repoDescription: 'Sito web generato con KADRE',
    },
    connections: {
      title: 'Collegamenti',
      intro:
        'Da qui KADRE si collega al tuo account GitHub per creare il repository del tuo sito. Le piattaforme di deploy non hanno bisogno di chiavi: le colleghi tu dal loro pannello quando pubblichi.',
      back: 'Torna a KADRE',
      loading: 'Caricamento dei collegamenti…',
      loadError: 'Non è stato possibile caricare i collegamenti.',
      retry: 'Riprova',
      github: {
        heading: 'GitHub',
        connectedAs: 'Collegato come',
        expired: 'Il collegamento con GitHub è scaduto o è stato revocato. Ricollegati perché KADRE possa creare repository.',
        reconnect: 'Ricollega',
        noInstallation:
          'L’app di KADRE non è ancora installata sul tuo account GitHub: senza di essa KADRE non può creare repository.',
        install: 'Installa l’app di KADRE su GitHub',
        installMissingSlug: 'Chiedi al docente il link per installare l’app di KADRE.',
        accessAll: 'Accesso a tutti i repository di {account}',
        accessSelected: 'Accesso a {n} repository scelti di {account}',
        manage: 'Gestisci su GitHub',
        newReposNote: 'I repository creati da KADRE si aggiungono da soli a questo accesso.',
        disconnect: 'Scollega GitHub',
        disconnectTitle: 'Scollegare GitHub?',
        disconnectBody:
          'KADRE non potrà più usare il tuo account GitHub e la sessione verrà chiusa. I tuoi repository non vengono toccati. Per tornare, accedi di nuovo con GitHub.',
        disconnectConfirm: 'Scollega',
        cancel: 'Annulla',
        disconnectError: 'GitHub non ha confermato lo scollegamento. Riprova.',
      },
      platforms: {
        heading: 'Piattaforme di deploy',
        intro:
          'Scegli dove pubblichi di solito. KADRE non salva chiavi di queste piattaforme: ricorda solo la tua preferita.',
        preferred: 'Piattaforma preferita',
        saved: 'Preferenza salvata.',
        saveError: 'Non è stato possibile salvare la preferenza.',
        clear: 'Nessuna preferenza',
        signup: 'Crea un account gratuito',
        pagesNote: 'Usa il tuo account GitHub: si attiva in Settings → Pages del repository.',
        accessNote:
          'Se importando un repository nuovo non lo trovi nell’elenco, l’app di questa piattaforma su GitHub ha accesso solo ad alcuni repository: aggiungilo da GitHub.',
        accessLink: 'Applicazioni installate su GitHub',
      },
      privacy: {
        heading: 'Privacy: cosa salva KADRE di te',
        intro: 'Solo se accedi con GitHub. Chi usa KADRE senza accedere non lascia alcun dato sul server.',
        items: [
          'Il tuo username GitHub, il nome pubblico e l’URL dell’avatar.',
          'Il token di accesso a GitHub, cifrato, per creare i tuoi repository; si rinnova da solo e lo cancelli scollegando.',
          'Una sessione (si salva solo la sua impronta) che scade dopo 30 giorni.',
          'La piattaforma di deploy preferita e un registro dei repository creati da KADRE per te (account, nome e data).',
        ],
        notStored: 'Non salva la tua email, le tue bozze (restano in questo browser) né chiavi di alcuna piattaforma di deploy.',
        remove: 'Con «Scollega GitHub» si revoca l’accesso e si cancellano token e sessioni. Per cancellare anche gli altri dati, chiedilo al docente.',
      },
    },
    welcome: {
      kicker: 'Sistema guidato di architettura e generazione web',
      headline: 'Progetta il tuo sito web passo dopo passo ed esportalo pronto per GitHub',
      subtitle:
        'KADRE analizza i tuoi requisiti tecnici per consigliare lo stack ideale, propone modelli e stili personalizzabili, semplifica il caricamento dei contenuti e genera il repository completo con istruzioni precise di pubblicazione.',
      startCta: 'Inizia progettazione guidata',
      manualCta: 'Manuale d’uso',
      resumePrefix: 'Riprendi',
      previousDraft: 'Bozza precedente',
      metaSteps: '5 passaggi guidati',
      metaPreview: 'Anteprima in tempo reale',
      metaOwnership: 'Codice sorgente tuo senza vincoli',
      heroImgAlt: 'Console industriale di progettazione web e disegni architettonici digitali',
      heroOverlayKicker: 'Architettura + Design + Repository',
      heroOverlayTitle: 'Dalla diagnosi iniziale al primo deploy in produzione',
      processHeading: 'Flusso strutturato in quattro fasi',
      processSubheading:
        'Ogni scelta si riflette istantaneamente nell’anteprima dal vivo e nel codice finale.',
      stages: [
        {
          index: '01',
          title: 'Diagnosi tecnica',
          description:
            'Rispondi a cinque domande chiave su obiettivo, server, dati e rendering per individuare l’architettura ottimale.',
        },
        {
          index: '02',
          title: 'Modelli adattati',
          description:
            'Esplora le strutture proposte in base alla tua diagnosi e attiva, nascondi o riordina ogni sezione della pagina.',
        },
        {
          index: '03',
          title: 'Stile e contenuti',
          description:
            'Scegli tipografia e palette cromatica, quindi carica testi, immagini o file JSON con anteprima in tempo reale.',
        },
        {
          index: '04',
          title: 'Esportazione su GitHub',
          description:
            'Genera il codice pronto alla compilazione, scarica il pacchetto del repository e segui la guida passo dopo passo.',
        },
      ],
      stacksHeading: 'Selezione automatica dello stack tecnico',
      stacksSubheading:
        'Non serve scegliere alla cieca tra un sito statico e un server completo. Il questionario tecnico valuta backend, database e rendering statico per generare la struttura esatta.',
      supportedArchitectures: [
        {
          name: 'Statica Ultraveloce (SSG)',
          stack: 'React + Vite + Tailwind',
          detail: 'Zero manutenzione server e pubblicazione gratuita diretta su GitHub Pages.',
        },
        {
          name: 'Applicazione Dinamica (SPA)',
          stack: 'React + TypeScript + JSON',
          detail: 'Navigazione istantanea e cataloghi interattivi pronti per CMS esterno.',
        },
        {
          name: 'Frontend + API Leggera',
          stack: 'React + Express + Rotte API',
          detail: 'Include server Node.js per gestire moduli, invii e webhook in sicurezza.',
        },
        {
          name: 'Full-Stack con Database',
          stack: 'React + Express + Schema SQL',
          detail: 'Server Node.js con PostgreSQL: salva i messaggi di contatto ed espone un endpoint d’esempio.',
        },
      ],
      githubCardTitle: 'Consegna pronta per GitHub',
      githubCardBody:
        'Al termine ottieni il codice completo impacchettato con le tue immagini locali, il flusso automatico GitHub Actions e una guida interattiva che prepara i comandi Git esatti per il tuo account.',
      githubBullets: [
        'Pacchetto ZIP con codice sorgente, stili e risorse multimediali',
        'Script automatizzato esporta-github.sh già preconfigurato',
        'Guida passo dopo passo per GitHub Pages, Vercel, Netlify o Cloudflare',
      ],
      githubCardCta: 'Avvia l’assistente ora',
    },
    discovery: {
      stepTag: 'Passo 1 di 5 · Diagnosi di architettura',
      title: 'Definiamo lo stack tecnico migliore per il tuo progetto',
      questionCounter: (c, t) => `Domanda ${c} di ${t}`,
      questionTabs: [
        { id: 0, short: '01. Obiettivo', title: 'Che tipo di pagina o soluzione vuoi realizzare?' },
        { id: 1, short: '02. Server', title: 'Ti serve logica lato server o solo frontend?' },
        { id: 2, short: '03. Dati', title: 'Come preferisci gestire e archiviare i dati?' },
        { id: 3, short: '04. Rendering', title: 'Quale modello di caricamento e prestazioni preferisci?' },
        { id: 4, short: '05. Integrazioni', title: 'Quali funzionalità aggiuntive vuoi includere?' },
      ],
      multiSelectHint: 'Seleziona tutte le integrazioni di cui hai bisogno (opzionale).',
      liveRecalcHint: 'Il pannello a destra ricalcola l’architettura consigliata in tempo reale.',
      prevBtn: 'Indietro',
      nextQuestionBtn: 'Domanda successiva',
      confirmStackBtn: 'Conferma stack e scegli modello',
      autoRecommended: 'Stack consigliato automaticamente',
      manualSelected: 'Stack selezionato manualmente',
      complexityLabel: 'Complessità',
      layerFrontend: 'Frontend',
      layerBackend: 'Backend / API',
      layerDatabase: 'Persistenza',
      layerDeploy: 'Deploy ideale',
      rationaleHeading: 'Perché si adatta alle tue risposte',
      hideAlternatives: 'Nascondi altri stack disponibili',
      showAlternatives: 'Preferisci scegliere un altro stack manualmente?',
      optimalTag: 'Ottimale',
      plannedBadge: 'In arrivo',
      incompatibleBadge: 'Non disponibile',
      continueTemplatesBtn: 'Continua ai modelli',
    },
    template: {
      stepTag: 'Passo 2 di 5 · Modelli personalizzabili',
      title: 'Proposte di struttura basate sulla tua diagnosi',
      activeStackLabel: 'Stack attivo',
      selectBaseHeading: 'Seleziona un modello di partenza',
      availableCount: (c) => `${c} modelli disponibili · Ordinati per compatibilità`,
      recommendedTag: 'Consigliato',
      blocksHeading: (name) => `Struttura delle sezioni di «${name}»`,
      blocksSubheading:
        'Attiva, nascondi o riordina le sezioni che appariranno nella pagina generata.',
      activeSectionsCount: (e, t) => `${e} di ${t} sezioni attive`,
      requiredTag: 'Obbligatoria',
      moveUpAria: (label) => `Sposta su ${label}`,
      moveDownAria: (label) => `Sposta giù ${label}`,
      activeStatus: 'Attiva',
      hiddenStatus: 'Nascosta',
      backBtn: 'Torna all’architettura',
      nextBtn: 'Personalizza stile e colori',
    },
    style: {
      stepTag: 'Passo 3 di 5 · Direzione visiva e palette',
      title: 'Scegli stile grafico e schema colori',
      graphicHeading: 'Stile grafico e tipografia',
      radiusLabel: 'Raggio',
      colorsHeading: 'Schemi di colore',
      darkAndLightNote: 'Scuri e chiari',
      modeDark: 'Scuro',
      modeLight: 'Chiaro',
      customAccentLabel: 'Regolazione fine del colore di accento',
      restoreOriginal: 'Ripristina originale',
      accentAria: (hex) => `Colore di accento ${hex}`,
      backBtn: 'Torna ai modelli',
      nextBtn: 'Carica i contenuti della pagina',
    },
    content: {
      stepTag: 'Passo 4 di 5 · Gestione contenuti',
      title: 'Carica testi, immagini e dati del tuo sito',
      syncNote:
        'Tutte le modifiche si aggiornano all’istante nell’anteprima e nel file JSON esportato.',
      tabs: {
        identity: 'Copertina',
        sections: 'Sezioni',
        media: 'Immagini',
        import: 'JSON / Preset',
      },
      brandName: 'Nome del brand o progetto',
      tagline: 'Slogan o breve descrizione',
      heroEyebrow: 'Occhiello di copertina',
      heroHeadline: 'Titolo principale (H1)',
      heroSubheadline: 'Descrizione di copertina',
      ctaPrimary: 'Pulsante principale',
      ctaSecondary: 'Pulsante secondario',
      contactEmail: 'Email di contatto',
      contactLocation: 'Sede / Fuso orario',
      featuresTitle: (c) => `Capacità / Pilastri (${c})`,
      addBtn: 'Aggiungi',
      pillarLabel: (i) => `Pilastro 0${i}`,
      deletePillarAria: 'Elimina pilastro',
      titlePlaceholder: 'Titolo',
      descPlaceholder: 'Descrizione',
      newFeatureTitle: 'Nuova funzionalità',
      newFeatureDesc: 'Descrivi il beneficio concreto per l’utente.',
      newFeatureMetric: 'Standard',
      catalogTitle: (c) => `Catalogo / Casi in evidenza (${c})`,
      addItemBtn: 'Aggiungi elemento',
      newItemTitle: 'Nuovo riferimento',
      newItemCategory: 'Categoria',
      newItemTag: 'Nuovo',
      newItemDesc: 'Sintesi tecnica o commerciale dell’elemento.',
      namePlaceholder: 'Nome',
      pricePlaceholder: 'Prezzo o anno',
      deleteItemAria: 'Elimina elemento',
      faqsTitle: (c) => `Domande frequenti (${c})`,
      addFaqBtn: 'Aggiungi domanda',
      newFaqQuestion: 'Nuova domanda frequente?',
      newFaqAnswer: 'Risposta chiara e diretta per i tuoi visitatori.',
      deleteFaqAria: 'Elimina domanda',
      logoHeading: 'Logo del brand (opzionale)',
      uploadLogoBtn: 'Carica logo',
      removeLogoBtn: 'Rimuovi logo',
      logoHint: 'PNG, SVG o WebP',
      heroImageHeading: 'Immagine principale di copertina',
      heroImageDesc:
        'Carica una tua fotografia (verrà inclusa automaticamente in public/assets/ all’esportazione) oppure scegli una foto dello studio.',
      uploadHeroBtn: 'Carica immagine dal dispositivo',
      jsonHeading: 'Caricamento rapido tramite JSON',
      jsonDesc:
        'Scarica la struttura attuale dei contenuti, modificala con il tuo editor o condividila con il team redazionale e ricarica il file JSON qui.',
      downloadJsonBtn: 'Scarica siteContent.json',
      importJsonBtn: 'Importa JSON',
      jsonLoadedOk: (f) => `Contenuti caricati correttamente da ${f}.`,
      jsonLoadedError:
        'Il file JSON non rispetta la struttura attesa. Scarica prima il file di esempio.',
      presetsUpdatedOk: 'Testi e immagini di esempio aggiornati al settore selezionato.',
      sectorPresetsHeading: 'Carica testi di esempio per settore',
      sectorLabels: {
        landing: 'Hardware / Prodotto',
        saas: 'Piattaforma SaaS',
        ecommerce: 'Catalogo / Atelier',
        portfolio: 'Studio Architettura',
        corporate: 'Industriale B2B',
        editorial: 'Editoriale Tecnico',
      },
      backBtn: 'Torna allo stile',
      nextBtn: 'Genera codice ed esporta su GitHub',
    },
    preview: {
      liveLabel: 'Anteprima dal vivo',
      desktop: 'Desktop',
      tablet: 'Tablet',
      mobile: 'Mobile',
    },
    exportStep: {
      stepTag: 'Passo 5 di 5 · Esportazione e deploy su GitHub',
      title: 'Codice generato e guida passo dopo passo alla pubblicazione',
      filesReady: (c, s) => `${c} file pronti · ${s}`,
      repoParamsHeading: 'Parametri del repository GitHub',
      customizesCommands: 'Personalizza comandi',
      ghUserLabel: 'Utente o organizzazione GitHub',
      ghUserPlaceholder: 'tuo-utente',
      ghRepoLabel: 'Nome del repository',
      ghRepoPlaceholder: 'mio-sito',
      visibilityLabel: 'Visibilità',
      visibilityPublic: 'Pubblico',
      visibilityPrivate: 'Privato',
      branchLabel: 'Branch principale',
      deployPlatformLabel: 'Piattaforma di pubblicazione',
      platforms: {
        'github-pages': { label: 'GitHub Pages', note: 'Gratuito tramite GitHub Actions' },
        vercel: { label: 'Vercel', note: 'Deploy istantaneo con anteprima' },
        netlify: { label: 'Netlify', note: 'CDN globale e moduli integrati' },
        cloudflare: { label: 'Cloudflare', note: 'Pages (statico) o Workers (con server)' },
        'node-server': { label: 'Server Node', note: 'Render, Railway o altro hosting Node' },
      },
      packagingBtn: 'Creazione pacchetto in corso...',
      downloadZipBtn: (repo) => `Scarica pacchetto ZIP (${repo})`,
      downloadScriptBtn: (filename) => `Scarica script ${filename}`,
      guideHeading: 'Istruzioni passo dopo passo per GitHub e deploy',
      guideSubheading:
        'Spunta ogni passaggio man mano che procedi. I comandi includono già i tuoi dati.',
      gitStandard: 'Git standard',
      githubCli: 'GitHub CLI (gh)',
      step1Title: 'Crea il repository vuoto su GitHub',
      openGithub: 'Apri GitHub',
      step1BodyPrefix: 'Crea un nuovo repository chiamato',
      step1BodyMiddle: 'con visibilità',
      step1BodySuffix:
        'Non selezionare README né .gitignore (sono già inclusi nel pacchetto scaricato).',
      step2Title: 'Estrai il pacchetto e verifica in locale (opzionale)',
      step2BodyPrefix: 'Estrai il file ZIP in una cartella chiamata',
      step2BodySuffix: 'e apri un terminale al suo interno:',
      step3Title: 'Esporta e carica il codice su GitHub',
      step3BodyGit: (script) =>
        `Esegui questi comandi (oppure avvia direttamente ./${script} su macOS/Linux):`,
      step3BodyGh:
        'Crea il repository e carica tutti i file in un solo comando con GitHub CLI:',
      step4Title: (plat) => `Attiva la pubblicazione automatica su ${plat}`,
      step4Pages1: '1. Nel tuo repository GitHub apri Settings → Pages.',
      step4Pages2: '2. Nella sezione Source, seleziona GitHub Actions.',
      step4Pages3Prefix: '3. Il workflow',
      step4Pages3Middle: 'pubblicherà automaticamente il sito su',
      step4Other1Prefix: '1. Accedi a',
      step4Other1Suffix: 'e seleziona Import Git Repository.',
      step4Other2Prefix: '2. Seleziona',
      step4Other2Branch: 'branch',
      step4Other3Build: '3. Comando di build:',
      step4Other3Out: 'Cartella di output:',
      step4Other3Db: ' Aggiungi anche la variabile DATABASE_URL nelle impostazioni di ambiente.',
      step4Node1: '1. Sul tuo hosting Node (Render, Railway…) crea un servizio web collegato al repository',
      step4AstroAuto: '3. Astro viene riconosciuto in automatico: l’adapter pubblica la pagina e l’endpoint /api/contact.',
      step4WorkersBuild: '3. Viene pubblicato come Worker. Comando di build:',
      step4WorkersDeploy: 'comando di deploy:',
      step4Node2Build: '2. Comando di build:',
      step4Node2Start: '· Comando di avvio:',
      copy: 'Copia',
      copied: 'Copiato',
      copyFile: 'Copia file',
      fileCopied: 'File copiato',
      explorerHeading: 'Esploratore del codice generato',
      linesCount: (n) => `${n} righe`,
      backBtn: 'Torna ai contenuti',
    },
    footer: {
      left: 'KADRE · Generatore guidato di architetture web ed esportazione GitHub',
      rightWelcome: '@2026 Raffaele Bini',
      rightActive: () => '@2026 Raffaele Bini',
    },
  },
};
