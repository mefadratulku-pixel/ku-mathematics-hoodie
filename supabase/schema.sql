-- Run in Supabase Dashboard > SQL Editor (Project: mcbiywudbkstzmgwbryx)
create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  student_id text not null,
  batch text not null,
  customer_name text not null,
  whatsapp_no text not null,
  bkash_no text not null,
  transaction_id text not null,
  size text not null,
  size_breakdown jsonb not null default '[]'::jsonb,
  zipper_option text not null default 'without_zipper' check (zipper_option in ('without_zipper', 'with_zipper', 'mixed')),
  quantity integer not null default 1 check (quantity >= 1 and quantity <= 30),
  payment_type text not null check (payment_type in ('full', 'preorder')),
  unit_price integer not null default 699,
  total_amount integer not null default 0,
  paid_amount integer not null default 0,
  due_amount integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'printing', 'ready', 'delivered')),
  created_at timestamptz not null default now()
);

create index if not exists orders_student_id_idx
  on public.orders (lower(trim(student_id)));

alter table public.orders enable row level security;

-- Private admin passcode store (RLS locked: no public policies)
create table if not exists public.admin_settings (
  key text primary key,
  passcode_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;

-- Set coordinator passcode via SQL Editor (replace placeholder before running manually)
insert into public.admin_settings (key, passcode_hash)
values ('trackorder_passcode', crypt('CHANGE_ME_IN_SUPABASE', gen_salt('bf')))
on conflict (key) do nothing;

-- 1. Place order & atomically assign Student-ID-based Order ID (e.g. MATH-231246)
create or replace function public.place_math_order(
  p_student_id text,
  p_batch text,
  p_customer_name text,
  p_whatsapp_no text,
  p_bkash_no text,
  p_transaction_id text,
  p_size text,
  p_size_breakdown jsonb,
  p_zipper_option text,
  p_quantity integer,
  p_payment_type text,
  p_unit_price integer,
  p_total_amount integer,
  p_paid_amount integer,
  p_due_amount integer
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_id text;
  v_existing_count integer;
  v_order_code text;
  v_row public.orders;
begin
  v_clean_id := upper(regexp_replace(trim(p_student_id), '[^a-zA-Z0-9]', '', 'g'));
  if v_clean_id = '' then
    raise exception 'Invalid Student ID';
  end if;

  select count(*) into v_existing_count
  from public.orders
  where lower(trim(student_id)) = lower(trim(p_student_id));

  if v_existing_count = 0 then
    v_order_code := 'MATH-' || v_clean_id;
  else
    v_order_code := 'MATH-' || v_clean_id || '-' || (v_existing_count + 1)::text;
  end if;

  insert into public.orders (
    order_code,
    student_id,
    batch,
    customer_name,
    whatsapp_no,
    bkash_no,
    transaction_id,
    size,
    size_breakdown,
    zipper_option,
    quantity,
    payment_type,
    unit_price,
    total_amount,
    paid_amount,
    due_amount,
    status
  ) values (
    v_order_code,
    trim(p_student_id),
    trim(p_batch),
    trim(p_customer_name),
    trim(p_whatsapp_no),
    trim(p_bkash_no),
    upper(trim(p_transaction_id)),
    trim(p_size),
    coalesce(p_size_breakdown, '[]'::jsonb),
    p_zipper_option,
    p_quantity,
    p_payment_type,
    p_unit_price,
    p_total_amount,
    p_paid_amount,
    p_due_amount,
    'pending'
  )
  returning * into v_row;

  return v_row;
end;
$$;

-- 2. Public Order Tracker by Student ID (excludes phone, bKash No, TrxID to protect privacy)
create or replace function public.track_orders_by_student_id(p_student_id text)
returns table (
  order_code text,
  student_id text,
  batch text,
  size text,
  size_breakdown jsonb,
  zipper_option text,
  quantity integer,
  payment_type text,
  unit_price integer,
  total_amount integer,
  paid_amount integer,
  due_amount integer,
  status text,
  created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    o.order_code,
    o.student_id,
    o.batch,
    o.size,
    o.size_breakdown,
    o.zipper_option,
    o.quantity,
    o.payment_type,
    o.unit_price,
    o.total_amount,
    o.paid_amount,
    o.due_amount,
    o.status,
    o.created_at
  from public.orders o
  where lower(trim(o.student_id)) = lower(trim(p_student_id))
     or lower(trim(o.order_code)) = lower(trim(p_student_id))
  order by o.created_at desc;
$$;

-- 3. Protected Payment Slip Unlock (buyer TrxID check)
create or replace function public.unlock_payment_slip(
  p_order_code text,
  p_transaction_id text
)
returns public.orders
language sql
security definer
set search_path = public
as $$
  select *
  from public.orders
  where lower(trim(order_code)) = lower(trim(p_order_code))
    and upper(trim(transaction_id)) = upper(trim(p_transaction_id))
  limit 1;
$$;

-- 4. Secured Admin RPC: List all orders for /trackorder
create or replace function public.admin_list_orders(p_passcode text)
returns setof public.orders
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  select passcode_hash into v_hash
  from public.admin_settings
  where key = 'trackorder_passcode';

  if v_hash is null or crypt(coalesce(p_passcode, ''), v_hash) <> v_hash then
    raise exception 'Invalid admin passcode';
  end if;

  return query
  select *
  from public.orders
  order by created_at desc;
end;
$$;

-- 5. Secured Admin RPC: Update order status and/or paid amount on /trackorder
create or replace function public.admin_update_order(
  p_passcode text,
  p_order_id uuid,
  p_status text default null,
  p_paid_amount integer default null
)
returns public.orders
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_row public.orders;
begin
  select passcode_hash into v_hash
  from public.admin_settings
  where key = 'trackorder_passcode';

  if v_hash is null or crypt(coalesce(p_passcode, ''), v_hash) <> v_hash then
    raise exception 'Invalid admin passcode';
  end if;

  update public.orders
  set
    status = coalesce(p_status, status),
    paid_amount = coalesce(p_paid_amount, paid_amount),
    due_amount = greatest(0, total_amount - coalesce(p_paid_amount, paid_amount))
  where id = p_order_id
  returning * into v_row;

  if v_row.id is null then
    raise exception 'Order not found';
  end if;

  return v_row;
end;
$$;

-- 6. Secured Admin RPC: Delete an order from /trackorder
create or replace function public.admin_delete_order(
  p_passcode text,
  p_order_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
begin
  select passcode_hash into v_hash
  from public.admin_settings
  where key = 'trackorder_passcode';

  if v_hash is null or crypt(coalesce(p_passcode, ''), v_hash) <> v_hash then
    raise exception 'Invalid admin passcode';
  end if;

  delete from public.orders where id = p_order_id;
  return found;
end;
$$;

grant execute on function public.place_math_order to anon, authenticated;
grant execute on function public.track_orders_by_student_id to anon, authenticated;
grant execute on function public.unlock_payment_slip to anon, authenticated;
grant execute on function public.admin_list_orders to anon, authenticated;
grant execute on function public.admin_update_order to anon, authenticated;
grant execute on function public.admin_delete_order to anon, authenticated;
