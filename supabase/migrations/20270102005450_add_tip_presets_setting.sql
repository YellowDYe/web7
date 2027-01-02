/*
# Configurable kitchen extra amounts per plan duration

1. Changes
- Seeds a new `cms_settings` row `tip_presets` holding the three quick-pick
  extra amounts and the maximum custom amount for each plan duration:
  `{ "1": { presets: [10,20,50], max: 500 }, "2": {...}, "4": {...} }`
  (keys are the number of weeks in the order).
- Initial values match the amounts customers see today, so nothing changes until an admin edits them.
2. Security
- `cms_settings` already allows public reads and admin-only writes; unchanged.
3. Notes
- The checkout edge function re-validates the extra against the configured maximum.
*/

INSERT INTO cms_settings (setting_name, value)
VALUES ('tip_presets', '{
  "1": {"presets": [10, 20, 50], "max": 500},
  "2": {"presets": [10, 20, 50], "max": 500},
  "4": {"presets": [10, 20, 50], "max": 500}
}'::jsonb)
ON CONFLICT (setting_name) DO NOTHING;
