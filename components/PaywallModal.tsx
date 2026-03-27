import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator, Alert, SafeAreaView, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Shield, Sparkles, Infinity, X, Check } from 'lucide-react-native';
import { useThemeColors } from '../utils/theme/getThemeColors';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { getOfferings } from '../utils/purchases';
import { PurchasesPackage } from 'react-native-purchases';

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
}

export function PaywallModal({ visible, onClose }: PaywallModalProps) {
  if (Platform.OS === 'android') return null;
  const { t } = useTranslation();
  const theme = useThemeColors();
  const isDark = theme.isDark;
  const { purchase, restore } = useSubscriptionStore();
  
  const [loading, setLoading] = useState(false);
  const [lifetimePackage, setLifetimePackage] = useState<PurchasesPackage | null>(null);

  useEffect(() => {
    if (visible) {
      loadOfferings();
    }
  }, [visible]);

  const loadOfferings = async () => {
    const offering = await getOfferings();
    if (offering && offering.lifetime) {
      setLifetimePackage(offering.lifetime);
    }
  };

  const handlePurchase = async () => {
    if (!lifetimePackage) {
      Alert.alert(
        t('subscription.errorTitle', 'Purchase Failed'),
        t('subscription.notLoadedMessage', 'Premium options are currently unavailable. Please check your network connection and try again later.')
      );
      loadOfferings(); // try to load again
      return;
    }
    setLoading(true);
    const success = await purchase(lifetimePackage);
    setLoading(false);
    if (success) {
      Alert.alert(
        t('subscription.successTitle', 'Welcome to Premium!'),
        t('subscription.successMessage', 'Your Lifetime Premium purchase was successful. Enjoy unlimited tracking!')
      );
      onClose();
    } else {
      Alert.alert(
        t('subscription.errorTitle', 'Purchase Failed'),
        t('subscription.errorMessage', 'Something went wrong with your purchase. Please try again.')
      );
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    const success = await restore();
    setLoading(false);
    if (success) {
      Alert.alert(
        t('subscription.restoreSuccessTitle', 'Purchases Restored'),
        t('subscription.restoreSuccessMessage', 'Your Premium access has been successfully restored.')
      );
      onClose();
    } else {
      Alert.alert(
        t('subscription.restoreFailTitle', 'No Premium Found'),
        t('subscription.restoreFailMessage', 'We couldn\'t find an active Premium purchase for your account.')
      );
    }
  };

  const priceString = lifetimePackage ? lifetimePackage.product.priceString : '$9.99';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.surface }]}>
        <SafeAreaView style={styles.safeArea}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <X size={24} color={theme.textPrimary} />
          </TouchableOpacity>
          
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Sparkles size={40} color="#f59e0b" />
            </View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>{t('subscription.title', 'LifeSpan Premium')}</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {t('subscription.subtitle', 'Unlock unlimited asset tracking and keep your entire ecosystem running smoothly forever.')}
            </Text>
          </View>

          <View style={styles.features}>
            <FeatureItem icon={<Infinity size={24} color="#10b981" />} title={t('subscription.features.unlimited', 'Unlimited Assets')} desc={t('subscription.features.unlimitedDesc', 'Track as many items as you need.')} theme={theme} />
            <FeatureItem icon={<Shield size={24} color="#3b82f6" />} title={t('subscription.features.lifetime', 'Lifetime Access')} desc={t('subscription.features.lifetimeDesc', 'Pay once, enjoy forever.')} theme={theme} />
            <FeatureItem icon={<Check size={24} color="#8b5cf6" />} title={t('subscription.features.noAds', 'Ad-Free')} desc={t('subscription.features.noAdsDesc', 'Clean and focused experience.')} theme={theme} />
          </View>

          <View style={styles.footer}>
             <Text style={[styles.priceContext, { color: theme.textSecondary }]}>
              {t('subscription.oneTimePurchase', 'ONE-TIME PURCHASE')}
            </Text>
            
            <TouchableOpacity 
              style={[styles.purchaseBtn, loading && styles.purchaseBtnDisabled]} 
              onPress={handlePurchase}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.purchaseBtnText}>
                  {t('subscription.unlockNow', { price: priceString }).replace('{{price}}', priceString)}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} disabled={loading}>
              <Text style={[styles.restoreBtnText, { color: theme.textSecondary }]}>
                {t('subscription.restore', 'Restore Purchases')}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function FeatureItem({ icon, title, desc, theme }: any) {
  return (
    <View style={styles.featureItem}>
      <View style={[styles.featureIcon, { backgroundColor: theme.isDark ? '#1f2937' : '#f3f4f6' }]}>
        {icon}
      </View>
      <View style={styles.featureText}>
        <Text style={[styles.featureTitle, { color: theme.textPrimary }]}>{title}</Text>
        <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, padding: 24, justifyContent: 'space-between' },
  closeBtn: { alignSelf: 'flex-end', padding: 8 },
  header: { alignItems: 'center', marginTop: 20 },
  iconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(245,158,11,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 12, textAlign: 'center' },
  subtitle: { fontSize: 16, textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  features: { marginVertical: 40, gap: 24 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  featureIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  featureText: { flex: 1 },
  featureTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  featureDesc: { fontSize: 14, lineHeight: 20 },
  footer: { alignItems: 'center', paddingBottom: 20 },
  priceContext: { fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 12 },
  purchaseBtn: { backgroundColor: '#10b981', width: '100%', paddingVertical: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#10b981', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  purchaseBtnDisabled: { opacity: 0.7 },
  purchaseBtnText: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  restoreBtn: { marginTop: 24, padding: 8 },
  restoreBtnText: { fontSize: 14, fontWeight: '600' }
});
