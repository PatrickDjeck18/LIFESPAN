import React, { useRef } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, useColorScheme, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ProgressRing } from './ProgressRing';
import { CategoryIcon } from './CategoryIcon';
import { calculateLifeRemaining } from '../utils/calculations';
import { Asset, useAssetStore } from '../store/useAssetStore';
import { Zap, CheckCircle2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

interface AssetCardProps {
  asset: Asset;
}

export function AssetCard({ asset }: AssetCardProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const logMaintenance = useAssetStore((state) => state.logMaintenance);

  const percentage = calculateLifeRemaining(asset.lastLogDate, asset.frequencyDays);
  
  let cardType = 'healthy';
  if (percentage <= 10) cardType = 'critical';
  else if (percentage <= 25) cardType = 'attention';

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, friction: 10, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }).start();
  };
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/asset/${asset.id}`);
  };

  const handleQuickLog = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    logMaintenance(asset.id);
  };

  const textPrimary = isDark ? '#ffffff' : '#0f172a';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';

  if (cardType === 'critical') {
    return (
      <Animated.View style={[{ width: '100%', marginVertical: 7, transform: [{ scale: scaleAnim }] }]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onLongPress={handleQuickLog}
          style={[
            styles.baseCard,
            {
              backgroundColor: isDark ? 'rgba(220, 38, 38, 0.10)' : '#fff8f8',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(220, 38, 38, 0.22)' : 'rgba(220, 38, 38, 0.12)',
            }
          ]}
        >
          {/* Glow blob */}
          <View style={[styles.glowBlob, { backgroundColor: 'rgba(220,38,38,0.18)', top: -30, right: -30, width: 120, height: 120 }]} />

          <View style={styles.topRow}>
            <View style={[styles.iconBoxLarge, { backgroundColor: isDark ? 'rgba(220,38,38,0.15)' : 'rgba(220,38,38,0.08)' }]}>
              <CategoryIcon category={asset.category} size="medium" />
            </View>
            <View style={styles.criticalBadge}>
              <View style={styles.criticalDot} />
              <Text style={styles.criticalBadgeText}>{t('assetCard.critical')}</Text>
            </View>
          </View>

          <View style={styles.criticalContent}>
            <Text style={[styles.criticalTitle, { color: isDark ? '#fecaca' : '#7f1d1d' }]} numberOfLines={1}>
              {asset.name}
            </Text>
            <Text style={[styles.criticalSub, { color: isDark ? '#f87171' : '#dc2626' }]}>
              {t('assetCard.overdue')}
            </Text>
          </View>

          <View style={styles.criticalMetrics}>
            <View style={styles.criticalRingBox}>
              <ProgressRing percentage={percentage} size={64} strokeWidth={6} gradientColors={['#b91c1c', '#f87171']} />
              <Text style={[styles.criticalPercent, { color: isDark ? '#fca5a5' : '#b91c1c' }]}>
                {Math.round(percentage)}%
              </Text>
            </View>
            <TouchableOpacity style={styles.logNowBtnCritical} onPress={handleQuickLog} activeOpacity={0.82}>
              <Zap size={14} color="#fff" strokeWidth={2.5} />
              <Text style={styles.logNowTextCritical}>{t('assetCard.logNow')}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  if (cardType === 'attention') {
    return (
      <Animated.View style={[{ width: '100%', marginVertical: 7, transform: [{ scale: scaleAnim }] }]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onLongPress={handleQuickLog}
          style={[
            styles.baseCard,
            {
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.09)' : '#fffbeb',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(245, 158, 11, 0.20)' : 'rgba(245, 158, 11, 0.15)',
            }
          ]}
        >
          {/* Glow blob */}
          <View style={[styles.glowBlob, { backgroundColor: 'rgba(245,158,11,0.15)', top: -30, right: -30, width: 120, height: 120 }]} />

          <View style={styles.topRow}>
            <Text style={[styles.attentionTitle, { color: textPrimary }]} numberOfLines={1}>
              {asset.name}
            </Text>
            <View style={styles.attentionBadge}>
              <View style={styles.attentionDot} />
              <Text style={styles.attentionBadgeText}>{t('assetCard.attention')}</Text>
            </View>
          </View>

          <View style={styles.attentionContent}>
            <View>
              <Text style={[styles.attentionSub, { color: textSecondary }]}>{t('assetCard.dueSoon')}</Text>
              <Text style={[styles.attentionPercent, { color: isDark ? '#fde68a' : '#92400e' }]}>
                {Math.round(percentage)}%
              </Text>
            </View>
            <TouchableOpacity style={styles.logNowBtnAttention} onPress={handleQuickLog} activeOpacity={0.82}>
              <Text style={styles.logNowTextAttention}>{t('assetCard.logService')}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Animated.View>
    );
  }

  // Healthy — 2-column grid card
  return (
    <Animated.View style={[{ width: '48%', marginVertical: 7, transform: [{ scale: scaleAnim }] }]}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={handleQuickLog}
        style={[
          styles.healthyCard,
          {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.045)' : '#f9fafb',
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
          }
        ]}
      >
        <View style={styles.healthyTop}>
          <View style={[styles.iconBoxSmall, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.12)' : '#ecfdf5' }]}>
            <CategoryIcon category={asset.category} size="small" />
          </View>
          <TouchableOpacity style={styles.quickAdd} onPress={handleQuickLog} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <CheckCircle2 size={17} color={isDark ? '#34d399' : '#059669'} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        <View style={styles.healthyMain}>
          <Text style={[styles.healthyTitle, { color: textPrimary }]} numberOfLines={1}>
            {asset.name}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
            <View
              style={[
                styles.progressPill,
                {
                  width: `${Math.max(4, percentage)}%`,
                  backgroundColor: percentage > 60 ? '#10b981' : percentage > 25 ? '#f59e0b' : '#ef4444',
                }
              ]}
            />
          </View>
          <View style={styles.healthyBottomRow}>
            <Text style={[styles.healthySub, { color: isDark ? '#34d399' : '#059669' }]}>
              {t('assetCard.healthy')}
            </Text>
            <Text style={[styles.healthyPercent, { color: textSecondary }]}>
              {Math.round(percentage)}%
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glowBlob: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.5,
  },
  baseCard: {
    borderRadius: 28,
    padding: 22,
    minHeight: 175,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconBoxLarge: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  criticalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#dc2626',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },
  criticalDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#fca5a5',
  },
  criticalBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  criticalContent: {
    marginTop: 14,
  },
  criticalTitle: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  criticalSub: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  criticalMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  criticalRingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: 64,
    height: 64,
  },
  criticalPercent: {
    position: 'absolute',
    fontSize: 13,
    fontWeight: '900',
  },
  logNowBtnCritical: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#dc2626',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  logNowTextCritical: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.2,
  },

  attentionTitle: {
    fontSize: 18,
    fontWeight: '800',
    flex: 1,
    marginRight: 8,
    letterSpacing: -0.3,
  },
  attentionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#d97706',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
  },
  attentionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#fde68a',
  },
  attentionBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  attentionContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 22,
  },
  attentionSub: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  attentionPercent: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -2,
  },
  logNowBtnAttention: {
    backgroundColor: '#b45309',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 18,
    marginBottom: 4,
    shadowColor: '#92400e',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  logNowTextAttention: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.1,
  },

  healthyCard: {
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    minHeight: 148,
    justifyContent: 'space-between',
  },
  healthyTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  iconBoxSmall: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthyMain: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  healthyTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: -0.2,
  },
  progressTrack: {
    height: 5,
    width: '100%',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressPill: {
    height: '100%',
    borderRadius: 3,
  },
  healthyBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  healthySub: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  healthyPercent: {
    fontSize: 11,
    fontWeight: '700',
  },
  quickAdd: {
    padding: 2,
  },
});
