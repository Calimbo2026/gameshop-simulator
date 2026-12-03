# Modelos libres de Kenney (CC0)

Los autos del tránsito de Hora Pico salen del **Car Kit** de Kenney (https://kenney.nl/assets/car-kit),
publicado con licencia Creative Commons Zero (CC0): uso libre, también comercial, sin obligación de dar crédito.

`mk_autos.py` toma los GLB originales, pasa la textura de paleta a colores por material, marca la
carrocería (`auto_carro`), el techo (`auto_techo`) y los vidrios (`auto_vidrio`) para poder repintarlos
desde el juego, y escribe `assets/models/kautos.glb` (posiciones en enteros de 16 bits).

Packs descargados y revisados (todos CC0): Car Kit 3.1, City Kit Commercial 2.1, Mini Characters 2.0, Nature Kit 2.1.
Por ahora solo se usa el Car Kit.

## Gente (RG Poly)

Los peatones salen de la versión gratuita de **Cartoon City Massive Pack – Characters**, de RG Poly
(https://rg-poly.itch.io/cartoon-city-massive-pack-characters), con licencia CC0.
`mk_gente.py` posa cada personaje con el esqueleto y las animaciones del pack (una pose quieta y tres del paso),
pasa la textura a color por vértice y escribe `assets/models/kgente.glb`.

## Perros, reno y árboles

`mk_bichos.py` escribe `assets/models/kbichos.glb`:
- perros (Husky y Shiba Inu, este pasado a blanco y negro) y ciervo del **Ultimate Animated Animal Pack** de Quaternius (https://quaternius.com/packs/ultimateanimatedanimals.html), CC0, con una pose quieta y varias del galope;
- árboles del **Nature Kit** de Kenney (CC0), con las hojas repintadas de verde.

## Propuesta de repartidor nuevo (todavía no está en el juego)

`combo.py` arma la prueba: personajes modulares de Quaternius (Ultimate Modular Men, CC0; cabeza, torso, piernas y pies
intercambiables) sentados en motos de Poly Pizza. Motos: la mayoría son de "Poly by Google" y otros autores con licencia
CC-BY (hay que nombrarlos en los créditos del juego); la violeta de AliceCassie es CC0.
