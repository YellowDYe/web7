/*
# Website order cut-off setting (day, hour and minute)

1. Changes
- Seeds a new `cms_settings` row `order_cutoff` with `{ day, hour, minute }`
  (day 0=Sunday … 6=Saturday, Mexico City time). Initial values are copied from the
  current WooCommerce cut-off so nothing changes for customers (fallback Saturday 11:00).
- `get_order_cutoff()` now reads the website setting first and returns
  `{ cutoff_day, cutoff_hour, cutoff_minute }`. Falls back to the WooCommerce config,
  then to Saturday 11:00, if the setting is missing or out of range.
2. Notes
- WooCommerce keeps its own independent cut-off in `woocommerce_config`; it is not modified.
3. Security
- `cms_settings` already allows public reads and admin-only writes; unchanged.
- Function stays SECURITY DEFINER exposing only these three values; EXECUTE for anon and authenticated.
*/

INSERT INTO cms_settings (setting_name, value)
SELECT 'order_cutoff', jsonb_build_object(
  'day', COALESCE((SELECT cutoff_day FROM woocommerce_config ORDER BY created_at NULLS LAST LIMIT 1), 6),
  'hour', COALESCE((SELECT cutoff_hour FROM woocommerce_config ORDER BY created_at NULLS LAST LIMIT 1), 11),
  'minute', 0
)
ON CONFLICT (setting_name) DO NOTHING;

CREATE OR REPLACE FUNCTION public.get_order_cutoff()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v jsonb;
  d int;
  h int;
  m int;
BEGIN
  SELECT value INTO v FROM cms_settings WHERE setting_name = 'order_cutoff';

  IF v IS NOT NULL
     AND jsonb_typeof(v->'day') = 'number'
     AND jsonb_typeof(v->'hour') = 'number' THEN
    d := (v->>'day')::int;
    h := (v->>'hour')::int;
    m := CASE WHEN jsonb_typeof(v->'minute') = 'number' THEN (v->>'minute')::int ELSE 0 END;
    IF d BETWEEN 0 AND 6 AND h BETWEEN 0 AND 23 AND m BETWEEN 0 AND 59 THEN
      RETURN jsonb_build_object('cutoff_day', d, 'cutoff_hour', h, 'cutoff_minute', m);
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'cutoff_day', COALESCE((SELECT cutoff_day FROM woocommerce_config ORDER BY created_at NULLS LAST LIMIT 1), 6),
    'cutoff_hour', COALESCE((SELECT cutoff_hour FROM woocommerce_config ORDER BY created_at NULLS LAST LIMIT 1), 11),
    'cutoff_minute', 0
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_order_cutoff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_order_cutoff() TO anon, authenticated;
