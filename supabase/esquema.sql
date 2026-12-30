-- Base de datos en línea de la app de cocina (borrador, todavía sin aplicar).
-- Cada cocina tiene miembros con un rango. Todo lo que se carga queda con quién y cuándo.
-- Rangos: admin (cambia todo), encargado (carga, agrega tareas, deja el pase), equipo (marca y avisa).

create table if not exists cocinas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  creada timestamptz not null default now()
);

create table if not exists miembros (
  cocina_id uuid not null references cocinas(id) on delete cascade,
  usuario uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  rol text not null check (rol in ('admin', 'encargado', 'equipo')),
  turno text not null default 'ambos' check (turno in ('AM', 'PM', 'ambos')),
  activo boolean not null default true,
  primary key (cocina_id, usuario)
);

-- Configuración: productos y mínimos, tareas fijas, artículos de pedido, recetas, procesos,
-- equipos de frío, freidoras y tareas de limpieza. Solo el administrador la cambia.
create table if not exists config (
  cocina_id uuid not null references cocinas(id) on delete cascade,
  coleccion text not null,
  id text not null,
  datos jsonb not null,
  autor uuid not null default auth.uid(),
  cambiado timestamptz not null default now(),
  borrado boolean not null default false,
  primary key (cocina_id, coleccion, id)
);

-- Registros del día: conteos, tareas marcadas, faltantes, pases, pedidos, etiquetas,
-- temperaturas, aceite, mermas y limpieza. Todos escriben; nadie edita lo de otro.
-- Una corrección es un registro nuevo que apunta al anterior, así no se pierde nada.
create table if not exists registros (
  id text primary key,
  cocina_id uuid not null references cocinas(id) on delete cascade,
  tipo text not null,
  datos jsonb not null,
  autor uuid not null default auth.uid(),
  creado timestamptz not null default now(),
  corrige text references registros(id),
  anulado boolean not null default false
);
create index if not exists registros_cocina_tipo on registros (cocina_id, tipo, creado desc);

create or replace function rol_en(c uuid) returns text language sql stable security definer set search_path = public as $$
  select rol from miembros where cocina_id = c and usuario = auth.uid() and activo
$$;

alter table cocinas enable row level security;
alter table miembros enable row level security;
alter table config enable row level security;
alter table registros enable row level security;

create policy "ver mi cocina" on cocinas for select using (rol_en(id) is not null);
create policy "ver el equipo" on miembros for select using (rol_en(cocina_id) is not null);
create policy "admin maneja el equipo" on miembros for all using (rol_en(cocina_id) = 'admin') with check (rol_en(cocina_id) = 'admin');

create policy "ver config" on config for select using (rol_en(cocina_id) is not null);
create policy "admin cambia config" on config for all using (rol_en(cocina_id) = 'admin') with check (rol_en(cocina_id) = 'admin' and autor = auth.uid());

create policy "ver registros" on registros for select using (rol_en(cocina_id) is not null);
create policy "todos cargan registros" on registros for insert with check (rol_en(cocina_id) is not null and autor = auth.uid());
create policy "admin anula registros" on registros for update using (rol_en(cocina_id) = 'admin') with check (rol_en(cocina_id) = 'admin');
-- Nadie borra registros: el administrador solo puede marcarlos como anulados.
