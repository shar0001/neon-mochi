import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
} from 'react-native-reanimated';
import { ChevronLeft, ChevronRight, CircleDollarSign } from 'lucide-react-native';
import { colors, spacing, layout, textStyles } from '@/theme';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAppStore } from '@/store/useAppStore';
import { getMochiState } from '@/engine/mochiEvolution';
import { formatCurrency } from '@/utils/helpers';
import { CATEGORY_LABEL, CATEGORY_ICON } from '@/utils/categories';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];

export default function CalendarScreen() {
  const { savingsHistory, monthlyTargetAmount } = useAppStore();

  const today = new Date();
  const [year, setYear]   = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelectedDay(null);
  };

  // Group savings by day for this month
  const savingsByDay = useMemo(() => {
    const map: Record<number, { total: number; count: number }> = {};
    savingsHistory.forEach((r) => {
      const d = new Date(r.savedAt);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        if (!map[day]) map[day] = { total: 0, count: 0 };
        map[day].total += r.amount;
        map[day].count += 1;
      }
    });
    return map;
  }, [savingsHistory, year, month]);

  const monthTotal = useMemo(
    () => Object.values(savingsByDay).reduce((s, v) => s + v.total, 0),
    [savingsByDay]
  );

  const selectedRecords = useMemo(() => {
    if (!selectedDay) return [];
    return savingsHistory.filter((r) => {
      const d = new Date(r.savedAt);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === selectedDay;
    });
  }, [savingsHistory, year, month, selectedDay]);

  const mochiState = getMochiState(monthTotal, monthlyTargetAmount);
  const progressPct = monthlyTargetAmount > 0
    ? Math.min(Math.round((monthTotal / monthlyTargetAmount) * 100), 100)
    : 0;

  const maxDayTotal = useMemo(
    () => Math.max(...Object.values(savingsByDay).map((v) => v.total), 1),
    [savingsByDay]
  );

  // Build calendar grid
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const isToday = (day: number) =>
    day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={prevMonth} style={styles.navBtn} hitSlop={12}>
            <ChevronLeft size={22} color={colors.textMain} strokeWidth={2} />
          </Pressable>
          <Text style={styles.monthTitle}>{year}年 {MONTHS[month]}</Text>
          <Pressable onPress={nextMonth} style={styles.navBtn} hitSlop={12}>
            <ChevronRight size={22} color={colors.textMain} strokeWidth={2} />
          </Pressable>
        </View>

        {/* Monthly progress */}
        <GlassCard variant="elevated" style={styles.progressCard}>
          <View style={styles.progressRow}>
            <View>
              <Text style={styles.progressLabel}>今月のゲット</Text>
              <Text style={styles.progressAmount}>
                <Text style={{ color: mochiState.color }}>{formatCurrency(monthTotal)}</Text>
                <Text style={styles.progressTarget}> / {formatCurrency(monthlyTargetAmount)}</Text>
              </Text>
            </View>
            <Text style={[styles.progressPct, { color: mochiState.color }]}>{progressPct}%</Text>
          </View>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, {
              width: `${progressPct}%` as any,
              backgroundColor: mochiState.color,
            }]} />
          </View>
        </GlassCard>

        {/* Calendar grid */}
        <GlassCard style={styles.calCard}>
          {/* Weekday headers */}
          <View style={styles.weekRow}>
            {WEEKDAYS.map((d, i) => (
              <Text key={d} style={[
                styles.weekdayLabel,
                i === 0 && { color: '#EF4444' },
                i === 6 && { color: '#3B82F6' },
              ]}>
                {d}
              </Text>
            ))}
          </View>

          {/* Day cells */}
          <View style={styles.grid}>
            {cells.map((day, idx) => {
              if (!day) return <View key={`empty-${idx}`} style={styles.cell} />;
              const dayData = savingsByDay[day];
              const hasSavings = !!dayData;
              const isSelected = selectedDay === day;
              const todayCell = isToday(day);
              // Heatmap: 3 intensity tiers based on amount
              const intensity = hasSavings
                ? Math.min(dayData.total / maxDayTotal, 1)
                : 0;
              const heatAlpha = hasSavings
                ? intensity < 0.33 ? '28' : intensity < 0.66 ? '55' : '99'
                : '00';
              return (
                <Pressable
                  key={day}
                  style={[
                    styles.cell,
                    hasSavings && !isSelected && { backgroundColor: mochiState.color + heatAlpha },
                    isSelected && [styles.cellSelected, { backgroundColor: mochiState.color }],
                    !isSelected && !hasSavings && todayCell && styles.cellToday,
                  ]}
                  onPress={() => setSelectedDay(isSelected ? null : day)}
                >
                  <Text style={[
                    styles.dayNum,
                    idx % 7 === 0 && { color: '#EF4444' },
                    idx % 7 === 6 && { color: '#3B82F6' },
                    isSelected && { color: '#FFFFFF' },
                    todayCell && !isSelected && { color: mochiState.color, fontWeight: '800' },
                  ]}>
                    {day}
                  </Text>
                  {hasSavings && !isSelected && intensity >= 0.66 && (
                    <View style={[styles.savingDot, { backgroundColor: mochiState.color }]} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Selected day records */}
        {selectedDay !== null && (
          <View>
            <Text style={styles.dayTitle}>
              {month + 1}月{selectedDay}日のゲット
            </Text>
            {selectedRecords.length === 0 ? (
              <GlassCard style={styles.emptyDay}>
                <Text style={styles.emptyDayText}>この日のゲットはありません</Text>
              </GlassCard>
            ) : (
              selectedRecords.map((record) => {
                const Icon = CATEGORY_ICON[record.category] ?? CircleDollarSign;
                return (
                  <GlassCard key={record.id} style={styles.recordCard} padding={spacing.lg}>
                    <View style={styles.recordRow}>
                      <View style={styles.iconBox}>
                        <Icon size={16} color={colors.stone} strokeWidth={1.5} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.recordNote} numberOfLines={1}>
                          {record.note || CATEGORY_LABEL[record.category] || record.category}
                        </Text>
                        <Text style={styles.recordTime}>
                          {new Date(record.savedAt).toLocaleTimeString('ja-JP', {
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </Text>
                      </View>
                      <Text style={styles.recordAmount}>
                        +{formatCurrency(record.amount)}
                      </Text>
                    </View>
                  </GlassCard>
                );
              })
            )}
            {selectedRecords.length > 0 && (
              <View style={styles.dayTotal}>
                <Text style={styles.dayTotalLabel}>合計</Text>
                <Text style={[styles.dayTotalAmount, { color: mochiState.color }]}>
                  +{formatCurrency(selectedRecords.reduce((s, r) => s + r.amount, 0))}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 130 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { padding: layout.screenPadding },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    marginTop: spacing.sm,
  },
  navBtn: {
    width: 40, height: 40,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  monthTitle: { ...textStyles.sectionTitle, color: colors.textMain, fontSize: 20 },

  progressCard: { marginBottom: spacing.lg },
  progressRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between', marginBottom: spacing.md,
  },
  progressLabel: { ...textStyles.label, color: colors.stone, marginBottom: 4 },
  progressAmount: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  progressTarget: { fontSize: 13, fontWeight: '400', color: colors.stone },
  progressPct: { fontSize: 18, fontWeight: '800', marginTop: 2 },
  progressBg: { height: 5, backgroundColor: '#EAEAE8', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },

  calCard: { marginBottom: spacing.xl, padding: spacing.md },
  weekRow: { flexDirection: 'row', marginBottom: spacing.sm },
  weekdayLabel: {
    flex: 1, textAlign: 'center',
    fontSize: 11, fontWeight: '700', color: colors.stone,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 0.95,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    gap: 2,
  },
  cellSelected: { borderRadius: 10 },
  cellToday: {
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
  },
  dayNum: { fontSize: 14, fontWeight: '600', color: colors.textMain },
  savingDot: { width: 5, height: 5, borderRadius: 2.5 },

  dayTitle: {
    ...textStyles.sectionTitle,
    color: colors.textMain,
    marginBottom: spacing.md,
  },
  emptyDay: { marginBottom: spacing.sm },
  emptyDayText: { fontSize: 14, color: colors.stone, textAlign: 'center' },

  recordCard: { marginBottom: spacing.sm },
  recordRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: '#F3F3F0',
    alignItems: 'center', justifyContent: 'center',
  },
  recordNote: { fontSize: 14, fontWeight: '600', color: colors.textMain },
  recordTime: { fontSize: 11, color: colors.stone, marginTop: 1 },
  recordAmount: { fontSize: 14, fontWeight: '700', color: colors.electricMint },

  dayTotal: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  dayTotalLabel: { fontSize: 13, fontWeight: '600', color: colors.stone },
  dayTotalAmount: { fontSize: 17, fontWeight: '800' },
});
