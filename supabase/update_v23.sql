-- UPDATE v23 (opsional): roulette lama dengan taruhan gems sudah dihapus dari game.
-- Fungsi servernya tidak dipakai lagi, hapus agar tidak bisa dipanggil langsung.
drop function if exists public.spin_roulette(text, int, int);
