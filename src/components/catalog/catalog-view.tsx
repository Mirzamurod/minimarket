'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Button, ListBox, Select, Spinner } from '@heroui/react'
import { PackageSearch, SlidersHorizontal, X } from 'lucide-react'
import { useRouter } from '@/i18n/navigation'
import { Container } from '@/components/common/container'
import { Empty } from '@/components/common/empty'
import { ProductCard } from '@/components/product/product-card'
import { ProductGridSkeleton } from '@/components/product/product-grid'
import { FilterPanel } from '@/components/catalog/filter-panel'
import { useInfiniteProducts } from '@/hooks/use-infinite-products'
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock'
import {
  filtersToQuery,
  hasActiveFilters,
  SORT_OPTIONS,
  type CatalogFilters,
} from '@/lib/catalog-params'
import type { CategoryTree, ProductListResponse, SortOption } from '@/types'

const SORT_LABEL_KEY: Record<SortOption, string> = {
  relevance: 'sortRelevance',
  'price-asc': 'sortPriceAsc',
  'price-desc': 'sortPriceDesc',
  rating: 'sortRating',
  new: 'sortNew',
}

/**
 * Katalog.
 *
 * Birinchi sahifa Server Component'dan `initialPage` sifatida keladi —
 * shuning uchun sahifa ochilishi bilanoq to'liq chiziladi va SEO uchun ham
 * yaroqli. Keyingi sahifalarni "Ko'proq yuklash" client'da yuklaydi.
 *
 * Filtrlar ikki xil ishlaydi:
 *  - **desktop** yon panelda har o'zgarish darhol qo'llanadi;
 *  - **mobil** pastki panelda esa avval qoralamaga yig'iladi va "Qo'llash"
 *    bosilganda bir marta qo'llanadi — aks holda har bir belgi qo'yishda
 *    panel yopilib, uni qaytadan ochishga to'g'ri kelardi.
 */
export function CatalogView({
  filters,
  initialPage,
  categories,
  title,
}: {
  filters: CatalogFilters
  initialPage: ProductListResponse
  categories: CategoryTree[]
  title: string
}) {
  const t = useTranslations('catalog')
  const tCommon = useTranslations('common')
  const router = useRouter()
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  useBodyScrollLock(isFilterOpen)

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isPending } = useInfiniteProducts(
    filters,
    initialPage
  )

  const pages = data?.pages ?? [initialPage]
  const products = pages.flatMap(page => page.items)
  const total = pages[0]?.total ?? 0
  const facets = pages[0]?.facets ?? initialPage.facets

  // Mobil paneldagi qoralama. Manzil o'zgarsa (filtr qo'llanganda yoki
  // orqaga bosilganda) qoralama ham yangilanadi.
  const [draft, setDraft] = useState<CatalogFilters>(filters)
  const filtersKey = filtersToQuery(filters)
  const [lastFiltersKey, setLastFiltersKey] = useState(filtersKey)
  if (lastFiltersKey !== filtersKey) {
    setLastFiltersKey(filtersKey)
    setDraft(filters)
  }

  const applyFilters = (next: CatalogFilters) => {
    const query = filtersToQuery(next)
    router.push(query ? `/catalog?${query}` : '/catalog', { scroll: false })
  }

  /** Turkum va qidiruv so'zi saqlanadi, qolgan filtrlar tozalanadi */
  const cleared = (base: CatalogFilters): CatalogFilters => ({
    ...base,
    brand: [],
    minPrice: undefined,
    maxPrice: undefined,
    rating: undefined,
  })

  return (
    <Container className='py-6'>
      <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='catalog-title text-2xl font-semibold'>{title}</h1>
          <p className='text-muted mt-1 text-sm'>{t('found', { count: total })}</p>
        </div>

        {/* Mobilda alohida to'liq qatorga tushadi — 320px ekranda ham sig'adi */}
        <div className='flex w-full items-center gap-2 md:w-auto'>
          <Button
            variant='outline'
            size='sm'
            className='shrink-0 lg:hidden'
            onPress={() => setIsFilterOpen(true)}
          >
            <SlidersHorizontal className='size-4' />
            {t('filters')}
            {hasActiveFilters(filters) ? (
              <span className='bg-accent size-1.5 rounded-full' />
            ) : null}
          </Button>

          <Select
            selectedKey={filters.sort}
            onSelectionChange={key => applyFilters({ ...filters, sort: String(key) as SortOption })}
            aria-label={t('sort')}
            className='min-w-0 flex-1 md:min-w-[190px] md:flex-none'
          >
            <Select.Trigger className='sort-trigger'>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <Select.Popover className='rounded-lg!'>
              <ListBox>
                {SORT_OPTIONS.map(option => (
                  <ListBox.Item key={option} id={option}>
                    {t(SORT_LABEL_KEY[option])}
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        </div>
      </div>

      <div className='flex gap-6'>
        {/* Desktop filtrlari — har o'zgarish darhol qo'llanadi */}
        <aside className='hidden w-64 shrink-0 lg:block'>
          <div className='sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 pr-1'>
            <FilterPanel
              filters={filters}
              facets={facets}
              categories={categories}
              onChange={patch => applyFilters({ ...filters, ...patch })}
              onReset={() => applyFilters(cleared(filters))}
            />
          </div>
        </aside>

        <div className='min-w-0 flex-1'>
          {isPending ? (
            <ProductGridSkeleton count={8} />
          ) : products.length === 0 ? (
            <Empty
              icon={PackageSearch}
              title={t('emptyTitle')}
              text={t('emptyText')}
              action={
                hasActiveFilters(filters) ? (
                  <Button
                    variant='outline'
                    size='sm'
                    onPress={() => applyFilters(cleared(filters))}
                  >
                    {t('reset')}
                  </Button>
                ) : null
              }
            />
          ) : (
            <>
              <div className='grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 xl:grid-cols-4'>
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {hasNextPage ? (
                <div className='mt-8 flex justify-center'>
                  <Button
                    variant='outline'
                    size='lg'
                    className='load-more-btn'
                    isDisabled={isFetchingNextPage}
                    onPress={() => fetchNextPage()}
                  >
                    {isFetchingNextPage ? <Spinner size='sm' /> : null}
                    {t('loadMore')}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      {/* Mobil filtrlar — pastdan chiqadigan panel */}
      {isFilterOpen ? (
        <div className='fixed inset-0 z-50 lg:hidden'>
          <div
            className='bg-backdrop absolute inset-0'
            onClick={() => setIsFilterOpen(false)}
            aria-hidden
          />

          <div
            role='dialog'
            aria-modal='true'
            aria-label={t('filters')}
            className='bg-overlay border-border absolute inset-x-0 bottom-0 flex max-h-[85dvh] flex-col rounded-t-2xl border-t'
          >
            {/* Tortish uchun belgi (faqat vizual) */}
            <div className='flex justify-center pt-2'>
              <span className='bg-border h-1 w-10 rounded-full' />
            </div>

            <div className='flex items-center justify-between px-4 py-3'>
              <h2 className='font-semibold'>{t('filters')}</h2>
              <Button
                isIconOnly
                variant='ghost'
                size='sm'
                aria-label={tCommon('close')}
                onPress={() => setIsFilterOpen(false)}
              >
                <X className='size-[18px]' />
              </Button>
            </div>

            <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain px-4'>
              <FilterPanel
                filters={draft}
                facets={facets}
                categories={categories}
                onChange={patch => setDraft({ ...draft, ...patch })}
                onReset={() => setDraft(cleared(draft))}
              />
            </div>

            <div className='border-separator flex gap-2 border-t px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]'>
              <Button variant='outline' fullWidth onPress={() => setDraft(cleared(draft))}>
                {t('reset')}
              </Button>
              <Button
                variant='primary'
                fullWidth
                onPress={() => {
                  applyFilters(draft)
                  setIsFilterOpen(false)
                }}
              >
                {t('apply')}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Container>
  )
}
