-- Carta al niño Dios · tablas, permisos y cartas 2026

create table people (
  id text primary key,
  name text not null,
  character text not null,
  sort int not null
);

create table gifts (
  id text primary key,
  person_id text not null references people(id),
  title text not null,
  note text not null default '',
  is_unique boolean not null default false,
  is_outside boolean not null default false,
  sort int not null default 0
);

create table reservations (
  id uuid primary key default gen_random_uuid(),
  gift_id text not null references gifts(id) on delete cascade,
  buyer_id text not null references people(id),
  bought boolean not null default false,
  created_at timestamptz not null default now(),
  unique (gift_id, buyer_id)
);

-- Reglas: nadie reserva regalos de su propia carta, y un regalo único solo se reserva una vez
create or replace function check_reservation() returns trigger
language plpgsql set search_path = public as $$
declare g gifts;
begin
  select * into g from gifts where id = new.gift_id;
  if g.person_id = new.buyer_id then
    raise exception 'No puedes reservar regalos de tu propia carta';
  end if;
  if g.is_unique and exists (
    select 1 from reservations r where r.gift_id = new.gift_id and r.id <> new.id
  ) then
    raise exception 'Este regalo ya está reservado';
  end if;
  return new;
end $$;

create trigger reservations_check
before insert or update on reservations
for each row execute function check_reservation();

-- Seguridad: la app solo puede leer personas y regalos, y manejar reservas
alter table people enable row level security;
alter table gifts enable row level security;
alter table reservations enable row level security;

grant select on people, gifts to anon;
grant select, insert, update, delete on reservations to anon;

create policy "leer personas" on people for select to anon using (true);
create policy "leer regalos" on gifts for select to anon using (true);
create policy "leer reservas" on reservations for select to anon using (true);
create policy "crear reservas" on reservations for insert to anon with check (true);
create policy "marcar comprado" on reservations for update to anon using (true) with check (true);
create policy "soltar reservas" on reservations for delete to anon using (true);

-- Personas
insert into people (id, name, character, sort) values
  ('daniel', 'Daniel', 'deer', 1),
  ('vane', 'Vanecita', 'gingerbread', 2),
  ('lucy', 'Lucy', 'tree', 3),
  ('meli', 'Melissita', 'bauble', 4),
  ('nico', 'Nicolás', 'santa', 5),
  ('wasabi', 'Wasabi', 'snowman', 6),
  ('jei', 'Jei', 'deer-long', 7),
  ('pips', 'Pips', 'sleigh', 8);

-- Cartas
insert into gifts (id, person_id, title, note, is_unique, sort) values
  ('daniel-pijama', 'daniel', 'Pijama que alumbre en la oscuridad', 'Talla M', true, 1),
  ('daniel-juego', 'daniel', 'Juego de mesa', 'O cosas de Fucks News', false, 2),
  ('daniel-sudadera', 'daniel', 'Pantalón de sudadera', 'Talla M', false, 3),
  ('daniel-pelador', 'daniel', 'Pelador de papas o café en grano', '', false, 4),

  ('vane-greenfit', 'vane', 'Set de leggins y top Greenfit', 'Colores oscuros, nada café ni beige', false, 1),
  ('vane-calleras', 'vane', 'Calleras Live4wod', 'Ideal entre varios', true, 2),
  ('vane-lazo', 'vane', 'Lazo Live4wod', 'Ideal entre varios', true, 3),
  ('vane-anillos', 'vane', 'Anillitos o collares', '', false, 4),

  ('lucy-pedal', 'lucy', 'Aporte para un pedal de voz', 'Mooer VE200. Cualquier monto, entre varios', false, 1),
  ('lucy-cine', 'lucy', 'Una ida al cine juntos', '', false, 2),
  ('lucy-bubble', 'lucy', 'Pearl Milk bubble tea de T4', 'Sin jarabe. Mejor si se lo toman juntos', false, 3),
  ('lucy-matcha', 'lucy', 'Iced Venti Matcha Soy Latte de Starbucks', 'Sin jarabe. Mejor si se lo toman juntos', false, 4),

  ('meli-deporte', 'meli', 'Ropa de deporte', 'Camisetas, medias o shorts', false, 1),
  ('meli-pilates', 'meli', 'Bandas de pilates', '', true, 2),
  ('meli-aretes', 'meli', 'Aretes de colores', '', false, 3),
  ('meli-helado', 'meli', 'Helado o paletas', 'De avellana o yogurt, no Goyurt', false, 4),

  ('nico-cafe', 'nico', 'Café en grano', '', false, 1),
  ('nico-termometro', 'nico', 'Termómetro para comida', '', true, 2),
  ('nico-cubos', 'nico', 'Cubos de acero para whisky', '', true, 3),
  ('nico-coldbrew', 'nico', 'Recipiente para cold brew', '', true, 4),

  ('wasabi-jarron', 'wasabi', 'Jarrón para flores', '', true, 1),
  ('wasabi-mata', 'wasabi', 'Mata grande', '', true, 2),
  ('wasabi-deco', 'wasabi', 'Decoración colorida', '', false, 3),
  ('wasabi-corazon', 'wasabi', 'Algo chévere del corazón', '', false, 4),

  ('jei-medias', 'jei', 'Medias vino tinto', '', false, 1),
  ('jei-gatito', 'jei', 'Figura de gatito', '', false, 2),
  ('jei-pin', 'jei', 'Pin de banda de rock', '', false, 3),
  ('jei-tictac', 'jei', 'Dulces Tic Tac', '', false, 4),

  ('pips-posters', 'pips', 'Posters o cuadros', '', false, 1),
  ('pips-shorts', 'pips', 'Shorts cortos de ejercicio', '', false, 2),
  ('pips-medias', 'pips', 'Medias blancas Punto Blanco', 'Que no sean tobilleras', false, 3),
  ('pips-materas', 'pips', 'Materas o matas', 'O una ninja trapea-aspiradora', false, 4);

-- "Regalo fuera de la lista" para cada persona
insert into gifts (id, person_id, title, is_unique, is_outside, sort)
select id || '-fuera', id, 'Regalo fuera de la lista', false, true, 99 from people;
