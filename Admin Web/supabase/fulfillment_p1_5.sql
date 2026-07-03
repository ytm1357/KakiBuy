alter table public.pickup_points
  add column if not exists warehouse_id uuid references public.warehouses(id);

alter table public.orders
  add column if not exists warehouse_id uuid references public.warehouses(id);

create index if not exists pickup_points_warehouse_id_idx
  on public.pickup_points(warehouse_id);

create index if not exists orders_warehouse_id_idx
  on public.orders(warehouse_id);

update public.orders as orders
set warehouse_id = pickup_points.warehouse_id
from public.pickup_points as pickup_points
where orders.pickup_point_id = pickup_points.id
  and orders.warehouse_id is null
  and pickup_points.warehouse_id is not null;
