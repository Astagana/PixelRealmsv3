-- UPDATE v12 (database yang sudah berjalan): perbaiki unlock world.
-- Supabase > SQL Editor > New query > tempel semua > Run (sekali).
create or replace function public.unlock_world(p_name text) returns void language plpgsql security definer set search_path = public as $$
declare w public.worlds;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into w from public.worlds where name = p_name for update;
  if not found then raise exception 'world is not locked'; end if;
  if not w.locked then raise exception 'world is not locked'; end if;   -- klien menangani ini sebagai lock sisa (orphan)
  if w.owner is distinct from auth.uid() then raise exception 'not your world'; end if;
  update public.worlds set locked = false, owner = null, owner_name = null, access = '{}', banned = '{}', updated_at = now() where name = p_name;
end $$;
grant execute on function public.unlock_world to authenticated;
