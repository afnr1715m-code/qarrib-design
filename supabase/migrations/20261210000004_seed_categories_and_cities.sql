-- ============================================================================
-- Migration 13: seed categories & cities to match the current mock data
-- ----------------------------------------------------------------------------
-- image_url is left NULL for every category — the actual category images
-- are still local bundled assets in the frontend today and haven't been
-- uploaded to the category-images storage bucket yet. That's a separate,
-- later step; this migration only establishes the real rows so projects/
-- products can start referencing real category_id/city_id foreign keys.
-- ============================================================================

insert into public.categories (id, label, parent_id) values
  ('food-drinks', 'المأكولات والمشروبات', null),
  ('fashion-beauty', 'الأزياء والجمال', null),
  ('home-decor', 'المنزل والديكور', null),
  ('gifts-occasions', 'الهدايا والمناسبات', null),
  ('home-food', 'مأكولات منزلية', 'food-drinks'),
  ('sweets', 'حلويات ومخبوزات', 'food-drinks'),
  ('coffee', 'قهوة ومشروبات', 'food-drinks'),
  ('fashion', 'أزياء وإكسسوارات', 'fashion-beauty'),
  ('perfume', 'عطور وبخور', 'fashion-beauty'),
  ('beauty', 'تجميل وعناية', 'fashion-beauty'),
  ('candles', 'شموع وديكور', 'home-decor'),
  ('handmade', 'حرف يدوية', 'home-decor'),
  ('art', 'فنون وتصميم', 'home-decor'),
  ('gifts', 'هدايا وتغليف', 'gifts-occasions'),
  ('flowers', 'ورود وتنسيقات', 'gifts-occasions'),
  ('other', 'مشاريع أخرى', null);

insert into public.cities (id, name) values
  ('riyadh', 'الرياض'),
  ('jeddah', 'جدة'),
  ('dammam', 'الدمام'),
  ('khobar', 'الخبر'),
  ('makkah', 'مكة المكرمة'),
  ('madinah', 'المدينة المنورة'),
  ('taif', 'الطائف'),
  ('abha', 'أبها'),
  ('ahsa', 'الأحساء'),
  ('qassim', 'القصيم'),
  ('tabuk', 'تبوك'),
  ('hail', 'حائل'),
  ('najran', 'نجران'),
  ('jazan', 'جازان'),
  ('yanbu', 'ينبع');
