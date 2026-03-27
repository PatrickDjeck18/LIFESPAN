import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Mail, Shield, Lock, FileText } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';

export default function TermsOfServiceScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const bgColor = isDark ? '#0a0a0a' : '#f8fafc';
    const cardColor = isDark ? '#1a1a1a' : '#ffffff';
    const textPrimary = isDark ? '#ffffff' : '#0f172a';
    const textSecondary = isDark ? '#94a3b8' : '#64748b';
    const primaryColor = '#10b981';

    const handleEmailPress = () => {
        Linking.openURL('mailto:support@dailyfaith.me');
    };

    return (
        <View style={[styles.container, { backgroundColor: bgColor }]}>
            {/* Header */}
            <BlurView intensity={isDark ? 40 : 70} tint={isDark ? 'dark' : 'light'} style={[styles.header, { paddingTop: insets.top }]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ChevronLeft size={24} color={textPrimary} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: textPrimary }]}>{t('termsOfService.title')}</Text>
                    <View style={{ width: 40 }} />
                </View>
            </BlurView>

            <ScrollView 
                contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
                showsVerticalScrollIndicator={false}
            >
                <View style={[styles.card, { backgroundColor: cardColor }]}>
                    <FileText size={32} color={primaryColor} style={styles.icon} />
                    <Text style={[styles.title, { color: textPrimary }]}>{t('termsOfService.heroTitle')}</Text>
                    <Text style={[styles.description, { color: textSecondary }]}>
                        {t('termsOfService.heroDesc')}
                    </Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Shield size={18} color={primaryColor} />
                        <Text style={[styles.sectionTitle, { color: textPrimary }]}>{t('termsOfService.s1Title')}</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: textSecondary }]}>
                        {t('termsOfService.s1Desc')}
                    </Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Lock size={18} color={primaryColor} />
                        <Text style={[styles.sectionTitle, { color: textPrimary }]}>{t('termsOfService.s2Title')}</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: textSecondary }]}>
                        {t('termsOfService.s2Desc')}
                    </Text>
                </View>

                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <FileText size={18} color={primaryColor} />
                        <Text style={[styles.sectionTitle, { color: textPrimary }]}>{t('termsOfService.s3Title')}</Text>
                    </View>
                    <Text style={[styles.sectionText, { color: textSecondary }]}>
                        {t('termsOfService.s3Desc')}
                    </Text>
                    <TouchableOpacity style={[styles.contactButton, { backgroundColor: `${primaryColor}15` }]} onPress={handleEmailPress}>
                        <Mail size={16} color={primaryColor} />
                        <Text style={[styles.contactButtonText, { color: primaryColor }]}>support@dailyfaith.me</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: textSecondary }]}>
                        {t('termsOfService.lastUpdated')}
                    </Text>
                    <Text style={[styles.footerText, { color: textSecondary, marginTop: 4 }]}>
                        {t('termsOfService.copyright')}
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        zIndex: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: 'rgba(150, 150, 150, 0.2)',
    },
    headerContent: {
        height: 60,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        letterSpacing: -0.5,
    },
    scrollContent: {
        padding: 24,
    },
    card: {
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        marginBottom: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    icon: {
        marginBottom: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        textAlign: 'center',
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    description: {
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
    },
    section: {
        marginBottom: 32,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    sectionText: {
        fontSize: 15,
        lineHeight: 24,
    },
    contactButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 16,
        marginTop: 20,
    },
    contactButtonText: {
        fontSize: 16,
        fontWeight: '700',
    },
    footer: {
        marginTop: 20,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        fontWeight: '500',
    },
});
