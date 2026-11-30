# Delivery Gamer BA: biblia de textos (propuesta para revisar)

Nada de esto está aplicado todavía. Cuando lo apruebes, queda en un único archivo del juego (`src/delivery-textos.js`), organizado igual que acá, para que lo puedas editar sin tocar el resto del código.

Criterio: voseo, frases cortas, humor suave de calle. Sin jerga técnica y sin mencionar al local. Lo que está entre llaves se reemplaza solo: `{repuesto}`, `{barrio}`, `{linea}`, `{n}`.

## 1. Pantalla de inicio

| Clave | Texto |
|---|---|
| inicio.etiqueta | ARCADE |
| inicio.titulo | Delivery Gamer BA |
| inicio.bajada | Salí a repartir por Buenos Aires. Esquivá el tránsito, juntá repuestos y entregá a tiempo. |
| inicio.ayuda.carril | Carril |
| inicio.ayuda.saltar | Saltar |
| inicio.ayuda.agacharse | Agacharse |
| inicio.record | Tu récord: {n} |
| inicio.boton | Tocá para arrancar |

## 2. Durante la partida

| Clave | Texto |
|---|---|
| hud.record | récord {n} |
| hud.combo | x{n} seguidos |
| hud.escudo | casco extra |
| hud.subte | Línea B · {n} s |
| aviso.agacharse | ⬇ AGACHATE |
| aviso.entrega | ENTREGA |
| aviso.bonus | BONUS |

### Carteles de zona

| Clave | Texto |
|---|---|
| zona.barrio | Por el barrio |
| zona.corrientes | Av. Corrientes |
| zona.subte | Sobre la Línea B |
| zona.noche | Buenos Aires de noche |
| zona.bonus.entra | ¡Bajaste al subte! |
| zona.bonus.sale | De vuelta a la calle |

### Potenciadores

| Clave | Nombre | Mensaje al agarrarlo |
|---|---|---|
| poder.iman | Imán | ¡Imán! |
| poder.turbo | Turbo | ¡A fondo! |
| poder.doble | Puntos dobles | ¡Todo vale doble! |
| poder.escudo | Casco extra | Casco extra puesto |
| poder.escudo.usado | | Uf, te salvó el casco |
| poder.turbo.paso | | ¡Permiso! |

## 3. Pedidos

Cada pedido combina cliente + repuesto + barrio. El barrio sale siempre de la zona que estás recorriendo.

### Formas del pedido (se elige una al azar)

1. Llevale {repuesto} a {barrio}.
2. {Repuesto} para {barrio}.
3. Esperan {repuesto} en {barrio}.
4. Sale {repuesto} para {barrio}.
5. {Repuesto} para {barrio}, antes de las 8.
6. En {barrio} piden {repuesto}.

### Repuestos (con artículo)

un cable · un pendrive · un disco · una memoria · una placa de video · un teclado · un mouse · unos auriculares · un joystick

(Hoy solo existen los cinco primeros. Si aprobás la lista, sumo teclado, mouse, auriculares y joystick como objetos que se juntan.)

### Clientes

| Clave | Texto | Tiempo | Premio |
|---|---|---|---|
| cliente.tranqui | Sin apuro | 50 s | x1 |
| cliente.abuela | Una abuela que juega | 46 s | x1,2 |
| cliente.apurado | Está mirando el reloj | 38 s | x1,5 |
| cliente.cumple | Es regalo de cumpleaños | 34 s | x1,8 |
| cliente.envivo | Está transmitiendo en vivo | 30 s | x2 |
| cliente.ya | Lo quiere ya | 26 s | x2,4 |

### Barrios por zona

| Zona | Barrios |
|---|---|
| Barrio | Parque Chas, Villa Ortúzar, Villa Urquiza, Colegiales, Belgrano |
| Av. Corrientes | Almagro, Once, Abasto, Balvanera, el Centro |
| Línea B | Chacarita, Villa Crespo, Almagro, Villa Ortúzar |
| Noche | Palermo, Colegiales, Belgrano, Núñez, Caballito |

### Avance del pedido

| Clave | Texto |
|---|---|
| pedido.lotenes | ¡Lo tenés! Ahora entregalo |
| pedido.entregalo | Entregalo en {barrio} |
| pedido.vencido | Se pasó la hora |
| entrega.ok (al azar) | ¡Entregado! · Llegó justo · Cliente feliz · ¡Qué rapidez! · Entrega perfecta · ¡Gracias, genio! · A tiempo · ¡Uno más! |

## 4. Fin de la partida

| Clave | Texto |
|---|---|
| fin.etiqueta | FIN DEL REPARTO |
| fin.etiqueta.record | 🏆 ¡RÉCORD NUEVO! |
| fin.record | Récord: {n} |
| fin.acumulado | Repuestos juntados en total: {n} |
| fin.reintentar | Otra vuelta |
| fin.compartir | Compartir |
| fin.salir | Salir |
| fin.compartir.texto | Hice {n} puntos repartiendo en Delivery Gamer BA. ¿Me pasás? |
| fin.compartir.copiado | ¡Copiado! |

### Frases según contra qué chocaste

**Colectivo**
1. Justo salía el {linea}.
2. El {linea} venía con todo.
3. El {linea} no esperaba a nadie.
4. Te ganó de mano el {linea}.
5. Ese {linea} dobló sin avisar.
6. Había un {linea} donde querías pasar.

**Auto, taxi o camioneta**
7. El taxi frenó a levantar un pasajero.
8. Ese auto estaba en doble fila.
9. La camioneta estaba descargando.
10. Había más tránsito del que parecía.
11. Se armó un embotellamiento.
12. Ese semáforo estaba en rojo hace rato.

**Pozo**
13. Había un bache y no era chico.
14. Ese pozo no estaba ayer.
15. La calle tenía una sorpresa.

**Conos y vallas**
16. Estaban arreglando la calle.
17. Calle cortada por obras.
18. Esa valla estaba bien puesta.
19. Los conos también cuentan.

**Barrera**
20. La barrera bajó antes.
21. Había que agacharse un poquito más.
22. Pasaba justo, pero no tan justo.

**Paloma**
23. Se te cruzó una paloma con apuro.
24. La paloma tenía prioridad.
25. Esa paloma volaba bajito.

**Perro**
26. Un perro salió a saludarte.
27. El perro quería jugar.

**Tren del subte**
28. Venía el tren.
29. El subte llegó puntual.
30. Ese andén estaba ocupado.

**Para cualquier caso**
31. Casi llegás. La próxima sale.
32. Buen intento. ¿Otra vuelta?
33. Por poquito.
34. Venías muy bien.
35. Hasta acá llegó el reparto.
36. La próxima doblás antes.

### Datos de la partida

📏 metros · 🔩 repuestos · 📦 entregas · 🚌 colectivos esquivados

## 5. Carteles de la calle (decorado)

**Barrio y noche:** KIOSCO · PIZZERÍA · BAR · FERRETERÍA · PANADERÍA · VERDULERÍA · HELADERÍA · FARMACIA · CAFÉ · LIBRERÍA · EMPANADAS · FLORERÍA · CERRAJERÍA

**Av. Corrientes:** TEATRO · PIZZA AL MOLDE · GRAN FUNCIÓN · LIBROS USADOS · CINE · FUGAZZETA · HOY ESTRENO · DISCOS

**Estaciones de la Línea B:** Leandro N. Alem · Florida · Carlos Pellegrini · Uruguay · Callao · Pasteur-AMIA · Pueyrredón · Carlos Gardel · Medrano · Ángel Gallardo · Malabia-Osvaldo Pugliese · Dorrego · Federico Lacroze · Tronador-Villa Ortúzar · De los Incas-Parque Chas · Echeverría · Juan Manuel de Rosas

## 6. Menú de Arcade (dentro del juego principal)

| Clave | Texto |
|---|---|
| arcade.titulo | Delivery Gamer BA |
| arcade.bajada | Repartí por Buenos Aires: esquivá colectivos, juntá repuestos y entregá a tiempo. |
| arcade.record | Tu récord: {n}. |

## Lo que se elimina

Todas las frases actuales de fin de partida ("¿Probó apagar y prender?", "Error de capa 8…", "Se rompió el rodado, no la garantía", "Pantallazo azul en plena avenida" y las demás), el escudo llamado "Garantía" y los clientes "Un streamer en vivo" y "Uno que lo necesita para ayer".
