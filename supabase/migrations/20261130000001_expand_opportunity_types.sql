-- Adds first-class opportunity types requested by the academic content seed.
-- Existing enum values remain unchanged for backwards compatibility.
alter type public.opportunity_type add value if not exists 'projeto';
alter type public.opportunity_type add value if not exists 'curso';
