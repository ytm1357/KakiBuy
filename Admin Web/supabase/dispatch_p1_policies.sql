alter table public.delivery_routes enable row level security;
alter table public.delivery_route_items enable row level security;

drop policy if exists "Authenticated users can read delivery routes"
  on public.delivery_routes;
drop policy if exists "Authenticated users can create delivery routes"
  on public.delivery_routes;
drop policy if exists "Authenticated users can update delivery routes"
  on public.delivery_routes;
drop policy if exists "Authenticated users can delete delivery routes"
  on public.delivery_routes;

create policy "Authenticated users can read delivery routes"
  on public.delivery_routes
  for select
  to authenticated
  using (true);

create policy "Authenticated users can create delivery routes"
  on public.delivery_routes
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update delivery routes"
  on public.delivery_routes
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete delivery routes"
  on public.delivery_routes
  for delete
  to authenticated
  using (true);

drop policy if exists "Authenticated users can read delivery route items"
  on public.delivery_route_items;
drop policy if exists "Authenticated users can create delivery route items"
  on public.delivery_route_items;
drop policy if exists "Authenticated users can update delivery route items"
  on public.delivery_route_items;
drop policy if exists "Authenticated users can delete delivery route items"
  on public.delivery_route_items;

create policy "Authenticated users can read delivery route items"
  on public.delivery_route_items
  for select
  to authenticated
  using (true);

create policy "Authenticated users can create delivery route items"
  on public.delivery_route_items
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update delivery route items"
  on public.delivery_route_items
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete delivery route items"
  on public.delivery_route_items
  for delete
  to authenticated
  using (true);
