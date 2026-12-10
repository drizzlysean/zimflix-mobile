import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { Chip, HorizontalChips, SearchField } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, PageHeader, Screen, ScreenScroll, SectionHeader } from '@/components/ui/screen';
import { MARKET_CATEGORIES } from '@/data/catalogue';
import { formatMoney } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchProducts } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function MarketScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  const cartCount = useAppStore((s) => s.cart.reduce((sum, i) => sum + i.quantity, 0));

  const productsQuery = useQuery({
    queryKey: ['market-products', category, submitted],
    queryFn: () =>
      fetchProducts({
        category: category === 'all' ? undefined : category,
        search: submitted || undefined,
        limit: 24,
      }),
    enabled: isSupabaseConfigured,
    staleTime: 60_000,
  });

  const products = useMemo(() => {
    let list = productsQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (q && !submitted) {
      list = list.filter((p) => p.title.toLowerCase().includes(q) || (p.seller?.name ?? '').toLowerCase().includes(q));
    }
    return list;
  }, [productsQuery.data, query, submitted]);

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={t('market.title')}
        eyebrow={t('market.subtitle')}
        right={
          <View style={styles.headerActions}>
            <IconButton icon="bag-handle-outline" label={t('market.cart')} onPress={() => router.push('/(app)/market/cart')} />
            {cartCount > 0 ? (
              <View style={[styles.cartBadge, { backgroundColor: theme.colors.danger }]}>
                <AppText variant="monoSmall" color="#FFFFFF">
                  {cartCount}
                </AppText>
              </View>
            ) : null}
          </View>
        }
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <SearchField
          value={query}
          onChangeText={(v) => {
            setQuery(v);
            if (!v.trim()) setSubmitted('');
          }}
          placeholder="Search products and sellers"
          onSubmitEditing={() => setSubmitted(query.trim())}
        />

        <HorizontalChips>
          <Chip label={t('common.all')} selected={category === 'all'} onPress={() => setCategory('all')} />
          {MARKET_CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} icon={c.icon as never} />
          ))}
        </HorizontalChips>

        <View style={styles.quickRow}>
          <Button label={t('market.cart')} icon="bag-outline" variant="secondary" size="sm" onPress={() => router.push('/(app)/market/cart')} />
          <Button label={t('market.orders')} icon="receipt-outline" variant="ghost" size="sm" onPress={() => router.push('/(app)/market/cart')} />
          <Badge label="CHECKOUT CLOSED" tone="gold" />
        </View>

        {productsQuery.isLoading ? (
          <View style={styles.grid}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} width="48%" height={210} radiusValue={18} />
            ))}
          </View>
        ) : productsQuery.isError ? (
          <InlineNotice
            tone="error"
            title="Market could not be loaded"
            body="Check your connection and try again. Products appear only after sellers are verified."
            actionLabel={t('common.retry')}
            onAction={() => void productsQuery.refetch()}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon="bag-handle-outline"
            title={t('market.empty.title')}
            body={
              submitted || category !== 'all'
                ? 'No published products match this search. Try another category.'
                : t('market.empty.body')
            }
            actionLabel={submitted || category !== 'all' ? 'Clear filters' : undefined}
            onAction={() => {
              setQuery('');
              setSubmitted('');
              setCategory('all');
            }}
            secondaryLabel={t('market.checkoutDisabled')}
            onSecondary={() => router.push('/(app)/market/cart')}
          />
        ) : (
          <View>
            <SectionHeader eyebrow="Verified sellers" title={t('market.products')} />
            <View style={styles.grid}>
              {products.map((product) => (
                <Pressable
                  key={product.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${product.title}, ${formatMoney(product.priceCents, product.currency)}`}
                  onPress={() => router.push({ pathname: '/(app)/market/[id]', params: { id: product.id } })}
                  style={({ pressed }) => [
                    styles.productCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <View style={[styles.productArt, { backgroundColor: theme.colors.surfaceMuted }]}>
                    {product.imageUrl ? (
                      <Image source={{ uri: product.imageUrl }} style={styles.productImage} contentFit="cover" />
                    ) : (
                      <Ionicons name="bag-outline" size={30} color={theme.colors.textMuted} />
                    )}
                    {typeof product.stockQuantity === 'number' && product.stockQuantity <= 0 ? (
                      <View style={styles.outOfStock}>
                        <Badge label="OUT OF STOCK" tone="red" />
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.productCopy}>
                    <AppText variant="labelStrong" numberOfLines={2}>
                      {product.title}
                    </AppText>
                    <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                      {product.seller?.name ?? 'Seller'}
                      {product.seller?.verified ? ' · Verified' : ''}
                    </AppText>
                    <AppText variant="title" color={theme.colors.primary}>
                      {formatMoney(product.priceCents, product.currency)}
                    </AppText>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <InlineNotice
          tone="warning"
          title={t('market.checkoutDisabled')}
          body={t('market.checkoutNote')}
        />
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  headerActions: { position: 'relative' },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  quickRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  productCard: {
    width: '48.5%',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  productArt: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  productImage: { width: '100%', height: '100%' },
  outOfStock: { position: 'absolute', top: 8, left: 8 },
  productCopy: { padding: spacing.md, gap: 3 },
});
