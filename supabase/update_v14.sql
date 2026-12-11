-- UPDATE v14: HUTAN pribadi (angka unik otomatis per akun) + Guild (1 guild = 1 HUTAN bersama).
-- Supabase > SQL Editor > New query > tempel semua > Run (sekali, aman diulang).

-- nomor unik untuk HUTAN (dipakai akun solo dan guild, tidak pernah bentrok)
create sequence if not exists public.forest_seq start 1001;
alter table public.profiles add column if not exists forest_no bigint unique;

create table if not exists public.guilds(
  id uuid primary key default gen_random_uuid(),
  name text not null check (name ~ '^[A-Za-z0-9_]{3,16}$'),
  code text not null,
  owner uuid references auth.users on delete set null,
  forest_no bigint not null unique default nextval('public.forest_seq'),
  created_at timestamptz not null default now()
);
create unique index if not exists guilds_name_key on public.guilds (lower(name));
create unique index if not exists guilds_code_key on public.guilds (code);

create table if not exists public.guild_members(
  user_id uuid primary key references auth.users on delete cascade,
  guild_id uuid not null references public.guilds on delete cascade,
  joined_at timestamptz not null default now()
);
create index if not exists guild_members_guild on public.guild_members(guild_id);

-- tanpa policy: semua akses lewat fungsi di bawah
alter table public.guilds enable row level security;
alter table public.guild_members enable row level security;

-- data guild milik pemanggil (null jika tidak punya guild)
create or replace function public.my_guild() returns json language plpgsql security definer set search_path = public as $$
declare g public.guilds;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select gd.* into g from public.guild_members m join public.guilds gd on gd.id = m.guild_id where m.user_id = auth.uid();
  if not found then return null; end if;
  return json_build_object(
    'id', g.id, 'name', g.name, 'code', g.code, 'forest_no', g.forest_no, 'owner', g.owner is not distinct from auth.uid(),
    'members', (select coalesce(json_agg(json_build_object('username', p.username, 'owner', g.owner is not distinct from m.user_id) order by m.joined_at), '[]'::json)
                from public.guild_members m join public.profiles p on p.id = m.user_id where m.guild_id = g.id));
end $$;

-- nomor HUTAN pemanggil: nomor guild jika ada guild, jika tidak nomor solo (dibuat otomatis saat pertama kali masuk HUTAN)
create or replace function public.my_forest() returns json language plpgsql security definer set search_path = public as $$
declare g public.guilds; n bigint;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select gd.* into g from public.guild_members m join public.guilds gd on gd.id = m.guild_id where m.user_id = auth.uid();
  if found then return json_build_object('no', g.forest_no, 'guild_name', g.name, 'guild_id', g.id); end if;
  select forest_no into n from public.profiles where id = auth.uid() for update;
  if n is null then
    n := nextval('public.forest_seq');
    update public.profiles set forest_no = n where id = auth.uid();
  end if;
  return json_build_object('no', n, 'guild_name', null, 'guild_id', null);
end $$;

create or replace function public.create_guild(p_name text) returns json language plpgsql security definer set search_path = public as $$
declare nm text := btrim(coalesce(p_name, '')); c text; g public.guilds;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if nm !~ '^[A-Za-z0-9_]{3,16}$' then raise exception 'Guild name: 3-16 letters, numbers or _'; end if;
  if exists(select 1 from public.guild_members where user_id = auth.uid()) then raise exception 'Leave your current guild first'; end if;
  if exists(select 1 from public.guilds where lower(name) = lower(nm)) then raise exception 'That guild name is taken'; end if;
  loop
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists(select 1 from public.guilds where code = c);
  end loop;
  insert into public.guilds(name, code, owner) values (nm, c, auth.uid()) returning * into g;
  insert into public.guild_members(user_id, guild_id) values (auth.uid(), g.id);
  return public.my_guild();
end $$;

create or replace function public.join_guild(p_code text) returns json language plpgsql security definer set search_path = public as $$
declare g public.guilds;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into g from public.guilds where code = upper(btrim(coalesce(p_code, '')));
  if not found then raise exception 'Invalid invite code'; end if;
  if exists(select 1 from public.guild_members where user_id = auth.uid()) then raise exception 'Leave your current guild first'; end if;
  if (select count(*) from public.guild_members where guild_id = g.id) >= 30 then raise exception 'Guild is full (30 members)'; end if;
  insert into public.guild_members(user_id, guild_id) values (auth.uid(), g.id);
  return public.my_guild();
end $$;

-- keluar guild: jika pemimpin keluar, pemimpin pindah ke anggota terlama; guild kosong dihapus
create or replace function public.leave_guild() returns void language plpgsql security definer set search_path = public as $$
declare gid uuid; o uuid;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select guild_id into gid from public.guild_members where user_id = auth.uid();
  if gid is null then raise exception 'You are not in a guild'; end if;
  delete from public.guild_members where user_id = auth.uid();
  select owner into o from public.guilds where id = gid;
  if not exists(select 1 from public.guild_members where guild_id = gid) then
    delete from public.guilds where id = gid;
  elsif o is not distinct from auth.uid() or o is null then
    update public.guilds set owner = (select user_id from public.guild_members where guild_id = gid order by joined_at limit 1) where id = gid;
  end if;
end $$;

-- pemimpin mengeluarkan anggota
create or replace function public.kick_guild_member(p_username text) returns void language plpgsql security definer set search_path = public as $$
declare gid uuid; t uuid;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select g.id into gid from public.guilds g join public.guild_members m on m.guild_id = g.id where m.user_id = auth.uid() and g.owner = auth.uid();
  if gid is null then raise exception 'Only the guild leader can do that'; end if;
  select p.id into t from public.profiles p join public.guild_members m on m.user_id = p.id where lower(p.username) = lower(p_username) and m.guild_id = gid;
  if t is null then raise exception 'Not a member of your guild'; end if;
  if t = auth.uid() then raise exception 'Use Leave guild instead'; end if;
  delete from public.guild_members where user_id = t;
end $$;

revoke execute on function public.my_guild, public.my_forest, public.create_guild, public.join_guild, public.leave_guild, public.kick_guild_member from public, anon;
grant  execute on function public.my_guild, public.my_forest, public.create_guild, public.join_guild, public.leave_guild, public.kick_guild_member to authenticated;

-- daftar "Popular worlds" tidak menampilkan HUTAN pribadi/guild
create or replace function public.top_worlds() returns table(name text, visits bigint, owner_name text) language sql security definer set search_path = public as $$
  select s.name, s.visits, w.owner_name from public.world_stats s left join public.worlds w on w.name = s.name
  where s.name <> 'START' and s.name !~ '^HUTAN[0-9]*$' order by s.visits desc, s.name limit 10
$$;
