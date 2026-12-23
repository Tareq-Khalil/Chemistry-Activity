create table if not exists public.api_rate_limits (
  endpoint text not null,
  client_hash text not null,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (endpoint, client_hash)
);

alter table public.api_rate_limits enable row level security;
revoke all on table public.api_rate_limits from public, anon, authenticated, service_role;

create or replace function public.consume_api_rate_limit(
  p_endpoint text,
  p_client_hash text,
  p_max_requests integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  request_allowed boolean;
  v_now timestamptz := clock_timestamp();
begin
  if p_endpoint not in ('atoma-ai', 'atoma-contact') or
     p_client_hash !~ '^[a-f0-9]{64}$' or
     p_max_requests < 1 or p_window_seconds < 1 then
    raise exception 'Rate-limit values must be positive';
  end if;

  insert into public.api_rate_limits (endpoint, client_hash, window_started_at, request_count)
  values (p_endpoint, p_client_hash, v_now, 1)
  on conflict (endpoint, client_hash) do update
    set window_started_at = case
          when public.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
            then v_now
          else public.api_rate_limits.window_started_at
        end,
        request_count = case
          when public.api_rate_limits.window_started_at + make_interval(secs => p_window_seconds) <= v_now
            then 1
          else public.api_rate_limits.request_count + 1
        end
  returning request_count <= p_max_requests into request_allowed;

  return request_allowed;
end;
$$;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, text, integer, integer) to service_role;
