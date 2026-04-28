import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet,
  useColorScheme,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { format } from 'date-fns';
import { useAssetStore, Category } from '../../store/useAssetStore';
import { X, Info, Calendar, Check } from 'lucide-react-native';
import { CategoryIcon } from '../../components/CategoryIcon';
import { useTranslation } from 'react-i18next';
import { RewardedAd, RewardedAdEventType, TestIds } from 'react-native-google-mobile-ads';

const rewardedAdUnitId = Platform.select({
  ios: 'ca-app-pub-4253750298784159/7517126039',
  android: 'ca-app-pub-4253750298784159/5461063477',
})!;

const rewarded = RewardedAd.createForAdRequest(rewardedAdUnitId, {
  requestNonPersonalizedAdsOnly: true,
});

const { width } = Dimensions.get('window');

const CATEGORIES: Category[] = ['Home', 'Health', 'Auto', 'Pets', 'Tech', 'Kitchen', 'Garden', 'Self-Care', 'Sports', 'Clothes', 'Bills', 'Other'];

export default function AddAssetModal() {
  const { t } = useTranslation();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const assets = useAssetStore((state) => state.assets);
  const addAsset = useAssetStore((state) => state.addAsset);
  const updateAsset = useAssetStore((state) => state.updateAsset);

  const existingAsset = editId ? assets.find((a) => a.id === editId) : null;

  const [name, setName] = useState(existingAsset?.name ?? '');
  const [category, setCategory] = useState<Category>(existingAsset?.category ?? 'Home');
  const [frequency, setFrequency] = useState(existingAsset ? (existingAsset.frequencyDays / 30).toString() : '6');
  const [lastCompletedStr] = useState(
    existingAsset ? format(new Date(existingAsset.lastLogDate), 'MM/dd/yyyy') : format(new Date(), 'MM/dd/yyyy')
  );
  const [nameFocused, setNameFocused] = useState(false);
  const [freqFocused, setFreqFocused] = useState(false);
  const [adLoaded, setAdLoaded] = useState(false);

  React.useEffect(() => {
    const unsubscribeLoaded = rewarded.addAdEventListener(RewardedAdEventType.LOADED, () => {
      setAdLoaded(true);
    });
    const unsubscribeEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => {
        console.log('User earned reward of ', reward);
      },
    );
    const unsubscribeClosed = rewarded.addAdEventListener(
      RewardedAdEventType.CLOSED,
      () => {
        setAdLoaded(false);
        rewarded.load();
        router.back();
      },
    );

    rewarded.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
    };
  }, []);

  const handleSave = () => {
    if (!name.trim()) return Alert.alert(t('addAsset.missingName'));
    const months = parseFloat(frequency);
    if (isNaN(months) || months <= 0) return Alert.alert(t('addAsset.invalidFreq'));
    const days = Math.round(months * 30);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (existingAsset) {
      updateAsset(existingAsset.id, { name: name.trim(), category, frequencyDays: days });
      router.back();
    } else {
      addAsset({ name: name.trim(), category, frequencyDays: days, lastLogDate: new Date().toISOString() });
      if (adLoaded) {
        rewarded.show();
      } else {
        router.back();
      }
    }
  };

  const bg = isDark ? '#0c0c10' : '#ffffff';
  const surfaceBg = isDark ? 'rgba(255,255,255,0.05)' : '#f8fafc';
  const surfaceBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';
  const focusBorder = '#10b981';
  const textPrimary = isDark ? '#f1f5f9' : '#0f172a';
  const textSecondary = isDark ? '#94a3b8' : '#64748b';
  const accent = '#10b981';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bg }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>

        {/* Pull indicator */}
        <View style={styles.pullDashContainer}>
          <View style={[styles.pullDash, { backgroundColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)' }]} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: textPrimary }]}>
              {editId ? t('addAsset.editTitle') : t('addAsset.addTitle')}
            </Text>
            <Text style={[styles.headerSub, { color: textSecondary }]}>
              {editId ? 'Update asset details' : 'Set up a new asset to track'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.back()} style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)' }]}>
            <X size={18} color={textSecondary} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Category label */}
          <Text style={[styles.sectionLabel, { color: textSecondary }]}>{t('addAsset.selectCategory')}</Text>

          {/* Category grid */}
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => { Haptics.selectionAsync(); setCategory(cat); }}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: isSelected ? accent : (isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'),
                      borderColor: isSelected ? accent : 'transparent',
                      borderWidth: 1,
                    }
                  ]}
                  activeOpacity={0.75}
                >
                  <CategoryIcon category={cat} size="small" />
                  <Text style={[styles.catLabel, { color: isSelected ? '#fff' : textPrimary }]}>
                    {t(`categories.${cat}`)}
                  </Text>
                  {isSelected && <Check size={13} color="#fff" strokeWidth={3} style={{ marginLeft: 'auto' }} />}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Item name input */}
          <Text style={[styles.sectionLabel, { color: textSecondary, marginTop: 8 }]}>{t('addAsset.itemName')}</Text>
          <View style={[
            styles.inputGroup,
            { backgroundColor: surfaceBg, borderColor: nameFocused ? focusBorder : surfaceBorder, borderWidth: 1.5 }
          ]}>
            <TextInput
              style={[styles.input, { color: textPrimary }]}
              placeholder={t('addAsset.namePlaceholder')}
              placeholderTextColor={isDark ? '#4b5563' : '#9ca3af'}
              value={name}
              onChangeText={setName}
              onFocus={() => setNameFocused(true)}
              onBlur={() => setNameFocused(false)}
            />
          </View>

          {/* Frequency input */}
          <Text style={[styles.sectionLabel, { color: textSecondary, marginTop: 4 }]}>{t('addAsset.maintenanceFreq')}</Text>
          <View style={[
            styles.inputGroup,
            { backgroundColor: surfaceBg, borderColor: freqFocused ? focusBorder : surfaceBorder, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center' }
          ]}>
            <TextInput
              style={[styles.input, { color: textPrimary, flex: 0, width: 50, textAlign: 'center' }]}
              keyboardType="numeric"
              value={frequency}
              onChangeText={setFrequency}
              onFocus={() => setFreqFocused(true)}
              onBlur={() => setFreqFocused(false)}
            />
            <Text style={[styles.unitLabel, { color: textSecondary }]}>{t('addAsset.months')}</Text>
          </View>

          {/* Hint */}
          <View style={[styles.assistRow, { backgroundColor: isDark ? 'rgba(16,185,129,0.07)' : 'rgba(16,185,129,0.05)', borderRadius: 14, padding: 12, marginTop: 4 }]}>
            <Info size={14} color={accent} />
            <Text style={[styles.assistText, { color: isDark ? '#6ee7b7' : '#065f46' }]}>
              {t('addAsset.assistText')}
            </Text>
          </View>

          {/* Last completed */}
          <Text style={[styles.sectionLabel, { color: textSecondary, marginTop: 16 }]}>{t('addAsset.lastCompleted')}</Text>
          <TouchableOpacity
            style={[styles.inputGroup, { backgroundColor: surfaceBg, borderColor: surfaceBorder, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
            activeOpacity={0.7}
            onPress={() => Alert.alert(t('addAsset.notice'), t('addAsset.dateNotice'))}
          >
            <Text style={[styles.dateValue, { color: textPrimary }]}>{lastCompletedStr}</Text>
            <Calendar size={18} color={textSecondary} />
          </TouchableOpacity>

          {/* Save button */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleSave}
            style={styles.saveBtn}
          >
            <Text style={styles.saveBtnText}>{editId ? t('addAsset.saveBtn') : t('addAsset.createBtn')}</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const CHIP_WIDTH = (width - 48 - 12) / 2;

const styles = StyleSheet.create({
  container: { flex: 1, borderTopLeftRadius: 36, borderTopRightRadius: 36, overflow: 'hidden' },
  flex: { flex: 1 },
  pullDashContainer: { alignItems: 'center', paddingTop: 14, paddingBottom: 4 },
  pullDash: { width: 36, height: 4, borderRadius: 2 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingBottom: 22,
    paddingTop: 8,
  },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  headerSub: { fontSize: 13, fontWeight: '400', marginTop: 3 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 60 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    width: CHIP_WIDTH,
    gap: 8,
  },
  catLabel: { fontSize: 14, fontWeight: '600', flex: 1 },
  inputGroup: {
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderRadius: 18,
    marginBottom: 12,
  },
  input: { fontSize: 17, fontWeight: '500' },
  unitLabel: { fontSize: 16, fontWeight: '500', marginLeft: 8 },
  assistRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  assistText: { fontSize: 13, fontWeight: '500', flex: 1, lineHeight: 19 },
  dateValue: { fontSize: 17, fontWeight: '500' },
  saveBtn: {
    backgroundColor: '#10b981',
    marginTop: 32,
    paddingVertical: 19,
    borderRadius: 99,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
});
