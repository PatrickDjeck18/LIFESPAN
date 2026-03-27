import React from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    StyleSheet,
    useColorScheme,
    Linking,
    Platform,
    Animated,
} from 'react-native';
import { Star, X, ArrowRight } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

interface RateUsModalProps {
    visible: boolean;
    onClose: () => void;
    onRate: () => void;
    onLater: () => void;
    onDismiss: () => void;
}

export function RateUsModal({ visible, onClose, onRate, onLater, onDismiss }: RateUsModalProps) {
    const { t } = useTranslation();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const cardBg = isDark ? '#111118' : '#ffffff';
    const textPrimary = isDark ? '#f8fafc' : '#0f172a';
    const textSecondary = isDark ? '#94a3b8' : '#64748b';
    const borderColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
    const dimBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';

    const handleRatePress = () => {
        const iosAppId = '6760934797';
        const androidPackage = 'com.lifespan.tracker';
        if (Platform.OS === 'ios') {
            Linking.openURL(`itms-apps://itunes.apple.com/app/id${iosAppId}?action=write-review`);
        } else {
            Linking.openURL(`market://details?id=${androidPackage}&show=true`);
        }
        onRate();
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <View style={[styles.container, { backgroundColor: cardBg, borderColor }]}>
                    {/* Close Button */}
                    <TouchableOpacity style={[styles.closeButton, { backgroundColor: dimBg }]} onPress={onDismiss}>
                        <X size={16} color={textSecondary} strokeWidth={2.5} />
                    </TouchableOpacity>

                    {/* Stars header with gradient-like background */}
                    <View style={[styles.starsWrap, { backgroundColor: isDark ? 'rgba(250,204,21,0.07)' : 'rgba(250,204,21,0.06)' }]}>
                        {[1, 2, 3, 4, 5].map((star, i) => (
                            <Star
                                key={star}
                                size={28}
                                color="#facc15"
                                fill="#facc15"
                                style={{ marginHorizontal: 3, opacity: 0.7 + i * 0.06 }}
                            />
                        ))}
                    </View>

                    {/* Title */}
                    <Text style={[styles.title, { color: textPrimary }]}>
                        {t('rateUs.title')}
                    </Text>

                    {/* Description */}
                    <Text style={[styles.description, { color: textSecondary }]}>
                        {t('rateUs.description', {
                            store: Platform.OS === 'ios' ? t('rateUs.stores.ios') : t('rateUs.stores.android'),
                        })}
                    </Text>

                    {/* Rate Now Button */}
                    <TouchableOpacity
                        style={styles.rateButton}
                        onPress={handleRatePress}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.rateButtonText}>{t('rateUs.rateNow')}</Text>
                        <ArrowRight size={17} color="#fff" strokeWidth={2.5} />
                    </TouchableOpacity>

                    {/* Secondary options */}
                    <View style={styles.secondaryRow}>
                        <TouchableOpacity style={[styles.secondaryBtn, { backgroundColor: dimBg }]} onPress={onLater} activeOpacity={0.7}>
                            <Text style={[styles.secondaryText, { color: textSecondary }]}>{t('rateUs.later')}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.secondaryBtn, { backgroundColor: dimBg }]} onPress={onDismiss} activeOpacity={0.7}>
                            <Text style={[styles.secondaryText, { color: textSecondary }]}>{t('rateUs.noThanks')}</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    container: {
        width: '100%',
        maxWidth: 340,
        borderRadius: 28,
        padding: 28,
        alignItems: 'center',
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.25,
        shadowRadius: 40,
        elevation: 20,
    },
    closeButton: {
        position: 'absolute',
        top: 14,
        right: 14,
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    starsWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 20,
        marginBottom: 22,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        marginBottom: 10,
        textAlign: 'center',
        letterSpacing: -0.4,
    },
    description: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 21,
        marginBottom: 28,
        fontWeight: '400',
    },
    rateButton: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 18,
        alignItems: 'center',
        marginBottom: 14,
        backgroundColor: '#10b981',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        elevation: 8,
    },
    rateButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: -0.2,
    },
    secondaryRow: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    secondaryBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: 'center',
    },
    secondaryText: {
        fontSize: 14,
        fontWeight: '500',
    },
});
