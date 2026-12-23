import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ImageOff,
  Megaphone,
  Package,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { SpeedLinesDivider } from '../components/SpeedLinesDivider';
import { useCartActions } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { fetchOrderStatusesByTokens } from '../services/storefrontApi';
import type { SavedCustomerProfile, StoredOrderRecord } from '../types/store';
import {
  applyRemoteOrderStatuses,
  buildReorderCartPlan,
  clearAllCustomerDeviceData,
  createEmptySavedProfile,
  formatOrderDatePt,
  formatOrderStatusLabel,
  readSavedCustomerProfile,
  readStoredOrders,
  saveCustomerProfile,
  saveStoredOrders,
} from '../utils/account';
import {
  findMatchingDeliveryZone,
  getDeliveryRuleLabel,
  getMunicipalityPlaceholder,
} from '../utils/checkout';
import { formatKz } from '../utils/format';

export const AccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { addItem } = useCartActions();
  const {
    products,
    deliveryFeeRules,
    storeSettings,
    loading: catalogLoading,
    isStoreActive,
  } = useCatalog();

  const [profileForm, setProfileForm] = useState<SavedCustomerProfile>(
    () => readSavedCustomerProfile() ?? createEmptySavedProfile()
  );
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const [orders, setOrders] = useState<StoredOrderRecord[]>(() => readStoredOrders());
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusUnavailable, setStatusUnavailable] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [reorderFeedback, setReorderFeedback] = useState<string | null>(null);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletedNotice, setDeletedNotice] = useState(false);

  const announcements = storeSettings.announcements ?? [];

  const matchedZone = useMemo(
    () =>
      deliveryFeeRules.length > 0 &&
      (profileForm.province || profileForm.deliveryZone || profileForm.deliveryZoneId)
        ? findMatchingDeliveryZone(deliveryFeeRules, {
            deliveryZoneId: profileForm.deliveryZoneId,
            deliveryZone: profileForm.deliveryZone,
            province: profileForm.province,
          })
        : undefined,
    [deliveryFeeRules, profileForm.deliveryZone, profileForm.deliveryZoneId, profileForm.province]
  );

  const selectedZoneLabel = matchedZone ? getDeliveryRuleLabel(matchedZone) : '';
  const municipalityPlaceholder = getMunicipalityPlaceholder(profileForm.province);

  const refreshOrderStatuses = useCallback(async (currentOrders: readonly StoredOrderRecord[]) => {
    const tokens = currentOrders.map((o) => o.trackingToken).filter(Boolean);
    if (tokens.length === 0) return;

    setStatusLoading(true);
    setStatusError(null);
    try {
      const res = await fetchOrderStatusesByTokens(tokens);
      setStatusUnavailable(res.unavailable);
      if (res.error) {
        setStatusError(res.error);
      }
      if (res.statuses.length > 0) {
        setOrders((prev) => {
          const updated = applyRemoteOrderStatuses(prev, res.statuses);
          saveStoredOrders(updated);
          return updated;
        });
      }
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    if (orders.length > 0) {
      void refreshOrderStatuses(orders);
    }
    // Consulta inicial ao abrir a página Minha conta
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFieldChange = (field: keyof SavedCustomerProfile, value: string) => {
    setProfileSavedNotice(false);
    setDeletedNotice(false);
    setProfileForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleZoneChange = (zoneLabel: string) => {
    setProfileSavedNotice(false);
    setDeletedNotice(false);
    if (!zoneLabel) {
      setProfileForm((prev) => ({
        ...prev,
        deliveryZone: '',
        deliveryZoneId: null,
        province: '',
      }));
      return;
    }
    const matched = deliveryFeeRules.find((rule) => getDeliveryRuleLabel(rule) === zoneLabel);
    setProfileForm((prev) => ({
      ...prev,
      deliveryZone: zoneLabel,
      deliveryZoneId: matched?.id ?? null,
      province: matched?.province || zoneLabel,
    }));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveCustomerProfile({
      fullName: profileForm.fullName,
      phone: profileForm.phone,
      deliveryZone: profileForm.deliveryZone,
      deliveryZoneId: profileForm.deliveryZoneId,
      province: profileForm.province,
      municipality: profileForm.municipality,
      neighborhood: profileForm.neighborhood,
      addressReference: profileForm.addressReference,
    });
    setProfileForm(saved);
    setProfileSavedNotice(true);
    setDeletedNotice(false);
  };

  const handleReorder = (order: StoredOrderRecord) => {
    setReorderFeedback(null);
    if (!isStoreActive) {
      setReorderFeedback('A loja está temporariamente encerrada para novas encomendas.');
      return;
    }
    const plan = buildReorderCartPlan(order.items, products);
    if (plan.toAdd.length === 0) {
      setReorderFeedback(
        'Os artigos desta encomenda já não estão disponíveis de momento no catálogo.'
      );
      return;
    }

    let addedAny = false;
    const notes: string[] = [];
    for (const item of plan.toAdd) {
      const ok = addItem(item.product, item.quantity);
      if (ok) {
        addedAny = true;
        if (item.adjustedFrom !== null) {
          notes.push(`${item.product.name} ajustado para ${item.quantity} un. (stock atual)`);
        }
        if (item.priceChanged) {
          notes.push(`${item.product.name} atualizado para o preço atual (${formatKz(item.product.price)})`);
        }
      }
    }

    if (plan.unavailableNames.length > 0) {
      notes.push(`Indisponível de momento: ${plan.unavailableNames.join(', ')}`);
    }

    if (!addedAny) {
      setReorderFeedback('Não foi possível adicionar os artigos ao carrinho (verifica o limite de stock).');
      return;
    }

    if (notes.length > 0) {
      setReorderFeedback(`Adicionado ao carrinho. ${notes.join(' · ')}`);
      return;
    }
    navigate('/carrinho');
  };

  const handleConfirmDeleteData = () => {
    clearAllCustomerDeviceData();
    setProfileForm(createEmptySavedProfile());
    setOrders([]);
    setProfileSavedNotice(false);
    setReorderFeedback(null);
    setStatusUnavailable(false);
    setStatusError(null);
    setConfirmDeleteOpen(false);
    setDeletedNotice(true);
  };

  const statusToneClasses: Record<ReturnType<typeof formatOrderStatusLabel>['tone'], string> = {
    pending: 'text-[#B45309]',
    progress: 'text-[#1D4ED8]',
    done: 'text-[var(--status-available)]',
    cancelled: 'text-[var(--status-error)]',
  };

  const inputBase =
    'min-h-[46px] w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/80 focus:border-[var(--brand-orange)] focus:outline-none transition-colors';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      <header className="space-y-2">
        <SpeedLinesDivider className="mb-1" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
          Minha conta
        </h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
          Sem login nem palavra-passe. Os teus dados e compras ficam guardados apenas neste
          telemóvel para facilitar os próximos pedidos.
        </p>
      </header>

      {deletedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-3 text-sm text-[var(--status-available)] shadow-[var(--shadow-card)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Todos os teus dados guardados neste telemóvel foram apagados.</span>
        </div>
      )}

      {/* 1. Comunicados ativos */}
      <section aria-labelledby="sec-comunicados" className="space-y-3">
        <div className="flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-[var(--brand-orange-text)]" aria-hidden="true" />
          <h2
            id="sec-comunicados"
            className="font-display text-lg font-bold text-[var(--text-primary)]"
          >
            Comunicados da loja
          </h2>
        </div>

        {announcements.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-4 text-sm text-[var(--text-secondary)] shadow-[var(--shadow-card)]">
            Sem comunicados ativos de momento.
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-4 shadow-[var(--shadow-card)] space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  {item.date && (
                    <span className="text-xs text-[var(--text-secondary)] tabular-nums">
                      {formatOrderDatePt(item.date)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.message}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 2 & 3. Meus dados + Minhas compras (em duas colunas no computador, mantendo a ordem no telemóvel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* 2. Meus dados */}
      <section aria-labelledby="sec-meus-dados" className="lg:col-span-6 space-y-3">
        <div>
          <h2
            id="sec-meus-dados"
            className="font-display text-lg font-bold text-[var(--text-primary)]"
          >
            Meus dados
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Preenche uma vez e o checkout fica automaticamente preenchido.
          </p>
        </div>

        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 shadow-[var(--shadow-card)] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="account-fullName"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Nome completo
              </label>
              <input
                id="account-fullName"
                type="text"
                autoComplete="name"
                value={profileForm.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                placeholder="Ex.: Ana Paula Domingos"
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="account-phone"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Telefone / WhatsApp
              </label>
              <input
                id="account-phone"
                type="tel"
                autoComplete="tel"
                value={profileForm.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                placeholder="Ex.: 923 000 000"
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="account-province"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Província
              </label>
              <select
                id="account-province"
                value={selectedZoneLabel}
                onChange={(e) => handleZoneChange(e.target.value)}
                className={inputBase}
              >
                <option value="">
                  {catalogLoading
                    ? 'A carregar zonas...'
                    : deliveryFeeRules.length > 0
                    ? 'Seleciona a província'
                    : 'Sem zonas ativas de momento'}
                </option>
                {deliveryFeeRules.map((rule, idx) => {
                  const label = getDeliveryRuleLabel(rule);
                  return (
                    <option key={`acc-zone-${rule.id ?? idx}-${label}`} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label
                htmlFor="account-municipality"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Município
              </label>
              <input
                id="account-municipality"
                type="text"
                value={profileForm.municipality}
                onChange={(e) => handleFieldChange('municipality', e.target.value)}
                placeholder={municipalityPlaceholder}
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="account-neighborhood"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Bairro
              </label>
              <input
                id="account-neighborhood"
                type="text"
                value={profileForm.neighborhood}
                onChange={(e) => handleFieldChange('neighborhood', e.target.value)}
                placeholder="Ex.: Talatona, Maianga..."
                className={inputBase}
              />
            </div>

            <div>
              <label
                htmlFor="account-addressReference"
                className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
              >
                Ponto de referência
              </label>
              <input
                id="account-addressReference"
                type="text"
                value={profileForm.addressReference}
                onChange={(e) => handleFieldChange('addressReference', e.target.value)}
                placeholder="Ex.: Junto à farmácia / entrada azul"
                className={inputBase}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-bercali-gradient px-6 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[var(--text-on-accent)] shadow-sm transition-transform active:scale-[0.98] cursor-pointer"
            >
              <Save className="h-4 w-4 shrink-0" />
              <span>Guardar os meus dados</span>
            </button>

            {profileSavedNotice && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--status-available)]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Dados guardados neste telemóvel.
              </span>
            )}
          </div>
        </form>
      </section>

      {/* 3. Minhas compras e estado privado por código secreto */}
      <section aria-labelledby="sec-minhas-compras" className="lg:col-span-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[var(--brand-orange-text)]" aria-hidden="true" />
            <h2
              id="sec-minhas-compras"
              className="font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Minhas compras
            </h2>
          </div>

          {orders.length > 0 && (
            <button
              type="button"
              disabled={statusLoading}
              onClick={() => void refreshOrderStatuses(orders)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-input)] bg-[var(--bg-surface)] px-3.5 py-2 font-display text-xs font-bold text-[var(--text-primary)] hover:border-[var(--brand-orange)] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[var(--brand-orange-text)] ${
                  statusLoading ? 'animate-spin' : ''
                }`}
              />
              <span>Atualizar estado</span>
            </button>
          )}
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-available)] shrink-0" aria-hidden="true" />
          <span>
            O estado das encomendas é consultado com um código secreto aleatório guardado só neste
            telemóvel.
          </span>
        </p>

        {statusUnavailable && orders.length > 0 && (
          <p
            role="status"
            className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]"
          >
            A consulta do estado em tempo real ficará ativa assim que a atualização segura da base de
            dados for confirmada.
          </p>
        )}

        {statusError && (
          <p role="alert" className="text-xs font-medium text-[var(--status-error)]">
            {statusError}
          </p>
        )}

        {reorderFeedback && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <span>{reorderFeedback}</span>
            {reorderFeedback.startsWith('Adicionado') && (
              <Link
                to="/carrinho"
                className="font-display font-bold text-[var(--brand-orange-text)] underline underline-offset-2 whitespace-nowrap"
              >
                Ver carrinho
              </Link>
            )}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-center space-y-3 shadow-[var(--shadow-card)]">
            <p className="text-sm text-[var(--text-secondary)]">
              Ainda não tens compras guardadas neste telemóvel.
            </p>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-bercali-gradient px-5 py-2.5 font-display text-xs font-extrabold uppercase text-[var(--text-on-accent)] shadow-sm"
            >
              Ver produtos
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusInfo = formatOrderStatusLabel(order.status);
              return (
                <article
                  key={order.orderNumber}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 shadow-[var(--shadow-card)] space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                    <div className="space-y-0.5">
                      <p className="font-display text-sm sm:text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                        Pedido {order.orderNumber}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {formatOrderDatePt(order.createdAt)}
                        {order.province ? ` · ${order.province}` : ''}
                      </p>
                    </div>
                    <p
                      className={`font-display text-xs sm:text-sm font-bold ${
                        statusToneClasses[statusInfo.tone]
                      }`}
                    >
                      Estado: {statusInfo.label}
                    </p>
                  </div>

                  <ul className="space-y-3">
                    {order.items.map((item, idx) => (
                      <li
                        key={`${order.orderNumber}-${item.productId}-${idx}`}
                        className="flex items-center gap-3"
                      >
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain p-1"
                            />
                          ) : (
                            <ImageOff
                              className="h-5 w-5 text-[var(--text-secondary)]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm font-semibold text-[var(--text-primary)] line-clamp-2">
                            {item.slug ? (
                              <Link
                                to={`/produto/${item.slug}`}
                                className="hover:text-[var(--brand-orange-text)] transition-colors"
                              >
                                {item.name}
                              </Link>
                            ) : (
                              item.name
                            )}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                            {item.quantity} × {formatKz(item.unitPriceKz)}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-sm font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                          {formatKz(item.lineTotalKz)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                    <div className="text-sm">
                      <span className="text-[var(--text-secondary)]">Total: </span>
                      <span className="font-display font-extrabold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                        {formatKz(order.estimatedTotalKz ?? order.productsSubtotalKz)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-bercali-gradient px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wide text-[var(--text-on-accent)] shadow-sm transition-transform active:scale-95 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                      <span>Comprar outra vez</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      </div>

      {/* 4. Apagar os meus dados */}
      <section aria-labelledby="sec-privacidade" className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
        <h2
          id="sec-privacidade"
          className="font-display text-base font-bold text-[var(--text-primary)]"
        >
          Privacidade neste telemóvel
        </h2>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Remove os teus dados pessoais, histórico de compras, códigos secretos de consulta e
          produtos vistos recentemente guardados neste navegador.
        </p>

        {!confirmDeleteOpen ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--status-error)]/40 bg-[var(--bg-surface)] px-5 py-2.5 font-display text-xs font-bold uppercase text-[var(--status-error)] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>Apagar os meus dados</span>
          </button>
        ) : (
          <div
            role="alertdialog"
            aria-label="Confirmar eliminação dos dados locais"
            className="rounded-2xl bg-[#FEF2F2] border border-[var(--status-error)]/30 p-4 space-y-3"
          >
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Tens a certeza que queres apagar todos os teus dados, compras e vistos recentemente
              deste telemóvel?
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleConfirmDeleteData}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--status-error)] px-4 py-2 font-display text-xs font-bold uppercase text-white cursor-pointer"
              >
                Sim, apagar tudo
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-input)] bg-[var(--bg-surface)] px-4 py-2 font-display text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
