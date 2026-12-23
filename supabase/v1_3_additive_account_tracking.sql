-- =============================================================================
-- BERCALI STORE v1.3 — MIGRAÇÃO ADITIVA SEGURA (SEM APAGAR NADA)
-- =============================================================================
-- Regras cumpridas:
--   1. Apenas ACRESCENTA objetos novos (zero DROP, zero DELETE, zero TRUNCATE).
--   2. NÃO abre public.orders nem public.order_items ao público (anon).
--   3. Permite que cada cliente leia apenas o estado das SUAS encomendas através
--      de um código secreto aleatório (guardado como hash SHA-256 no servidor).
--   4. Permite leitura pública (SELECT TO anon) da linha setting_key = 'announcements'
--      em public.store_settings.
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tabela privada para ligar cada encomenda ao hash SHA-256 do código secreto do cliente
CREATE TABLE IF NOT EXISTS public.order_tracking_tokens (
  order_number text PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.order_tracking_tokens ENABLE ROW LEVEL SECURITY;

-- Zero acesso direto para visitantes sem login (anon)
REVOKE ALL ON public.order_tracking_tokens FROM anon;

-- 2. Registar o código secreto de uma encomenda recém-criada (apenas 1 vez por encomenda)
CREATE OR REPLACE FUNCTION public.register_order_tracking_token(
  p_order_id uuid,
  p_order_number text,
  p_tracking_token text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_clean_number text := trim(coalesce(p_order_number, ''));
  v_clean_token text := trim(coalesce(p_tracking_token, ''));
  v_token_hash text;
BEGIN
  IF p_order_id IS NULL OR length(v_clean_number) < 4 OR length(v_clean_token) < 32 THEN
    RETURN false;
  END IF;

  -- Garante que a encomenda existe, corresponde ao par (id, order_number) e é recente
  IF NOT EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE o.id = p_order_id
      AND o.order_number = v_clean_number
      AND o.created_at >= now() - interval '15 minutes'
  ) THEN
    RETURN false;
  END IF;

  v_token_hash := encode(digest(v_clean_token, 'sha256'), 'hex');

  INSERT INTO public.order_tracking_tokens (order_number, order_id, token_hash)
  VALUES (v_clean_number, p_order_id, v_token_hash)
  ON CONFLICT (order_number) DO NOTHING;

  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_order_tracking_token(uuid, text, text) TO anon, authenticated;

-- 3. Ler apenas o estado das encomendas cujos códigos secretos coincidem (nunca pelo telefone)
CREATE OR REPLACE FUNCTION public.get_orders_status_by_tokens(
  p_tokens text[]
)
RETURNS TABLE (
  order_number text,
  status text,
  payment_status text,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_hashes text[];
BEGIN
  IF p_tokens IS NULL OR coalesce(array_length(p_tokens, 1), 0) = 0 THEN
    RETURN;
  END IF;

  SELECT array_agg(encode(digest(trim(t), 'sha256'), 'hex'))
    INTO v_hashes
    FROM (
      SELECT DISTINCT unnest(p_tokens) AS t
      LIMIT 50
    ) s
   WHERE length(trim(coalesce(t, ''))) >= 32;

  IF v_hashes IS NULL OR coalesce(array_length(v_hashes, 1), 0) = 0 THEN
    RETURN;
  END IF;

  RETURN QUERY
    SELECT
      o.order_number,
      o.status,
      o.payment_status,
      coalesce(o.updated_at, o.created_at) AS updated_at
    FROM public.order_tracking_tokens tk
    JOIN public.orders o ON o.id = tk.order_id
    WHERE tk.token_hash = ANY (v_hashes);
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_orders_status_by_tokens(text[]) TO anon, authenticated;

-- 4. Política adicional só de leitura para comunicados públicos em store_settings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'store_settings'
      AND policyname = 'bercali_storefront_select_announcements'
  ) THEN
    CREATE POLICY "bercali_storefront_select_announcements"
      ON public.store_settings
      FOR SELECT
      TO anon
      USING (lower(trim(setting_key)) = 'announcements');
  END IF;
END;
$$;

COMMIT;
