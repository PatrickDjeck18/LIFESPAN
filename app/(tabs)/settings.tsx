import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Switch, Modal, Linking, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { useAssetStore } from '../../store/useAssetStore';
import { Trash2, Info, Heart, Sparkles, Bell, ChevronRight, BellOff, Clock, Shield, Moon, Sun, Monitor, Crown, FileText } from 'lucide-react-native';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import { useSubscriptionStore } from '../../store/useSubscriptionStore';
import { PaywallModal } from '../../components/PaywallModal';
import { Card } from '../../components/ui';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const assets = useAssetStore((state) => state.assets);
  const deleteAsset = useAssetStore((state) => state.deleteAsset);
  const clearAllData = useAssetStore((state) => state.clearAllData);
  const notifications = useAssetStore((state) => state.notifications);
  const setNotificationSettings = useAssetStore((state) => state.setNotificationSettings);
  const themePreference = useAssetStore((state) => state.theme);
  const setTheme = useAssetStore((state) => state.setTheme);
  const router = useRouter();
  const theme = useThemeColors();
  const isDark = theme.isDark;
  const insets = useSafeAreaInsets();
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const appVersion = Constants.expoConfig?.version || '1.0.0';
  const isPremium = useSubscriptionStore((s) => s.isPremium);

  const bgColor = theme.bg;
  const cardBg = isDark ? 'rgba(16, 185, 129, 0.05)' : '#eefbfa';
  const cardBorder = theme.border;

  const textPrimary = theme.textPrimary;
  const textSecondary = theme.textSecondary;
  const accentColor = '#065f46';

  const totalLogs = assets.reduce((sum, a) => sum + a.history.length, 0);

  const handleClearData = () => {
    Alert.alert(
      t('settings.clearAlert.title'),
      t('settings.clearAlert.message'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete_all'),
          style: 'destructive',
          onPress: () => {
            clearAllData();
          },
        },
      ]
    );
  };

  const handleNotificationToggle = (value: boolean) => {
    setNotificationSettings({ enabled: value });
  };

  const reminderOptions = [1, 2, 3, 5, 7];

  const handleReminderSelect = (days: number) => {
    setNotificationSettings({ reminderDaysBefore: days });
    setShowReminderModal(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: bgColor }]}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.scrollContent, { paddingTop: 20 + insets.top }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Nav Header */}
        <View style={styles.navHeader}>
          <Text style={[styles.appTitle, { color: accentColor }]}>{t('common.appName')}</Text>
          <TouchableOpacity style={styles.headerIcon} accessibilityLabel={t('dashboard.accessibility.notifications')}>
            <Bell size={24} color={accentColor} />
          </TouchableOpacity>
        </View>

        <View style={styles.header}>
          <Text style={[styles.sectionTitle, { color: accentColor }]}>{t('settings.preferences')}</Text>
          <Text style={[styles.screenTitle, { color: textPrimary }]}>{t('common.settings')}</Text>
        </View>

        {/* Premium Upgrade Card - iOS Only */}
        {Platform.OS === 'ios' && (
          <Card
            variant="glass"
            bordered={false}
            shadow="none"
            style={[
              styles.card,
              { backgroundColor: isPremium ? 'rgba(245,158,11,0.08)' : cardBg, borderColor: isPremium ? 'rgba(245,158,11,0.3)' : cardBorder, borderWidth: 1 }
            ]}
          >
            <View style={[styles.row, { borderBottomWidth: 0, paddingVertical: 4 }]}>
              <View style={styles.rowLeft}>
                <View style={[styles.miniIconBg, { backgroundColor: isPremium ? 'rgba(245,158,11,0.2)' : 'rgba(16, 185, 129, 0.15)' }]}>
                  <Crown size={16} color={isPremium ? "#f59e0b" : "#10b981"} />
                </View>
                <View>
                  <Text style={[styles.rowLabel, { color: textPrimary }]}>
                    {isPremium ? t('subscription.title', 'LifeSpan Premium') : t('subscription.freeTier', 'Free Tier')}
                  </Text>
                  <Text style={[styles.rowSubLabel, { color: textSecondary, marginTop: 4 }]}>
                    {isPremium
                      ? t('subscription.activeText', 'Lifetime access active')
                      : t('subscription.freeText', '4 asset limit')
                    }
                  </Text>
                </View>
              </View>
              {!isPremium && (
                <TouchableOpacity
                  style={{ backgroundColor: accentColor, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16 }}
                  activeOpacity={0.8}
                  onPress={() => setShowPaywall(true)}
                >
                  <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>{t('subscription.upgrade', 'Upgrade')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </Card>
        )}

        {/* Stats Card */}
        <Card variant="glass" bordered={false} shadow="none" style={[styles.card, { backgroundColor: cardBg }]}>
          <Text style={[styles.cardTag, { color: textPrimary }]}>{t('settings.overview')}</Text>

          <View style={[styles.row, { borderBottomColor: cardBorder }]}>
            <View style={styles.rowLeft}>
              <View style={[styles.miniIconBg, { backgroundColor: 'rgba(34, 197, 94, 0.15)' }]}>
                <Heart size={16} color="#059669" />
              </View>
              <Text style={[styles.rowLabel, { color: textPrimary }]}>{t('settings.activeItems')}</Text>
            </View>
            <Text style={[styles.rowValue, { color: textPrimary }]}>{assets.length}</Text>
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={styles.rowLeft}>
              <View style={[styles.miniIconBg, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                <Sparkles size={16} color="#3b82f6" />
              </View>
              <Text style={[styles.rowLabel, { color: textPrimary }]}>{t('settings.totalLogs')}</Text>
            </View>
            <Text style={[styles.rowValue, { color: textPrimary }]}>{totalLogs}</Text>
          </View>
        </Card>

        {/* Appearance Card */}
        <Card
          variant="glass"
          bordered={false}
          shadow="none"
          style={[
            styles.card,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff', borderWidth: 1, borderColor: cardBorder },
          ]}
        >
          <Text style={[styles.cardTag, { color: textPrimary }]}>{t('settings.appearance.title', 'Appearance')}</Text>

          <View style={styles.themeSelector}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.themeOption, themePreference === 'light' && styles.themeOptionActive, { borderColor: cardBorder }]}
              onPress={() => setTheme('light')}
            >
              <Sun size={20} color={themePreference === 'light' ? accentColor : textSecondary} />
              <Text style={[styles.themeOptionText, themePreference === 'light' ? { color: accentColor, fontWeight: '700' } : { color: textSecondary }]}>
                {t('settings.appearance.light', 'Light')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.themeOption, themePreference === 'dark' && styles.themeOptionActive, { borderColor: cardBorder }]}
              onPress={() => setTheme('dark')}
            >
              <Moon size={20} color={themePreference === 'dark' ? accentColor : textSecondary} />
              <Text style={[styles.themeOptionText, themePreference === 'dark' ? { color: accentColor, fontWeight: '700' } : { color: textSecondary }]}>
                {t('settings.appearance.dark', 'Dark')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              style={[styles.themeOption, themePreference === 'system' && styles.themeOptionActive, { borderColor: cardBorder }]}
              onPress={() => setTheme('system')}
            >
              <Monitor size={20} color={themePreference === 'system' ? accentColor : textSecondary} />
              <Text style={[styles.themeOptionText, themePreference === 'system' ? { color: accentColor, fontWeight: '700' } : { color: textSecondary }]}>
                {t('settings.appearance.system', 'System')}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Notifications Card */}
        <Card
          variant="glass"
          bordered={false}
          shadow="none"
          style={[
            styles.card,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff', borderWidth: 1, borderColor: cardBorder },
          ]}
        >
          <Text style={[styles.cardTag, { color: textPrimary }]}>{t('settings.notifications.title')}</Text>

          <View style={[styles.row, { borderBottomColor: cardBorder }]}>
            <View style={styles.rowLeft}>
              <View style={[styles.miniIconBg, { backgroundColor: notifications.enabled ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)' }]}>
                {notifications.enabled ? (
                  <Bell size={16} color="#10b981" />
                ) : (
                  <BellOff size={16} color="#ef4444" />
                )}
              </View>
              <View>
                <Text style={[styles.rowLabel, { color: textPrimary }]}>
                  {notifications.enabled ? t('settings.notifications.on') : t('settings.notifications.off')}
                </Text>
                <Text style={[styles.rowSubLabel, { color: textSecondary }]}>
                  {notifications.enabled ? t('settings.notifications.onSub') : t('settings.notifications.offSub')}
                </Text>
              </View>
            </View>
            <Switch
              value={notifications.enabled}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: '#ef4444', true: '#10b981' }}
              thumbColor="#ffffff"
            />
          </View>

          {notifications.enabled && (
            <TouchableOpacity
              style={[styles.row, { borderBottomWidth: 0 }]}
              activeOpacity={0.6}
              onPress={() => setShowReminderModal(true)}
            >
              <View style={styles.rowLeft}>
                <View style={[styles.miniIconBg, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
                  <Clock size={16} color="#3b82f6" />
                </View>
                <View>
                  <Text style={[styles.rowLabel, { color: textPrimary }]}>{t('settings.notifications.remindMe')}</Text>
                  <Text style={[styles.rowSubLabel, { color: textSecondary }]}>
                    {t('settings.notifications.remindMeSub', { count: notifications.reminderDaysBefore })}
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color={textSecondary} />
            </TouchableOpacity>
          )}
        </Card>

        {/* Info Card */}
        <Card
          variant="glass"
          bordered={false}
          shadow="none"
          style={[
            styles.card,
            { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : '#ffffff', borderWidth: 1, borderColor: cardBorder },
          ]}
        >
          <Text style={[styles.cardTag, { color: textPrimary }]}>{t('settings.about.title')}</Text>

          <View style={[styles.row, { borderBottomColor: cardBorder }]}>
            <View style={styles.rowLeft}>
              <Info size={18} color={textSecondary} style={{ marginLeft: 6 }} />
              <Text style={[styles.rowLabel, { color: textPrimary, marginLeft: 2 }]}>{t('settings.about.version')}</Text>
            </View>
            <View style={styles.rowRight}>
              <Text style={[styles.rowValue, { color: textSecondary }]}>{appVersion}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.row, { borderBottomColor: cardBorder }]}
            activeOpacity={0.6}
            onPress={() => {
              const iosAppId = '6760934797';
              const androidPackage = 'com.lifespan.tracker';

              if (Platform.OS === 'ios') {
                Linking.openURL(`itms-apps://itunes.apple.com/app/id${iosAppId}?action=write-review`);
              } else {
                Linking.openURL(`market://details?id=${androidPackage}&show=true`);
              }
            }}
          >
            <View style={styles.rowLeft}>
              <Text style={styles.emoji}>🌟</Text>
              <Text style={[styles.rowLabel, { color: textPrimary }]}>{t('settings.about.rate')}</Text>
            </View>
            <ChevronRight size={20} color={textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, { borderBottomColor: cardBorder }]}
            activeOpacity={0.6}
            onPress={() => router.push('/privacy-policy')}
          >
            <View style={styles.rowLeft}>
              <Shield size={18} color={textSecondary} style={{ marginLeft: 6 }} />
              <Text style={[styles.rowLabel, { color: textPrimary, marginLeft: 2 }]}>{t('settings.about.privacy')}</Text>
            </View>
            <ChevronRight size={20} color={textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.row, { borderBottomWidth: 0 }]}
            activeOpacity={0.6}
            onPress={() => router.push('/terms')}
          >
            <View style={styles.rowLeft}>
              <FileText size={18} color={textSecondary} style={{ marginLeft: 6 }} />
              <Text style={[styles.rowLabel, { color: textPrimary, marginLeft: 2 }]}>{t('settings.about.terms')}</Text>
            </View>
            <ChevronRight size={20} color={textSecondary} />
          </TouchableOpacity>
        </Card>

        {/* Danger Zone */}
        <Card
          variant="glass"
          bordered={false}
          shadow="none"
          style={[styles.card, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#fef2f2' }]}
        >
          <Text style={[styles.cardTag, { color: '#ef4444' }]}>{t('settings.dangerZone.title')}</Text>
          <TouchableOpacity onPress={handleClearData} style={styles.dangerRow} activeOpacity={0.7}>
            <View style={styles.rowLeft}>
              <View style={[styles.miniIconBg, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
                <Trash2 size={16} color="#ef4444" />
              </View>
              <View>
                <Text style={[styles.rowLabel, { color: '#ef4444' }]}>{t('settings.dangerZone.wipe')}</Text>
                <Text style={[styles.rowSubLabel, { color: '#f87171' }]}>{t('settings.dangerZone.wipeSub')}</Text>
              </View>
            </View>
          </TouchableOpacity>
        </Card>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Reminder Days Modal */}
      <Modal
        visible={showReminderModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowReminderModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowReminderModal(false)}
        >
          <View
            style={[styles.modalContent, { backgroundColor: isDark ? '#1a1a1a' : '#ffffff' }]}
            accessibilityViewIsModal={true}
            accessibilityLabel={t('settings.notifications.remindMeModal')}
          >
            <Text style={[styles.modalTitle, { color: textPrimary }]}>{t('settings.notifications.remindMeModal')}</Text>
            {reminderOptions.map((days) => (
              <TouchableOpacity
                key={days}
                style={[
                  styles.modalOption,
                  { borderBottomColor: cardBorder },
                  notifications.reminderDaysBefore === days && { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.1)' }
                ]}
                onPress={() => handleReminderSelect(days)}
              >
                <Text style={[
                  styles.modalOptionText,
                  { color: textPrimary },
                  notifications.reminderDaysBefore === days && { color: '#10b981', fontWeight: '700' }
                ]}>
                  {t('settings.notifications.remindMeSub', { count: days })}
                </Text>
                {notifications.reminderDaysBefore === days && (
                  <Text style={{ color: '#10b981' }}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      <PaywallModal visible={showPaywall} onClose={() => setShowPaywall(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  navHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerIcon: {
    padding: 8,
  },

  header: { marginBottom: 32 },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 8,
  },
  screenTitle: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1,
  },

  card: {
    borderRadius: 40,
    padding: 24,
    marginBottom: 16,
  },
  cardTag: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 20,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  rowSubLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  rowValue: {
    fontWeight: '700',
    fontSize: 16
  },
  emoji: {
    fontSize: 18,
    marginLeft: 6,
  },
  dangerRow: {
    paddingVertical: 10,
    borderBottomWidth: 0,
  },

  // Theme Select styles
  themeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    borderRadius: 16,
    gap: 8,
  },
  themeOptionActive: {
    borderColor: '#059669',
    backgroundColor: 'rgba(5, 150, 105, 0.1)',
  },
  themeOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
