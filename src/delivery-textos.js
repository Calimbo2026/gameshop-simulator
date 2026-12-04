/* Hora Pico (antes Delivery Gamer BA): todos los textos del juego en un solo lugar, ordenados por pantalla.
   Para cambiar una frase alcanza con editarla acá. Lo que está entre llaves se reemplaza solo: {n}, {repuesto}, {barrio}, {linea}. */
GS.DELIVERY_TXT = {
  inicio: { etiqueta: 'GAMESHOP', titulo: 'Hora Pico', bajada: 'Salí a repartir por Buenos Aires. Esquivá el tránsito, juntá monedas y entregá a tiempo.', carril: 'Carril', saltar: 'Saltar', agacharse: 'Agacharse', record: 'Tu récord: {n}', boton: 'Tocá para arrancar' },
  hud: { record: 'récord {n}', combo: 'x{n} seguidos', escudo: 'casco extra', subte: 'Línea B · {n} m', boca: 'SUBTE: subite a la vereda', salida: 'SALIDA: pasate al andén' },
  zona: { feria: 'Feria del barrio', plaza: 'Frente a la plaza', obra: 'Calle en obra', barrio: 'Por el barrio', corrientes: 'Av. Corrientes', subte: 'Sobre la Línea B', noche: 'Buenos Aires de noche', bonusEntra: '¡Bajaste al subte!', bonusSale: 'De vuelta a la calle' },
  poder: { iman: '🧲 Imán: las monedas vienen solas', turbo: '⚡ Turbo: nada te frena', x2: '×2 Puntos dobles', escudo: '🛡️ Escudo: te salva de un choque', escudoUsado: 'Uf, te salvó el escudo', turboPaso: '¡Permiso!' },
  letras: { completo: '¡Completaste GameShop! Hay regalo al terminar', ayuda: 'Juntá las letras de GameShop y ganate una prenda', titulo: '¡COMPLETASTE GAMESHOP!', abrir: 'Tocá la caja para abrirla', elegi: 'Elegí tu regalo', gratis: '¡Gratis!', todo: 'Ya tenés toda la ropa: te llevás 500 monedas', seguir: 'Seguir' },
  pedido: {
    formas: ['Llevale {repuesto} a {barrio}.', '{Repuesto} para {barrio}.', 'Esperan {repuesto} en {barrio}.', 'Sale {repuesto} para {barrio}.', '{Repuesto} para {barrio}, antes de las 8.', 'En {barrio} piden {repuesto}.'],
    clientes: [['Sin apuro', 50, 1], ['Una abuela que juega', 46, 1.2], ['Está mirando el reloj', 38, 1.5], ['Es regalo de cumpleaños', 34, 1.8], ['Está transmitiendo en vivo', 30, 2], ['Lo quiere ya', 26, 2.4]],
    barrios: { feria: ['Chacarita', 'Villa Crespo', 'Paternal', 'Agronomía'], plaza: ['Caballito', 'Saavedra', 'Villa Devoto', 'Parque Chacabuco'], obra: ['Palermo', 'Núñez', 'Coghlan', 'Villa Pueyrredón'], barrio: ['Parque Chas', 'Villa Ortúzar', 'Villa Urquiza', 'Colegiales', 'Belgrano'], corrientes: ['Almagro', 'Once', 'Abasto', 'Balvanera', 'el Centro'], subte: ['Chacarita', 'Villa Crespo', 'Almagro', 'Villa Ortúzar'], noche: ['Palermo', 'Colegiales', 'Belgrano', 'Núñez', 'Caballito'] },
    nuevo: 'PEDIDO NUEVO', buscalo: 'Buscalo: tiene una luz amarilla', paso1: 'PASO 1 · BUSCALO', paso2: 'PASO 2 · LLEVALO', busca: 'Buscá: {x}', llevalo: 'Llevalo a {barrio}: seguí la luz verde', entregado: '¡Entregado!', racha: '{n} entregas seguidas: más monedas',
    loTenes: '¡Lo tenés! Ahora entregalo', entregalo: 'Entregalo en {barrio}', vencido: 'Se pasó la hora',
    entregaOk: ['¡Entregado!', 'Llegó justo', 'Cliente feliz', '¡Qué rapidez!', 'Entrega perfecta', '¡Gracias, genio!', 'A tiempo', '¡Uno más!']
  },
  tut: { boton: 'Cómo se juega', carril: 'Deslizá a los costados para cambiar de carril', saltar: 'Deslizá hacia arriba para saltar', agachar: 'Deslizá hacia abajo para agacharte', camion: 'Subite al camión y andá por arriba del colectivo', listo: '¡Listo! A repartir', otra: 'Otra vez:' },
  hora: ['☀️ Amanece: otro día de reparto', '🌇 Cae la tarde', '🌙 Se hizo de noche'],
  logro: { workaholic: '🏆 Logro: Workaholic · +200', titulo: 'Workaholic: trabajaste el día entero sin parar' },
  casi: { poco: '¡Por poco!', justo: ['¡Finito!', '¡Justo a tiempo!', '¡Qué reflejos!', '¡Pasaste raspando!'], golpe: '¡Uy! La próxima no zafás' },
  tienda: { boton: 'Tienda', titulo: 'TIENDA', color: 'Color (gratis, vale para todas)', casco: 'Cascos', arriba: 'Ropa', pant: 'Pantalones', moto: 'Moto', codigo: 'Código', usar: 'Usar', comprar: 'Comprar', puesto: 'En uso', tuyo: 'Es tuyo', falta: 'Te faltan {n}', comprado: '¡Te queda pintado!', volver: 'Listo ✓',
    canjear: 'Canjear', conCodigo: 'Con código', soloCodigo: 'Se consigue con un código', codigoTxt: '¿Te dieron un código en GameShop? Escribilo acá.', codigoOk: '¡Código canjeado! Sumaste {n}', codigoSkin: '¡Desbloqueaste el color Rojo GameShop!', codigoMal: 'Ese código no existe. Revisalo y probá de nuevo', codigoUsado: 'Ese código ya lo canjeaste',
    nombres: { c0: 'Clásico', casco_retro: 'Retro', casco_cross: 'Motocross', casco_integral: 'De carrera', casco_cresta: 'Cresta punk', casco_gamer: 'Gamer', casco_robot: 'Robot',
      a0: 'Clásica', arriba_remera: 'Remera', arriba_hoodie: 'Buzo canguro', arriba_bomber: 'Bomber', arriba_puffer: 'Inflable', arriba_cuero: 'De cuero', arriba_racing: 'De carrera',
      p0: 'Jean', pant_short: 'Short', pant_jogger: 'Jogging', pant_cargo: 'Cargo', pant_racing: 'De carrera',
      a0: 'Buzo GameShop', tor_Casual_2: 'Remera', tor_Casual_Hoodie: 'Buzo violeta', tor_Farmer: 'Jardinero', tor_Worker: 'Chaleco reflectivo', tor_Punk: 'Chaleco punk', tor_Suit: 'Traje', tor_Swat: 'Táctico', tor_Spacesuit: 'Espacial',
      p0: 'Jean', pie_Casual_Hoodie: 'Short', pie_Farmer: 'Jardinero', pie_Worker: 'Cargo', pie_Punk: 'Jean roto', pie_Suit: 'De vestir', pie_Swat: 'Táctico', pie_Spacesuit: 'Espacial',
      c0: 'Casco GameShop', cab_Casual_2: 'Sin casco', cab_Casual_Hoodie: 'Sin casco II', cab_Suit: 'Peinado',
      cab_F_Casual: 'Rubia', cab_F_Suit: 'Melena', cab_F_Punk: 'Cresta violeta', tor_F_Casual: 'Remera blanca', tor_F_Punk: 'Top punk', tor_F_Suit: 'Saco negro', pie_F_Casual: 'Pantalón marrón', pie_F_Punk: 'Jean roto negro', pie_F_Suit: 'De vestir negro',
      cab_Farmer: 'Sombrero', cab_Worker: 'Casco de obra', cab_Punk: 'Cresta roja', cab_Swat: 'Casco táctico', cab_Spacesuit: 'Casco espacial',
      k_scooter: 'Scooter', k_vespa: 'Motoneta clásica', k_motoneta: 'Motoneta celeste', k_toon: 'Mini', k_calle: 'De calle', k_cruiser: 'Cruiser', k_chopper: 'Chopper', k_sport: 'Deportiva', moto_trineo: 'Trineo de Papá Noel', casco_navidad: 'Gorro navideño' },
    devuelto: 'Cambiamos la Tienda: te devolvimos {n} monedas',
    creditos: 'Modelos 3D libres. Personajes: Quaternius (CC0). Autos y trineo: Kenney (CC0). Animales, árboles y edificios: Quaternius (CC0). Motos, vía Poly Pizza: «Scooter» y «Motorcycle» de Poly by Google (CC-BY), «Vespa» de Jasmine Roberts (CC-BY), «Motorcycle» de jeremy (CC-BY), «Cartoony Purple Motorcycle» de AliceCassie (CC0).' },
  mision: { titulo: 'MISIONES', hecha: '¡Misión cumplida! +{n}', monedas: 'Juntá {n} monedas', metros: 'Recorré {n} metros', entregas: 'Hacé {n} entregas', techo: 'Andá {n} m arriba de colectivos', casi: 'Zafá por poco {n} veces', poder: 'Agarrá {n} poderes', salto: 'Saltá {n} obstáculos', unaMonedas: 'Juntá {n} monedas en un solo reparto', unaMetros: 'Llegá a {n} m en un solo reparto' },
  repuestos: { cable: 'un cable', pendrive: 'un pendrive', disco: 'un disco', ram: 'una memoria', gpu: 'una placa de video', teclado: 'un teclado', mouse: 'un mouse', auris: 'unos auriculares', joystick: 'un joystick' },
  fin: {
    etiqueta: 'FIN DEL REPARTO', etiquetaRecord: '🏆 ¡RÉCORD NUEVO!', record: 'Récord: {n}', acumulado: 'Monedas juntadas en total: {n}', reintentar: 'Otra vuelta', tocar: 'o tocá en cualquier lado', compartir: 'Compartir', salir: 'Salir', compartirTexto: 'Hice {n} puntos repartiendo en Delivery Gamer BA. ¿Me pasás?', copiado: '¡Copiado!',
    frases: {
      bus: ['Justo salía el {linea}.', 'El {linea} venía con todo.', 'El {linea} no esperaba a nadie.', 'Te ganó de mano el {linea}.', 'Ese {linea} dobló sin avisar.', 'Había un {linea} donde querías pasar.'],
      auto: ['El taxi frenó a levantar un pasajero.', 'Ese auto estaba en doble fila.', 'La camioneta estaba descargando.', 'Había más tránsito del que parecía.', 'Se armó un embotellamiento.', 'Ese semáforo estaba en rojo hace rato.'],
      tope: ['Se terminaban las vías.', 'Había que pasarse al andén.', 'Fin del recorrido: la salida era por el costado.'],
      viga: ['Esa viga estaba a la altura del casco.', 'Había que agacharse.', 'El túnel no perdona a los altos.'],
      bici: ['El ciclista iba tranquilo por su carril.', 'Esa bici no tenía apuro.', 'La bicisenda quedaba para el otro lado.'],
      camionr: ['El camión estaba descargando.', 'Ese camión de reparto no se movía más.', 'Te ganó el camión del mayorista.'],
      pozo: ['Había un bache y no era chico.', 'Ese pozo no estaba ayer.', 'La calle tenía una sorpresa.'],
      obra: ['Estaban arreglando la calle.', 'Calle cortada por obras.', 'Esa valla estaba bien puesta.', 'Los conos también cuentan.'],
      rama: ['Esa rama estaba más baja de lo que parecía.', 'El árbol no se corrió.', 'Había que agacharse un poquito más.', 'Las ramas del plátano no perdonan.'],
      barrera: ['La barrera bajó antes.', 'Había que agacharse un poquito más.', 'Pasaba justo, pero no tan justo.'],
      paloma: ['Se te cruzó una paloma con apuro.', 'La paloma tenía prioridad.', 'Esa paloma volaba bajito.'],
      perro: ['Un perro salió a saludarte.', 'El perro quería jugar.', 'El perro cruzó sin mirar.'],
      tren: ['Venía el tren.', 'El subte llegó puntual.', 'Ese andén estaba ocupado.'],
      piquete: ['Había corte: se pasaba por la vereda.', 'El piquete no te iba a abrir paso.', 'Calle cortada. La vereda estaba libre.'],
      cajon: ['Te llevaste puesto un cajón de fruta.', 'El cajón no se corría solo.'],
      cualquiera: ['Casi llegás. La próxima sale.', 'Buen intento. ¿Otra vuelta?', 'Por poquito.', 'Venías muy bien.', 'Hasta acá llegó el reparto.', 'La próxima doblás antes.']
    }
  },
  carteles: {
    barrio: ['KIOSCO', 'PIZZERÍA', 'BAR', 'FERRETERÍA', 'PANADERÍA', 'VERDULERÍA', 'HELADERÍA', 'FARMACIA', 'CAFÉ', 'LIBRERÍA', 'EMPANADAS', 'FLORERÍA', 'CERRAJERÍA'],
    corrientes: ['TEATRO', 'PIZZA AL MOLDE', 'GRAN FUNCIÓN', 'LIBROS USADOS', 'CINE', 'FUGAZZETA', 'HOY ESTRENO', 'DISCOS']
  },
  estaciones: ['Leandro N. Alem', 'Florida', 'Carlos Pellegrini', 'Uruguay', 'Callao', 'Pasteur-AMIA', 'Pueyrredón', 'Carlos Gardel', 'Medrano', 'Ángel Gallardo', 'Malabia-Osvaldo Pugliese', 'Dorrego', 'Federico Lacroze', 'Tronador-Villa Ortúzar', 'De los Incas-Parque Chas', 'Echeverría', 'Juan Manuel de Rosas'],
  arcade: { titulo: 'Delivery Gamer BA', bajada: 'Repartí por Buenos Aires: esquivá colectivos, juntá monedas y entregá a tiempo.', record: 'Tu récord: {n}.' }
};
