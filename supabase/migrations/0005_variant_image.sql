-- ---------------------------------------------------------------------------
-- Valfri bild per färgvariant: {"id", "url", "pathname"}, samma form som i
-- products.images. NULL = färgen saknar eget foto.
--
-- Rör inga befintliga rader. Körs i Supabase SQL Editor INNAN koden som
-- använder kolumnen deployas.
-- ---------------------------------------------------------------------------

alter table product_variants add column if not exists image jsonb;

-- Låt API:t upptäcka den nya kolumnen direkt.
notify pgrst, 'reload schema';
