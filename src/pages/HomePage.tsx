import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Clock,
  ImageOff,
  LayoutGrid,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { ImageSearchControl } from '../components/ImageSearchControl';
import { ImageSearchResultsBanner } from '../components/ImageSearchResultsBanner';
import { ProductGrid } from '../components/ProductGrid';
import { STORE_CONFIG } from '../config/store';
import { useCartActions, useProductCartQuantity } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useImageSearch } from '../hooks/useImageSearch';
import type { Product } from '../types/store';
import {
  buildWhatsAppQuoteMessage,
  readRecentlyViewedProductIds,
  resolveRecentlyViewedProducts,
} from '../utils/account';
import { getMaxAllowedQuantity } from '../utils/cart';
import {
  filterProducts,
  getFeaturedProducts,
  getNewProducts,
  getPromotionalProducts,
} from '../utils/catalog';
import { buildWhatsAppUrl } from '../utils/checkout';
import {
  calculateDiscountPercent,
  formatKz,
  getAvailabilityLabel,
  getProductAvailability,
  isProductPurchasable,
  slugifyCategory,
} from '../utils/format';
import { trackMetaContact, trackMetaSearch } from '../utils/metaPixel';
import { PUBLIC_MESSAGES } from '../utils/publicMessages';

type CatalogTab = 'all' | 'new' | 'promos';

interface HomeProductCardProps {
  product: Product;
  isStoreActive: boolean;
  priority?: boolean;
}

const HomeProductCard: React.FC<HomeProductCardProps> = React.memo(
  ({ product, isStoreActive, priority = false }) => {
    const { addItem } = useCartActions();
    const qtyInCart = useProductCartQuantity(product.id);
    const [imageError, setImageError] = useState(false);
    const [justAdded, setJustAdded] = useState(false);

    const status = getProductAvailability(product);
    const statusLabel = getAvailabilityLabel(status);
    const purchasable = isProductPurchasable(product);
    const canAddNow = isStoreActive && purchasable;
    const discountPct = calculateDiscountPercent(product.price, product.oldPrice);
    const maxAllowed = getMaxAllowedQuantity(product);
    const stockLimitReached = canAddNow && qtyInCart >= maxAllowed;

    const mainImage = product.images.length > 0 && !imageError ? product.images[0] : null;

    const handleAdd = () => {
      if (!canAddNow || stockLimitReached) return;
      const ok = addItem(product, 1);
      if (ok) {
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1400);
      }
    };

    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--brand-orange)]/60">
        <Link
          to={`/produto/${product.slug}`}
          aria-label={`Ver detalhes de ${product.name}`}
          className="relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]/70"
        >
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.name}
              width={640}
              height={640}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[var(--bg-subtle)] p-3 text-center">
              <ImageOff className="h-7 w-7 text-[var(--text-secondary)]" aria-hidden="true" />
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">Sem fotografia</span>
            </div>
          )}

          {discountPct !== null && (
            <span className="absolute top-2 left-2 rounded-lg bg-[var(--brand-yellow)] px-2 py-0.5 font-display text-[11px] font-extrabold text-[var(--text-on-accent)] shadow-sm tabular-nums">
              -{discountPct}%
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3.5">
          <h3 className="font-display text-[13px] sm:text-sm font-semibold leading-snug text-[var(--text-primary)] line-clamp-2 min-h-[2.6em]">
            <Link to={`/produto/${product.slug}`} className="hover:text-[var(--brand-orange-text)] transition-colors">
              {product.name}
            </Link>
          </h3>

          <div className="mt-2.5 flex flex-col gap-2">
            <div className="flex flex-col gap-0.5">
              {discountPct !== null && typeof product.oldPrice === 'number' && (
                <span className="font-display text-[11px] font-medium text-[var(--text-secondary)] line-through tabular-nums whitespace-nowrap">
                  {formatKz(product.oldPrice)}
                </span>
              )}
              <span className="font-display text-[13px] min-[380px]:text-[14px] sm:text-lg font-extrabold text-[var(--text-primary)] leading-tight tabular-nums whitespace-nowrap">
                {formatKz(product.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!canAddNow || stockLimitReached}
              aria-label={
                !isStoreActive
                  ? `${product.name} — Loja temporariamente encerrada para novas encomendas`
                  : !purchasable
                  ? `${product.name} — ${statusLabel}`
                  : stockLimitReached
                  ? `Limite de stock atingido no carrinho para ${product.name}`
                  : `Adicionar ${product.name} ao carrinho`
              }
              className={`inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-2 sm:px-3 font-display text-[11px] font-extrabold uppercase tracking-wide whitespace-nowrap transition-all ${
                !canAddNow || stockLimitReached
                  ? 'bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-not-allowed'
                  : justAdded
                  ? 'bg-[var(--status-available)] text-white shadow-sm cursor-pointer'
                  : 'bg-bercali-gradient text-[var(--text-on-accent)] shadow-sm shadow-[#FF8A00]/20 hover:brightness-105 active:scale-95 cursor-pointer'
              }`}
            >
              {!isStoreActive ? (
                <span>Fechado</span>
              ) : !purchasable ? (
                <span>Esgotado</span>
              ) : stockLimitReached ? (
                <span>Máx.</span>
              ) : justAdded ? (
                <>
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Adicionado</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <span>Adicionar</span>
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    );
  }
);

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    storeSettings,
    whatsappNumber,
    hasWhatsApp,
    isStoreActive,
    loading,
    error,
    refreshCatalog,
  } = useCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 300);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<CatalogTab>('all');
  const [showRecentlyViewed, setShowRecentlyViewed] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>(() => readRecentlyViewedProductIds());
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const lastTrackedSearchRef = useRef<string>('');
  const openImagePickerRef = useRef<(() => void) | null>(null);
  const imageSearch = useImageSearch(products);

  useEffect(() => {
    setRecentIds(readRecentlyViewedProductIds());
  }, [products.length]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      if (!trimmed) {
        lastTrackedSearchRef.current = '';
      }
      return;
    }
    const timer = window.setTimeout(() => {
      if (lastTrackedSearchRef.current !== trimmed) {
        lastTrackedSearchRef.current = trimmed;
        trackMetaSearch(trimmed);
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const featuredProducts = useMemo(() => getFeaturedProducts(products), [products]);
  const promotionalProducts = useMemo(() => getPromotionalProducts(products), [products]);
  const newProducts = useMemo(() => getNewProducts(products), [products]);
  const visibleCategories = useMemo(
    () => categories.filter((cat) => cat.count > 0),
    [categories]
  );

  const isFiltering = debouncedSearchQuery.trim().length > 0 || selectedCategory !== 'all';

  const baseTabProducts = useMemo(() => {
    if (isFiltering) {
      return products;
    }
    if (activeTab === 'new') return newProducts;
    if (activeTab === 'promos') return promotionalProducts;
    return products;
  }, [activeTab, isFiltering, newProducts, products, promotionalProducts]);

  const isImageSearchActive = imageSearch.isActive;
  const displayedCatalogProducts = useMemo(() => {
    if (isImageSearchActive) {
      return imageSearch.status === 'done' ? imageSearch.matchedProducts : [];
    }
    return filterProducts(baseTabProducts, {
      query: debouncedSearchQuery,
      category: selectedCategory,
    });
  }, [baseTabProducts, debouncedSearchQuery, imageSearch.matchedProducts, imageSearch.status, isImageSearchActive, selectedCategory]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setActiveTab('all');
    imageSearch.clearImageSearch();
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('sec-catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const recentlyViewedProducts = useMemo(
    () => resolveRecentlyViewedProducts(recentIds, products).slice(0, 6),
    [recentIds, products]
  );

  const handleToggleRecentlyViewed = () => {
    setRecentIds(readRecentlyViewedProductIds());
    setShowRecentlyViewed((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          document
            .getElementById('sec-vistos-recentemente')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
      return next;
    });
  };

  const handleSelectCategoryChip = (categorySlugOrAll: string) => {
    if (isImageSearchActive) {
      imageSearch.clearImageSearch();
    }
    setSelectedCategory(categorySlugOrAll);
    if (categorySlugOrAll === 'all') {
      setActiveTab('all');
    }
  };

  const brandName = storeSettings.brandName || STORE_CONFIG.brandName;
  const quoteWhatsappHref = hasWhatsApp
    ? buildWhatsAppUrl(whatsappNumber, buildWhatsAppQuoteMessage(brandName))
    : '';

  const heroConfig = storeSettings.heroConfig;
  const customHeroBannerUrl =
    heroConfig?.bannerImageUrl && !heroImgFailed ? heroConfig.bannerImageUrl : null;

  const normalizedSelectedCategory =
    selectedCategory === 'all' || !selectedCategory ? 'all' : slugifyCategory(selectedCategory);

  const hasActiveShortcutOrFilter = isFiltering || activeTab !== 'all' || isImageSearchActive;

  return (
    <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pt-3 pb-8 sm:pt-5 sm:pb-12 space-y-3 sm:space-y-4">
      <h1 className="sr-only">{brandName} — Início</h1>

      {/* 2. Barra de pesquisa grande e sempre visível logo abaixo do cabeçalho */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = searchQuery.trim();
          if (isImageSearchActive && trimmed) {
            imageSearch.clearImageSearch();
          }
          if (trimmed && lastTrackedSearchRef.current !== trimmed) {
            lastTrackedSearchRef.current = trimmed;
            trackMetaSearch(trimmed);
          }
          scrollToCatalog();
        }}
        className="relative flex w-full items-center rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--brand-orange)] focus-within:border-[var(--brand-orange-text)] shadow-[var(--shadow-card)] transition-colors"
      >
        <label htmlFor="bercali-main-search" className="sr-only">
          Pesquisar produtos na Bercali Store
        </label>
        <div className="pointer-events-none pl-3.5 pr-2 text-[var(--brand-orange-text)] shrink-0">
          <Search className="h-5 w-5" />
        </div>
        <input
          id="bercali-main-search"
          type="search"
          value={searchQuery}
          onChange={(e) => {
            if (isImageSearchActive) {
              imageSearch.clearImageSearch();
            }
            setSearchQuery(e.target.value);
          }}
          placeholder="O que procuras hoje?"
          autoComplete="off"
          className="min-h-[48px] w-full min-w-0 flex-1 bg-transparent py-2.5 pr-1 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
        />
        {searchQuery.trim().length > 0 && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Limpar pesquisa"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <ImageSearchControl
          onSelectFile={(file) => {
            setSearchQuery('');
            setSelectedCategory('all');
            setActiveTab('all');
            void imageSearch.searchByFile(file);
            window.setTimeout(scrollToCatalog, 100);
          }}
          disabled={loading || products.length === 0}
          isBusy={imageSearch.isBusy}
          openTriggerRef={openImagePickerRef}
        />
        <button
          type="submit"
          className="mr-1 inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-bercali-gradient px-3 sm:px-4 font-display text-xs font-extrabold text-[var(--text-on-accent)] whitespace-nowrap transition-transform active:scale-95 cursor-pointer"
        >
          Procurar
        </button>
      </form>

      <ImageSearchResultsBanner
        status={imageSearch.status}
        previewUrl={imageSearch.previewUrl}
        matchedCount={imageSearch.matchedProducts.length}
        errorMessage={imageSearch.errorMessage}
        whatsappNumber={whatsappNumber}
        hasWhatsApp={hasWhatsApp}
        brandName={brandName}
        onClear={imageSearch.clearImageSearch}
        onRetryPick={() => openImagePickerRef.current?.()}
      />

      {/* Banner pequeno e discreto apenas quando existir imagem de campanha configurada no painel */}
      {customHeroBannerUrl && (
        <div className="overflow-hidden rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <img
            src={customHeroBannerUrl}
            alt={heroConfig?.title || brandName}
            width={1200}
            height={240}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-20 sm:h-28 w-full object-cover"
          />
        </div>
      )}

      {/* 3. Separadores principais: Produtos, Promoções e Novidades */}
      <div
        role="tablist"
        aria-label="Secções do catálogo"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-1"
      >
        {(
          [
            { id: 'all', label: 'Produtos' },
            { id: 'promos', label: 'Promoções' },
            { id: 'new', label: 'Novidades' },
          ] as Array<{ id: CatalogTab; label: string }>
        ).map((tab) => {
          const isSelected = !isFiltering && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                imageSearch.clearImageSearch();
                if (tab.id === 'all') {
                  handleResetFilters();
                } else {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setActiveTab(tab.id);
                }
              }}
              className={`min-h-[44px] rounded-xl px-2 font-display text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[var(--bg-surface)] text-[var(--brand-orange-text)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Atalhos rápidos: Categorias, Pedir cotação e Vistos recentemente */}
      <nav
        aria-label="Atalhos rápidos da loja"
        className="grid grid-cols-3 gap-2 sm:gap-3"
      >
        <Link
          to="/categorias"
          className="flex min-h-[68px] sm:min-h-[56px] flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 sm:px-3.5 py-2.5 text-center sm:text-left shadow-[var(--shadow-card)] hover:border-[var(--brand-orange)] transition-colors"
        >
          <LayoutGrid className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--brand-orange-text)] shrink-0" aria-hidden="true" />
          <span className="font-display text-[11px] sm:text-sm font-bold text-[var(--text-primary)] leading-tight">
            Categorias
          </span>
        </Link>

        {quoteWhatsappHref ? (
          <a
            href={quoteWhatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMetaContact('Pedir cotação Home')}
            className="flex min-h-[68px] sm:min-h-[56px] flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 sm:px-3.5 py-2.5 text-center sm:text-left shadow-[var(--shadow-card)] hover:border-[var(--status-available)] transition-colors"
          >
            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--status-available)] shrink-0" aria-hidden="true" />
            <span className="font-display text-[11px] sm:text-sm font-bold text-[var(--text-primary)] leading-tight">
              Pedir cotação
            </span>
          </a>
        ) : (
          <Link
            to="/informacoes"
            className="flex min-h-[68px] sm:min-h-[56px] flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 sm:px-3.5 py-2.5 text-center sm:text-left shadow-[var(--shadow-card)] hover:border-[var(--brand-orange)] transition-colors"
          >
            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--brand-orange-text)] shrink-0" aria-hidden="true" />
            <span className="font-display text-[11px] sm:text-sm font-bold text-[var(--text-primary)] leading-tight">
              Pedir cotação
            </span>
          </Link>
        )}

        <button
          type="button"
          onClick={handleToggleRecentlyViewed}
          aria-expanded={showRecentlyViewed}
          className={`flex min-h-[68px] sm:min-h-[56px] flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl border px-2 sm:px-3.5 py-2.5 text-center sm:text-left shadow-[var(--shadow-card)] transition-colors cursor-pointer ${
            showRecentlyViewed
              ? 'bg-[#FFF7ED] border-[var(--brand-orange)] text-[var(--brand-orange-text)]'
              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)]'
          }`}
        >
          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--brand-orange-text)] shrink-0" aria-hidden="true" />
          <span className="font-display text-[11px] sm:text-sm font-bold leading-tight">
            Vistos recentemente
          </span>
        </button>
      </nav>

      {/* Secção expansível de Vistos recentemente */}
      {showRecentlyViewed && (
        <section
          id="sec-vistos-recentemente"
          aria-label="Produtos vistos recentemente"
          className="scroll-mt-20 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3.5 sm:p-5 shadow-[var(--shadow-card)] space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
              Vistos recentemente
            </h2>
            <button
              type="button"
              onClick={() => setShowRecentlyViewed(false)}
              className="inline-flex min-h-[44px] items-center px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Fechar
            </button>
          </div>
          {recentlyViewedProducts.length === 0 ? (
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Os produtos que abrires vão aparecer aqui automaticamente.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
              {recentlyViewedProducts.map((product) => (
                <HomeProductCard
                  key={`recent-${product.id}`}
                  product={product}
                  isStoreActive={isStoreActive}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. Faixa de benefícios compacta */}
      <div
        aria-label="Benefícios Bercali Store"
        className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs text-[var(--text-primary)] text-center sm:text-left"
      >
        <div className="inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5 text-[var(--brand-orange-text)] shrink-0" aria-hidden="true" />
          <span>Entrega em Luanda e Bengo</span>
        </div>
        <span aria-hidden="true" className="hidden sm:inline text-[var(--border-input)]">
          ·
        </span>
        <div className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-available)] shrink-0" aria-hidden="true" />
          <span>Pagamento na entrega ou Multicaixa Express</span>
        </div>
      </div>

      {/* 5. Chips de filtro em scroll horizontal (Todas + categorias existentes) */}
      {(visibleCategories.length > 0 || (!loading && !error)) && (
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="flex items-center gap-2 overflow-x-auto pb-0.5 -mx-3.5 px-3.5 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            onClick={() => handleSelectCategoryChip('all')}
            aria-pressed={normalizedSelectedCategory === 'all' && activeTab === 'all'}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              normalizedSelectedCategory === 'all' && activeTab === 'all'
                ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)] shadow-sm'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)]'
            }`}
          >
            <span>Todas</span>
            {!loading && !(error && products.length === 0) && (
              <span
                className={`text-[11px] tabular-nums ${
                  normalizedSelectedCategory === 'all' && activeTab === 'all'
                    ? 'text-[var(--text-on-accent)]/80'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                ({products.length})
              </span>
            )}
          </button>

          {visibleCategories.map((cat) => {
            const isActive = normalizedSelectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleSelectCategoryChip(cat.slug)}
                aria-pressed={isActive}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--brand-orange)] font-display font-bold text-[var(--text-on-accent)] shadow-sm'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)]'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] tabular-nums ${
                    isActive ? 'text-[var(--text-on-accent)]/80' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {error && !loading && products.length > 0 && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] px-4 py-3 text-xs text-[var(--text-primary)]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refreshCatalog()}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-input)] bg-[var(--bg-subtle)] px-3.5 py-1.5 font-display text-xs font-bold uppercase text-[var(--text-primary)] hover:border-[var(--brand-orange)] hover:text-[var(--brand-orange-text)] transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[var(--brand-orange-text)]" />
            <span>Tentar novamente</span>
          </button>
        </div>
      )}

      {/* 6. Grelha de produtos em 2 colunas logo a seguir */}
      <section
        id="sec-catalogo"
        aria-label={
          isFiltering
            ? 'Resultados da pesquisa'
            : activeTab === 'promos'
            ? 'Produtos em promoção'
            : activeTab === 'new'
            ? 'Novidades'
            : featuredProducts.length > 0
            ? 'Produtos disponíveis'
            : 'Catálogo de produtos'
        }
        className="scroll-mt-20 pt-0.5 space-y-2.5"
      >
        {isImageSearchActive ? (
          imageSearch.isBusy ? (
            <div
              role="status"
              aria-label="A procurar produtos parecidos"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5"
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={`img-search-skeleton-${idx}`}
                  className="flex flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] animate-pulse"
                >
                  <div className="aspect-square w-full bg-[var(--bg-subtle)]" />
                  <div className="p-2.5 sm:p-3.5 space-y-2.5">
                    <div className="h-3.5 w-4/5 rounded bg-[#E7E5E0]" />
                    <div className="h-5 w-24 rounded bg-[#E7E5E0]" />
                    <div className="h-10 w-full rounded-xl bg-[#FFEDD5]" />
                  </div>
                </div>
              ))}
            </div>
          ) : imageSearch.status === 'done' && displayedCatalogProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {displayedCatalogProducts.map((product, idx) => (
                <HomeProductCard
                  key={product.id}
                  product={product}
                  isStoreActive={isStoreActive}
                  priority={idx === 0}
                />
              ))}
            </div>
          ) : null
        ) : hasActiveShortcutOrFilter && !loading && !(error && products.length === 0) ? (
          <div className="flex items-center justify-between gap-2 px-0.5 text-xs text-[var(--text-secondary)]">
            <span className="tabular-nums">
              {!isFiltering && activeTab === 'promos'
                ? `Promoções (${displayedCatalogProducts.length})`
                : !isFiltering && activeTab === 'new'
                ? `Novidades (${displayedCatalogProducts.length})`
                : `${displayedCatalogProducts.length} ${
                    displayedCatalogProducts.length === 1
                      ? 'produto encontrado'
                      : 'produtos encontrados'
                  }`}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex min-h-[44px] items-center px-1 font-display text-xs font-bold text-[var(--brand-orange-text)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : null}

        {!isImageSearchActive &&
          (loading ? (
            <div
              role="status"
              aria-label="A carregar catálogo de produtos"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5"
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={`home-skeleton-${idx}`}
                  className="flex flex-col overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] animate-pulse"
                >
                  <div className="aspect-square w-full bg-[var(--bg-subtle)]" />
                  <div className="p-2.5 sm:p-3.5 space-y-2.5">
                    <div className="h-3.5 w-4/5 rounded bg-[#E7E5E0]" />
                    <div className="h-3.5 w-3/5 rounded bg-[var(--bg-subtle)]" />
                    <div className="pt-1 space-y-2">
                      <div className="h-5 w-24 rounded bg-[#E7E5E0]" />
                      <div className="h-10 w-full rounded-xl bg-[#FFEDD5]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (error && products.length === 0) || displayedCatalogProducts.length === 0 ? (
            <ProductGrid
              products={[]}
              loading={false}
              error={error}
              emptyTitle={
                debouncedSearchQuery.trim().length > 0
                  ? 'Nenhum produto encontrado'
                  : selectedCategory !== 'all'
                  ? 'Sem produtos nesta categoria'
                  : activeTab === 'promos'
                  ? 'Sem promoções de momento'
                  : 'Sem produtos disponíveis de momento'
              }
              emptyDescription={
                debouncedSearchQuery.trim().length > 0
                  ? PUBLIC_MESSAGES.emptySearch
                  : selectedCategory !== 'all'
                  ? PUBLIC_MESSAGES.emptyCategory
                  : activeTab === 'promos'
                  ? PUBLIC_MESSAGES.emptyPromotions
                  : PUBLIC_MESSAGES.emptyCatalog
              }
              onResetFilters={hasActiveShortcutOrFilter ? handleResetFilters : undefined}
              onRefresh={!hasActiveShortcutOrFilter ? () => void refreshCatalog() : undefined}
              onRetry={() => void refreshCatalog()}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
              {displayedCatalogProducts.map((product, idx) => (
                <HomeProductCard
                  key={product.id}
                  product={product}
                  isStoreActive={isStoreActive}
                  priority={idx === 0}
                />
              ))}
            </div>
          ))}
      </section>
    </div>
  );
};
