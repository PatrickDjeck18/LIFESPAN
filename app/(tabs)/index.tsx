import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useAssetStore } from '../../store/useAssetStore';
import { BentoGrid } from '../../components/BentoGrid';
import { EmptyState } from '../../components/EmptyState';
import { ProgressRing } from '../../components/ProgressRing';
import { Card } from '../../components/ui';
import { calculateLifeRemaining } from '../../utils/calculations';
import { getOverallHealthStatus, calculateOverallHealth, StatusColors } from '../../constants/theme';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import { Bell, Plus, TrendingUp, AlertTriangle, Clock, Shield, ChevronRight } from 'lucide-react-native';
import { useSubscriptionStore } from '../../store/useSubscriptionStore';
import { PaywallModal } from '../../components/PaywallModal';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const assets = useAssetStore((state) => state.assets);
  const theme = useThemeColors();
  const isDark = theme.isDark;
  const insets = useSafeAreaInsets();

  const scrollY = React.useRef(new Animated.Value(0)).current;
  const [filterType, setFilterType] = React.useState<'all' | 'critical' | 'attention'>('all');
  const [refreshing, setRefreshing] = React.useState(false);
  const [showPaywall, setShowPaywall] = React.useState(false);
  const canAddAsset = useSubscriptionStore((s) => s.canAddAsset);
  const refreshNotifications = useAssetStore((state) => state.refreshNotifications);

  const overallHealth = React.useMemo(() => calculateOverallHealth(assets), [assets]);
  const overallStatus = React.useMemo(() => getOverallHealthStatus(assets), [assets]);

  const urgentAssets = React.useMemo(
    () => assets.filter((a) => calculateLifeRemaining(a.lastLogDate, a.frequencyDays) <= 10),
    [assets]
  );

  const attentionAssets = React.useMemo(
    () =>
      assets.filter((a) => {
        const remaining = calculateLifeRemaining(a.lastLogDate, a.frequencyDays);
        return remaining > 10 && remaining <= 25;
      }),
    [assets]
  );

  const handleAddPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (canAddAsset(assets.length)) {
      router.push('/(modal)/add');
    } else {
      setShowPaywall(true);
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refreshNotifications();
    setTimeout(() => setRefreshing(false), 1000);
  }, [refreshNotifications]);

  const handleBellPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const criticalCount = urgentAssets.length;
    if (criticalCount > 0) {
      alert(t('dashboard.alerts.bellCritical', { count: criticalCount }));
    } else {
      alert(t('dashboard.alerts.bellHealthy'));
    }
  };

  const filteredAssets = React.useMemo(() => {
    return assets
      .filter((a) => {
        if (filterType === 'critical') return calculateLifeRemaining(a.lastLogDate, a.frequencyDays) <= 10;
        if (filterType === 'attention') {
          const remaining = calculateLifeRemaining(a.lastLogDate, a.frequencyDays);
          return remaining > 10 && remaining <= 25;
        }
        return true;
      })
      .sort((a, b) => new Date(b.lastLogDate).getTime() - new Date(a.lastLogDate).getTime());
  }, [assets, filterType]);

  const bgColor = isDark ? '#0a0a0b' : '#f6fdf9';
  const textPrimary = theme.textPrimary;
  const textSecondary = theme.textSecondary;
  const textMuted = theme.textSecondary;

  const statusColor = overallStatus === 'healthy'
    ? StatusColors.healthy
    : overallStatus === 'warning'
      ? StatusColors.warning
      : StatusColors.critical;

  // Greeting based on time of day
  const hour = new Date().getHours();
  let greeting = t('dashboard.night'); // DEFAULT
  if (hour < 12) greeting = t('dashboard.morning');
  else if (hour < 18) greeting = t('dashboard.afternoon');
  else if (hour < 22) greeting = t('dashboard.evening');

  // Animation values
  const headerTitleOpacity = scrollY.interpolate({
    inputRange: [40, 80],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const headerLargeTitleOpacity = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const headerLargeTitleTranslateY = scrollY.interpolate({
    inputRange: [0, 50],
    outputRange: [0, -15],
    extrapolate: 'clamp',
  });

  const heroOpacity = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const heroScale = scrollY.interpolate({
    inputRange: [-100, 0, 120],
    outputRange: [1.05, 1, 0.92],
    extrapolate: 'clamp',
  });

  const heroTranslateY = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [0, -40],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Glassmorphic Sticky Header */}
      <BlurView
        intensity={isDark ? 40 : 70}
        tint={isDark ? 'dark' : 'light'}
        style={[styles.headerBlur, { paddingTop: insets.top, height: insets.top + 64 }]}
      >
        <View style={styles.headerContent}>
          <Animated.Text
            style={[
              styles.greeting,
              {
                color: textPrimary,
                opacity: headerLargeTitleOpacity,
                transform: [{ translateY: headerLargeTitleTranslateY }]
              }
            ]}
          >
            {greeting}
          </Animated.Text>
          <Animated.Text style={[styles.compactTitle, { color: textPrimary, opacity: headerTitleOpacity }]}>
            {t('common.dashboard')}
          </Animated.Text>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={handleBellPress}
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.accessibility.notifications')}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Bell size={20} color={textPrimary} />
            {urgentAssets.length > 0 && (
              <View style={[styles.notificationBadge, { backgroundColor: StatusColors.critical.primary }]}>
                <Text style={styles.notificationText}>{urgentAssets.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </BlurView>

      <Animated.ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 74, paddingBottom: 140 }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={statusColor.primary}
            colors={[statusColor.primary]}
          />
        }
      >
        {assets.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* Enhanced Hero Section with Gradient Background */}
            <Animated.View
              style={[
                styles.heroSection,
                {
                  opacity: heroOpacity,
                  transform: [{ scale: heroScale }, { translateY: heroTranslateY }],
                }
              ]}
            >
              {/* Glass hero card */}
              <Card variant="glass" bordered={false} shadow="none" style={styles.heroCard}>
                {/* Status Glow */}
                <View style={[
                  styles.heroGlow,
                  { backgroundColor: statusColor.glow }
                ]} />

                <View style={styles.heroMainContent}>
                  <View style={styles.heroLeft}>
                    <View style={styles.heroLabelRow}>
                      <Shield size={14} color={statusColor.primary} />
                      <Text style={[styles.heroLabel, { color: textSecondary }]}>{t('dashboard.ecosystemHealth')}</Text>
                    </View>

                    <View style={styles.heroValueRow}>
                      <Text style={[styles.heroTotal, { color: textPrimary }]} numberOfLines={1} adjustsFontSizeToFit>
                        {overallHealth}
                      </Text>
                      <Text style={[styles.heroPercent, { color: textMuted }]}>%</Text>
                    </View>

                    <View style={[styles.statusBadge, { backgroundColor: `${statusColor.primary}15` }]}>
                      <TrendingUp size={12} color={statusColor.primary} strokeWidth={3} />
                      <Text style={[styles.statusText, { color: statusColor.primary }]}>
                        {overallHealth >= 80 ? t('dashboard.status.optimal') : overallHealth >= 50 ? t('dashboard.status.stable') : t('dashboard.status.needsCare')}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.heroRight}>
                    <ProgressRing
                      percentage={overallHealth}
                      size={90}
                      strokeWidth={8}
                      gradientColors={[statusColor.primary, statusColor.gradient[1]]}
                    />
                    <View style={styles.heroRingCenter}>
                      <Text style={[styles.ringValue, { color: textPrimary }]}>{overallHealth}</Text>
                      <Text style={[styles.ringLabel, { color: textMuted }]}>{t('dashboard.score')}</Text>
                    </View>
                  </View>
                </View>

                {/* Bottom Description */}
                <Text style={[styles.heroDesc, { color: textSecondary }]}>
                  {urgentAssets.length === 0
                    ? t('dashboard.allHealthy')
                    : t('dashboard.itemsRequireAttention', { count: urgentAssets.length })}
                </Text>
              </Card>
            </Animated.View>

            <View style={styles.statsRow}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setFilterType('all')}
                accessibilityRole="button"
                accessibilityLabel={`${t('dashboard.stats.totalAssets')} ${assets.length}`}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.surface2,
                    borderBottomWidth: filterType === 'all' ? 2 : 0,
                    borderBottomColor: StatusColors.healthy.primary,
                  },
                ]}
              >
                <View style={[styles.statIconBox, { backgroundColor: StatusColors.healthy.primaryContainer }]}>
                  <Shield size={16} color="#10b981" />
                </View>
                <Text style={[styles.statValue, { color: textPrimary }]}>{assets.length}</Text>
                <Text style={[styles.statLabel, { color: textMuted }]}>{t('dashboard.stats.totalAssets')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setFilterType(filterType === 'attention' ? 'all' : 'attention')}
                accessibilityRole="button"
                accessibilityLabel={`${t('dashboard.stats.needAttention')} ${attentionAssets.length}`}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.surface2,
                    borderBottomWidth: filterType === 'attention' ? 2 : 0,
                    borderBottomColor: StatusColors.warning.primary,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statIconBox,
                    {
                      backgroundColor:
                        attentionAssets.length > 0 ? StatusColors.warning.primaryContainer : 'rgba(100, 116, 139, 0.1)',
                    },
                  ]}
                >
                  <AlertTriangle size={16} color={attentionAssets.length > 0 ? '#f59e0b' : '#64748b'} />
                </View>
                <Text style={[styles.statValue, { color: textPrimary }]}>{attentionAssets.length}</Text>
                <Text style={[styles.statLabel, { color: textMuted }]}>{t('dashboard.stats.needAttention')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setFilterType(filterType === 'critical' ? 'all' : 'critical')}
                accessibilityRole="button"
                accessibilityLabel={`${t('dashboard.stats.critical')} ${urgentAssets.length}`}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.surface2,
                    borderBottomWidth: filterType === 'critical' ? 2 : 0,
                    borderBottomColor: StatusColors.critical.primary,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statIconBox,
                    {
                      backgroundColor:
                        urgentAssets.length > 0 ? StatusColors.critical.primaryContainer : 'rgba(100, 116, 139, 0.1)',
                    },
                  ]}
                >
                  <Clock size={16} color={urgentAssets.length > 0 ? '#dc2626' : '#64748b'} />
                </View>
                <Text style={[styles.statValue, { color: textPrimary }]}>{urgentAssets.length}</Text>
                <Text style={[styles.statLabel, { color: textMuted }]}>{t('dashboard.stats.critical')}</Text>
              </TouchableOpacity>
            </View>

            {/* Section Header */}
            <View style={styles.sectionHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[styles.sectionTitle, { color: textPrimary }]}>
                  {filterType === 'all' ? t('dashboard.filter.yourAssets') : filterType === 'critical' ? t('dashboard.filter.criticalIssues') : t('dashboard.filter.needsAttention')}
                </Text>
                {filterType !== 'all' && (
                  <TouchableOpacity
                    onPress={() => setFilterType('all')}
                    accessibilityRole="button"
                    accessibilityLabel={t('dashboard.accessibility.resetFilter')}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={{ color: textSecondary, fontSize: 12, fontWeight: '600' }}>{t('common.reset')}</Text>
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity
                activeOpacity={0.6}
                style={styles.seeAllButton}
                onPress={() => router.push('/(tabs)/analytics')}
                accessibilityRole="button"
                accessibilityLabel={t('dashboard.accessibility.seeAllInsights')}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={[styles.seeAllText, { color: statusColor.primary }]}>{t('common.seeAll')}</Text>
                <ChevronRight size={16} color={statusColor.primary} />
              </TouchableOpacity>
            </View>

            {/* Bento Grid */}
            <View style={styles.listSection}>
              <BentoGrid assets={filteredAssets} />
            </View>
          </>
        )}
      </Animated.ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[
          styles.fab,
          {
            bottom: insets.bottom + 88,
            backgroundColor: statusColor.primary,
            shadowColor: statusColor.primary,
          }
        ]}
        activeOpacity={0.85}
        onPress={handleAddPress}
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.accessibility.addAsset')}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Plus size={26} color="#ffffff" strokeWidth={2.5} />
      </TouchableOpacity>
      <PaywallModal visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },

  headerBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(150, 150, 150, 0.1)',
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
    position: 'absolute',
    left: 20,
  },
  compactTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.5,
    position: 'absolute',
    left: 20,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(150, 150, 150, 0.1)',
    position: 'absolute',
    right: 20,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notificationText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },

  scrollContent: { paddingHorizontal: 20 },

  heroSection: {
    marginBottom: 24,
  },
  heroCard: {
    borderRadius: 28,
    padding: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 5,
  },
  heroGlow: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    opacity: 0.45,
  },
  heroMainContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLeft: {
    flex: 1,
    paddingRight: 16,
  },
  heroRight: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  heroLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  heroValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  heroTotal: {
    fontSize: 64,
    fontWeight: '200',
    letterSpacing: -3,
    lineHeight: 72,
  },
  heroPercent: {
    fontSize: 28,
    fontWeight: '300',
    marginTop: 8,
    marginLeft: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  heroRingCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  ringLabel: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroDesc: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 22,
    marginTop: 20,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },

  listSection: {
    marginTop: 0,
  },

  fab: {
    position: 'absolute',
    right: 22,
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.40,
    shadowRadius: 20,
    elevation: 10,
  },
});
