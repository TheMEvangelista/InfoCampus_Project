-- Adds first-class opportunity types requested by the academic content seed.
-- Existing enum values remain unchanged for backwards compatibility.
alter type public.opportunity_type add value if not exists 'projeto';
alter type public.opportunity_type add value if not exists 'curso';

-- Correctly match institutional IFMA email domains.
-- The previous function used double-escaped dots, which rejected valid addresses.
create or replace function public.enforce_institutional_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) !~ '@acad\.ifma\.edu\.br$' then
    raise exception 'Cadastro permitido apenas com e-mail institucional (@acad.ifma.edu.br).'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
