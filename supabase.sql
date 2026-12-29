-- Duka Daftari database. Paste into Supabase: SQL Editor > New query > Run.
-- One Supabase account = one shop. Sales and stock movements can only be added, never edited.
create table if not exists products(
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null, name text not null, price bigint not null check(price>=0),
  low bigint not null default 0, deleted boolean not null default false,
  primary key(user_id,id));
create table if not exists customers(
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null, name text not null, phone text not null default '',
  credit_limit bigint not null default 0, primary key(user_id,id));
create table if not exists stock_moves(
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null, product_id text not null, change bigint not null,
  primary key(user_id,id), foreign key(user_id,product_id) references products(user_id,id));
create table if not exists transactions(
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null, type text not null check(type in('cash','mpesa','credit','repay')),
  amount bigint not null check(amount>=0), note text not null default '',
  customer_id text, at bigint not null, primary key(user_id,id),
  foreign key(user_id,customer_id) references customers(user_id,id));

do $$ declare t text; begin
  foreach t in array array['products','customers','stock_moves','transactions'] loop
    execute format('alter table %I enable row level security',t);
    execute format('revoke all on %I from anon, authenticated',t);
    execute format('grant select, insert on %I to authenticated',t);
    execute format('drop policy if exists own_read on %I',t);
    execute format('create policy own_read on %I for select to authenticated using (user_id=auth.uid())',t);
    execute format('drop policy if exists own_add on %I',t);
    execute format('create policy own_add on %I for insert to authenticated with check (user_id=auth.uid())',t);
  end loop;
  foreach t in array array['products','customers'] loop
    execute format('grant update on %I to authenticated',t);
    execute format('drop policy if exists own_edit on %I',t);
    execute format('create policy own_edit on %I for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid())',t);
  end loop;
end $$;
