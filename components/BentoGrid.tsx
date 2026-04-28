import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Asset } from '../store/useAssetStore';
import { calculateLifeRemaining } from '../utils/calculations';
import { AssetCard } from './AssetCard';
import { NativeAd } from './NativeAd';

interface BentoGridProps {
    assets: Asset[];
}

export function BentoGrid({ assets }: BentoGridProps) {
    // Sort assets by urgency (most urgent first)
    const sortedAssets = [...assets].sort((a, b) => {
        const lifeA = calculateLifeRemaining(a.lastLogDate, a.frequencyDays);
        const lifeB = calculateLifeRemaining(b.lastLogDate, b.frequencyDays);
        return lifeA - lifeB;
    });

    if (sortedAssets.length === 0) return null;

    // Categorize assets by priority (using unified thresholds)
    const criticalAssets: Asset[] = [];
    const attentionAssets: Asset[] = [];
    const healthyAssets: Asset[] = [];

    sortedAssets.forEach(asset => {
        const percentage = calculateLifeRemaining(asset.lastLogDate, asset.frequencyDays);
        if (percentage <= 10) {
            criticalAssets.push(asset);
        } else if (percentage <= 25) {
            attentionAssets.push(asset);
        } else {
            healthyAssets.push(asset);
        }
    });

    // Combine: critical/attention first (full width), then healthy (grid)
    const orderedAssets = [...criticalAssets, ...attentionAssets, ...healthyAssets];

    return (
        <View style={styles.container}>
            {orderedAssets.map((asset, index) => (
                <React.Fragment key={asset.id}>
                    <AssetCard asset={asset} />
                    {(index + 1) % 5 === 0 && <NativeAd />}
                </React.Fragment>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingBottom: 40,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
});
