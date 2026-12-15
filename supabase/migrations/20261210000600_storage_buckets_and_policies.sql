BEGIN;
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('student-ktm','student-ktm',false,5242880,ARRAY['image/jpeg','image/png','image/webp']), ('item-images','item-images',false,5242880,ARRAY['image/jpeg','image/png','image/webp']);
CREATE POLICY "Students can read own KTM" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='student-ktm' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text);
CREATE POLICY "Students can upload own KTM" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='student-ktm' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text AND array_length(storage.foldername(name),1)=1 AND lower(storage.extension(name)) IN ('jpg','jpeg','png','webp'));
CREATE POLICY "Verified students can upload own item images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='item-images' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text AND (SELECT public.is_verified_student()));
CREATE POLICY "Verified students can view published item images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='item-images' AND (SELECT public.is_verified_student()) AND ((storage.foldername(name))[1]=(SELECT auth.uid())::text OR EXISTS (SELECT 1 FROM public.items item WHERE item.image_path=objects.name AND item.status IN ('available','borrowed'))));

COMMIT;
