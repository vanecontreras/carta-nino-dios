# Carta al niño Dios

App para que el grupo reserve regalos de las cartas al niño Dios sin repetirlos.

- Cada persona elige su nombre una vez y la app lo recuerda en ese celular.
- Ves las cartas de los demás, nunca quién reservó lo tuyo.
- Los regalos únicos se reservan una sola vez; los repetibles, las veces que sea.

## Cómo está hecha

- Página estática (HTML, CSS y JS sin compilar) publicada con GitHub Pages.
- Datos en Supabase: tablas `people`, `gifts` y `reservations`. El script está en `supabase.sql`.
- Se puede instalar en el celular como app (PWA).

## Configuración

En `config.js` van la Project URL y la publishable key de Supabase. Las dos son públicas.
Nunca pongas ahí la secret key ni la contraseña de la base de datos.

## Si alguien eligió mal su nombre

En Amigos hay un enlace "Cambiar de nombre". También sirve

abrir la app con `?salir` al final del link (por ejemplo `.../carta-nino-dios/?salir`) y vuelva a elegir.
