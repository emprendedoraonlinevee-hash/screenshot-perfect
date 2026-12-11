# Screenshot Perfect

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ecde6584-d21c-456f-9957-eec41f246206).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Sistema de parcelas (blindado)

El sistema de alineación de las parcelas está validado con tests y en navegador. Antes de tocarlo, lee esta sección y ejecuta `npm run test`. Cambiar el diseño visual del PNG está permitido; cambiar las reglas de abajo no.

### Archivos

- `src/game/model.ts`: `magneticSnap` (imán), `canPlace` (rechazo por solape entre parcelas) y `normalizeState` (migración a `PLOT_SIZE`, 48×48).
- `src/config/assets.ts`: `PLOT_SIZE` (48), `PLOT_EMPTY`, `PLOT_FRAME_PX` y las hojas de cultivos `CULTIVOS` (fresa, zanahoria, trigo y maíz), `CULTIVOS_2` (lechuga, tomate, arándanos y calabaza) y `CULTIVOS_3` (papas, uvas, caña de azúcar y pimientos). Cada hoja tiene 3 fases por fila, recortadas y ancladas en sus tablas `CROP_FRAMES*` / `CROP_BASE_Y*`.
- `src/game/renderer.ts`: dibuja el PNG completo dentro de la caja de la parcela (rama `e.id.startsWith('plot')`). Imán, solape, hitbox y dibujo usan la misma caja de `PLOT_SIZE` × `PLOT_SIZE`.
- `src/game/engine.ts`: fantasma al mover, conversión de coordenadas con `world()` y colocación en `click()`.
- `src/game/model.test.ts`: bloques `imán de parcelas en los 4 lados` y `sistema de parcelas blindado`.

### Reglas que no se rompen

1. **Identidad.** El id de una parcela empieza por `plot` (`plot0`, `plot1`…). El imán, el solape y el dibujo se basan en ese prefijo. Un id distinto no se alinea.
2. **Tamaño.** La caja lógica mide `PLOT_SIZE` × `PLOT_SIZE` (48 × 48). El marco cuadrado del PNG ocupa esa caja: las distancias se miden entre sus bordes, y el marco exterior coincide con el borde de la caja. Si cambias el PNG, mantén el marco cuadrado y recalcula `PLOT_FRAME_PX` (hoy: `x 39, y 39, w 816, h 816` sobre un PNG de 894×894).
3. **Movimiento.** Las parcelas son movibles (`movable: true`), con `fw: 0`, `fh: 0` y `solid: false`. Nunca bloquean al jugador ni a otros objetos.
4. **Imán.** `SNAP_PX = 15` unidades de mundo. Esto implica:
   - Lado a lado a menos de 15 px: se alinea borde con borde en X e Y, por los cuatro lados.
   - Contacto: si una parcela toca a otra por un lado (menos de 15 px en el eje perpendicular), se alinea también en el otro eje, aunque esté desplazada más de 15 px.
   - Dos pasadas: la segunda vuelve a alinear X usando la Y ya encajada, y viceversa.
   - Si el conjunto solapa otra parcela, se conserva el eje que sí encaja. No hay empuje al hueco libre.
5. **Rechazo.** `canPlace` rechaza solo el solape exacto entre parcelas. No rechaza por sólidos ni por posición dentro de la isla.
6. **Coordenadas.** El imán trabaja con coordenadas absolutas del mundo (`engine.world()`). Nunca usa coordenadas de pantalla ni de cámara.
7. **Dibujo y Y-sorting.** Las parcelas se ordenan por su base (`y + h`), de la más alta a la más baja (`plotsInDrawOrder`). Cada parcela dibuja su marco y luego su cultivo. Así un cultivo de una parcela de abajo puede tapar el marco de la parcela de arriba. Los cultivos pueden sobresalir visualmente del marco; esto no modifica ni recorta su caja lógica. Solo la fresa madura aplica `CROP_STRAWBERRY_HARVEST_SCALE` (0.75), la caña de azúcar `CROP_SUGAR_CANE_SCALE` (0.85) y la fase de cosecha de la hoja 3 `CROP_PHASE_SCALE_3` (0.9); las otras fases mantienen su escala.
8. **Regla de centrado de cultivos:** El ancla vertical de cada cultivo es `ay`, el centro geométrico de la parcela (`x + w/2`, `y + h/2`, es decir, el centro del PNG). La base visual del tallo, raíz o fruto de cada fase queda `CROP_DRAW_OFFSET_Y` (12 px) por debajo de `ay`. `CROP_BASE_Y`, `CROP_BASE_Y_2` y `CROP_BASE_Y_3` en `src/config/assets.ts` definen el anclaje vertical por cultivo y fase. Los cultivos se escalan con `PLOT_CROP_REF_PX` (56), así que su tamaño no cambia al reducir la parcela. La fresa madura se ancla al tallo, no a las bayas colgantes; la calabaza madura, al pie del fruto y no a las hojas inferiores. No cambiar estos anclajes sin una revisión visual previa.
9. **Guardado.** `normalizeState` fuerza `fw`, `fh`, `solid` y `PLOT_SIZE` en toda parcela guardada, así las partidas antiguas se alinean igual.

### Cómo añadir un tipo nuevo (T1–T4 u otro)

- Crea la entidad con `entity('plotX', 'ASSET', 'Nombre', x, y, PLOT_SIZE, PLOT_SIZE, 0, 0, true)`.
- En `ASSETS` define el asset con `width: PLOT_SIZE, height: PLOT_SIZE`.
- Usa una imagen cuadrada con marco y un recorte `PLOT_FRAME_PX` propio, dibujado como en `renderer.ts`.
- No escribas lógica de alineación nueva. Usa `magneticSnap` y `canPlace`.
- Añade al menos un test de alineación para el nuevo tipo, como los del bloque `sistema de parcelas blindado`.
- Tamaños distintos de `PLOT_SIZE` no están probados. No los mezcles sin tests nuevos.

### Qué no hacer

- No cambiar `SNAP_PX`, ni volver al empuje al hueco libre, ni comprobar sólidos en las parcelas.
- No medir distancias desde el centro de la parcela ni con coordenadas de cámara.
- No cambiar el prefijo `plot` de los ids.
- No cambiar el PNG sin revisar `PLOT_FRAME_PX`.

### Verificación

`npm run test` (incluye el barrido de posiciones alrededor de cada lado y el caso de contacto), `npx tsc --noEmit` y `npm run build`. Para cambios visuales o de arrastre, comprueba también en el navegador con un arrastre real.

## Macetas para mini árboles

- El horno encendido funde 4 de metal en 1 Tornillo de Metal en 2 minutos.
- La mesa de carpintería fabrica 1 Maceta de Madera en 4 minutos con 4 tablas y 4 tornillos; su icono usa `public/assets/cultivos/maceta_arbol.png`.
- Las semillas de girasol, olivo, cacao y café no se plantan en parcelas normales: `action` devuelve `Necesitas una maceta` sin consumir la semilla.
- La maceta es colocable y movible en el Speck. Su imán alinea exclusivamente macetas entre sí mediante `magneticPotSnap`; no modifica `magneticSnap` ni las reglas blindadas de parcelas.
- `public/assets/cultivos/arboles_mini_sheet.png` contiene las filas de girasol, olivo, cacao y café, cada una con las fases de brote, crecimiento y fruto. `MINI_TREE_FRAMES` recorta los sprites, `MINI_TREE_SCALE` da a cada copa una escala frondosa que sobresale de la maceta y `MINI_TREE_BASE_Y` ancla cada fase al centro de la superficie de tierra.
- La maceta se dibuja al 81 % dentro de su caja lógica; el punto de siembra del árbol se transforma con ese mismo rectángulo visual para mantener la raíz centrada. Huella e imán usan el tamaño lógico completo, sin cambios.
- La semilla tarda 5 minutos en madurar; desde entonces el árbol produce frutos cada hora. Cada cosecha entrega 3 frutos y cada semilla permite 5 cosechas. Tras la quinta, el árbol se pudre y la maceta queda libre para plantar otra semilla.

## Estaciones de crafteo

- Cada instancia de carpintería u horno guarda su propio `stationJob` y `stationAt`; el combustible y el tiempo de encendido también pertenecen a cada horno. El renderizador consulta esos campos de la entidad concreta para limitar animación, fuego y temporizadores a esa estación.
- `updateTime` completa los trabajos por entidad y añade cada resultado al inventario. Los guardados antiguos con temporizadores globales migran su trabajo a una estación del tipo correspondiente.

## Árboles frutales (manzano, banano y coco)

- Se compran a Marta como objetos colocables (`apple_tree`, `banana_tree`, `coconut_tree`) y se colocan directamente en el suelo, como el árbol T1. No usan macetas ni semillas.
- Su sprite se recorta a su caja opaca (`FRUIT_TREE_FRAMES`). La base del tronco es la fila inferior de esa caja y queda sobre la línea del suelo (`y + h`). Todos usan la caja del T1 (`FRUIT_BOX_WIDTH` × `FRUIT_TREE_DRAW_HEIGHT`, enteros), y su escala (`FRUIT_TREE_SCALE`) hace que la copa visible mida lo mismo que la del T1 (`FRUIT_TREE_VISIBLE_H`). El bananero y el cocotero se dibujan un 15 % más grandes (`FRUIT_TREE_SIZE_MULT`), con caja de medidas enteras. La base del tronco queda a `FRUIT_TREE_BASE_INSET` del borde inferior, igual que el T1.
- Banano y coco: fase 1 brote, fase 2 vacío y fase 3 con frutos. Maduran 5 minutos después de colocarse. El manzano usa un único sprite y tiene frutos desde que se coloca.
- Cada cosecha da 2 frutos (manzanas, bananas o cocos) y cuesta 2 de energía. Tras cosechar, el árbol vuelve a la fase vacía y reinicia el temporizador de 5 minutos.
- Se cosecha con Hacha (`axe` o `iron_axe`) cuando hay frutos listos; si no los hay, el hacha tala el árbol.
- Los árboles frutales no tienen límite de cosechas. Con frutos listos, el hacha los cosecha; sin frutos listos, el hacha tala como en el T1 (3 golpes, o 2 con `iron_axe`) y deja un tocón durante `TREE_REGROW_MS` (5 minutos). Al regenerarse conserva su tipo y vuelve a producir.
- Los frutos (`apple`, `banana`, `coconut`) son ítems de inventario. Sin semillas en la tienda de Marta.
- Los árboles no usan imán: se colocan donde el jugador indica, con la misma validación `canPlace` que el resto de objetos.

## Destellos de cosecha

- Solo los cultivos en fase 3 muestran destellos. Los mini árboles y los frutales (manzano, banano, coco) no los tienen.
- Cada destello es un núcleo de luz cálida con seis rayos finos que alternan dorado y plateado. Se dibuja por código con `drawSparkles` (`renderer.ts`); no usa imágenes.
- Sube desde la base del cultivo, se desvanece al llegar arriba y parpadea suavemente. Cada ciclo dura 5 s.
- Son cálculos sin estado: dependen solo del tiempo de renderizado y del id. Máximo tres por cultivo.
- No usan sombras (`shadowBlur`, `shadowColor`) ni cambian la caja lógica, el imán ni el anclaje.

## Temblor de las minas

- Solo la mina con el carrito dentro trabajando (`working`) da golpes secos de 1 px en X e Y, como un martillo neumático: cada golpe arranca con toda la amplitud y vuelve a cero en menos de un quinto del ciclo, y la mina queda quieta el resto. Los ciclos duran unos 0.42 s (X) y 0.54 s (Y) (`MINE_SHAKE_PX`, `MINE_SHAKE_X_MS`, `MINE_SHAKE_Y_MS`, `mineJolt` en `renderer.ts`). Con el carrito lleno afuera (`full`) o inactiva (`idle`), la mina queda quieta.
- Cada mina tiene su propia fase y su propio ritmo, derivados de su id. Dos minas activadas en momentos distintos no tiemblan al unísono.
- La mina inactiva (`idle`) queda en su posición exacta.
- El balanceo solo cambia el dibujo. La caja, el hitbox y el imán usan las mismas coordenadas de siempre.

## Pájaros en los árboles

- Son decorativos y solo existen en pantalla: el estado vive en `BirdSystem` (`src/game/birds.ts`), fuera de `GameState`. No se guardan, no cambian la cosecha ni ninguna regla del modelo.
- Solo se posan en el árbol normal vivo (`TREE`, sin tocón) y en el manzano (`perchTrees` en `renderer.ts`). El bananero y el cocotero no reciben pájaros.
- Cada árbol tiene su propio temporizador, de 40 a 90 s al azar. Cuando vence y el árbol no tiene bandada, llega una bandada de 3 pájaros (`FLOCK_SIZE`), volando despacio (4,2 s por trayecto) desde el borde visible de la vista. Se posan en tres ranuras de la copa, pican o mueven la cola un rato y se van volando por un borde. Cada árbol tiene como máximo una bandada a la vez.
- Al posarse, cada pájaro mira a la izquierda o a la derecha al azar. El dibujo es un sprite de 3×3 píxeles por código (`BIRD_FRAMES`, `birdPixels`), en rojo, azul o amarillo, con poses de vuelo (aleteo), posado, cola y picoteo.
- Si el árbol desaparece mientras la bandada está posada, los pájaros se van volando.

## Molino de viento

- Se dibuja solo con la imagen `public/assets/molino_sheet.png`. Ya no hay arte procedural del molino en `renderer.ts`.
- La hoja tiene la torre a la izquierda y el aspa a la derecha. Se recortan por separado con `WINDMILL_TOWER_RECT` y `WINDMILL_BLADES_RECT` (`src/config/assets.ts`).
- La torre mide 210 px de alto (`WINDMILL_TOWER_HEIGHT_PX`) y se ancla a su base (`y + h` de la entidad), igual que el resto de sprites del mapa.
- El aspa mide 108 px de diámetro (`WINDMILL_BLADES_SPAN_PX`), menor que la altura de la torre. Se dibuja sobre la torre, centrada en el buje (`WINDMILL_TOWER_HUB`) y gira una vuelta cada 6 s (`WINDMILL_TURN_MS`), según el tiempo del render.
- La rama genérica de imágenes no dibuja la hoja completa: el molino tiene excluido ese caso y usa solo su bloque propio.

## Mercado de Sunville

- Es un edificio fijo de la plaza, no es un objeto colocable. Se dibuja con `public/assets/mercado_exterior.png`, recortado al edificio (`MERCADO_EXTERIOR_CROP`), con la base en la parte inferior de su entidad `market` (330×225 px) a la altura del molino.
- Al acercarse a la puerta y pulsar E, se entra a `MARKET_INTERIOR`. Aparece en la parte inferior de la sala (`SPAWN`).
- El interior se dibuja con `public/assets/mercado_interior.png` (1100 px de ancho, arriba en y=190). El piso caminable es `MARKET_FLOOR`.
- La salida es la abertura inferior de la imagen: la entidad `exit` no dibuja nada encima. Se usa con E para volver a la plaza.
- Luis, Marta y Oto están detrás de sus mostradores (base en y=470). Los frentes de los mostradores (`MERCADO_COUNTER_FRONTS`) se ordenan por profundidad sobre los NPC y bajo el jugador del pasillo. Al pulsar E desde el piso abren sus tiendas.
- Regla de interiores con mostradores: Para cualquier NPC que esté detrás de un mostrador (como en el Mercado, y a futuro en el Banco o la Tienda de Animales), se debe usar la misma lógica de capas y recortes que funcionó para Luis, Marta y Oto. Prohibido usar fillRect o máscaras improvisadas que generen cajas flotantes.
