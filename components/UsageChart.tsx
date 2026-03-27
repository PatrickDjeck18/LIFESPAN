import React, { useMemo } from 'react';
import { View, Text, useColorScheme, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Line, Circle, Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import { format, subMonths, eachDayOfInterval, differenceInDays, startOfDay } from 'date-fns';
import { getStatusColors } from '../constants/theme';
import { useTranslation } from 'react-i18next';

interface UsageChartProps {
    lastLogDate: string;
    frequencyDays: number;
    history: { date: string }[];
    height?: number;
}

export function UsageChart({
    lastLogDate,
    frequencyDays,
    history,
    height = 180,
}: UsageChartProps) {
    const { t } = useTranslation();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const percentage = useMemo(() => {
        const daysPassed = differenceInDays(startOfDay(new Date()), startOfDay(new Date(lastLogDate)));
        return Math.max(0, 100 - (daysPassed / frequencyDays) * 100);
    }, [lastLogDate, frequencyDays]);

    const statusColors = getStatusColors(percentage);

    const chartWidth = Dimensions.get('window').width - 80;
    const chartHeight = height;
    const padding = { top: 20, right: 16, bottom: 30, left: 40 };
    const innerWidth = chartWidth - padding.left - padding.right;
    const innerHeight = chartHeight - padding.top - padding.bottom;

    // Generate data points for the last 6 months
    const dataPoints = useMemo(() => {
        const today = startOfDay(new Date());
        const sixMonthsAgo = startOfDay(subMonths(today, 6));

        // Create daily data points
        const days = eachDayOfInterval({ start: sixMonthsAgo, end: today });

        return days.map((day, index) => {
            const daysSinceStart = differenceInDays(day, sixMonthsAgo);
            const totalDays = differenceInDays(today, sixMonthsAgo);
            const progress = daysSinceStart / totalDays;

            // Calculate life remaining at this point
            const logDate = startOfDay(new Date(lastLogDate));
            const daysPassedFromLog = differenceInDays(day, logDate);
            let lifeRemaining = 100 - (daysPassedFromLog / frequencyDays) * 100;
            lifeRemaining = Math.max(0, Math.min(100, lifeRemaining));

            return {
                x: padding.left + progress * innerWidth,
                y: padding.top + innerHeight - (lifeRemaining / 100) * innerHeight,
                date: day,
                lifeRemaining,
            };
        });
    }, [lastLogDate, frequencyDays, innerWidth, innerHeight]);

    // Create SVG path
    const pathData = dataPoints
        .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
        .join(' ');

    // Generate grid lines
    const gridLines = [0, 25, 50, 75, 100].map((value) => ({
        y: padding.top + innerHeight - (value / 100) * innerHeight,
        label: `${value}%`,
    }));

    const textColor = isDark ? '#71717a' : '#a1a1aa';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)';

    return (
        <View style={styles.container}>
            <Text style={[styles.title, { color: isDark ? '#ffffff' : '#121212' }]}>
                {t('usageChart.usageDecay')}
            </Text>
            <Text style={[styles.subtitle, { color: textColor }]}>
                {t('usageChart.last6Months')}
            </Text>

            <Svg width={chartWidth} height={chartHeight}>
                <Defs>
                    <LinearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <Stop offset="0%" stopColor={statusColors.primary} stopOpacity={0.3} />
                        <Stop offset="100%" stopColor={statusColors.primary} stopOpacity={0} />
                    </LinearGradient>
                </Defs>

                {/* Grid Lines */}
                {gridLines.map((line, index) => (
                    <React.Fragment key={index}>
                        <Line
                            x1={padding.left}
                            y1={line.y}
                            x2={chartWidth - padding.right}
                            y2={line.y}
                            stroke={gridColor}
                            strokeWidth={1}
                            strokeDasharray="4,4"
                        />
                        <SvgText
                            x={padding.left - 8}
                            y={line.y + 4}
                            fill={textColor}
                            fontSize={10}
                            textAnchor="end"
                        >
                            {line.label}
                        </SvgText>
                    </React.Fragment>
                ))}

                {/* X-axis labels (months) */}
                {[0, 2, 4, 6].map((monthOffset) => {
                    const date = subMonths(new Date(), 6 - monthOffset);
                    const x = padding.left + (monthOffset / 6) * innerWidth;
                    return (
                        <SvgText
                            key={monthOffset}
                            x={x}
                            y={chartHeight - 8}
                            fill={textColor}
                            fontSize={10}
                            textAnchor="middle"
                        >
                            {format(date, 'MMM')}
                        </SvgText>
                    );
                })}

                {/* Area fill */}
                <Path
                    d={`${pathData} L ${padding.left + innerWidth} ${padding.top + innerHeight} L ${padding.left} ${padding.top + innerHeight} Z`}
                    fill="url(#chartGradient)"
                />

                {/* Line path */}
                <Path
                    d={pathData}
                    stroke={statusColors.primary}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                />

                {/* Current point indicator */}
                {dataPoints.length > 0 && (
                    <Circle
                        cx={dataPoints[dataPoints.length - 1].x}
                        cy={dataPoints[dataPoints.length - 1].y}
                        r={6}
                        fill={statusColors.primary}
                    />
                )}
            </Svg>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 12,
        marginBottom: 16,
    },
});
