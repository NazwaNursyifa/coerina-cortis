DROP POLICY IF EXISTS product_images_read ON storage.objects;
CREATE POLICY product_images_read_published ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'product-images' AND EXISTS (SELECT 1 FROM public.products p WHERE p.image_path = storage.objects.name AND p.published));
CREATE POLICY product_images_read_admin ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images' AND public.is_store_admin());