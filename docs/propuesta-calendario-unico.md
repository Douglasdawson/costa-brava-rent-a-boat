# Propuesta: calendario unico del Pacific 625 (alquiler, Boat Club y escuela)

Estado: PROPUESTA, no se construye. Regla de Ivan: una funcion sin evidencia de un cliente real se documenta aqui y no se desarrolla.

## Problema
Un solo casco (Pacific Craft 625) servira a tres negocios de DAMAR COSTA BRAVA S.L.: alquiler por horas, cuota del Boat Club (12 socios, abril a octubre) y practicas de la escuela. Si cada vertical lleva su propio calendario, un mismo tramo se puede prometer dos veces.

## Propuesta
El CRM DAMAR (`rentals_real`) es ya el dueno de las reservas (la tabla `bookings` de la web es legacy). El calendario unico es ese: el Boat Club y la escuela escriben bloqueos del casco en el CRM en vez de llevar disponibilidad propia. La restriccion de solape (EXCLUDE de Postgres) ya impide el doble reservado a nivel de datos.

## Cuando decidirlo
Cuando abra la primera de las dos verticales nuevas (temporada abril 2027) o antes si aparece el primer socio o alumno con fecha concreta. Hasta entonces el Boat Club solo toma lista de espera y la escuela no puede impartir (AGR163 sin presentar).

## Fuera de alcance
Pasarela de pago, app de socio y portal del alumno: son apps aparte (datos personales sensibles) y no comparten base de datos con la web publica.
