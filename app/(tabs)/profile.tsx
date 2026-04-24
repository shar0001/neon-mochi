import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  TrendingUp, Coins,
  Target, Vibrate, Bell, Sparkles, Settings,
  ChevronRight, RotateCcw, BookOpen,
} from 'lucide-react-native';
import { colors, spacing, layout, textStyles } from '@/theme';
import { GlassCard } from '@/components/ui/GlassCard';
import { NeoButton } from '@/components/ui/NeoButton';
import { useAppStore } from '@/store/useAppStore';
import { useJarStore } from '@/store/useJarStore';
import { useSettingsStore, CurrencyCode } from '@/store/useSettingsStore';
import { useHaptics } from '@/hooks/useHaptics';
import { formatCurrency } from '@/utils/helpers';
import { getMochiState } from '@/engine/mochiEvolution';
import { CATEGORY_LABEL, CATEGORY_ICON } from '@/utils/categories';

const CURRENCY_OPTIONS: { label: string; value: CurrencyCode }[] = [
  { label: '¥ 円 (JPY)', value: 'JPY' },
  { label: '$ ドル (USD)', value: 'USD' },
  { label: '€ ユーロ (EUR)', value: 'EUR' },
  { label: '₩ ウォン (KRW)', value: 'KRW' },
];

export default function ProfileScreen() {
  const haptics = useHaptics();
  const {
    totalSavings, totalCoins, currentStreak, longestStreak,
    savingsHistory, monthlyTargetAmount, setMonthlyTarget, resetState,
  } = useAppStore();
  const { gachaHistory, resetJar } = useJarStore();
  const { hapticsEnabled, notificationsEnabled, showSavingsConfetti, currency,
    toggleHaptics, toggleNotifications, toggleSavingsConfetti, setCurrency,
  } = useSettingsStore();

  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [targetInput, setTargetInput] = useState(String(monthlyTargetAmount));

  const now = new Date();
  const thisMonthSavings = useMemo(() =>
    savingsHistory
      .filter((r) => {
        const d = new Date(r.savedAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, r) => sum + r.amount, 0),
    [savingsHistory]
  );

  const mochiState = getMochiState(thisMonthSavings, monthlyTargetAmount);

  const handleSaveTarget = () => {
    const val = parseInt(targetInput, 10);
    if (val > 0) {
      setMonthlyTarget(val);
      haptics.success();
    }
    setShowTargetModal(false);
  };

  const handleResetData = () => {
    haptics.warning();
    Alert.alert(
      'データをリセット',
      'すべてのデータが削除されます。この操作は取り消せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'リセット', style: 'destructive',
          onPress: () => { haptics.error(); resetState(); resetJar(); },
        },
      ]
    );
  };

  const currencyLabel = CURRENCY_OPTIONS.find((o) => o.value === currency)?.label ?? '¥ 円 (JPY)';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { borderColor: mochiState.color + '50' }]}>
            <Image source={mochiState.image} style={styles.avatarImage} />
          </View>
          <View style={[styles.stateBadge, { backgroundColor: mochiState.color + '18' }]}>
            <Text style={[styles.stateBadgeText, { color: mochiState.color }]}>{mochiState.name}</Text>
          </View>
          <Text style={styles.profileState}>{mochiState.description}</Text>
        </View>

        {/* Stats — ヒーロー + グリッド */}
        <View style={styles.sectionHeader}>
          <TrendingUp size={15} color={colors.textMain} strokeWidth={2} />
          <Text style={styles.sectionTitle}>がんばり記録</Text>
        </View>
        {/* Cumulative hero */}
        <GlassCard variant="elevated" style={styles.heroStatCard}>
          <Text style={styles.heroStatLabel}>累計ゲット</Text>
          <Text style={[styles.heroStatValue, { color: colors.electricMint }]}>
            {formatCurrency(totalSavings)}
          </Text>
          <Text style={styles.heroStatSub}>今月 {formatCurrency(thisMonthSavings)}</Text>
        </GlassCard>
        {/* 4-stat strip */}
        <GlassCard style={styles.statsStrip}>
          <View style={styles.statStripItem}>
            <Text style={styles.stripValue}>{currentStreak}</Text>
            <Text style={styles.stripLabel}>連続日数</Text>
          </View>
          <View style={styles.stripDivider} />
          <View style={styles.statStripItem}>
            <Text style={styles.stripValue}>{longestStreak}</Text>
            <Text style={styles.stripLabel}>最長連続</Text>
          </View>
          <View style={styles.stripDivider} />
          <View style={styles.statStripItem}>
            <Text style={[styles.stripValue, { color: '#B8860B' }]}>{totalCoins}</Text>
            <Text style={styles.stripLabel}>コイン</Text>
          </View>
          <View style={styles.stripDivider} />
          <View style={styles.statStripItem}>
            <Text style={styles.stripValue}>{savingsHistory.length}</Text>
            <Text style={styles.stripLabel}>記録回数</Text>
          </View>
        </GlassCard>

        {/* Savings History */}
        <View style={styles.sectionHeader}>
          <BookOpen size={15} color={colors.textMain} strokeWidth={2} />
          <Text style={styles.sectionTitle}>最近のゲット</Text>
        </View>
        {savingsHistory.length === 0 ? (
          <GlassCard style={{ marginBottom: spacing.xl }}>
            <Text style={styles.emptyText}>まだ記録がありません。{'\n'}最初の我慢を記録してみましょう！</Text>
          </GlassCard>
        ) : (
          <View style={[styles.historyList, { marginBottom: spacing.xl }]}>
            {savingsHistory.slice(0, 10).map((record) => {
              const Icon = CATEGORY_ICON[record.category] ?? CATEGORY_ICON.other;
              return (
                <GlassCard key={record.id} style={styles.historyCard} padding={spacing.md}>
                  <View style={styles.historyRow}>
                    <View style={styles.historyIconBox}>
                      <Icon size={15} color={colors.stone} strokeWidth={1.5} />
                    </View>
                    <View style={styles.historyLeft}>
                      <Text style={styles.historyNote} numberOfLines={1}>
                        {record.note || CATEGORY_LABEL[record.category] || record.category}
                      </Text>
                      <Text style={styles.historyDate}>
                        {new Date(record.savedAt).toLocaleDateString('ja-JP')}
                      </Text>
                    </View>
                    <Text style={styles.historyAmount}>
                      +{formatCurrency(record.amount)}
                    </Text>
                  </View>
                </GlassCard>
              );
            })}
          </View>
        )}

        {/* Settings */}
        <View style={styles.sectionHeader}>
          <Settings size={15} color={colors.textMain} strokeWidth={2} />
          <Text style={styles.sectionTitle}>設定</Text>
        </View>
        <GlassCard padding={0} style={{ marginBottom: spacing.xl }}>
          <Pressable
            style={[styles.settingsRow, styles.settingsBorder]}
            onPress={() => { haptics.tapLight(); setShowTargetModal(true); }}
          >
            <View style={styles.settingsIconBox}><Target size={16} color={colors.stone} strokeWidth={1.5} /></View>
            <Text style={styles.settingsLabel}>月間目標</Text>
            <Text style={styles.settingsValue}>{formatCurrency(monthlyTargetAmount)}</Text>
            <ChevronRight size={16} color="#CCCCCC" />
          </Pressable>
          <View style={[styles.settingsRow, styles.settingsBorder]}>
            <View style={styles.settingsIconBox}><Vibrate size={16} color={colors.stone} strokeWidth={1.5} /></View>
            <Text style={styles.settingsLabel}>バイブレーション</Text>
            <Switch value={hapticsEnabled} onValueChange={() => { haptics.tapLight(); toggleHaptics(); }}
              trackColor={{ false: '#DDDDD8', true: colors.electricMint }} thumbColor="#FFFFFF" />
          </View>
          <View style={[styles.settingsRow, styles.settingsBorder]}>
            <View style={styles.settingsIconBox}><Bell size={16} color={colors.stone} strokeWidth={1.5} /></View>
            <Text style={styles.settingsLabel}>通知</Text>
            <Switch value={notificationsEnabled} onValueChange={() => { haptics.tapLight(); toggleNotifications(); }}
              trackColor={{ false: '#DDDDD8', true: colors.electricMint }} thumbColor="#FFFFFF" />
          </View>
          <View style={[styles.settingsRow, styles.settingsBorder]}>
            <View style={styles.settingsIconBox}><Sparkles size={16} color={colors.stone} strokeWidth={1.5} /></View>
            <Text style={styles.settingsLabel}>ゲットエフェクト</Text>
            <Switch value={showSavingsConfetti} onValueChange={() => { haptics.tapLight(); toggleSavingsConfetti(); }}
              trackColor={{ false: '#DDDDD8', true: colors.electricMint }} thumbColor="#FFFFFF" />
          </View>
          <Pressable style={styles.settingsRow} onPress={() => { haptics.tapLight(); setShowCurrencyModal(true); }}>
            <View style={styles.settingsIconBox}><Coins size={16} color={colors.stone} strokeWidth={1.5} /></View>
            <Text style={styles.settingsLabel}>通貨</Text>
            <Text style={styles.settingsValue}>{currencyLabel}</Text>
            <ChevronRight size={16} color="#CCCCCC" />
          </Pressable>
        </GlassCard>

        {/* Danger Zone */}
        <View style={styles.sectionHeader}>
          <RotateCcw size={15} color={colors.danger} strokeWidth={2} />
          <Text style={[styles.sectionTitle, { color: colors.danger }]}>データ管理</Text>
        </View>
        <NeoButton title="全データをリセット" onPress={handleResetData} variant="danger" size="md" fullWidth />

        <Text style={styles.version}>ちりつも v1.0.0{'\n'}塵も積もれば山となる</Text>

        <View style={{ height: 130 }} />
      </ScrollView>

      {/* Monthly Target Modal */}
      <Modal visible={showTargetModal} transparent animationType="fade"
        onRequestClose={() => setShowTargetModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowTargetModal(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>月間目標を設定</Text>
            <View style={styles.targetInputRow}>
              <Text style={styles.targetPrefix}>¥</Text>
              <TextInput
                style={styles.targetInput}
                keyboardType="number-pad"
                value={targetInput}
                onChangeText={setTargetInput}
                autoFocus
                selectTextOnFocus
              />
            </View>
            <View style={styles.modalActions}>
              <NeoButton title="キャンセル" onPress={() => setShowTargetModal(false)}
                variant="secondary" size="md" />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <NeoButton title="保存" onPress={handleSaveTarget} variant="primary" size="md" fullWidth />
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Currency Modal */}
      <Modal visible={showCurrencyModal} transparent animationType="fade"
        onRequestClose={() => setShowCurrencyModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowCurrencyModal(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>通貨を選択</Text>
            {CURRENCY_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                style={[styles.currencyOption, currency === option.value && styles.currencyOptionSelected]}
                onPress={() => { haptics.selection(); setCurrency(option.value); setShowCurrencyModal(false); }}
              >
                <Text style={[styles.currencyLabel, currency === option.value && styles.currencyLabelSelected]}>
                  {option.label}
                </Text>
                {currency === option.value && <Text style={styles.checkmark}>✓</Text>}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { padding: layout.screenPadding },

  profileHeader: { alignItems: 'center', paddingVertical: spacing.xl, marginBottom: spacing.lg },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#F0EEEB',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarImage: { width: 60, height: 60, resizeMode: 'contain' },
  stateBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 4,
    borderRadius: layout.radius.full,
    marginBottom: spacing.xs,
  },
  stateBadgeText: { fontSize: 13, fontWeight: '800' },
  profileState: { fontSize: 12, color: colors.stone, textAlign: 'center' },

  // Hero stat card
  heroStatCard: { marginBottom: spacing.md, alignItems: 'center', paddingVertical: spacing.xl },
  heroStatLabel: { ...textStyles.label, color: colors.stone, marginBottom: 4 },
  heroStatValue: { fontSize: 36, fontWeight: '900', letterSpacing: -1, marginBottom: 4 },
  heroStatSub: { fontSize: 13, color: colors.stone },

  // Stats strip (4 items)
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: spacing.xl,
    paddingVertical: spacing.lg,
  },
  statStripItem: { flex: 1, alignItems: 'center', gap: 4 },
  stripValue: { fontSize: 20, fontWeight: '900', color: colors.textMain, letterSpacing: -0.5 },
  stripLabel: { fontSize: 10, color: colors.stone, fontWeight: '600' },
  stripDivider: { width: 1, height: 28, backgroundColor: '#EAEAE8' },

  sectionTitle: {
    ...textStyles.sectionTitle,
    color: colors.textMain,
    marginBottom: spacing.md,
    marginTop: spacing.xl,
  },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    marginBottom: spacing.md, marginTop: spacing.xl,
  },

  emptyText: { ...textStyles.body, color: colors.stone, textAlign: 'center', lineHeight: 22 },
  historyList: { gap: spacing.xs },
  historyCard: { marginBottom: 0 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  historyIconBox: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: '#F3F3F0', alignItems: 'center', justifyContent: 'center',
  },
  historyLeft: { flex: 1 },
  historyNote: { fontSize: 14, fontWeight: '600', color: colors.textMain },
  historyDate: { fontSize: 11, color: colors.stone, marginTop: 1 },
  historyAmount: { fontSize: 14, fontWeight: '700', color: colors.electricMint },

  settingsRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, gap: spacing.md,
  },
  settingsBorder: { borderBottomWidth: 0.5, borderBottomColor: '#EAEAE8' },
  settingsIconBox: {
    width: 28, height: 28, borderRadius: 7,
    backgroundColor: '#F3F3F0', alignItems: 'center', justifyContent: 'center',
  },
  settingsLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.textMain },
  settingsValue: { fontSize: 13, color: colors.stone },

  version: {
    ...textStyles.caption,
    color: colors.stone,
    textAlign: 'center',
    marginTop: spacing['3xl'],
    lineHeight: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing['2xl'],
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: spacing.xl,
    width: '100%',
    borderWidth: 1,
    borderColor: '#EAEAE8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
  modalTitle: {
    ...textStyles.sectionTitle,
    color: colors.textMain,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },

  targetInputRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: spacing['2xl'],
  },
  targetPrefix: { fontSize: 28, fontWeight: '700', color: colors.textMain, marginRight: 4 },
  targetInput: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.textMain,
    minWidth: 120,
    textAlign: 'center',
    padding: 0,
  },
  modalActions: { flexDirection: 'row', gap: spacing.md },

  currencyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.xs,
  },
  currencyOptionSelected: { backgroundColor: `${colors.electricMint}15` },
  currencyLabel: { flex: 1, fontSize: 16, color: colors.textMain },
  currencyLabelSelected: { color: colors.electricMint, fontWeight: '700' },
  checkmark: { fontSize: 18, color: colors.electricMint, fontWeight: '700' },
});
