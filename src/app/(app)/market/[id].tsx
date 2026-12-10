import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { Chip, HorizontalChips } from '@/components/ui/controls';
import { EmptyState, InlineNotice, Skeleton } from '@/components/ui/feedback';
import { Badge, Divider, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { formatMoney } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { fetchProduct } from '@/services/catalogue';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function ProductDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [selectedImage, setSelectedImage] = useState(0);
  const [note, setNote] = useState<string | null>(null);

  const cart = useAppStore((s) => s.cart);
  const addToCart = useAppStore((s) => s.addToCart);

  const productQuery = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id),
    enabled: Boolean(id) && isSupabaseConfigured,
    staleTime: 60_000,
  });

  const product = productQuery.data ?? null;
  const images = useMemo(() => {
    if (!product) return [];
    const list = [product.imageUrl, ...(product.images ?? [])].filter(Boolean) as string[];
    return [...new Set(list)];
  }, [product]);

  const inCart = product ? cart.find((i) => i.productId === product.id) : undefined;
  const outOfStock = typeof product?.stockQuantity === 'number' && product.stockQuantity <= 0;

  if (productQuery.isLoading) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('market.title')} eyebrow={t('dest.market')} />
        <View style={styles.loadingPad}>
          <Skeleton height={300} radiusValue={22} />
          <Skeleton height={20} width="60%" />
          <Skeleton height={16} width="80%" />
        </View>
      </Screen>
    );
  }

  if (!product) {
    return (
      <Screen edges={['top']}>
        <PageHeader title={t('market.title')} eyebrow={t('dest.market')} />
        <View style={styles.loadingPad}>
          <EmptyState
            icon="bag-outline"
            title={productQuery.isError ? 'Product could not be loaded' : 'Product not available'}
            body={
              productQuery.isError
                ? 'Check your connection and try again.'
                : isSupabaseConfigured
                  ? 'This product has not been published, or its seller removed it.'
                  : 'No catalogue backend is connected to this build, so listed products cannot be opened yet.'
            }
            actionLabel={productQuery.isError ? t('common.retry') : 'Back to Market'}
            onAction={() => (productQuery.isError ? void productQuery.refetch() : router.replace('/(app)/market'))}
          />
        </View>
      </Screen>
    );
  }

  const activeImage = images[selectedImage] ?? images[0];

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={product.title}
        eyebrow={product.category ?? t('market.title')}
        right={<IconButton icon="bag-handle-outline" label={t('market.cart')} onPress={() => router.push('/(app)/market/cart')} />}
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, { backgroundColor: theme.colors.surfaceMuted, borderColor: theme.colors.border }]}>
          {activeImage ? (
            <Image source={{ uri: activeImage }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <View style={styles.heroFallback}>
              <Ionicons name="bag-outline" size={44} color={theme.colors.textMuted} />
              <AppText variant="caption" color={theme.colors.textMuted}>
                No product photos published
              </AppText>
            </View>
          )}
          {product.category ? (
            <View style={styles.heroBadge}>
              <Badge label={product.category.toUpperCase()} tone="gold" />
            </View>
          ) : null}
        </View>

        {images.length > 1 ? (
          <HorizontalChips>
            {images.map((uri, index) => (
              <Pressable
                key={`${uri}-${index}`}
                accessibilityRole="button"
                accessibilityLabel={`Photo ${index + 1}`}
                accessibilityState={{ selected: index === selectedImage }}
                onPress={() => setSelectedImage(index)}
                style={[
                  styles.thumb,
                  {
                    borderColor: index === selectedImage ? theme.colors.primary : theme.colors.border,
                    backgroundColor: theme.colors.surfaceMuted,
                  },
                ]}
              >
                <Image source={{ uri }} style={styles.thumbImage} contentFit="cover" />
              </Pressable>
            ))}
          </HorizontalChips>
        ) : null}

        <View style={styles.titleBlock}>
          <AppText variant="h2">{product.title}</AppText>
          <AppText variant="h3" color={theme.colors.primary}>
            {formatMoney(product.priceCents, product.currency)}
          </AppText>
          {typeof product.stockQuantity === 'number' ? (
            <AppText variant="caption" color={outOfStock ? theme.colors.danger : theme.colors.textMuted}>
              {outOfStock ? 'Out of stock' : `${product.stockQuantity} in stock`}
            </AppText>
          ) : null}
        </View>

        {product.seller ? (
          <SurfaceCard style={styles.sellerCard}>
            <View style={styles.sellerRow}>
              <View style={[styles.sellerIcon, { backgroundColor: theme.colors.primarySoft }]}>
                <Ionicons name="storefront-outline" size={19} color={theme.colors.primary} />
              </View>
              <View style={styles.sellerCopy}>
                <AppText variant="labelStrong" numberOfLines={1}>
                  {product.seller.name} {product.seller.verified ? '✓' : ''}
                </AppText>
                <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                  {product.seller.verified ? 'Verified seller' : 'Seller'}
                  {product.seller.handle ? ` · @${product.seller.handle}` : ''}
                </AppText>
              </View>
              <Badge label={product.seller.verified ? 'VERIFIED' : 'SELLER'} tone={product.seller.verified ? 'lime' : 'neutral'} />
            </View>
            {product.seller.bio ? (
              <AppText variant="caption" color={theme.colors.textSecondary} style={styles.sellerBio}>
                {product.seller.bio}
              </AppText>
            ) : null}
          </SurfaceCard>
        ) : null}

        {product.description ? (
          <View>
            <SectionHeader eyebrow="Details" title="About this product" />
            <SurfaceCard>
              <AppText variant="body" color={theme.colors.textSecondary}>
                {product.description}
              </AppText>
            </SurfaceCard>
          </View>
        ) : null}

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <View style={styles.actions}>
          <Button
            label={inCart ? `${t('market.inCart')} (${inCart.quantity})` : t('market.addToCart')}
            icon="bag-add-outline"
            disabled={outOfStock}
            onPress={() => {
              addToCart({
                productId: product.id,
                title: product.title,
                priceCents: product.priceCents,
                currency: product.currency,
                imageUrl: product.imageUrl,
                sellerName: product.seller?.name,
                quantity: 1,
              });
              setNote('Added to cart. Checkout stays closed until a payment provider is connected — nothing was charged.');
            }}
            style={{ flex: 1 }}
          />
          <Button label={t('market.cart')} variant="secondary" onPress={() => router.push('/(app)/market/cart')} />
        </View>

        <SurfaceCard>
          <AppText variant="labelStrong">Delivery & returns</AppText>
          <Divider style={{ marginVertical: spacing.sm }} />
          <AppText variant="caption" color={theme.colors.textMuted}>
            Delivery areas, fees and return windows are set by each verified seller and will be shown here
            before any purchase is possible. Zimflix never simulates a successful order.
          </AppText>
        </SurfaceCard>

        <View style={styles.chipsRow}>
          <Chip label={t('market.wishlist')} icon="heart-outline" onPress={() => setNote('Wishlist sync arrives with accounts. Saved locally for now in your watchlist library.')} />
          <Chip label={t('market.orders')} icon="receipt-outline" onPress={() => router.push('/(app)/market/cart')} />
        </View>
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  loadingPad: { padding: spacing.lg, gap: spacing.md },
  hero: {
    height: 320,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFallback: { alignItems: 'center', gap: spacing.sm },
  heroBadge: { position: 'absolute', top: spacing.md, left: spacing.md },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 2,
    overflow: 'hidden',
  },
  thumbImage: { width: '100%', height: '100%' },
  titleBlock: { gap: 4 },
  sellerCard: { gap: spacing.sm },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sellerIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  sellerCopy: { flex: 1, gap: 1 },
  sellerBio: { marginTop: 2 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  chipsRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
});
