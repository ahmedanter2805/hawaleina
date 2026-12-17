-- 1. Profiles table (maps auth.users -> campus profile & username)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  full_name text not null check (char_length(trim(full_name)) >= 1),
  phone text,
  email text,
  role text not null default 'student' check (role in ('student', 'staff')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert their own student profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'student');

create policy "Users can update their own profile without changing role"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

-- 2. Lost & Found posts
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost', 'found')),
  image_url text not null,
  image_signature double precision[],
  description text not null check (char_length(trim(description)) >= 10),
  author_uid uuid not null references public.profiles(id) on delete cascade,
  author_username text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_type_created_at_idx on public.posts (type, created_at desc);
create index if not exists posts_author_uid_idx on public.posts (author_uid);

alter table public.posts enable row level security;

create policy "Authenticated users can view all posts"
  on public.posts for select
  to authenticated
  using (true);

create policy "Users can create their own open posts"
  on public.posts for insert
  to authenticated
  with check ((select auth.uid()) = author_uid and status = 'open');

create policy "Authors can update their own posts"
  on public.posts for update
  to authenticated
  using ((select auth.uid()) = author_uid)
  with check ((select auth.uid()) = author_uid);

create policy "Authors can delete their own posts"
  on public.posts for delete
  to authenticated
  using ((select auth.uid()) = author_uid);

-- 3. 1-on-1 Conversations
create table if not exists public.conversations (
  id text primary key,
  participants uuid[] not null check (cardinality(participants) = 2),
  participant_names jsonb not null default '{}'::jsonb,
  last_message text not null default '',
  last_message_at timestamptz not null default now(),
  unread jsonb not null default '{}'::jsonb,
  post_ref jsonb,
  created_at timestamptz not null default now()
);

create index if not exists conversations_participants_gin_idx on public.conversations using gin (participants);
create index if not exists conversations_last_message_at_idx on public.conversations (last_message_at desc);

alter table public.conversations enable row level security;

create policy "Participants can view their conversations"
  on public.conversations for select
  to authenticated
  using ((select auth.uid()) = any(participants));

create policy "Participants can create their conversations"
  on public.conversations for insert
  to authenticated
  with check ((select auth.uid()) = any(participants) and cardinality(participants) = 2);

create policy "Participants can update their conversations"
  on public.conversations for update
  to authenticated
  using ((select auth.uid()) = any(participants))
  with check ((select auth.uid()) = any(participants));

-- 4. Chat Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id text not null references public.conversations(id) on delete cascade,
  sender_uid uuid not null references public.profiles(id) on delete cascade,
  text text not null check (char_length(trim(text)) > 0),
  post_id text,
  created_at timestamptz not null default now()
);

create index if not exists messages_conv_created_at_idx on public.messages (conversation_id, created_at asc);
create index if not exists messages_sender_uid_idx on public.messages (sender_uid);

alter table public.messages enable row level security;

create policy "Participants can read conversation messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) = any(c.participants)
    )
  );

create policy "Participants can send messages as themselves"
  on public.messages for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_uid
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (select auth.uid()) = any(c.participants)
    )
  );

-- 5. Maintenance Reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  description text not null check (char_length(trim(description)) >= 10),
  location text not null default '',
  author_uid uuid not null references public.profiles(id) on delete cascade,
  author_username text,
  status text not null default 'received' check (status in ('received', 'in_progress', 'fixed')),
  created_at timestamptz not null default now()
);

create index if not exists reports_author_created_idx on public.reports (author_uid, created_at desc);
create index if not exists reports_status_created_idx on public.reports (status, created_at desc);
create index if not exists reports_created_at_idx on public.reports (created_at desc);

alter table public.reports enable row level security;

create policy "Authors and staff can view maintenance reports"
  on public.reports for select
  to authenticated
  using (
    (select auth.uid()) = author_uid
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'staff'
    )
  );

create policy "Users can create received maintenance reports"
  on public.reports for insert
  to authenticated
  with check ((select auth.uid()) = author_uid and status = 'received');

create policy "Staff can update maintenance report status"
  on public.reports for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'staff'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'staff'
    )
  );

-- 6. Atomic Chat RPC helpers (SECURITY INVOKER, respects RLS)
create or replace function public.send_chat_message(
  p_conversation_id text,
  p_other_uid uuid,
  p_sender_username text,
  p_other_username text,
  p_text text,
  p_post_ref jsonb default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_sender_uid uuid := (select auth.uid());
  v_participants uuid[];
  v_names jsonb;
  v_msg_id uuid;
  v_trimmed text := btrim(p_text);
begin
  if v_sender_uid is null then
    raise exception 'Authentication required';
  end if;
  if p_other_uid = v_sender_uid then
    raise exception 'You cannot start a chat with yourself.';
  end if;
  if char_length(v_trimmed) = 0 then
    raise exception 'Message text cannot be empty.';
  end if;

  if v_sender_uid::text < p_other_uid::text then
    v_participants := array[v_sender_uid, p_other_uid];
  else
    v_participants := array[p_other_uid, v_sender_uid];
  end if;

  v_names := jsonb_build_object(
    v_sender_uid::text, p_sender_username,
    p_other_uid::text, p_other_username
  );

  insert into public.conversations (
    id, participants, participant_names, last_message, last_message_at, unread, post_ref
  ) values (
    p_conversation_id,
    v_participants,
    v_names,
    v_trimmed,
    now(),
    jsonb_build_object(v_sender_uid::text, 0, p_other_uid::text, 1),
    p_post_ref
  )
  on conflict (id) do update
  set
    participant_names = public.conversations.participant_names || v_names,
    last_message = v_trimmed,
    last_message_at = now(),
    unread = jsonb_set(
      jsonb_set(
        coalesce(public.conversations.unread, '{}'::jsonb),
        array[v_sender_uid::text],
        '0'::jsonb,
        true
      ),
      array[p_other_uid::text],
      to_jsonb(coalesce((public.conversations.unread ->> p_other_uid::text)::int, 0) + 1),
      true
    ),
    post_ref = coalesce(p_post_ref, public.conversations.post_ref);

  insert into public.messages (conversation_id, sender_uid, text, post_id)
  values (
    p_conversation_id,
    v_sender_uid,
    v_trimmed,
    case when p_post_ref is not null then p_post_ref ->> 'postId' else null end
  )
  returning id into v_msg_id;

  return v_msg_id;
end;
$$;

create or replace function public.clear_conversation_unread(p_conversation_id text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    return;
  end if;
  update public.conversations
  set unread = jsonb_set(coalesce(unread, '{}'::jsonb), array[v_uid::text], '0'::jsonb, true)
  where id = p_conversation_id
    and v_uid = any(participants);
end;
$$;

-- 7. Realtime publication
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.reports;

-- 8. Storage bucket & policies for post and maintenance report photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hawaleina-media',
  'hawaleina-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Authenticated users can upload media in own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'hawaleina-media'
    and (storage.foldername(name))[1] in ('posts', 'reports')
    and (storage.foldername(name))[2] = (select auth.jwt() ->> 'sub')
  );

create policy "Users can delete own uploaded media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'hawaleina-media'
    and (storage.foldername(name))[2] = (select auth.jwt() ->> 'sub')
  );
