-- The same tables for our own PostgreSQL and for Supabase. Safe to run again: it only adds what is missing.
-- They live in their own schema, which Supabase does not show to the outside. Only our server reads them.
create schema if not exists pizhy;

create table if not exists pizhy.users (
  id uuid primary key default gen_random_uuid(),
  google_sub text not null unique,
  name text not null check (name ~ '^[A-Za-z0-9._]{3,20}$'),
  created_at timestamptz not null default now(),
  progress jsonb not null default '{}',
  look jsonb,
  settings jsonb not null default '{}',
  rev bigint not null default 0
);
create unique index if not exists users_name on pizhy.users (lower(name));

-- Only a fingerprint of each sign-in key is kept, so a leaked table signs nobody in.
create table if not exists pizhy.sessions (
  key_hash text primary key,
  user_id uuid not null references pizhy.users on delete cascade,
  created_at timestamptz not null default now(),
  used_at timestamptz not null default now()
);
create index if not exists sessions_user on pizhy.sessions (user_id);

create table if not exists pizhy.catches (
  user_id uuid not null references pizhy.users on delete cascade,
  id text not null check (id ~ '^[0-9a-f]{32}$'),
  fish text not null,
  cm int not null,
  kg double precision,
  photo_hash text not null,
  has_photo boolean not null default false,
  from_camera boolean not null,
  caught_at timestamptz not null,
  added_at timestamptz not null,
  in_tank boolean not null,
  tank_place int not null,
  bait text not null default '',
  hide_bait boolean not null default false,
  method text not null default '',
  place text not null default '',
  see text not null,
  fate text not null default '',
  notes text not null default '',
  photo_check text not null default 'waiting',
  deleted boolean not null default false,
  rev bigint not null,
  primary key (user_id, id)
);
create index if not exists catches_rev on pizhy.catches (user_id, rev);

-- What was already done, so a request that is sent twice counts once and gives the same answer.
create table if not exists pizhy.done (
  user_id uuid not null references pizhy.users on delete cascade,
  action_id text not null,
  result jsonb not null,
  at timestamptz not null default now(),
  primary key (user_id, action_id)
);
create index if not exists done_at on pizhy.done (at);

-- Photos still to be removed from storage.
create table if not exists pizhy.photo_trash (key text primary key);

alter table pizhy.users enable row level security;
alter table pizhy.sessions enable row level security;
alter table pizhy.catches enable row level security;
alter table pizhy.done enable row level security;
alter table pizhy.photo_trash enable row level security;
