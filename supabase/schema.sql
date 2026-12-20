-- Commission requests. Only the server (secret key) can reach them: RLS on, no policies.
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new', 'accepted', 'rejected', 'paid', 'delivered')),
  commission text not null,
  customer_name text not null check (char_length(customer_name) <= 100),
  email text not null check (char_length(email) <= 200),
  description text not null check (char_length(description) <= 4000),
  reference_paths text[] not null default '{}'
);
alter table public.requests enable row level security;
grant select, insert, update, delete on public.requests to service_role;

-- Private bucket for reference images, 5 MB per file
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('references', 'references', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);
