import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { AppText } from '@/components/ui/app-text';
import { Button, IconButton } from '@/components/ui/button';
import { EmptyState, InlineNotice } from '@/components/ui/feedback';
import { Divider, PageHeader, Screen, ScreenScroll, SectionHeader, SurfaceCard } from '@/components/ui/screen';
import { calculateCartTotal, formatMoney } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/theme/theme-provider';
import { radius, spacing } from '@/theme/tokens';

export default function CartScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [note, setNote] = useState<string | null>(null);

  const cart = useAppStore((s) => s.cart);
  const setCartQuantity = useAppStore((s) => s.setCartQuantity);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const clearCart = useAppStore((s) => s.clearCart);

  const total = useMemo(() => calculateCartTotal(cart), [cart]);
  const currency = cart[0]?.currency ?? 'USD';

  return (
    <Screen edges={['top']}>
      <PageHeader
        title={t('market.cart')}
        eyebrow={t('market.title')}
        right={
          cart.length > 0 ? (
            <IconButton icon="trash-outline" label="Clear cart" variant="ghost" onPress={() => clearCart()} />
          ) : undefined
        }
      />
      <ScreenScroll contentContainerStyle={styles.scroll}>
        {cart.length === 0 ? (
          <EmptyState
            icon="bag-outline"
            title={t('market.emptyCart')}
            body={t('market.emptyCartBody')}
            actionLabel="Browse Market"
            onAction={() => router.replace('/(app)/market')}
            secondaryLabel="Open orders"
            onSecondary={() => setNote('No orders yet. Orders cannot be placed until checkout and a payment provider are live.')}
          />
        ) : (
          <>
            <View style={styles.list}>
              {cart.map((item, index) => (
                <View key={item.productId}>
                  {index > 0 ? <View style={{ height: spacing.sm }} /> : null}
                  <SurfaceCard padded={false} style={styles.itemCard}>
                    <View style={[styles.itemArt, { backgroundColor: theme.colors.surfaceMuted }]}>
                      {item.imageUrl ? (
                        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} contentFit="cover" />
                      ) : (
                        <Ionicons name="bag-outline" size={22} color={theme.colors.textMuted} />
                      )}
                    </View>
                    <View style={styles.itemCopy}>
                      <AppText variant="labelStrong" numberOfLines={2}>
                        {item.title}
                      </AppText>
                      {item.sellerName ? (
                        <AppText variant="caption" color={theme.colors.textMuted} numberOfLines={1}>
                          {item.sellerName}
                        </AppText>
                      ) : null}
                      <AppText variant="title" color={theme.colors.primary}>
                        {formatMoney(item.priceCents * item.quantity, item.currency)}
                      </AppText>
                      <View style={styles.quantityRow}>
                        <QuantityButton
                          icon="remove-outline"
                          label="Decrease quantity"
                          onPress={() => setCartQuantity(item.productId, item.quantity - 1)}
                        />
                        <AppText variant="labelStrong" style={styles.quantityValue}>
                          {item.quantity}
                        </AppText>
                        <QuantityButton
                          icon="add-outline"
                          label="Increase quantity"
                          onPress={() => setCartQuantity(item.productId, item.quantity + 1)}
                        />
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${item.title}`}
                          hitSlop={8}
                          onPress={() => removeFromCart(item.productId)}
                          style={styles.removeButton}
                        >
                          <Ionicons name="trash-outline" size={17} color={theme.colors.danger} />
                        </Pressable>
                      </View>
                    </View>
                  </SurfaceCard>
                </View>
              ))}
            </View>

            <SurfaceCard>
              <View style={styles.totalRow}>
                <AppText variant="label" color={theme.colors.textMuted}>
                  {t('market.subtotal')}
                </AppText>
                <AppText variant="h3">{formatMoney(total, currency)}</AppText>
              </View>
              <Divider style={{ marginVertical: spacing.md }} />
              <AppText variant="caption" color={theme.colors.textMuted}>
                Delivery fees and taxes are calculated by sellers at checkout, once checkout exists.
              </AppText>
            </SurfaceCard>
          </>
        )}

        {note ? <InlineNotice tone="info" body={note} actionLabel="Dismiss" onAction={() => setNote(null)} /> : null}

        <InlineNotice
          tone="warning"
          title={t('market.checkoutDisabled')}
          body={t('market.checkoutNote')}
        />

        <Button
          label={t('market.checkout')}
          icon="lock-closed-outline"
          disabled
          onPress={() => undefined}
        />
        <AppText variant="caption" color={theme.colors.textMuted} align="center">
          Zimflix will not simulate a successful purchase. Orders stay empty until payments are live.
        </AppText>

        <View>
          <SectionHeader eyebrow="History" title={t('market.orders')} />
          <SurfaceCard>
            <AppText variant="labelStrong">{t('market.emptyOrders')}</AppText>
            <AppText variant="caption" color={theme.colors.textMuted} style={styles.ordersBody}>
              {t('market.emptyOrdersBody')}
            </AppText>
          </SurfaceCard>
        </View>
      </ScreenScroll>
    </Screen>
  );
}

function QuantityButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.quantityButton,
        { borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.surface, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name={icon} size={16} color={theme.colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { gap: spacing.lg, paddingTop: spacing.xs },
  list: { gap: 0 },
  itemCard: { flexDirection: 'row', padding: spacing.md, gap: spacing.md, alignItems: 'center' },
  itemArt: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  itemImage: { width: '100%', height: '100%' },
  itemCopy: { flex: 1, gap: 3 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityValue: { minWidth: 22, textAlign: 'center' },
  removeButton: { marginLeft: 'auto', padding: 6 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ordersBody: { marginTop: 3 },
});
