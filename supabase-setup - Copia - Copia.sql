-- Rode no Supabase: SQL Editor > New query > Run
-- Depois: Authentication > Providers > Email > desative "Allow new users to sign up" e crie seu usuário administrador em Authentication > Users.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(12,2) not null,
  old_price numeric(12,2),
  store text not null check (store in ('ML','SH')),
  category text not null,
  link text not null,
  image text,
  updated timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "leitura publica" on public.products for select using (true);
create policy "admin escreve" on public.products for all to authenticated using (true) with check (true);
insert into storage.buckets (id, name, public) values ('product-images','product-images',true) on conflict (id) do nothing;
create policy "imagens leitura" on storage.objects for select using (bucket_id = 'product-images');
create policy "imagens upload admin" on storage.objects for insert to authenticated with check (bucket_id = 'product-images');
create policy "imagens exclusao admin" on storage.objects for delete to authenticated using (bucket_id = 'product-images');
