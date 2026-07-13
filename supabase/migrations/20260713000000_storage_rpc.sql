-- Migration to support checking Supabase Storage usage from the Admin Dashboard

create or replace function get_storage_usage()
returns table (
  bucket_id text,
  file_count bigint,
  total_size_bytes bigint
)
language sql
security definer -- Runs with database owner privileges to access the storage schema
as $$
  select 
    bucket_id,
    count(id)::bigint as file_count,
    coalesce(sum((metadata->>'size')::bigint), 0) as total_size_bytes
  from storage.objects
  group by bucket_id;
$$;
