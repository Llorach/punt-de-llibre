# Punt de llibre

Un web en català per a clubs de lectura.

- `index.html`: el llibre de presentació
- `maqueta/`: la maqueta que té la Núria. **No es toca** si la Laura no ho demana.
- `proves/`: la versió de treball de la Laura. Aquí van tots els canvis.

Com es treballa:

1. S'edita `proves/codi/index.html`.
2. `node proves/codi/build.js` actualitza la versió de proves.
3. Quan la Laura ho demana, `node proves/codi/build.js nuria` passa els canvis a `maqueta/`.

Per corregir només la versió de la Núria: s'edita `maqueta/codi/index.html` i s'executa `node proves/codi/build.js arregla`.

L'entrada amb un codi al correu només és a `proves/` (decisió de la Laura, 1 de gener de 2027).
