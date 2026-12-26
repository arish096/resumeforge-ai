CREATE TABLE public.resume_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid(),
  filename TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL DEFAULT 'application/pdf',
  size_bytes BIGINT NOT NULL,
  page_count INTEGER,
  status TEXT NOT NULL DEFAULT 'uploaded',
  extracted_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT resume_documents_size_limit CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  CONSTRAINT resume_documents_status CHECK (status IN ('uploaded', 'processing', 'needs_review', 'ready', 'failed')),
  CONSTRAINT resume_documents_storage_owner_path CHECK (storage_path LIKE user_id::text || '/%'),
  CONSTRAINT resume_documents_id_user_unique UNIQUE (id, user_id)
);

CREATE TABLE public.resume_document_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL,
  user_id UUID NOT NULL DEFAULT auth.uid(),
  page_number INTEGER NOT NULL,
  image_path TEXT,
  extracted_text TEXT NOT NULL DEFAULT '',
  uncertain_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT resume_document_pages_page_number CHECK (page_number > 0),
  CONSTRAINT resume_document_pages_document_owner_fk FOREIGN KEY (document_id, user_id)
    REFERENCES public.resume_documents (id, user_id) ON DELETE CASCADE,
  CONSTRAINT resume_document_pages_document_page_unique UNIQUE (document_id, page_number),
  CONSTRAINT resume_document_pages_image_owner_path CHECK (image_path IS NULL OR image_path LIKE user_id::text || '/%')
);

CREATE INDEX resume_documents_user_created_idx ON public.resume_documents (user_id, created_at DESC);
CREATE INDEX resume_document_pages_user_idx ON public.resume_document_pages (user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_documents TO authenticated;
GRANT ALL ON public.resume_documents TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_document_pages TO authenticated;
GRANT ALL ON public.resume_document_pages TO service_role;

ALTER TABLE public.resume_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_document_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their resume documents" ON public.resume_documents
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND storage_path LIKE (select auth.uid())::text || '/%'
  );

CREATE POLICY "Owners manage their resume document pages" ON public.resume_document_pages
  FOR ALL TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (
    user_id = (select auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.resume_documents d
      WHERE d.id = document_id AND d.user_id = (select auth.uid())
    )
    AND (image_path IS NULL OR image_path LIKE (select auth.uid())::text || '/%')
  );

CREATE POLICY "Owners manage files under their own folder" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'resume-documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'resume-documents'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );