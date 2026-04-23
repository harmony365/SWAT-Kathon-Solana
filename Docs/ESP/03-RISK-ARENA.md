# Risk Arena (RiskArenaBuilder)

## Objetivo
Permitir disenar una estrategia forense completa en 7 pasos y producir un YAML operativo para SWAT.

## Flujo de pasos
1. Identity: metadatos, owners, tags y notas.
2. Target: tipo de entidad, chain y alcance de direcciones.
3. Hypothesis: atacante, objetivo, narrativa y modelo de prediccion.
4. Signals: seleccion de macros y senales individuales.
5. Sequence: secuencia temporal del ataque con pasos editables.
6. Scoring: base score, cap y modificadores por senal.
7. Response: acciones automaticas y SLA.

## Cambios implementados en esta iteracion
- Se eliminaron los botones 1..7 de la cabecera superior (header).
- Se mantuvo una sola barra de pasos dentro del wizard.
- Se estandarizo el patron visual/formulario de pasos 1,2,3 para alinearlo con 4,5,6,7 (mismo estilo de bloques y acciones).
- Se mejoraron textos y enfoque operacional de pasos 4,5,6,7.
- Se aplico coloreado por seccion en el bloque YAML.
- Se agrego scroll vertical propio al area YAML para visualizar estrategias largas.

## Preview lateral
- Tab YAML: render coloreado por seccion.
- Tab Validate: chequeos base de completitud.
- Tab Score: score total + breakdown de modificadores.

## Reglas de score
- Score total = `base + sum(modificadores de senales)`.
- Se aplica cap (`scoreCap`) para limitar maximo.
