create table settings(id bool primary key default true check(id), email_domain text not null default 'college.edu');
insert into settings default values;
create table profiles(id uuid primary key references auth.users on delete cascade, full_name text, role text not null default 'student' check(role in('student','admin')));
create table items(id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references profiles,
 kind text not null check(kind in('lost','found')), title text not null check(length(title) between 3 and 80),
 category text not null, description text not null check(length(description) between 10 and 600), location text not null, event_date date not null,
 image_path text, status text not null default 'open' check(status in('open','returned','removed')), created_at timestamptz not null default now());
create table item_private(item_id uuid primary key references items on delete cascade, clue text not null check(length(clue)>=5), contact text not null);
create table claims(id uuid primary key default gen_random_uuid(), item_id uuid not null references items, claimant uuid not null default auth.uid() references profiles,
 name text not null, contact text not null, proof text not null check(length(proof) between 10 and 2000),
 status text not null default 'pending' check(status in('pending','more_info','approved','rejected','returned')), note text, created_at timestamptz not null default now(), unique(item_id,claimant));
create unique index one_winner on claims(item_id) where status in('approved','returned');
create table claim_events(id bigint generated always as identity primary key, claim_id uuid not null references claims, actor uuid, status text not null, note text, at timestamptz not null default now());

create function is_admin() returns bool language sql stable security definer set search_path=public as
$$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
create function new_user() returns trigger language plpgsql security definer set search_path=public as $$begin
 if lower(split_part(new.email,'@',2)) <> (select lower(email_domain) from settings) then raise exception 'Use your campus email'; end if;
 insert into profiles(id,full_name) values(new.id,new.raw_user_meta_data->>'full_name'); return new; end$$;
create trigger on_user after insert on auth.users for each row execute function new_user();
create function log_claim() returns trigger language plpgsql security definer set search_path=public as $$begin
 insert into claim_events(claim_id,actor,status,note) values(new.id,auth.uid(),new.status,new.note); return new; end$$;
create trigger claim_audit after insert or update on claims for each row execute function log_claim();

create function create_report(k text,t text,c text,d text,l text,dt date,img text,clue text,contact text) returns uuid language plpgsql as $$
declare i uuid:=gen_random_uuid(); begin
 insert into items(id,kind,title,category,description,location,event_date,image_path) values(i,k,t,c,d,l,dt,img);
 insert into item_private values(i,clue,contact); return i; end$$;
create function decide_claim(cid uuid,s text,n text) returns void language plpgsql security definer set search_path=public as $$
declare c claims; o uuid; st text; begin
 select * into c from claims where id=cid for update;
 select owner,status into o,st from items where id=c.item_id for update;
 if c.id is null or not(is_admin() or o is not distinct from auth.uid()) then raise exception 'Not allowed'; end if;
 if st<>'open' or c.status in('rejected','returned') or s not in('more_info','approved','rejected','returned') or (s='returned' and c.status<>'approved')
 then raise exception 'That status change is not allowed'; end if;
 update claims set status=s,note=n where id=cid;
 if s='returned' then update items set status='returned' where id=c.item_id; end if; end$$;
create function reply_claim(cid uuid,extra text) returns void language plpgsql security definer set search_path=public as $$begin
 update claims set proof=proof||E'\n\nMore information: '||extra,status='pending' where id=cid and claimant=auth.uid() and status='more_info';
 if not found then raise exception 'Not allowed'; end if; end$$;

alter table settings enable row level security;
alter table profiles enable row level security;
alter table items enable row level security;
alter table item_private enable row level security;
alter table claims enable row level security;
alter table claim_events enable row level security;
revoke all on settings,profiles,items,item_private,claims,claim_events from anon,authenticated;
grant select on items to anon,authenticated;
grant select on profiles,item_private,claims,claim_events to authenticated;
grant insert on items,item_private,claims to authenticated;
grant update(status) on items to authenticated;
revoke execute on function create_report,decide_claim,reply_claim from public,anon;
grant execute on function create_report,decide_claim,reply_claim to authenticated;

create policy p_read on profiles for select using(id=auth.uid() or is_admin());
create policy i_read on items for select using(status<>'removed' or owner=auth.uid() or is_admin());
create policy i_add on items for insert with check(owner=auth.uid() and status='open');
create policy i_owner on items for update using(owner=auth.uid() and status='open') with check(owner=auth.uid() and status in('open','removed'));
create policy i_admin on items for update using(is_admin()) with check(is_admin());
create policy v_read on item_private for select using(is_admin() or exists(select 1 from items i where i.id=item_id and i.owner=auth.uid()));
create policy v_add on item_private for insert with check(exists(select 1 from items i where i.id=item_id and i.owner=auth.uid()));
create policy c_read on claims for select using(claimant=auth.uid() or is_admin() or exists(select 1 from items i where i.id=item_id and i.owner=auth.uid()));
create policy c_add on claims for insert with check(claimant=auth.uid() and status='pending' and note is null and exists(select 1 from items i where i.id=item_id and i.status='open' and i.owner<>auth.uid()));
create policy e_read on claim_events for select using(exists(select 1 from claims c where c.id=claim_id));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('item-photos','item-photos',true,4194304,'{image/jpeg,image/png,image/webp}');
create policy photo_add on storage.objects for insert to authenticated with check(bucket_id='item-photos' and (storage.foldername(name))[1]=auth.uid()::text);
create policy photo_read on storage.objects for select to authenticated using(bucket_id='item-photos' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
create policy photo_del on storage.objects for delete to authenticated using(bucket_id='item-photos' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
