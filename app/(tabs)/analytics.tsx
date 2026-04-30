import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import * as Haptics from 'expo-haptics';
import { ChevronLeft, BarChart3, AlertTriangle, Zap, Clock, ChevronRight, Shield, CheckCircle2, TrendingUp, TrendingDown, Minus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAssetStore } from '../../store/useAssetStore';
import {
  calculateLifeRemaining,
  calculateDaysRemaining,
  formatDaysRemaining,
} from '../../utils/calculations';
import { calculateOverallHealth } from '../../constants/theme';
import { ProgressRing } from '../../components/ProgressRing';
import { CategoryIcon } from '../../components/CategoryIcon';
import { showInterstitial } from '../../utils/ads';
import { differenceInDays, subMonths, startOfMonth, endOfMonth, startOfDay } from 'date-fns';
import { Category } from '../../store/useAssetStore'

const { width } = Dimensions.get('window');

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Compute average life-remaining across all assets at a given reference date */
function healthAtDate(
  assets: { lastLogDate: string; frequencyDays: number }[],
  referenceDate: Date,
): number {
  if (assets.length === 0) return 100;
  const total = assets.reduce((sum, a) => {
    const daysPassed = Math.max(
      0,
      differenceInDays(startOfDay(referenceDate), startOfDay(new Date(a.lastLogDate)))
    );
    return sum + Math.max(0, 100 - (daysPassed / a.frequencyDays) * 100);
  }, 0);
  return Math.round(total / assets.length);
}

/** Average interval from an asset's history */
function avgInterval(history: { date: string }[]): number {
  if (history.length < 2) return 0;
  const sorted = history
    .map((h) => startOfDay(new Date(h.date)))
    .sort((a, b) => b.getTime() - a.getTime());
  let total = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    total += differenceInDays(sorted[i], sorted[i + 1]);
  }
  return total / (sorted.length - 1);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function AnalyticsScreen() {
  const { t } = useTranslation();
  const assets = useAssetStore((state) => state.assets);
  const theme = useThemeColors();
  const isDark = theme.isDark;
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const textPrimary = theme.textPrimary;
  const textSecondary = theme.textSecondary;
  const bg = isDark ? '#0a0a0b' : '#f6fdf9';
  const cardBg = isDark ? 'rgba(255,255,255,0.04)' : '#ffffff';
  const cardBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
  const surfaceBg = isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9';

  // ── Core metrics ──────────────────────────────────────────────────────────
  const overallHealth = useMemo(() => calculateOverallHealth(assets), [assets]);

  const criticalCount = useMemo(
    () => assets.filter((a) => calculateLifeRemaining(a.lastLogDate, a.frequencyDays) <= 10).length,
    [assets]
  );
  const warningCount = useMemo(
    () => assets.filter((a) => {
      const r = calculateLifeRemaining(a.lastLogDate, a.frequencyDays);
      return r > 10 && r <= 25;
    }).length,
    [assets]
  );
  const healthyCount = useMemo(
    () => assets.filter((a) => calculateLifeRemaining(a.lastLogDate, a.frequencyDays) > 50).length,
    [assets]
  );
  const preventiveCoverage = assets.length > 0
    ? Math.round((healthyCount / assets.length) * 100)
    : 0;

  // ── Trend: compare current health to 30 days ago ──────────────────────────
  const trendDelta = useMemo(() => {
    if (assets.length === 0) return 0;
    const thirtyDaysAgo = subMonths(new Date(), 1);
    const pastHealth = healthAtDate(assets, thirtyDaysAgo);
    return overallHealth - pastHealth;
  }, [assets, overallHealth]);

  // ── Wave chart: last 7 months of health score ─────────────────────────────
  const waveData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const refDate = subMonths(new Date(), 6 - i);
      return assets.length === 0 ? 0 : healthAtDate(assets, refDate);
    });
  }, [assets]);

  // ── Pipeline ──────────────────────────────────────────────────────────────
  const sortedAssets = useMemo(
    () => [...assets].sort(
      (a, b) => calculateDaysRemaining(a.lastLogDate, a.frequencyDays) - calculateDaysRemaining(b.lastLogDate, b.frequencyDays)
    ),
    [assets]
  );
  const imminentTasks = useMemo(
    () => sortedAssets.filter((a) => calculateDaysRemaining(a.lastLogDate, a.frequencyDays) <= 7),
    [sortedAssets]
  );
  const upcomingTasks = useMemo(
    () => sortedAssets.filter((a) => {
      const d = calculateDaysRemaining(a.lastLogDate, a.frequencyDays);
      return d > 7 && d <= 30;
    }),
    [sortedAssets]
  );

  // ── Category breakdown ────────────────────────────────────────────────────
  type CatStat = { category: Category; count: number; avgHealth: number };
  const categoryStats: CatStat[] = useMemo(() => {
    const map = new Map<Category, number[]>();
    for (const a of assets) {
      const h = calculateLifeRemaining(a.lastLogDate, a.frequencyDays);
      if (!map.has(a.category)) map.set(a.category, []);
      map.get(a.category)!.push(h);
    }
    return [...map.entries()]
      .map(([category, healths]) => ({
        category,
        count: healths.length,
        avgHealth: Math.round(healths.reduce((s, v) => s + v, 0) / healths.length),
      }))
      .sort((a, b) => a.avgHealth - b.avgHealth);
  }, [assets]);

  // ── Longevity: average maintenance interval per asset ─────────────────────
  const longevityItems = useMemo(() => {
    return assets
      .filter((a) => a.history.length >= 2)
      .map((a) => {
        const interval = avgInterval(a.history);
        const targetDays = a.frequencyDays;
        const efficiency = Math.min(100, Math.round((targetDays / Math.max(1, interval)) * 100));
        return { ...a, interval: Math.round(interval), efficiency };
      })
      .sort((a, b) => b.efficiency - a.efficiency)
      .slice(0, 5);
  }, [assets]);

  // ── Total maintenance logs ────────────────────────────────────────────────
  const totalLogs = useMemo(() => assets.reduce((s, a) => s + a.history.length, 0), [assets]);

  // ── Trend icon ────────────────────────────────────────────────────────────
  const TrendIcon =
    trendDelta > 2 ? TrendingUp : trendDelta < -2 ? TrendingDown : Minus;
  const trendColor =
    trendDelta > 2 ? '#10b981' : trendDelta < -2 ? '#ef4444' : '#94a3b8';

  const waveMax = Math.max(...waveData, 1);

  if (assets.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: bg }]}>
        <View style={[styles.emptyWrap, { paddingTop: insets.top + 80 }]}>
          <BarChart3 size={56} color={isDark ? '#334155' : '#cbd5e1'} strokeWidth={1.5} />
          <Text style={[styles.emptyTitle, { color: textPrimary }]}>{t('analytics.noDataTitle')}</Text>
          <Text style={[styles.emptySubtitle, { color: textSecondary }]}>
            {t('analytics.noDataSubtitle')}
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => router.push('/(modal)/add')}
            activeOpacity={0.85}
          >
            <Text style={styles.emptyBtnText}>{t('analytics.addAsset')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 20, paddingBottom: 160 }]}
        showsVerticalScrollIndicator={false}
      >

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginLeft: -8 }}>
             <TouchableOpacity onPress={() => showInterstitial(() => router.push('/(tabs)'))} style={{ padding: 8 }}>
                <ChevronLeft size={24} color={textPrimary} strokeWidth={2.5} />
             </TouchableOpacity>
             <Text style={[styles.eyebrow, { color: '#10b981', marginBottom: 0 }]}>{t('common.insights').toUpperCase()}</Text>
          </View>
          <Text style={[styles.screenTitle, { color: textPrimary }]}>{t('analytics.title')}</Text>
          <Text style={[styles.screenSub, { color: textSecondary }]}>
            {assets.length} asset{assets.length !== 1 ? 's' : ''} tracked · {totalLogs} {t('common.maintenance').toLowerCase()} log{totalLogs !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* ── Summary row ── */}
        <View style={styles.summaryRow}>
          {/* Critical */}
          <View style={[styles.summaryCard, { backgroundColor: criticalCount > 0 ? (isDark ? 'rgba(220,38,38,0.10)' : '#fff5f5') : cardBg, borderColor: criticalCount > 0 ? 'rgba(220,38,38,0.20)' : cardBorder }]}>
            <View style={[styles.summaryIcon, { backgroundColor: criticalCount > 0 ? 'rgba(220,38,38,0.12)' : surfaceBg }]}>
              <Clock size={16} color={criticalCount > 0 ? '#ef4444' : textSecondary} strokeWidth={2} />
            </View>
            <Text style={[styles.summaryValue, { color: criticalCount > 0 ? '#ef4444' : textPrimary }]}>{criticalCount}</Text>
            <Text style={[styles.summaryLabel, { color: textSecondary }]}>{t('dashboard.stats.critical')}</Text>
          </View>

          {/* Warning */}
          <View style={[styles.summaryCard, { backgroundColor: warningCount > 0 ? (isDark ? 'rgba(245,158,11,0.10)' : '#fffbeb') : cardBg, borderColor: warningCount > 0 ? 'rgba(245,158,11,0.20)' : cardBorder }]}>
            <View style={[styles.summaryIcon, { backgroundColor: warningCount > 0 ? 'rgba(245,158,11,0.12)' : surfaceBg }]}>
              <AlertTriangle size={16} color={warningCount > 0 ? '#f59e0b' : textSecondary} strokeWidth={2} />
            </View>
            <Text style={[styles.summaryValue, { color: warningCount > 0 ? '#f59e0b' : textPrimary }]}>{warningCount}</Text>
            <Text style={[styles.summaryLabel, { color: textSecondary }]}>{t('dashboard.stats.needAttention')}</Text>
          </View>

          {/* Healthy */}
          <View style={[styles.summaryCard, { backgroundColor: isDark ? 'rgba(16,185,129,0.08)' : '#f0fdf4', borderColor: 'rgba(16,185,129,0.18)' }]}>
            <View style={[styles.summaryIcon, { backgroundColor: 'rgba(16,185,129,0.12)' }]}>
              <CheckCircle2 size={16} color="#10b981" strokeWidth={2} />
            </View>
            <Text style={[styles.summaryValue, { color: '#10b981' }]}>{healthyCount}</Text>
            <Text style={[styles.summaryLabel, { color: textSecondary }]}>{t('assetCard.healthy')}</Text>
          </View>
        </View>

        {/* ── Overall efficiency card ── */}
        <View style={[styles.card, { backgroundColor: isDark ? 'rgba(16,185,129,0.07)' : '#f0fdf4', borderColor: 'rgba(16,185,129,0.18)' }]}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={[styles.cardLabel, { color: '#10b981' }]}>{t('dashboard.ecosystemHealth').toUpperCase()}</Text>
              <Text style={[styles.cardTitle, { color: textPrimary }]}>{t('analytics.overallEfficiency')}</Text>
            </View>
            <View style={[styles.trendBadge, { backgroundColor: `${trendColor}18` }]}>
              <TrendIcon size={13} color={trendColor} strokeWidth={2.5} />
              <Text style={[styles.trendText, { color: trendColor }]}>
                {trendDelta > 0 ? '+' : ''}{trendDelta}%
              </Text>
            </View>
          </View>

          <Text style={[styles.bigValue, { color: '#10b981' }]}>{overallHealth}%</Text>
          <Text style={[styles.bigValueSub, { color: textSecondary }]}>{t('analytics.vs30DaysAgo')}</Text>

          {/* Wave chart — real 7-month data */}
          <View style={styles.waveChart}>
            {waveData.map((h, i) => (
              <View key={i} style={styles.waveBarWrap}>
                <View
                  style={[
                    styles.waveBar,
                    {
                      height: Math.max(4, (h / waveMax) * 64),
                      backgroundColor: h > 60 ? '#10b981' : h > 25 ? '#f59e0b' : '#ef4444',
                      opacity: 0.35 + (i / waveData.length) * 0.65,
                    }
                  ]}
                />
              </View>
            ))}
          </View>
          <View style={styles.waveLabels}>
            {['-6M', '-5M', '-4M', '-3M', '-2M', '-1M', 'Now'].map((label) => (
              <Text key={label} style={[styles.waveLabel, { color: textSecondary }]}>{label}</Text>
            ))}
          </View>
        </View>

        {/* ── Risk + Coverage row ── */}
        <View style={styles.twoColRow}>
          {/* Risk Factors */}
          <View style={[styles.halfCard, { backgroundColor: criticalCount > 0 ? (isDark ? 'rgba(220,38,38,0.08)' : '#fff5f5') : cardBg, borderColor: criticalCount > 0 ? 'rgba(220,38,38,0.18)' : cardBorder }]}>
            <View style={[styles.halfCardIcon, { backgroundColor: criticalCount > 0 ? 'rgba(220,38,38,0.12)' : surfaceBg }]}>
              <AlertTriangle size={18} color={criticalCount > 0 ? '#dc2626' : textSecondary} strokeWidth={2} />
            </View>
            <Text style={[styles.halfCardTitle, { color: textPrimary }]}>{t('analytics.riskFactors')}</Text>
            <Text style={[styles.halfCardValue, { color: criticalCount > 0 ? '#ef4444' : textPrimary }]}>
              {criticalCount}
            </Text>
            <Text style={[styles.halfCardSub, { color: textSecondary }]}>
              {criticalCount === 0 ? t('analytics.nothingCritical') : `${criticalCount} need${criticalCount === 1 ? 's' : ''} attention`}
            </Text>
            {assets.length > 0 && (
              <View style={styles.riskTrackWrap}>
                <View style={[styles.riskTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)' }]}>
                  <View style={[styles.riskBar, {
                    width: `${Math.round((criticalCount / assets.length) * 100)}%`,
                    backgroundColor: criticalCount > 0 ? '#dc2626' : '#10b981',
                  }]} />
                </View>
                <Text style={[styles.riskPct, { color: textSecondary }]}>
                  {Math.round((criticalCount / assets.length) * 100)}%
                </Text>
              </View>
            )}
          </View>

          {/* Preventive Coverage */}
          <View style={[styles.halfCard, { backgroundColor: isDark ? 'rgba(234,179,8,0.06)' : '#fefce8', borderColor: 'rgba(234,179,8,0.18)' }]}>
            <View style={[styles.halfCardIcon, { backgroundColor: 'rgba(234,179,8,0.12)' }]}>
              <Shield size={18} color="#ca8a04" strokeWidth={2} />
            </View>
            <Text style={[styles.halfCardTitle, { color: textPrimary }]}>{t('analytics.preventive')}</Text>
            <View style={styles.radialWrap}>
              <ProgressRing
                percentage={preventiveCoverage}
                size={80}
                strokeWidth={7}
                gradientColors={['#854d0e', '#eab308']}
              />
              <View style={styles.radialCenter}>
                <Text style={[styles.radialValue, { color: textPrimary }]}>{preventiveCoverage}%</Text>
              </View>
            </View>
            <Text style={[styles.halfCardSub, { color: textSecondary }]}>
              {healthyCount} {t('common.of')} {assets.length} {t('assetCard.healthy').toLowerCase()}
            </Text>
          </View>
        </View>

        {/* ── Category breakdown ── */}
        {categoryStats.length > 0 && (
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: textPrimary }]}>{t('analytics.byCategory')}</Text>
              <Text style={[styles.cardLabel, { color: textSecondary }]}>{categoryStats.length} categories</Text>
            </View>
            <View style={styles.categoryList}>
              {categoryStats.map((stat) => (
                <View key={stat.category} style={styles.categoryRow}>
                  <CategoryIcon category={stat.category} size="small" />
                  <View style={styles.categoryMeta}>
                    <View style={styles.categoryTopRow}>
                      <Text style={[styles.categoryName, { color: textPrimary }]}>
                        {t(`categories.${stat.category}`)}
                      </Text>
                      <Text style={[styles.categoryCount, { color: textSecondary }]}>
                        {stat.count} {stat.count !== 1 ? t('common.entries').toLowerCase() : t('common.entry').toLowerCase()}
                      </Text>
                    </View>
                    <View style={[styles.catBarTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)' }]}>
                      <View style={[
                        styles.catBar,
                        {
                          width: `${stat.avgHealth}%`,
                          backgroundColor: stat.avgHealth > 60 ? '#10b981' : stat.avgHealth > 25 ? '#f59e0b' : '#ef4444',
                        }
                      ]} />
                    </View>
                  </View>
                  <Text style={[styles.categoryPct, {
                    color: stat.avgHealth > 60 ? '#10b981' : stat.avgHealth > 25 ? '#f59e0b' : '#ef4444',
                  }]}>
                    {stat.avgHealth}%
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Maintenance efficiency (longevity) ── */}
        {longevityItems.length > 0 && (
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: textPrimary }]}>{t('analytics.maintenanceEfficiency')}</Text>
              <Text style={[styles.cardLabel, { color: textSecondary }]}>{t('analytics.efficiencyDescription')}</Text>
            </View>
            <View style={styles.longevityList}>
              {longevityItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.longevityRow}
                  onPress={() => router.push(`/asset/${item.id}`)}
                  activeOpacity={0.75}
                >
                  <CategoryIcon category={item.category} size="small" />
                  <View style={styles.longevityMeta}>
                    <View style={styles.categoryTopRow}>
                      <Text style={[styles.longevityName, { color: textPrimary }]} numberOfLines={1}>{item.name}</Text>
                      <Text style={[
                        styles.longevityEff,
                        { color: item.efficiency >= 90 ? '#10b981' : item.efficiency >= 70 ? '#f59e0b' : '#ef4444' }
                      ]}>
                        {item.efficiency}%
                      </Text>
                    </View>
                    <Text style={[styles.longevitySub, { color: textSecondary }]}>
                      {t('common.avg')} {t('common.all').toLowerCase()} {item.interval}d · {t('common.target').toLowerCase()} {item.frequencyDays}d
                    </Text>
                    <View style={[styles.catBarTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)', marginTop: 6 }]}>
                      <View style={[
                        styles.catBar,
                        {
                          width: `${Math.min(100, item.efficiency)}%`,
                          backgroundColor: item.efficiency >= 90 ? '#10b981' : item.efficiency >= 70 ? '#f59e0b' : '#ef4444',
                        }
                      ]} />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ── Maintenance pipeline ── */}
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: textPrimary }]}>{t('analytics.maintenancePipeline')}</Text>
            <TouchableOpacity
              style={styles.seeAllBtn}
              onPress={() => { Haptics.selectionAsync(); router.push('/(tabs)/history'); }}
            >
              <Text style={styles.seeAllText}>{t('common.seeAll')}</Text>
              <ChevronRight size={14} color="#10b981" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>

          {/* High priority (≤7 days) */}
          <Text style={[styles.groupLabel, { color: '#ef4444' }]}>⚡ {t('analytics.pipelineDue7Days')}</Text>
          {imminentTasks.length > 0 ? (
            imminentTasks.slice(0, 3).map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[styles.pipelineItem, { backgroundColor: isDark ? 'rgba(239,68,68,0.06)' : '#fff5f5', borderColor: 'rgba(239,68,68,0.14)' }]}
                activeOpacity={0.75}
                onPress={() => router.push(`/asset/${task.id}`)}
              >
                <View style={[styles.pipelineIconBox, { backgroundColor: isDark ? 'rgba(239,68,68,0.12)' : '#fee2e2' }]}>
                  <Clock size={17} color="#dc2626" strokeWidth={2} />
                </View>
                <View style={styles.pipelineMeta}>
                  <Text style={[styles.pipelineName, { color: textPrimary }]}>{task.name}</Text>
                  <Text style={[styles.pipelineDetail, { color: textSecondary }]}>
                    {t(`categories.${task.category}`)} · {formatDaysRemaining(calculateDaysRemaining(task.lastLogDate, task.frequencyDays))}
                  </Text>
                </View>
                <Text style={[styles.pipelineHealth, { color: '#ef4444' }]}>
                  {Math.round(calculateLifeRemaining(task.lastLogDate, task.frequencyDays))}%
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={[styles.emptyPillo, { backgroundColor: surfaceBg }]}>
              <Text style={[styles.emptyPilloText, { color: textSecondary }]}>🎉 Nothing critical due</Text>
            </View>
          )}

          {/* Medium priority (8–30 days) */}
          <Text style={[styles.groupLabel, { color: '#f59e0b', marginTop: 20 }]}>📅 {t('analytics.pipelineDue30Days')}</Text>
          {upcomingTasks.length > 0 ? (
            upcomingTasks.slice(0, 3).map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[styles.pipelineItem, { backgroundColor: isDark ? 'rgba(245,158,11,0.06)' : '#fffbeb', borderColor: 'rgba(245,158,11,0.15)' }]}
                activeOpacity={0.75}
                onPress={() => router.push(`/asset/${task.id}`)}
              >
                <View style={[styles.pipelineIconBox, { backgroundColor: isDark ? 'rgba(245,158,11,0.12)' : '#fef3c7' }]}>
                  <Zap size={17} color="#d97706" strokeWidth={2} />
                </View>
                <View style={styles.pipelineMeta}>
                  <Text style={[styles.pipelineName, { color: textPrimary }]}>{task.name}</Text>
                  <Text style={[styles.pipelineDetail, { color: textSecondary }]}>
                    {t(`categories.${task.category}`)} · Due in {calculateDaysRemaining(task.lastLogDate, task.frequencyDays)} days
                  </Text>
                </View>
                <Text style={[styles.pipelineHealth, { color: '#f59e0b' }]}>
                  {Math.round(calculateLifeRemaining(task.lastLogDate, task.frequencyDays))}%
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={[styles.emptyPillo, { backgroundColor: surfaceBg }]}>
              <Text style={[styles.emptyPilloText, { color: textSecondary }]}>✅ Nothing upcoming in 30 days</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  // Empty state
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyTitle: { fontSize: 22, fontWeight: '800', marginTop: 20, letterSpacing: -0.5 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  emptyBtn: {
    marginTop: 28, backgroundColor: '#10b981', paddingVertical: 16, paddingHorizontal: 32,
    borderRadius: 99,
    shadowColor: '#10b981', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
  },
  emptyBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  // Header
  header: { marginBottom: 28 },
  eyebrow: { fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 6 },
  screenTitle: { fontSize: 30, fontWeight: '800', letterSpacing: -0.8, marginBottom: 6 },
  screenSub: { fontSize: 14, fontWeight: '400', lineHeight: 20 },

  // Summary row
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  summaryCard: {
    flex: 1, borderRadius: 20, padding: 14, alignItems: 'center', borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  summaryIcon: {
    width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  summaryValue: { fontSize: 26, fontWeight: '900', letterSpacing: -1 },
  summaryLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginTop: 3 },

  // Generic card
  card: {
    borderRadius: 24, padding: 20, marginBottom: 14, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  cardTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },

  // Big value
  bigValue: { fontSize: 52, fontWeight: '800', letterSpacing: -2 },
  bigValueSub: { fontSize: 13, fontWeight: '500', marginBottom: 16, marginTop: 2 },

  // Trend badge
  trendBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  trendText: { fontSize: 12, fontWeight: '800' },

  // Wave chart
  waveChart: { flexDirection: 'row', alignItems: 'flex-end', height: 64, gap: 4 },
  waveBarWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  waveBar: { width: '80%', borderRadius: 4 },
  waveLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  waveLabel: { fontSize: 9, fontWeight: '600', flex: 1, textAlign: 'center' },

  // Two-col row
  twoColRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  halfCard: {
    flex: 1, borderRadius: 24, padding: 18, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  halfCardIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  halfCardTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  halfCardValue: { fontSize: 30, fontWeight: '900', letterSpacing: -1, marginBottom: 4 },
  halfCardSub: { fontSize: 11, fontWeight: '500' },
  riskTrackWrap: { marginTop: 12, gap: 4 },
  riskTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  riskBar: { height: '100%', borderRadius: 3 },
  riskPct: { fontSize: 10, fontWeight: '700', textAlign: 'right' },

  // Radial
  radialWrap: { alignItems: 'center', justifyContent: 'center', position: 'relative', marginVertical: 12 },
  radialCenter: { position: 'absolute', alignItems: 'center' },
  radialValue: { fontSize: 17, fontWeight: '900' },

  // Category breakdown
  categoryList: { gap: 14 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  categoryMeta: { flex: 1 },
  categoryTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  categoryName: { fontSize: 14, fontWeight: '700' },
  categoryCount: { fontSize: 11, fontWeight: '500' },
  categoryPct: { fontSize: 13, fontWeight: '800', width: 38, textAlign: 'right' },
  catBarTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  catBar: { height: '100%', borderRadius: 3 },

  // Longevity / efficiency
  longevityList: { gap: 16 },
  longevityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  longevityMeta: { flex: 1 },
  longevityName: { fontSize: 14, fontWeight: '700', flex: 1 },
  longevityEff: { fontSize: 13, fontWeight: '800' },
  longevitySub: { fontSize: 11, fontWeight: '500', marginTop: 2 },

  // Pipeline
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  seeAllText: { fontSize: 13, fontWeight: '700', color: '#10b981' },
  groupLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 0.8, marginBottom: 10 },
  pipelineItem: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 18, marginBottom: 8, borderWidth: 1,
  },
  pipelineIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  pipelineMeta: { flex: 1 },
  pipelineName: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  pipelineDetail: { fontSize: 12, fontWeight: '500' },
  pipelineHealth: { fontSize: 14, fontWeight: '800' },
  emptyPillo: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, alignItems: 'center', marginBottom: 4 },
  emptyPilloText: { fontSize: 13, fontWeight: '600' },
});
