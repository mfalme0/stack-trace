import { View, Text, StyleSheet } from 'react-native';
import { Star, BadgeCheck } from 'lucide-react-native';
import { Button } from '@stack-trace/design-system';
import { useTheme } from '@/hooks/useTheme';
import type { SuperLikePack } from '@stack-trace/contracts';

interface SuperLikePacksProps {
  packs: SuperLikePack[];
  isLoading?: boolean;
  onSelectPack: (pack: SuperLikePack) => void;
}

export function SuperLikePacks({ packs, isLoading, onSelectPack }: SuperLikePacksProps) {
  const { colors, spacing, typography } = useTheme();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={[styles.loadingText, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, color: colors.text.tertiary }]}>
          Loading packs…
        </Text>
      </View>
    );
  }

  if (!packs.length) {
    return (
      <View style={styles.emptyContainer}>
        <Star size={32} color={colors.text.tertiary} strokeWidth={1.5} />
        <Text style={[styles.emptyText, { fontSize: typography['body-md'].size, lineHeight: typography['body-md'].lineHeight, color: colors.text.tertiary }]}>
          No Super Like packs available
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.packsGrid}>
      {packs.map((pack) => (
        <PackCard key={pack.sku} pack={pack} onPress={() => onSelectPack(pack)} />
      ))}
    </View>
  );
}

interface PackCardProps {
  pack: SuperLikePack;
  onPress: () => void;
}

function PackCard({ pack, onPress }: PackCardProps) {
  const { colors, spacing, typography } = useTheme();
  const isPopular = pack.sku.includes('popular') || pack.sku.includes('best') || pack.sku.includes('15');

  const formattedPrice = formatPrice(pack.price_minor, pack.currency);

  return (
    <Button
      variant={isPopular ? 'primary' : 'outline'}
      size="lg"
      fullWidth
      style={styles.packCard}
      onPress={onPress}
      accessibilityLabel={`${pack.credits} Super Likes for ${formattedPrice}`}
    >
      {isPopular && (
        <View style={styles.popularBadge}>
          <BadgeCheck size={10} color={colors.background.primary} strokeWidth={2} />
          <Text style={[styles.popularText, { fontSize: typography['caption'].size, lineHeight: typography['caption'].lineHeight, fontWeight: typography['caption'].weight, color: colors.background.primary }]}>
            Most Popular
          </Text>
        </View>
      )}
      <View style={styles.packContent}>
        <View style={styles.packIcon}>
          <Star size={28} color={isPopular ? colors.background.primary : colors.accent.primary} strokeWidth={2} />
        </View>
        <View style={styles.packInfo}>
          <Text style={[styles.packName, { fontSize: typography['heading-sm'].size, lineHeight: typography['heading-sm'].lineHeight, fontWeight: typography['heading-sm'].weight, color: isPopular ? colors.background.primary : colors.text.primary }]}>
            {pack.sku.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </Text>
          <Text style={[styles.packCount, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: isPopular ? 'rgba(255,255,255,0.8)' : colors.text.secondary }]}>
            ✨ {pack.credits} Super Likes
          </Text>
        </View>
        <Text style={[styles.packPrice, { fontSize: typography['heading-lg'].size, lineHeight: typography['heading-lg'].lineHeight, fontWeight: typography['heading-lg'].weight, color: isPopular ? colors.background.primary : colors.text.primary }]}>
          {formattedPrice}
        </Text>
      </View>
    </Button>
  );
}

function formatPrice(minor: number, currency: string): string {
  const major = minor / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(major);
}

const styles = StyleSheet.create({
  packsGrid: {
    gap: 12,
  },
  packCard: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#BB86FC',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  popularText: {},
  packContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  packIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  packInfo: {
    flex: 1,
  },
  packName: {},
  packCount: {
    marginTop: 2,
  },
  packPrice: {},
  loadingContainer: {
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {},
  emptyContainer: {
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  emptyText: {},
});