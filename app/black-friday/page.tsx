import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import { buildPageMetadata } from '@/app/lib/seo'
import { findCatalogProductByAny, localCatalogProducts } from '@/app/lib/catalogSync'
import type { Viewport } from 'next'
import { ExpoCatalog, type ExpoProduct } from '@/app/expo2026/ExpoCatalog'
import { InstallHint } from '@/app/expo2026/InstallHint'
import styles from '@/app/expo2026/expo.module.css'

export const revalidate = 60

export const viewport: Viewport = { themeColor: '#080808', viewportFit: 'cover', width: 'device-width', initialScale: 1 }

const baseMetadata = buildPageMetadata({
  path: '/black-friday',
  title: 'Black Friday 2026 | Medical Line Georgia',
  description: 'Medical Line Georgia-ს Black Friday 2026: შეარჩიეთ სტომატოლოგიური აპარატურა და მოითხოვეთ პერსონალური სპეციალური შეთავაზება.',
  keywords: ['Black Friday 2026', 'სტომატოლოგიური აპარატურა', 'Medical Line Georgia', 'სპეციალური ფასი'],
})

export const metadata = {
  ...baseMetadata,
  robots: { index: false, follow: true },
  manifest: '/expo2026/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'ML Black Friday', statusBarStyle: 'black-translucent' as const },
  icons: { ...(typeof baseMetadata.icons === 'object' && baseMetadata.icons ? baseMetadata.icons : {}), apple: '/expo2026/apple-touch-icon.png' },
}

// Reuse the existing curated campaign selection. Keeping the table and request
// source stable preserves historical requests and the working admin workflow.
async function loadProducts(): Promise<{ products: ExpoProduct[]; curated: boolean }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? ''
  if (!url || !key) return { products: [], curated: false }

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const [{ data, error }, selection, categoryRows] = await Promise.all([
    supabase.from('products').select('id, slug, name, brand, category_slug, short_desc, images, sort_order').eq('is_active', true).order('sort_order'),
    supabase.from('expo_catalog_items').select('product_id, sort_order, note').order('sort_order'),
    supabase.from('categories').select('slug, name_ka'),
  ])
  const categoryName = new Map(((categoryRows.data || []) as Array<{ slug: string; name_ka: string | null }>).map((row) => [row.slug, row.name_ka || row.slug]))
  if (error) {
    console.error('[black-friday] products', error.message)
    return { products: [], curated: false }
  }
  if (selection.error) console.error('[black-friday] campaign selection', selection.error.message)
  const picks = selection.error ? [] : (selection.data || []) as Array<{ product_id: string; sort_order: number; note: string | null }>
  const rank = new Map(picks.map((pick, index) => [pick.product_id, { index, note: pick.note }]))

  const all: ExpoProduct[] = (data || []).map((product) => {
    const local = findCatalogProductByAny({ slug: product.slug, name: product.name })
    const exact = localCatalogProducts.find((item) => item.slug === product.slug) || local
    return {
      id: product.id,
      name: product.name,
      brand: product.brand || exact?.brand || '',
      category: exact?.cat || (product.category_slug ? categoryName.get(product.category_slug) || product.category_slug : '') || 'სიახლეები',
      description: (product.short_desc || exact?.description || '').slice(0, 180),
      image: product.images?.[0] || exact?.img || null,
      note: rank.get(product.id)?.note || null,
    }
  })
  const chosen = all.filter((product) => rank.has(product.id))
    .sort((a, b) => (rank.get(a.id)?.index ?? 0) - (rank.get(b.id)?.index ?? 0))
  return chosen.length ? { products: chosen, curated: true } : { products: all, curated: false }
}

export default async function BlackFridayPage() {
  const { products, curated } = await loadProducts()

  return (
    <div className={`${styles.page} ${styles.blackFriday}`}>
      <header className={styles.top}>
        <div className={styles.topInner}>
          <Link href="/" className={styles.brand}>MEDICAL LINE <span>GEORGIA</span></Link>
          <nav className={styles.topNav} aria-label="Black Friday ნავიგაცია">
            <a href="#catalog" className={styles.hideMobile}>კატალოგი</a>
            <Link href="/clinic">ჩემი კაბინეტი</Link>
            <Link href="/warranty" className={styles.hideMobile}>გარანტია</Link>
          </nav>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={`${styles.wrap} ${styles.heroInner}`}>
          <div className={styles.eyebrow}>MEDICAL LINE GEORGIA · BLACK FRIDAY 2026</div>
          <h1>BLACK FRIDAY — სპეციალური ფასები</h1>
          <div className={styles.heroLine} />
          <p>შეარჩიეთ სტომატოლოგიური აპარატურა და მოითხოვეთ პერსონალური Black Friday შეთავაზება — მარტივად, ერთ მოთხოვნაში.</p>
          <div className={styles.heroMeta}><span>შეზღუდული დროით</span><span>შერჩეული აპარატურა</span><span>რაოდენობა შეზღუდულია</span></div>
          <div className={styles.heroActions}>
            <a className={styles.btn} href="#catalog">შეთავაზებების ნახვა</a>
            <Link className={`${styles.btn} ${styles.btnGhost}`} href="/clinic">ექიმის კაბინეტი</Link>
          </div>
        </div>
      </section>

      <main className={`${styles.wrap} ${styles.main}`}>
        <InstallHint />
        <div className={styles.steps}>
          <div className={styles.step}><b>01</b><h3>აირჩიეთ პროდუქტები</h3><p>მონიშნეთ ერთი ან რამდენიმე პროდუქტი და სასურველი რაოდენობა.</p></div>
          <div className={styles.step}><b>02</b><h3>დაადასტურეთ ნომერი</h3><p>გაიარეთ სწრაფი SMS ავტორიზაცია ან შედით არსებულ ექიმის კაბინეტში.</p></div>
          <div className={styles.step}><b>03</b><h3>მიიღეთ Black Friday ფასი</h3><p>მენეჯერი დაგიმტკიცებთ პერსონალურ ფასს და გამოგიგზავნით დაცულ ბმულს.</p></div>
        </div>

        <section id="catalog">
          <div className={styles.head}>
            <div>
              <h2>{curated ? 'Black Friday კატალოგი' : 'პროდუქციის კატალოგი'}</h2>
              <p>{curated ? 'Black Friday-ისთვის სპეციალურად შერჩეული პროდუქცია. ' : ''}ფასები საჯაროდ არ ქვეყნდება — სპეციალურ ფასს მენეჯერი პირადად გამოგიგზავნით.</p>
            </div>
          </div>
          {products.length ? <ExpoCatalog products={products} curated={curated} /> : <p className={styles.muted}>კატალოგი დროებით მიუწვდომელია. დაგვიკავშირდით: +995 514 011 116</p>}
        </section>
      </main>
    </div>
  )
}
