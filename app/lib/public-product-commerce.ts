import { createClient } from '@supabase/supabase-js'

export type PublicProductCommerce = {
  priceGel: number
  installmentMonthly: number | null
  installmentMonths: number | null
  note: string | null
}

type PublicPriceRow = {
  price_gel: number | string
  installment_monthly: number | string | null
  installment_months: number | null
  note: string | null
  is_public: boolean
}

export async function loadPublicProductCommerce(slug: string): Promise<PublicProductCommerce | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? ''
  if (!url || !key || !slug) return null

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data, error } = await supabase
      .from('products')
      .select('prices!inner(price_gel, installment_monthly, installment_months, note, is_public)')
      .eq('slug', slug)
      .eq('is_active', true)
      .eq('prices.is_public', true)
      .maybeSingle()

    if (error || !data) return null
    const price = (data.prices as unknown as PublicPriceRow[])?.[0]
    const priceGel = Number(price?.price_gel)
    if (!price?.is_public || !Number.isFinite(priceGel) || priceGel <= 0) return null

    const installmentMonthly = Number(price.installment_monthly)
    return {
      priceGel,
      installmentMonthly: Number.isFinite(installmentMonthly) && installmentMonthly > 0
        ? installmentMonthly
        : null,
      installmentMonths: price.installment_months || null,
      note: price.note || null,
    }
  } catch (cause) {
    console.error('[public-product-commerce]', cause instanceof Error ? cause.message : cause)
    return null
  }
}
