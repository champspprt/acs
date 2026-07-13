-- Migration to initialize the storage bucket and define RLS policies for product-images

-- 1. Create the bucket if it does not exist
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- 2. Allow public access to view files
create policy "Public Access" on storage.objects
  for select using (bucket_id = 'product-images');

-- 3. Allow authenticated users to upload files
create policy "Allow Authenticated Uploads" on storage.objects
  for insert with check (
    bucket_id = 'product-images' 
    and auth.role() = 'authenticated'
  );

-- 4. Allow authenticated users to update/delete files
create policy "Allow Authenticated Management" on storage.objects
  for all using (
    bucket_id = 'product-images' 
    and auth.role() = 'authenticated'
  );
