import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { format, formatDistanceToNow } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { calculateLifeRemaining, calculateAverageInterval, calculateDaysRemaining } from '../../utils/calculations';
import { useAssetStore } from '../../store/useAssetStore';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft, Edit3, Zap, Calendar, Clock, RefreshCw,
  Trash2, TrendingUp, CheckCircle, AlertCircle, AlertTriangle,
  History,
} from 'lucide-react-native';
import { CategoryIcon } from '../../components/CategoryIcon';
import { ProgressRing } from '../../components/ProgressRing';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import { BlurView } from 'expo-blur';
import { UsageChart } from '../../components/UsageChart';
import { showInterstitial } from '../../utils/ads';

const { width } = Dimensions.get('window');

export default function AssetDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useThemeColors();
  const isDark = theme.isDark;
  const assets = useAssetStore((state) => state.assets);
  const logMaintenance = useAssetStore((state) => state.logMaintenance);
  const deleteAsset = useAssetStore((state) => state.deleteAsset);

  const scrollY = useRef(new Animated.Value(0)).current;
  const logBtnScale = useRef(new Animated.Value(1)).current;

  const asset = assets.find((a) => a.id === id);

  if (!asset) {
    return (
      <View style={[styles.container, { backgroundColor: isDark ? '#0a0a0b' : '#f6fdf9', alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: isDark ? '#fff' : '#000', fontSize: 16 }}>{t('assetDetail.notFound')}</Text>
        <TouchableOpacity onPress={() => showInterstitial(() => router.back())} style={{ marginTop: 16 }}>
          <Text style={{ color: '#10b981', fontWeight: '700', fontSize: 16 }}>{t('common.goBack')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const percentage = calculateLifeRemaining(asset.lastLogDate, asset.frequencyDays);
  const daysRemaining = calculateDaysRemaining(asset.lastLogDate, asset.frequencyDays);
  const avgIntervalDays = calculateAverageInterval(asset.history);

  // Status-driven theming
  const isCritical = percentage <= 10;
  const isWarning = percentage > 10 && percentage <= 25;
  const isHealthy = percentage > 50;

  const statusColor = isCritical ? '#ef4444' : isWarning ? '#f59e0b' : '#10b981';
  const statusBg = isCritical
    ? (isDark ? 'rgba(239,68,68,0.10)' : '#fff5f5')
    : isWarning
      ? (isDark ? 'rgba(245,158,11,0.10)' : '#fffbeb')
      : (isDark ? 'rgba(16,185,129,0.08)' : '#f0fdf4');
  const statusBorderColor = isCritical
    ? 'rgba(239,68,68,0.20)'
    : isWarning
      ? 'rgba(245,158,11,0.20)'
      : 'rgba(16,185,129,0.18)';
  const gradientColors: [string, string] = isCritical
    ? ['#ef4444', '#fca5a5']
    : isWarning
      ? ['#f59e0b', '#fde68a']
      : ['#10b981', '#34d399'];

  const StatusIcon = isCritical ? AlertCircle : isWarning ? AlertTriangle : CheckCircle;
  const statusLabel = isCritical
    ? t('assetDetail.statusLabels.critical')
    : isWarning
      ? t('assetDetail.statusLabels.warning')
      : t('assetDetail.statusLabels.healthy');

  const bg = isDark ? '#0a0a0b' : '#f6fdf9';
  const cardBg = isDark ? 'rgba(255,255,255,0.04)' : '#ffffff';
  const cardBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
  const textPrimary = isDark ? '#f1f5f9' : '#0f172a';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const surfaceBg = isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9';

  const handleEdit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(modal)/add', params: { editId: asset.id } });
  };

  const handleLog = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.spring(logBtnScale, { toValue: 0.94, friction: 8, useNativeDriver: true }),
      Animated.spring(logBtnScale, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
    logMaintenance(asset.id);
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    Alert.alert(
      t('assetDetail.deleteAsset'),
      t('assetDetail.deleteConfirm', { name: asset.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'), style: 'destructive', onPress: () => {
            deleteAsset(asset.id);
            showInterstitial(() => router.back());
          }
        },
      ]
    );
  };

  // Header blur on scroll
  const headerOpacity = scrollY.interpolate({ inputRange: [60, 110], outputRange: [0, 1], extrapolate: 'clamp' });
  const heroTranslateY = scrollY.interpolate({ inputRange: [0, 120], outputRange: [0, -30], extrapolate: 'clamp' });
  const heroOpacity = scrollY.interpolate({ inputRange: [0, 100], outputRange: [1, 0.5], extrapolate: 'clamp' });

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>

      {/* ── Floating / blur header ── */}
      <Animated.View style={[styles.stickyHeader, { paddingTop: insets.top, opacity: headerOpacity }]}>
        <BlurView intensity={isDark ? 50 : 75} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <TouchableOpacity onPress={() => showInterstitial(() => router.back())} style={styles.stickyBackBtn}>
          <ChevronLeft size={22} color={textPrimary} strokeWidth={2.5} />
        </TouchableOpacity>
        <Text style={[styles.stickyTitle, { color: textPrimary }]} numberOfLines={1}>{asset.name}</Text>
        <TouchableOpacity onPress={handleEdit} style={styles.stickyEditBtn}>
          <Edit3 size={18} color={textPrimary} strokeWidth={2} />
        </TouchableOpacity>
      </Animated.View>

      <Animated.ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 8, paddingBottom: 160 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >

        {/* ── Inline nav ── */}
        <View style={styles.inlineNav}>
          <TouchableOpacity onPress={() => showInterstitial(() => router.back())} style={[styles.navIconBtn, { backgroundColor: surfaceBg }]}>
            <ChevronLeft size={22} color={textPrimary} strokeWidth={2.5} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleEdit} style={[styles.navIconBtn, { backgroundColor: surfaceBg }]}>
            <Edit3 size={18} color={textPrimary} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* ── Hero Card ── */}
        <Animated.View style={[{ opacity: heroOpacity, transform: [{ translateY: heroTranslateY }] }]}>
          <View style={[styles.heroCard, { backgroundColor: statusBg, borderColor: statusBorderColor }]}>
            {/* Glow blob */}
            <View style={[styles.heroGlow, { backgroundColor: `${statusColor}22` }]} />

            <View style={styles.heroTop}>
              {/* Category icon */}
              <View style={[styles.heroIconWrap, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#ffffff' }]}>
                <CategoryIcon category={asset.category} size="large" />
              </View>

              {/* Progress ring */}
              <View style={styles.ringContainer}>
                <ProgressRing
                  percentage={percentage}
                  size={110}
                  strokeWidth={10}
                  gradientColors={gradientColors}
                />
                <View style={styles.ringCenter}>
                  <Text style={[styles.ringValue, { color: statusColor }]}>{Math.round(percentage)}</Text>
                  <Text style={[styles.ringUnit, { color: textSecondary }]}>%</Text>
                </View>
              </View>
            </View>

            {/* Name + status */}
            <Text style={[styles.assetName, { color: textPrimary }]}>{asset.name}</Text>
            <Text style={[styles.assetCategory, { color: textSecondary }]}>
              {t(`categories.${asset.category}`)}
            </Text>

            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
              <StatusIcon size={13} color={statusColor} strokeWidth={2.5} />
              <Text style={[styles.statusBadgeText, { color: statusColor }]}>{statusLabel}</Text>
            </View>
          </View>
        </Animated.View>

        {/* ── Stats row ── */}
        <View style={styles.statsRow}>
          {/* Days remaining */}
          <View style={[styles.statCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={[styles.statIcon, { backgroundColor: daysRemaining <= 0 ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)' }]}>
              <Clock size={16} color={daysRemaining <= 0 ? '#ef4444' : '#10b981'} strokeWidth={2} />
            </View>
            <Text style={[styles.statValue, { color: daysRemaining <= 0 ? '#ef4444' : textPrimary }]}>
              {daysRemaining <= 0 ? t('assetCard.overdue') : `${daysRemaining}d`}
            </Text>
            <Text style={[styles.statLabel, { color: textSecondary }]}>{t('common.remaining')}</Text>
          </View>

          {/* Log count */}
          <View style={[styles.statCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(99,102,241,0.12)' }]}>
              <History size={16} color="#6366f1" strokeWidth={2} />
            </View>
            <Text style={[styles.statValue, { color: textPrimary }]}>{asset.history.length}</Text>
            <Text style={[styles.statLabel, { color: textSecondary }]}>{t('common.logs')}</Text>
          </View>

          {/* Frequency */}
          <View style={[styles.statCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(245,158,11,0.12)' }]}>
              <RefreshCw size={16} color="#f59e0b" strokeWidth={2} />
            </View>
            <Text style={[styles.statValue, { color: textPrimary }]}>{asset.frequencyDays}d</Text>
            <Text style={[styles.statLabel, { color: textSecondary }]}>{t('common.interval')}</Text>
          </View>
        </View>

        {/* ── Life progress bar ── */}
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.cardRow}>
            <View>
              <Text style={[styles.cardEyebrow, { color: textSecondary }]}>{t('common.lifeRemaining')}</Text>
              <Text style={[styles.cardHeadline, { color: textPrimary }]}>{Math.round(percentage)}% {t('analytics.health').toLowerCase()}</Text>
            </View>
            <Text style={[styles.cardLargeStat, { color: statusColor }]}>{Math.round(percentage)}%</Text>
          </View>

          {/* Multi-segment bar */}
          <View style={[styles.progressTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)' }]}>
            <View style={[styles.progressFill, { width: `${Math.max(2, percentage)}%`, backgroundColor: statusColor }]} />
          </View>

          <View style={styles.progressLabels}>
            <Text style={[styles.progressHint, { color: textSecondary }]}>
              {t('assetDetail.lastLoggedAt', { time: formatDistanceToNow(new Date(asset.lastLogDate), { addSuffix: true }) })}
            </Text>
            <Text style={[styles.progressHint, { color: textSecondary }]}>
              {daysRemaining > 0 ? t('assetDetail.nextIn', { count: daysRemaining }) : t('assetDetail.pastDue')}
            </Text>
          </View>
        </View>

        {/* ── Lifecycle details grid ── */}
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <Text style={[styles.sectionTitle, { color: textPrimary }]}>{t('assetDetail.lifecycleInsights')}</Text>
          <View style={styles.detailGrid}>

            <View style={[styles.detailItem, { backgroundColor: isDark ? 'rgba(16,185,129,0.07)' : '#f0fdf4', borderColor: 'rgba(16,185,129,0.15)' }]}>
              <View style={[styles.detailIconWrap, { backgroundColor: 'rgba(16,185,129,0.14)' }]}>
                <Calendar size={15} color="#10b981" strokeWidth={2} />
              </View>
              <Text style={[styles.detailLabel, { color: textSecondary }]}>{t('assetDetail.lastLogged')}</Text>
              <Text style={[styles.detailValue, { color: textPrimary }]}>
                {format(new Date(asset.lastLogDate), 'dd MMM yyyy')}
              </Text>
            </View>

            <View style={[styles.detailItem, { backgroundColor: isDark ? 'rgba(99,102,241,0.07)' : '#f5f3ff', borderColor: 'rgba(99,102,241,0.15)' }]}>
              <View style={[styles.detailIconWrap, { backgroundColor: 'rgba(99,102,241,0.14)' }]}>
                <RefreshCw size={15} color="#6366f1" strokeWidth={2} />
              </View>
              <Text style={[styles.detailLabel, { color: textSecondary }]}>{t('assetDetail.targetInterval')}</Text>
              <Text style={[styles.detailValue, { color: textPrimary }]}>{asset.frequencyDays} {t('common.days')}</Text>
            </View>

            <View style={[styles.detailItem, { backgroundColor: isDark ? 'rgba(245,158,11,0.07)' : '#fffbeb', borderColor: 'rgba(245,158,11,0.15)' }]}>
              <View style={[styles.detailIconWrap, { backgroundColor: 'rgba(245,158,11,0.14)' }]}>
                <TrendingUp size={15} color="#f59e0b" strokeWidth={2} />
              </View>
              <Text style={[styles.detailLabel, { color: textSecondary }]}>{t('common.avg')} {t('common.interval')}</Text>
              <Text style={[styles.detailValue, { color: textPrimary }]}>
                {avgIntervalDays > 0 ? `${Math.round(avgIntervalDays)} ${t('common.days')}` : '—'}
              </Text>
            </View>

            <View style={[styles.detailItem, { backgroundColor: isDark ? 'rgba(236,72,153,0.07)' : '#fdf2f8', borderColor: 'rgba(236,72,153,0.15)' }]}>
              <View style={[styles.detailIconWrap, { backgroundColor: 'rgba(236,72,153,0.14)' }]}>
                <History size={15} color="#ec4899" strokeWidth={2} />
              </View>
              <Text style={[styles.detailLabel, { color: textSecondary }]}>{t('common.totalLogs')}</Text>
              <Text style={[styles.detailValue, { color: textPrimary }]}>{asset.history.length}</Text>
            </View>

          </View>
        </View>

        {/* ── Usage decay chart ── */}
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: textPrimary }]}>{t('usageChart.usageDecay')}</Text>
              <Text style={[styles.sectionSub, { color: textSecondary }]}>{t('usageChart.last6Months')}</Text>
            </View>
            <View style={[styles.periodBadge, { backgroundColor: surfaceBg }]}>
              <Text style={[styles.periodBadgeText, { color: textSecondary }]}>6M</Text>
            </View>
          </View>
          <View style={{ height: 160, marginTop: 16 }}>
            <UsageChart
              lastLogDate={asset.lastLogDate}
              frequencyDays={asset.frequencyDays}
              history={asset.history}
              height={160}
            />
          </View>
        </View>

        {/* ── Recent history ── */}
        {asset.history.length > 0 && (
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.sectionTitle, { color: textPrimary }]}>{t('common.history')}</Text>
            <View style={styles.historyList}>
              {asset.history.slice(0, 5).map((log, index) => (
                <View key={log.id} style={styles.historyRow}>
                  {/* Timeline dot + line */}
                  <View style={styles.timelineCol}>
                    <View style={[styles.timelineDot, {
                      backgroundColor: index === 0 ? statusColor : (isDark ? '#334155' : '#e2e8f0'),
                      borderColor: index === 0 ? `${statusColor}40` : 'transparent',
                    }]} />
                    {index < Math.min(asset.history.length, 5) - 1 && (
                      <View style={[styles.timelineLine, { backgroundColor: isDark ? '#1e293b' : '#e2e8f0' }]} />
                    )}
                  </View>
                  {/* Log content */}
                  <View style={styles.historyContent}>
                    <Text style={[styles.historyDate, { color: textPrimary }]}>
                      {format(new Date(log.date), 'MMM d, yyyy')}
                    </Text>
                    <Text style={[styles.historyAgo, { color: textSecondary }]}>
                      {formatDistanceToNow(new Date(log.date), { addSuffix: true })}
                      {log.note ? ` · ${log.note}` : ''}
                    </Text>
                    {log.cost !== undefined && log.cost !== null && (
                      <View style={[styles.costBadge, { backgroundColor: surfaceBg }]}>
                        <Text style={[styles.costText, { color: textSecondary }]}>${log.cost.toFixed(2)}</Text>
                      </View>
                    )}
                  </View>
                  {index === 0 && (
                    <View style={[styles.latestBadge, { backgroundColor: `${statusColor}15` }]}>
                      <Text style={[styles.latestBadgeText, { color: statusColor }]}>{t('common.latest')}</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Actions ── */}
        <View style={styles.actionSection}>
          {/* Log maintenance */}
          <Animated.View style={{ transform: [{ scale: logBtnScale }] }}>
            <TouchableOpacity
              onPress={handleLog}
              activeOpacity={0.88}
              style={[styles.logBtn, { backgroundColor: statusColor, shadowColor: statusColor }]}
            >
              <Zap size={20} color="#fff" strokeWidth={2.5} />
              <Text style={styles.logBtnText}>{t('assetDetail.logMaintenance')}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Edit */}
          <TouchableOpacity
            onPress={handleEdit}
            activeOpacity={0.82}
            style={[styles.editBtn, { backgroundColor: cardBg, borderColor: cardBorder }]}
          >
            <Edit3 size={18} color={textPrimary} strokeWidth={2} />
            <Text style={[styles.editBtnText, { color: textPrimary }]}>{t('addAsset.editTitle')}</Text>
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity
            onPress={handleDelete}
            activeOpacity={0.82}
            style={styles.deleteBtn}
          >
            <Trash2 size={16} color="#ef4444" strokeWidth={2} />
            <Text style={styles.deleteBtnText}>{t('assetDetail.deleteAsset')}</Text>
          </TouchableOpacity>
        </View>

      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Sticky blur header
  stickyHeader: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    paddingBottom: 12, height: 88,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(150,150,150,0.12)',
  },
  stickyBackBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stickyTitle: { flex: 1, fontSize: 17, fontWeight: '700', textAlign: 'center', letterSpacing: -0.3 },
  stickyEditBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

  scrollContent: { paddingHorizontal: 20 },

  // Inline nav
  inlineNav: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  navIconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },

  // Hero Card
  heroCard: {
    borderRadius: 28, padding: 24, borderWidth: 1, marginBottom: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 16, elevation: 4,
  },
  heroGlow: { position: 'absolute', width: 280, height: 280, borderRadius: 140, top: -80, right: -80 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  heroIconWrap: {
    width: 68, height: 68, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
  },
  ringContainer: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  ringCenter: { position: 'absolute', alignItems: 'center' },
  ringValue: { fontSize: 26, fontWeight: '900', letterSpacing: -1 },
  ringUnit: { fontSize: 12, fontWeight: '600', marginTop: -2 },
  assetName: { fontSize: 26, fontWeight: '800', letterSpacing: -0.7, marginBottom: 4 },
  assetCategory: { fontSize: 14, fontWeight: '500', marginBottom: 16 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
  },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },

  // Stats row
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1, borderRadius: 20, padding: 14, alignItems: 'center', borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5, marginBottom: 2 },
  statLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 0.3 },

  // Generic card
  card: {
    borderRadius: 24, padding: 20, marginBottom: 14, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  cardHeadline: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  cardLargeStat: { fontSize: 32, fontWeight: '900', letterSpacing: -1 },
  sectionTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, marginBottom: 4 },
  sectionSub: { fontSize: 12, fontWeight: '400', lineHeight: 18 },

  // Progress bar
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  progressFill: { height: '100%', borderRadius: 4 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressHint: { fontSize: 12, fontWeight: '500' },

  // Detail grid - 2 columns
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 },
  detailItem: { width: '47%', borderRadius: 18, padding: 14, borderWidth: 1 },
  detailIconWrap: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  detailLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 },
  detailValue: { fontSize: 16, fontWeight: '700' },

  // Period badge
  periodBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  periodBadgeText: { fontSize: 11, fontWeight: '700' },

  // History
  historyList: { marginTop: 14, gap: 0 },
  historyRow: { flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 16 },
  timelineCol: { width: 28, alignItems: 'center' },
  timelineDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, marginTop: 4 },
  timelineLine: { width: 2, flex: 1, marginTop: 4, minHeight: 24 },
  historyContent: { flex: 1, paddingLeft: 8 },
  historyDate: { fontSize: 14, fontWeight: '700', marginBottom: 2 },
  historyAgo: { fontSize: 12, fontWeight: '400', lineHeight: 18 },
  costBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginTop: 5 },
  costText: { fontSize: 11, fontWeight: '700' },
  latestBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', marginTop: 2 },
  latestBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },

  // Actions
  actionSection: { gap: 10, marginBottom: 20 },
  logBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, borderRadius: 24,
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.38, shadowRadius: 18, elevation: 8,
  },
  logBtnText: { color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 16, borderRadius: 20, borderWidth: 1,
  },
  editBtnText: { fontSize: 16, fontWeight: '600' },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14,
  },
  deleteBtnText: { color: '#ef4444', fontSize: 15, fontWeight: '600' },
});
