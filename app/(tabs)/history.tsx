import React, { useMemo, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SectionList, TextInput, ScrollView, Animated, Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { format, formatDistanceToNow } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { useAssetStore } from '../../store/useAssetStore';
import { CategoryIcon } from '../../components/CategoryIcon';
import {
  calculateLifeRemaining,
  calculateAverageInterval,
} from '../../utils/calculations';
import {
  Search, X, ClipboardList, Trash2, ChevronRight, ChevronLeft,
  Calendar, TrendingUp, Zap, CheckCircle2,
} from 'lucide-react-native';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import { Category } from '../../store/useAssetStore';
import { showInterstitial } from '../../utils/ads';

const CATEGORIES = [
  'All', 'Home', 'Health', 'Auto', 'Pets', 'Tech',
  'Kitchen', 'Garden', 'Self-Care', 'Sports', 'Clothes', 'Bills', 'Other',
];

export default function LibraryScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const assets = useAssetStore((state) => state.assets);
  const deleteLog = useAssetStore((state) => state.deleteLog);
  const theme = useThemeColors();
  const isDark = theme.isDark;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchAnim = useRef(new Animated.Value(0)).current;

  const bg = isDark ? '#0a0a0b' : '#f6fdf9';
  const cardBg = isDark ? 'rgba(255,255,255,0.04)' : '#ffffff';
  const cardBorder = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
  const textPrimary = isDark ? '#f1f5f9' : '#0f172a';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const surfaceBg = isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9';
  const inputBg = isDark ? 'rgba(255,255,255,0.06)' : '#f8fafc';
  const accent = '#10b981';

  const handleSearchFocus = () => {
    setSearchFocused(true);
    Animated.spring(searchAnim, { toValue: 1, friction: 8, useNativeDriver: false }).start();
  };
  const handleSearchBlur = () => {
    setSearchFocused(false);
    Animated.spring(searchAnim, { toValue: 0, friction: 8, useNativeDriver: false }).start();
  };

  const searchBorderColor = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [cardBorder, accent],
  });

  // ── Summary metrics ───────────────────────────────────────────────────────
  const totalLogs = useMemo(() => assets.reduce((s, a) => s + a.history.length, 0), [assets]);

  const consistencyScore = useMemo(() => {
    if (assets.length === 0) return 0;
    let total = 0, count = 0;
    assets.forEach((a) => {
      if (a.history.length >= 2) {
        const avg = calculateAverageInterval(a.history);
        const score = Math.max(0, 100 - (Math.abs(avg - a.frequencyDays) / a.frequencyDays) * 100);
        total += score;
        count++;
      }
    });
    return count > 0 ? Math.round(total / count) : 100;
  }, [assets]);

  const monthlyActivity = useMemo(() => {
    const months: Record<string, number> = {};
    assets.forEach((a) => {
      a.history.forEach((log) => {
        const key = format(new Date(log.date), 'yyyy-MM');
        months[key] = (months[key] || 0) + 1;
      });
    });
    return Object.entries(months)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 6);
  }, [assets]);

  const maxMonthlyCount = useMemo(
    () => Math.max(...monthlyActivity.map(([, c]) => c), 1),
    [monthlyActivity]
  );

  // ── Log feed (filtered + grouped) ─────────────────────────────────────────
  const allLogs = useMemo(() => {
    return assets
      .flatMap((asset) =>
        asset.history.map((log) => ({
          ...log,
          assetName: asset.name,
          assetCategory: asset.category as Category,
          assetId: asset.id,
          frequencyDays: asset.frequencyDays,
          currentHealth: calculateLifeRemaining(asset.lastLogDate, asset.frequencyDays),
        }))
      )
      .filter((log) => {
        const matchesSearch = log.assetName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || log.assetCategory === selectedCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [assets, searchQuery, selectedCategory]);

  const sections = useMemo(() => {
    const grouped: Record<string, typeof allLogs> = {};
    allLogs.forEach((log) => {
      const key = format(new Date(log.date), 'MMMM yyyy');
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(log);
    });
    return Object.entries(grouped).map(([title, data]) => ({ title, data }));
  }, [allLogs]);

  const handleDeleteLog = (assetId: string, logId: string, assetName: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      t('history.deleteLogTitle', { defaultValue: 'Delete Log' }),
      t('history.deleteLogMessage', { name: assetName, defaultValue: `Remove this maintenance entry for "${assetName}"?` }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('common.delete'), style: 'destructive', onPress: () => deleteLog(assetId, logId) },
      ]
    );
  };

  // ── Header component ───────────────────────────────────────────────────────
  const ListHeader = (
    <View>
      {/* Page header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, marginLeft: -8 }}>
           <TouchableOpacity onPress={() => showInterstitial(() => router.push('/(tabs)'))} style={{ padding: 8 }}>
              <ChevronLeft size={24} color={textPrimary} strokeWidth={2.5} />
           </TouchableOpacity>
           <Text style={[styles.eyebrow, { color: accent, marginBottom: 0 }]}>{t('common.library').toUpperCase()}</Text>
        </View>
        <Text style={[styles.pageTitle, { color: textPrimary }]}>{t('history.logHistory')}</Text>
        <Text style={[styles.pageSub, { color: textSecondary }]}>
          {totalLogs} {t('common.maintenance').toLowerCase()} {totalLogs === 1 ? t('common.entry').toLowerCase() : t('common.entries').toLowerCase()} {t('common.across')} {assets.length} asset{assets.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* ── Summary stats ── */}
      {assets.length > 0 && (
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: isDark ? 'rgba(16,185,129,0.08)' : '#f0fdf4', borderColor: 'rgba(16,185,129,0.18)' }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(16,185,129,0.14)' }]}>
              <CheckCircle2 size={16} color="#10b981" strokeWidth={2} />
            </View>
            <Text style={[styles.statValue, { color: '#10b981' }]}>{totalLogs}</Text>
            <Text style={[styles.statLabel, { color: textSecondary }]}>{t('common.totalLogs')}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: isDark ? 'rgba(99,102,241,0.07)' : '#f5f3ff', borderColor: 'rgba(99,102,241,0.18)' }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(99,102,241,0.14)' }]}>
              <TrendingUp size={16} color="#6366f1" strokeWidth={2} />
            </View>
            <Text style={[styles.statValue, { color: '#6366f1' }]}>{consistencyScore}%</Text>
            <Text style={[styles.statLabel, { color: textSecondary }]}>{t('history.consistency')}</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: isDark ? 'rgba(245,158,11,0.07)' : '#fffbeb', borderColor: 'rgba(245,158,11,0.18)' }]}>
            <View style={[styles.statIcon, { backgroundColor: 'rgba(245,158,11,0.14)' }]}>
              <Zap size={16} color="#f59e0b" strokeWidth={2} />
            </View>
            <Text style={[styles.statValue, { color: '#f59e0b' }]}>
              {monthlyActivity.length > 0 ? monthlyActivity[0][1] : 0}
            </Text>
            <Text style={[styles.statLabel, { color: textSecondary }]}>{t('history.thisMonth')}</Text>
          </View>
        </View>
      )}

      {/* ── Activity chart ── */}
      {monthlyActivity.length > 0 && (
        <View style={[styles.activityCard, { backgroundColor: cardBg, borderColor: cardBorder }]}>
          <View style={styles.activityHeader}>
            <View>
              <Text style={[styles.activityTitle, { color: textPrimary }]}>{t('history.monthlyActivity')}</Text>
              <Text style={[styles.activitySub, { color: textSecondary }]}>{t('history.logsPerMonth')}</Text>
            </View>
            <Calendar size={18} color={textSecondary} strokeWidth={1.8} />
          </View>
          <View style={styles.chartBars}>
            {monthlyActivity.map(([month, count]) => {
              const barHeight = Math.max(8, (count / maxMonthlyCount) * 72);
              const barColor = count >= maxMonthlyCount * 0.8 ? '#10b981'
                : count >= maxMonthlyCount * 0.4 ? '#6366f1'
                : isDark ? '#334155' : '#cbd5e1';
              return (
                <View key={month} style={styles.chartBarWrap}>
                  <Text style={[styles.chartCount, { color: textSecondary }]}>{count}</Text>
                  <View style={[styles.chartBarTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }]}>
                    <View style={[styles.chartBar, { height: barHeight, backgroundColor: barColor }]} />
                  </View>
                  <Text style={[styles.chartMonth, { color: textSecondary }]}>
                    {format(new Date(month + '-01'), 'MMM')}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* ── Search ── */}
      <Animated.View style={[styles.searchWrap, { backgroundColor: inputBg, borderColor: searchBorderColor }]}>
        <Search size={17} color={searchFocused ? accent : textSecondary} strokeWidth={2} />
        <TextInput
          style={[styles.searchInput, { color: textPrimary }]}
          placeholder={t('history.searchPlaceholder')}
          placeholderTextColor={isDark ? '#4b5563' : '#9ca3af'}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={handleSearchFocus}
          onBlur={handleSearchBlur}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X size={16} color={textSecondary} strokeWidth={2.5} />
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* ── Category chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
        style={styles.chipsContainer}
      >
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => { Haptics.selectionAsync(); setSelectedCategory(cat); }}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? accent : (isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9'),
                  borderColor: isSelected ? accent : 'transparent',
                }
              ]}
              activeOpacity={0.75}
            >
              <Text style={[styles.chipText, { color: isSelected ? '#fff' : textSecondary }]}>
                {t(`categories.${cat}`)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Feed label ── */}
      {allLogs.length > 0 && (
        <View style={styles.feedHeader}>
          <Text style={[styles.feedLabel, { color: textPrimary }]}>{t('history.logFeed')}</Text>
          <Text style={[styles.feedCount, { color: textSecondary }]}>{allLogs.length} {t('common.entries').toLowerCase()}</Text>
        </View>
      )}
    </View>
  );

  // ── Empty state ─────────────────────────────────────────────────────────
  const EmptyComponent = (
    <View style={[styles.emptyWrap, { backgroundColor: cardBg, borderColor: cardBorder }]}>
      <View style={[styles.emptyIconWrap, { backgroundColor: surfaceBg }]}>
        <ClipboardList size={40} color={textSecondary} strokeWidth={1.5} />
      </View>
      <Text style={[styles.emptyTitle, { color: textPrimary }]}>
        {searchQuery || selectedCategory !== 'All' ? t('history.noMatchingLogs') : t('history.noLogsTitle')}
      </Text>
      <Text style={[styles.emptySubtitle, { color: textSecondary }]}>
        {searchQuery || selectedCategory !== 'All'
          ? t('history.tryDifferentSearch')
          : t('history.noLogsSubtitle')}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.monthLabel, { color: textSecondary }]}>{section.title}</Text>
            <Text style={[styles.monthCount, { color: textSecondary }]}>{section.data.length}</Text>
          </View>
        )}
        renderItem={({ item: log, index, section }) => {
          const isLast = index === section.data.length - 1;
          const health = log.currentHealth;
          const dotColor = health > 50 ? '#10b981' : health > 10 ? '#f59e0b' : '#ef4444';

          return (
            <View style={[styles.logRow, !isLast && styles.logRowBorder, { borderBottomColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }]}>
              {/* Timeline connector */}
              <View style={styles.timelineCol}>
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
                {!isLast && <View style={[styles.connector, { backgroundColor: isDark ? '#1e293b' : '#e2e8f0' }]} />}
              </View>

              {/* Card */}
              <TouchableOpacity
                style={[styles.logCard, { backgroundColor: cardBg, borderColor: cardBorder }]}
                activeOpacity={0.75}
                onPress={() => router.push(`/asset/${log.assetId}`)}
              >
                {/* Asset info row */}
                <View style={styles.logCardTop}>
                  <CategoryIcon category={log.assetCategory} size="small" />
                  <View style={styles.logMeta}>
                    <Text style={[styles.logName, { color: textPrimary }]} numberOfLines={1}>
                      {log.assetName}
                    </Text>
                    <Text style={[styles.logDate, { color: textSecondary }]}>
                      {format(new Date(log.date), 'EEEE, MMM d')} · {formatDistanceToNow(new Date(log.date), { addSuffix: true })}
                    </Text>
                  </View>

                  {/* Health badge */}
                  <View style={[styles.healthBadge, { backgroundColor: `${dotColor}15` }]}>
                    <Text style={[styles.healthBadgeText, { color: dotColor }]}>{Math.round(health)}%</Text>
                  </View>
                </View>

                {/* Extras row: note / cost */}
                {(log.note || log.cost !== undefined) && (
                  <View style={[styles.extrasRow, { backgroundColor: surfaceBg }]}>
                    {log.note && (
                      <Text style={[styles.logNote, { color: textSecondary }]} numberOfLines={2}>
                        "{log.note}"
                      </Text>
                    )}
                    {log.cost !== undefined && log.cost !== null && (
                      <View style={[styles.costBadge, { backgroundColor: isDark ? 'rgba(16,185,129,0.12)' : '#f0fdf4' }]}>
                        <Text style={[styles.costText, { color: '#10b981' }]}>${Number(log.cost).toFixed(2)}</Text>
                      </View>
                    )}
                  </View>
                )}

                {/* Footer row: see details + delete */}
                <View style={styles.logFooter}>
                  <View style={styles.seeDetailsRow}>
                    <Text style={[styles.seeDetails, { color: accent }]}>{t('common.viewAsset')}</Text>
                    <ChevronRight size={13} color={accent} strokeWidth={2.5} />
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteLog(log.assetId, log.id, log.assetName)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    style={styles.deleteBtn}
                  >
                    <Trash2 size={14} color="#ef4444" strokeWidth={2} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </View>
          );
        }}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={EmptyComponent}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 20, paddingBottom: 150 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        style={{ flex: 1 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  // Header
  header: { marginBottom: 24 },
  eyebrow: { fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 6 },
  pageTitle: { fontSize: 32, fontWeight: '800', letterSpacing: -0.8, marginBottom: 4 },
  pageSub: { fontSize: 14, fontWeight: '400' },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1, borderRadius: 20, padding: 14, alignItems: 'center', borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  statIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5, marginBottom: 2 },
  statLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },

  // Activity chart
  activityCard: {
    borderRadius: 24, padding: 20, marginBottom: 14, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  activityHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  activityTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  activitySub: { fontSize: 12, fontWeight: '400', marginTop: 2 },
  chartBars: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  chartBarWrap: { flex: 1, alignItems: 'center' },
  chartCount: { fontSize: 10, fontWeight: '700', marginBottom: 4 },
  chartBarTrack: { width: '100%', height: 80, borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
  chartBar: { width: '100%', borderRadius: 6 },
  chartMonth: { fontSize: 10, fontWeight: '600', marginTop: 6 },

  // Search
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16,
    height: 50, borderRadius: 18, borderWidth: 1.5, gap: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 16, fontWeight: '400' },

  // Category chips
  chipsContainer: { marginBottom: 24 },
  chipsScroll: { gap: 8 },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '600' },

  // Feed header
  feedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  feedLabel: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  feedCount: { fontSize: 13, fontWeight: '600' },

  // Section header
  sectionHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12, marginTop: 8, paddingHorizontal: 4,
  },
  monthLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
  monthCount: { fontSize: 12, fontWeight: '600' },

  // Log item
  logRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  logRowBorder: { paddingBottom: 0 },
  timelineCol: { width: 18, alignItems: 'center', paddingTop: 16 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  connector: { width: 2, flex: 1, marginTop: 4 },

  logCard: {
    flex: 1, borderRadius: 20, borderWidth: 1, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  logCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  logMeta: { flex: 1 },
  logName: { fontSize: 15, fontWeight: '700', marginBottom: 2, letterSpacing: -0.2 },
  logDate: { fontSize: 12, fontWeight: '400' },
  healthBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 12 },
  healthBadgeText: { fontSize: 11, fontWeight: '800' },

  extrasRow: {
    marginHorizontal: 14, marginBottom: 10, padding: 10, borderRadius: 12, gap: 6,
  },
  logNote: { fontSize: 13, fontStyle: 'italic', lineHeight: 19 },
  costBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  costText: { fontSize: 12, fontWeight: '800' },

  logFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingBottom: 12,
  },
  seeDetailsRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  seeDetails: { fontSize: 12, fontWeight: '700' },
  deleteBtn: { padding: 4 },

  // Empty
  emptyWrap: {
    borderRadius: 24, borderWidth: 1, padding: 48, alignItems: 'center', marginTop: 8,
  },
  emptyIconWrap: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 21 },
});
