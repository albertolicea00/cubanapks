// Textos legales. Cada sección es [título, [párrafos o listas]].
import site from './site.mjs';

const contact = `Escribe a <a href="mailto:${site.email}">${site.email}</a> o por Telegram a <a href="${site.telegram}">@${site.owner}</a>.`;

const NOTES = {
  terceros: ['Datos de otras personas', 'Si anotas nombres, teléfonos u otros datos de clientes, familiares o negocios, guarda solo lo necesario, pide permiso cuando corresponda y bórralo cuando ya no haga falta. Tú decides qué escribes. Nosotros no lo recibimos.'],
  salud: ['Datos de salud', 'La información sobre tu salud es delicada. Se queda en el teléfono y no la recibimos. Quien pueda desbloquear tu teléfono podría verla, así que protégelo con PIN, huella o rostro. Revisa también a quién envías cualquier archivo que exportes.'],
  tarjetas: ['Números de tarjeta', 'Los números se guardan cifrados con una clave protegida por Android y no los recibimos. La app nunca pide PIN, CVV, contraseñas ni coordenadas: si alguien te los pide en nuestro nombre, es un engaño. Al copiar un número pasa por el portapapeles del teléfono, y al mostrar un QR cualquiera que lo escanee puede leerlo. Guarda tarjetas de otras personas solo con su permiso.'],
  menores: ['Uso por niños', 'La app no pide nombre real, correo, edad ni ubicación. Usa un apodo que no identifique al niño. La lista de espera de esta web es para personas adultas.'],
  clientas: ['Fotos y datos de clientas', 'Las fotos, preferencias y alergias declaradas se quedan en el teléfono y no las recibimos. Pide permiso antes de guardarlas o compartirlas. La app permite borrar todos los datos de una clienta.'],
  grabaciones: ['Voces y fotos de otras personas', 'Las grabaciones y fotos se quedan en el teléfono y no las recibimos. Pide permiso a cada persona antes de grabarla o fotografiarla, y también antes de compartir el archivo. Si es menor de edad, pídelo a su madre, padre o tutor.'],
  bebe: ['Datos del bebé', 'Los datos de salud de un bebé son delicados. Se guardan cifrados en el teléfono y no los recibimos. Protege el teléfono con PIN, huella o rostro y revisa a quién envías el informe.'],
  alumnos: ['Datos de alumnos', 'Muchos alumnos son menores de edad. Guarda solo el nombre y el contacto que necesites, con permiso de la familia, y bórralos cuando terminen las clases. Se quedan en el teléfono y no los recibimos.'],
  religion: ['Creencias', 'La app no pregunta por tu religión. Los versículos que marques como favoritos se quedan en el teléfono y no los recibimos.'],
};

// Con función en línea, parte de lo anotado sí puede salir del teléfono.
const note = (app) => {
  const [title, text] = NOTES[app.privacyNote];
  return [title, [app.online ? text.replace('Nosotros no lo recibimos.', `Solo sale del teléfono lo que uses para ${app.online.purpose}.`) : text]];
};

const updates = 'Si cambia algo importante, actualizaremos esta página y su fecha antes de publicar la versión de la app que lo incluya.';

// Apps ya publicadas que no encajan en los textos comunes.
const OWN = {
  '4gforce': {
    privacy: {
      summary: '4GForce no recoge, guarda ni envía ningún dato. No pide permisos y no se conecta a internet.',
      sections: [
        ['Qué datos guarda la app', ['Ninguno. No tiene cuentas, publicidad, analítica ni servicios de terceros.']],
        ['Permisos', ['No pide ninguno.']],
        ['Qué hace en tu teléfono', ['Abre el menú de red que ya trae Android. No cambia ningún ajuste por su cuenta: lo cambias tú.']],
        ['Cambios y contacto', [updates, contact]],
      ],
    },
  },
  'sms-exporter': {
    privacy: {
      summary: 'SMS Exporter lee tus mensajes solo para crear los archivos que pides. No los envía a ninguna parte, y no tiene cuentas, publicidad ni analítica.',
      sections: [
        ['Qué datos usa la app', ['Lee tus SMS y, si lo permites, los nombres de tus contactos. Todo ocurre en el teléfono y nosotros no lo recibimos.']],
        ['Permisos', [['SMS, para leer y exportar tus mensajes', 'Contactos, opcional, para poner el nombre en lugar del número', 'Internet, para buscar versiones nuevas en GitHub']]],
        ['Cuándo salen datos del teléfono', ['Al buscar actualizaciones, la app consulta GitHub, que recibe datos técnicos como tu dirección IP, pero no tus mensajes.', 'Los archivos exportados se guardan en Descargas/SMS Export, sin cifrar. Otras apps con acceso a tus archivos podrían leerlos, y una copia de seguridad de esa carpeta los incluiría.']],
        ['Datos de otras personas', ['Tus conversaciones incluyen mensajes y números de otras personas. Exporta solo lo que necesites y no lo compartas sin su permiso.']],
        ['Cómo borrar tus datos', ['Borra los archivos de Descargas/SMS Export. Desinstalar la app no los elimina.']],
        ['Cambios y contacto', [updates, contact]],
      ],
    },
  },
  doodleshooter: {
    privacy: {
      summary: 'El juego guarda tu progreso en tu teléfono. No tiene cuentas, publicidad ni analítica. Solo usa internet si juegas en línea o buscas actualizaciones.',
      sections: [
        ['Qué datos guarda el juego', ['Guarda en su espacio privado tu progreso, tu apodo, tus ajustes y la repetición de la última partida.', 'No pide permisos especiales, no crea una cuenta y no incluye herramientas de seguimiento.']],
        ['Cuándo salen datos del teléfono', ['Solo cuando usas una de estas funciones:', [
          'Partidas por wifi o en línea: tu apodo y lo que haces en la partida llegan al teléfono que la crea o al servidor cuya dirección escribas, y a los demás jugadores. No tenemos ningún servidor público. Usa un apodo que no te identifique.',
          'Buscar actualizaciones: el juego consulta GitHub, que recibe datos técnicos como tu dirección IP.',
        ]]],
        ['Cómo borrar tus datos', ['Borra el almacenamiento del juego en los ajustes de Android o desinstálalo. No podemos recuperar esos datos.']],
        ['Cambios y contacto', [updates, contact]],
      ],
    },
    terms: {
      summary: 'Doodleshooter Port es gratis, sin anuncios ni compras, y es un port no oficial de Doodle District.',
      sections: [
        ['Qué es el juego', ['Es una adaptación no oficial de <a href="https://doodleshooter.vercel.app/" rel="noopener">Doodle District</a> para Android 7.0 o superior. El concepto, los mapas originales, las armas y el estilo son de sus creadores. No estamos afiliados a ellos ni nos respaldan.']],
        ['Precio', ['El juego es gratis. No tiene anuncios, compras ni suscripciones.']],
        ['Jugar con otras personas', ['El juego en línea es experimental y puede fallar. Las partidas dependen de quien las crea, y no controlamos lo que hacen los demás jugadores.']],
        ['Responsabilidad', ['El juego puede tener errores y no garantizamos que esté siempre disponible. Si pierdes el teléfono o borras el juego, no podemos recuperar tu progreso. Nada de esto limita los derechos que la ley te reconoce.']],
        ['Relación con Apklis', ['Apklis distribuye la app, pero no la desarrolla. CubanApks es un proyecto independiente y no representa a Apklis, Transfermóvil ni ETECSA.']],
        ['Cambios y contacto', [updates, contact]],
      ],
    },
  },
};

export function appPrivacy(app) {
  if (OWN[app.slug]?.privacy) return OWN[app.slug].privacy;
  const paid = app.price > 0;
  const permissions = [...(app.permissions || []), ...(app.online ? [`Internet, para ${app.online.purpose}`] : []), ...(paid ? ['Internet, para comprar o comprobar la licencia'] : [])];
  return {
    summary: `${app.name} guarda tus datos en tu teléfono. No tiene cuentas, publicidad ni analítica${app.online ? `. Solo envía datos por internet si decides ${app.online.purpose}` : ', y nosotros no recibimos lo que escribes'}.${paid ? (app.online ? ' También usa internet para la licencia de Apklis.' : ' Solo usa internet para la licencia de Apklis.') : ''}`,
    sections: [
      ['Qué datos guarda la app', [
        `Guarda en el espacio privado de la app ${app.stores}. Los usa solo para que la app funcione.`,
        `No crea una cuenta${app.online ? '' : ', no tiene servidor propio'} y no incluye publicidad ni herramientas de seguimiento.`,
      ]],
      ['Permisos', permissions.length
        ? ['La versión 1.0 prevé pedir solo lo siguiente:', permissions]
        : ['La versión 1.0 no prevé pedir permisos especiales ni acceso a internet.']],
      ['Cuándo salen datos del teléfono', [
        ...(app.online ? [`Si decides ${app.online.purpose}, sale del teléfono lo que se explica en «${app.online.label}».`] : []),
        app.exports
          ? `Solo cuando tú lo pides. Puedes compartir o guardar ${app.exports}. La aplicación o carpeta que elijas gestionará esa copia, y puede sincronizarla con la nube.`
          : `${app.online ? 'El resto se queda en el teléfono' : 'La app no envía tus datos a ninguna parte'}. Si copias o compartes algo, lo gestiona la aplicación que elijas.`,
        'La copia de seguridad automática de Android está desactivada para esta app.',
      ]],
      ...(app.online ? [[app.online.label, [
        `Es una función opcional para ${app.online.purpose}. Envía ${app.online.sends}. Lo demás se queda en el teléfono.`,
        'Está en preparación y todavía no funciona ningún servidor. Antes de publicarla diremos aquí qué servicio la aloja, cuánto tiempo guarda los datos y cómo borrarlos.',
      ]]] : []),
      ...(paid ? [['Licencia de Apklis', [
        'Para comprar o comprobar la licencia, la app usa la librería oficial de Apklis. Esa librería lee de la aplicación Apklis los datos de tu sesión, como el usuario, el identificador del dispositivo y la credencial de acceso, y consulta los servidores de Apklis.',
        `El pago se completa en Transfermóvil. ${app.name} no ve ni guarda tus datos bancarios, y lo que anotas en la app no forma parte de esa consulta. El tratamiento que hacen Apklis y Transfermóvil depende de sus propias condiciones.`,
        'Mientras esperas la confirmación del pago puede aparecer una notificación. En el teléfono se guardan solo el resultado de la comprobación y sus fechas.',
      ]]] : []),
      ...(app.privacyNote ? [note(app)] : []),
      ['Cómo borrar tus datos', [
        'Puedes borrar registros dentro de la app. Para eliminarlo todo, borra el almacenamiento de la app en los ajustes de Android o desinstálala. No podemos recuperar esos datos.',
        ...(app.exports ? ['Los archivos y mensajes que hayas compartido seguirán donde los enviaste hasta que los borres allí.'] : []),
      ]],
      ['Lista de espera de esta web', [
        `Si dejas tu correo en la lista de espera de ${app.name}, ese dato lo trata la web, no la app. Lo explicamos en la <a href="/privacidad">privacidad de CubanApks</a>.`,
      ]],
      ['Cambios y contacto', [updates, contact]],
    ],
  };
}

export function appTerms(app) {
  if (OWN[app.slug]?.terms) return OWN[app.slug].terms;
  const paid = app.price > 0;
  return {
    summary: app.freeFor
      ? `${app.name} es gratis para ${app.freeFor} y tiene una licencia de pago único para ${app.paidFor}. Tus datos son tuyos y conviene que revises los resultados antes de tomar decisiones.`
      : paid
      ? `${app.name} se paga una sola vez en Apklis. Funciona en tu teléfono, tus datos son tuyos y conviene que revises los resultados antes de tomar decisiones.`
      : `${app.name} es gratis, sin anuncios ni compras. Úsala libremente para ti y revisa los datos importantes antes de confiar en ellos.`,
    sections: [
      ['Qué es la app', [`${app.summary} Estos términos se aplican ${app.github ? 'a la app' : 'a la versión 1.0'} para Android ${app.android || '8.0 o superior'}.`, 'Lo que hace:', app.does, 'Lo que no hace:', app.doesNot]],
      paid
        ? ['Precio y licencia', [
          `${app.freeFor ? `La app es gratis para ${app.freeFor}. Para ${app.paidFor}, el` : 'El'} precio previsto es de ${app.price} CUP en un pago único, sin suscripción. El precio válido es el que muestre Apklis al comprar.`,
          'La compra se hace en Apklis y se paga con Transfermóvil. La licencia queda asociada a tu cuenta de Apklis y necesitas internet para activarla o comprobarla.',
          'Si pagaste y la app no reconoce la licencia, no vuelvas a pagar. Escríbenos con la fecha de la compra y tu usuario de Apklis, nunca con contraseñas ni datos de tarjeta. Las devoluciones dependen también de las reglas de Apklis.',
        ]]
        : ['Precio', ['La app es gratuita. No tiene anuncios, compras ni suscripciones.']],
      ...(app.online ? [['Función en línea', [`${app.online.label}: sirve para ${app.online.purpose} y necesita internet. Está en preparación, puede llegar después de la primera versión y puede interrumpirse. El resto de la app no depende de ella.`]]] : []),
      ['Uso permitido', ['Puedes usar la app para fines personales o de trabajo. No puedes revenderla, publicarla con otro nombre ni modificarla para saltarte la licencia o engañar a otras personas. Las licencias de software libre de sus componentes conservan sus propias condiciones.']],
      ['Lo que debes tener en cuenta', [app.warning]],
      ['Tus datos y copias', [
        app.github ? 'La app no nos envía tus datos, así que no podemos recuperarlos si se pierden.' : 'Lo que escribes es tuyo y se guarda en tu teléfono. Si pierdes el teléfono, borras la app o se daña, no podemos recuperarlo.',
        ...(app.exports && /copia/.test(app.exports) ? ['Haz copias con frecuencia y guárdalas en un lugar seguro.'] : []),
        `Lee también la <a href="/apps/${app.slug}/privacidad">privacidad de ${app.name}</a>.`,
      ]],
      ['Responsabilidad', ['Trabajamos para que la app funcione bien, pero puede tener errores y no garantizamos que esté siempre disponible ni libre de fallos. Comprueba los resultados antes de tomar decisiones importantes. Nada de esto limita los derechos que la ley te reconoce.']],
      ['Relación con Apklis', ['Apklis distribuye la app, pero no la desarrolla. CubanApks es un proyecto independiente y no representa a Apklis, Transfermóvil ni ETECSA.']],
      ['Cambios y contacto', [updates, contact]],
    ],
  };
}

export const sitePrivacy = {
  summary: 'Puedes ver toda la web sin registrarte. Guardamos tu correo solo si te apuntas a una lista, y medimos cómo se usa la web con Microsoft Clarity.',
  sections: [
    ['Quién es responsable', [`CubanApks es un proyecto independiente de ${site.owner}. ${contact}`]],
    ['Tu correo', [
      'Si te apuntas a una lista de espera, guardamos tu correo, las apps que te interesan y la zona horaria de tu dispositivo, para escribirte a una hora adecuada. Solo te añadimos al boletín si lo pides.',
      'Por ahora no enviamos correos. Si empezamos, serán solo sobre las apps o el boletín que elegiste. No vendemos tu correo.',
      'El servicio que guarda las listas es <a href="https://www.brevo.com/legal/privacypolicy/" rel="noopener">Brevo</a>. Puede procesar datos fuera de Cuba.',
    ]],
    ['Tus ideas', ['La página de ideas no guarda ni envía lo que escribes: abre Telegram o tu correo con el texto preparado. Si lo envías, recibimos el mensaje y tu usuario de Telegram o tu dirección, como en cualquier otro mensaje.']],
    ['Cómo darte de baja', [`Pídelo y borraremos tu correo. ${contact}`]],
    ['Analítica', [
      'Usamos Microsoft Clarity para saber cómo se usa la web. Registra clics, desplazamientos, páginas vistas y datos del dispositivo, y puede reproducir cómo se usó una página. Nos ayuda a encontrar lo que no se entiende.',
      'Pedimos a Clarity que oculte los formularios, y no lo cargamos en los documentos legales. Clarity usa cookies como _clck y _clsk. Microsoft trata esos datos según su <a href="https://privacy.microsoft.com/es-es/privacystatement" rel="noopener">declaración de privacidad</a>.',
    ]],
    ['Lo que se guarda en tu navegador', ['Recordamos las apps a cuya lista ya te apuntaste, y Clarity guarda sus cookies. Si antes rechazaste la analítica, también recordamos esa elección y no la cargamos. Puedes borrarlo desde los ajustes del navegador.']],
    ['Alojamiento', ['La web está alojada en <a href="https://vercel.com/legal/privacy-policy" rel="noopener">Vercel</a>, que puede registrar datos técnicos como la dirección IP para servir las páginas y protegerlas.']],
    ['Privacidad de cada app', ['Cada app tiene su propio documento, enlazado en su página.']],
    ['Cambios', ['Si cambia algo importante, actualizaremos esta página y su fecha.']],
  ],
};

export const siteTerms = {
  summary: 'Esta web presenta nuestras apps y permite apuntarte a su lista de espera. Las descargas se hacen en Apklis o GitHub, y los pagos, en Apklis.',
  sections: [
    ['Qué ofrece la web', ['CubanApks muestra apps publicadas o en preparación. Una app marcada como «Pendiente» está lista, pero aún no ha salido en Apklis. Una marcada como «Próximamente» todavía no se puede descargar. Sus funciones, precio y fecha pueden cambiar.']],
    ['Precios', ['Los precios en CUP son orientativos. El precio válido es el que muestre Apklis en el momento de la compra. En esta web no se cobra nada.']],
    ['Listas de espera', ['Apuntarte no te obliga a comprar ni reserva una copia. Escribe solo tu propio correo.']],
    ['Independencia', ['CubanApks es un proyecto independiente. No es un sitio oficial de Apklis, Transfermóvil ni ETECSA, y sus nombres pertenecen a sus titulares.', 'Los dibujos de la portada muestran los logotipos de Android, Samsung, Xiaomi y Huawei. Son marcas de sus titulares, que no patrocinan ni respaldan esta web. El robot de Android se reproduce o modifica a partir del trabajo creado y compartido por Google, y se usa según los términos de la licencia Creative Commons Atribución 3.0.']],
    ['Contenido', ['Los textos y diseños de la web son de CubanApks, salvo las fuentes y los iconos de terceros, que conservan sus licencias. Puedes compartir los enlaces libremente.']],
    ['Responsabilidad', ['Procuramos que la información sea correcta, pero puede contener errores. Nada de esto limita los derechos que la ley te reconoce.']],
    ['Términos de cada app', ['Cada app tiene sus propios términos, enlazados en su página.']],
    ['Contacto', [contact]],
  ],
};
