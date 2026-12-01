-- UPDATE v13: Mailbox. Pesan disimpan di server supaya owner bisa membaca walau pengirim sudah pergi.
-- Supabase > SQL Editor > New query > tempel semua > Run (sekali).
create table if not exists public.mailbox(
  id bigserial primary key,
  world text not null check (world ~ '^[A-Z0-9]{1,16}$'),
  k int not null,
  from_id uuid references auth.users on delete set null,
  from_name text not null,
  body text not null check (length(body) between 1 and 120),
  created_at timestamptz not null default now()
);
create index if not exists mailbox_wk on public.mailbox(world, k, id);
alter table public.mailbox enable row level security;   -- tanpa policy: hanya lewat fungsi di bawah

create or replace function public.send_mail(p_world text, p_k int, p_body text) returns void language plpgsql security definer set search_path = public as $$
declare u text; b text := btrim(coalesce(p_body, ''));
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_world !~ '^[A-Z0-9]{1,16}$' then raise exception 'bad world'; end if;
  if length(b) < 1 or length(b) > 120 then raise exception 'message must be 1-120 characters'; end if;
  if (select count(*) from public.mailbox where from_id = auth.uid() and created_at > now() - interval '1 minute') >= 5 then
    raise exception 'slow down, too many messages'; end if;
  select username into u from public.profiles where id = auth.uid();
  insert into public.mailbox(world, k, from_id, from_name, body) values (p_world, p_k, auth.uid(), coalesce(u, '?'), b);
  delete from public.mailbox where world = p_world and k = p_k
    and id not in (select id from public.mailbox where world = p_world and k = p_k order by id desc limit 50);
end $$;

-- pembaca: owner world jika terkunci; jika world tidak terkunci, siapa saja yang login
create or replace function public.read_mail(p_world text, p_k int) returns table(from_name text, body text, created_at timestamptz) language plpgsql security definer set search_path = public as $$
declare w public.worlds;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into w from public.worlds where name = p_world;
  if found and w.locked and w.owner is distinct from auth.uid() and not public.is_staff() then
    raise exception 'only the world owner can read the mailbox'; end if;
  return query select m.from_name, m.body, m.created_at from public.mailbox m where m.world = p_world and m.k = p_k order by m.id desc limit 50;
end $$;

create or replace function public.clear_mail(p_world text, p_k int) returns void language plpgsql security definer set search_path = public as $$
declare w public.worlds;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into w from public.worlds where name = p_world;
  if found and w.locked and w.owner is distinct from auth.uid() and not public.is_staff() then
    raise exception 'only the world owner can empty the mailbox'; end if;
  delete from public.mailbox where world = p_world and k = p_k;
end $$;

revoke execute on function public.send_mail, public.read_mail, public.clear_mail from public, anon;
grant  execute on function public.send_mail, public.read_mail, public.clear_mail to authenticated;
