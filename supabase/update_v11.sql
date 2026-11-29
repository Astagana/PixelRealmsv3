-- UPDATE v11 (database yang sudah berjalan): world HUTAN (monster grinding) hanya bisa dimiliki/dibangun moderator atau developer.
-- Supabase > SQL Editor > New query > tempel semua > Run (sekali). Memperluas proteksi START ke HUTAN.
create or replace function public.save_world(p_name text, p_data text) returns void language plpgsql security definer set search_path = public as $$
declare w public.worlds; u text;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if length(p_data) > 400000 then raise exception 'world too big'; end if;
  select * into w from public.worlds where name = p_name for update;
  if found and w.locked then
    if w.owner is distinct from auth.uid() then
      select lower(username) into u from public.profiles where id = auth.uid();
      if u is null or not (u = any(w.access)) then raise exception 'world is locked'; end if;
    end if;
  elsif p_name in ('START','HUTAN') and not public.is_staff() then
    raise exception '% is protected (moderators only)', p_name;
  end if;
  insert into public.worlds(name, data) values (p_name, p_data)
    on conflict (name) do update set data = excluded.data, updated_at = now();
end $$;

create or replace function public.claim_world(p_name text, p_data text) returns void language plpgsql security definer set search_path = public as $$
declare w public.worlds; u text; n int;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if p_name in ('START','HUTAN') and not public.is_staff() then raise exception 'only moderators or developers can own %', p_name; end if;
  select username, coalesce((inv->>'40')::int, 0) + coalesce((inv->>'41')::int, 0) into u, n from public.profiles where id = auth.uid();
  if n < 1 then raise exception 'you need a Gold Lock or Diamond Lock'; end if;
  select * into w from public.worlds where name = p_name for update;
  if found and w.locked then raise exception 'world is already locked'; end if;
  insert into public.worlds(name, owner, owner_name, locked, access, banned, data) values (p_name, auth.uid(), u, true, '{}', '{}', p_data)
    on conflict (name) do update set owner = auth.uid(), owner_name = u, locked = true, access = '{}', banned = '{}', data = excluded.data, updated_at = now();
end $$;
grant execute on function public.save_world, public.claim_world to authenticated;
