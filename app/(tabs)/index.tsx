import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, PiggyBank, CircleDollarSign } from 'lucide-react-native';
import type { SavingsRecord } from '@/store/useAppStore';
import { colors, spacing, layout, textStyles } from '@/theme';
import { GlassCard } from '@/components/ui/GlassCard';
import { MochiCharacter } from '@/components/ui/MochiCharacter';
import { useAppStore } from '@/store/useAppStore';
import { getMochiState } from '@/engine/mochiEvolution';
import { formatCurrency } from '@/utils/helpers';
import { useHaptics } from '@/hooks/useHaptics';
import { CATEGORY_LABEL, CATEGORY_ICON } from '@/utils/categories';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

export default function HomeScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { monthlyTargetAmount, savingsHistory } = useAppStore();

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const todayStr = now.toDateString();

  const thisMonthSavings = useMemo(
    () =>
      savingsHistory
        .filter((r) => {
          const d = new Date(r.savedAt);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        })
        .reduce((sum, r) => sum + r.amount, 0),
    [savingsHistory, currentMonth, currentYear]
  );

  const todayRecords = useMemo(
    () => savingsHistory.filter((r) => new Date(r.savedAt).toDateString() === todayStr),
    [savingsHistory, todayStr]
  );

  // 過去の記録を日付ごとにグループ化
  const groupedPastRecords = useMemo(() => {
    const past = savingsHistory.filter(
      (r) => new Date(r.savedAt).toDateString() !== todayStr
    );
    const map = new Map<string, typeof past>();
    past.forEach((r) => {
      const ds = new Date(r.savedAt).toDateString();
      if (!map.has(ds)) map.set(ds, []);
      map.get(ds)!.push(r);
    });
    return Array.from(map.entries())
      .slice(0, 8)
      .map(([, records]) => ({
        date: new Date(records[0].savedAt),
        records,
      }));
  }, [savingsHistory, todayStr]);

  const mochiState = getMochiState(thisMonthSavings, monthlyTargetAmount);

  const handleRecord = () => {
    haptics.tapMedium();
    router.push('/record');
  };

  const formatDateLabel = (date: Date) => {
    const yesterday = new Date(Date.now() - 86400000);
    if (date.toDateString() === yesterday.toDateString()) return '昨日';
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.screenTitle}>ちりつも</Text>
        <Text style={styles.subtitle}>
          {now.getMonth() + 1}月{now.getDate()}日 · {WEEKDAYS[now.getDay()]}曜日
        </Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mochi character — inside ScrollView to allow scrolling */}
        <View style={styles.characterArea}>
          <MochiCharacter mochiState={mochiState} size={110} />
          <View style={[styles.speechBubble, { borderColor: mochiState.color + '40' }]}>
            <Text style={[styles.speechText, { color: mochiState.color }]}>
              {mochiState.message}
            </Text>
          </View>
        </View>

        {/* 大きな「ゲットする！」ボタン */}
        <Pressable
          style={({ pressed }) => [styles.recordButton, pressed && styles.recordButtonPressed]}
          onPress={handleRecord}
        >
          <Plus size={20} color="#1C1C1E" strokeWidth={2.5} />
          <Text style={styles.recordButtonText}>今日の我慢をゲット！</Text>
        </Pressable>

        {/* Today */}
        {todayRecords.length > 0 && (
          <>
            <Text style={styles.dateHeader}>今日のゲット</Text>
            {todayRecords.map((record) => (
              <RecordRow key={record.id} record={record} />
            ))}
            <View style={styles.dateTotalRow}>
              <Text style={styles.dateTotalLabel}>今日の合計</Text>
              <Text style={[styles.dateTotalAmount, { color: mochiState.color }]}>
                +{formatCurrency(todayRecords.reduce((s, r) => s + r.amount, 0))}
              </Text>
            </View>
          </>
        )}

        {/* Past records grouped by date */}
        {groupedPastRecords.map(({ date, records }) => (
          <View key={date.toDateString()}>
            <Text style={styles.dateHeader}>{formatDateLabel(date)}</Text>
            {records.map((record) => (
              <RecordRow key={record.id} record={record} />
            ))}
            <View style={styles.dateTotalRow}>
              <Text style={styles.dateTotalLabel}>合計</Text>
              <Text style={styles.dateTotalAmountNeutral}>
                +{formatCurrency(records.reduce((s, r) => s + r.amount, 0))}
              </Text>
            </View>
          </View>
        ))}

        {/* Empty state */}
        {savingsHistory.length === 0 && (
          <View style={styles.emptyState}>
            <PiggyBank size={52} color="#CCCCCA" strokeWidth={1.2} />
            <Text style={styles.emptyTitle}>最初の我慢をゲットしよう</Text>
            <Text style={styles.emptyDesc}>
              小さな我慢の積み重ねが{'\n'}大きなゲットになります。
            </Text>
          </View>
        )}

        <View style={{ height: 130 }} />
      </ScrollView>

    </SafeAreaView>
  );
}

// ─── Record row component ─────────────────────────────────────
function RecordRow({ record }: { record: SavingsRecord }) {
  const Icon = CATEGORY_ICON[record.category] ?? CircleDollarSign;
  return (
    <GlassCard style={styles.recordCard} padding={spacing.md}>
      <View style={styles.recordRow}>
        <View style={styles.iconBox}>
          <Icon size={16} color={colors.stone} strokeWidth={1.5} />
        </View>
        <View style={styles.recordInfo}>
          <Text style={styles.recordNote} numberOfLines={1}>
            {record.note || CATEGORY_LABEL[record.category] || record.category}
          </Text>
          <Text style={styles.recordTime}>
            {new Date(record.savedAt).toLocaleTimeString('ja-JP', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
        <Text style={styles.recordAmount}>+{formatCurrency(record.amount)}</Text>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { paddingHorizontal: layout.screenPadding, paddingTop: spacing.sm },

  header: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  screenTitle: { ...textStyles.screenTitle, color: colors.textMain, marginBottom: 2 },
  subtitle: { fontSize: 13, color: colors.stone },

  // 大きなゲットボタン
  recordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.electricMint,
    borderRadius: layout.radius.xl,
    paddingVertical: spacing.lg + 2,
    marginBottom: spacing['2xl'],
    shadowColor: colors.electricMint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 4,
  },
  recordButtonText: { fontSize: 17, fontWeight: '800', color: '#1C1C1E', letterSpacing: 0.2 },
  recordButtonPressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

  // Character — now inside ScrollView
  characterArea: {
    alignItems: 'center',
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
    overflow: 'visible',
  },
  speechBubble: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: layout.radius.full,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
  },
  speechText: { fontSize: 12, fontWeight: '700', textAlign: 'center' },

  // Date sections
  dateHeader: {
    ...textStyles.label,
    color: colors.stone,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  dateTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  dateTotalLabel: { fontSize: 12, color: colors.stone },
  dateTotalAmount: { fontSize: 13, fontWeight: '800' },
  dateTotalAmountNeutral: { fontSize: 13, fontWeight: '700', color: colors.stone },

  // Record cards
  recordCard: { marginBottom: spacing.xs },
  recordRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F3F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordInfo: { flex: 1 },
  recordNote: { fontSize: 14, fontWeight: '600', color: colors.textMain },
  recordTime: { fontSize: 11, color: colors.stone, marginTop: 1 },
  recordAmount: { fontSize: 14, fontWeight: '700', color: colors.electricMint },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['4xl'],
    gap: spacing.md,
  },
  emptyTitle: { ...textStyles.sectionTitle, color: colors.textMain, marginTop: spacing.sm },
  emptyDesc: { ...textStyles.body, color: colors.stone, textAlign: 'center', lineHeight: 22 },

});
