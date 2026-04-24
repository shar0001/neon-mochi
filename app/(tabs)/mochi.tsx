import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Linking,
  Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import Animated, {
  useSharedValue, withTiming, Easing, useAnimatedStyle,
} from 'react-native-reanimated';
import {
  CheckCircle2, Circle, ExternalLink, TrendingUp, Plus, Trash2,
} from 'lucide-react-native';
import { colors, spacing, layout, textStyles } from '@/theme';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency } from '@/utils/helpers';

// ─── 等価換算 ───────────────────────────────────────────────
const EQUIV = [
  { label: 'スタバ',   price: 650,  unit: '杯' },
  { label: 'ランチ',   price: 1000, unit: '食' },
  { label: '映画',     price: 1800, unit: '本' },
  { label: 'コンビニ', price: 700,  unit: '回' },
];

// ─── マイルストーン ──────────────────────────────────────────
const MILESTONES = [
  { label: 'おしゃれカフェでゆっくり', amount: 3000,   query: 'おしゃれカフェ おすすめ' },
  { label: '日帰り温泉',               amount: 5000,   query: '日帰り温泉 おすすめ' },
  { label: 'ディナーコース',           amount: 15000,  query: 'ディナーコース レストラン おすすめ' },
  { label: 'ブランドアイテム',         amount: 30000,  query: 'ブランド ファッション おすすめ' },
  { label: '国内1泊旅行',              amount: 50000,  query: '国内旅行 1泊 おすすめホテル' },
  { label: '海外旅行',                 amount: 150000, query: '格安 海外旅行 ツアー' },
];

function openGoogle(query: string) {
  Linking.openURL(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
}

export default function MochiScreen() {
  const { totalSavings, savingsHistory, wishList, addWish, removeWish } = useAppStore();

  const [displayAmount, setDisplayAmount] = useState(0);
  const progressAnim = useSharedValue(0);

  // Wish modal state
  const [showAddWish, setShowAddWish] = useState(false);
  const [wishName, setWishName] = useState('');
  const [wishDesc, setWishDesc] = useState('');
  const [wishAmount, setWishAmount] = useState('');
  const [wishUrl, setWishUrl] = useState('');

  const uniqueDays = useMemo(() => {
    const dates = new Set(savingsHistory.map((r) => new Date(r.savedAt).toDateString()));
    return dates.size;
  }, [savingsHistory]);

  const nextMilestone = MILESTONES.find((m) => totalSavings < m.amount);
  const nextProgress = nextMilestone
    ? Math.min((totalSavings / nextMilestone.amount) * 100, 100)
    : 100;

  // Animate on every screen focus
  useFocusEffect(
    useCallback(() => {
      setDisplayAmount(0);
      let step = 0;
      const steps = 40;
      let timer: ReturnType<typeof setInterval> | undefined;

      if (totalSavings > 0) {
        timer = setInterval(() => {
          step++;
          const eased = 1 - Math.pow(1 - step / steps, 3);
          setDisplayAmount(Math.round(totalSavings * eased));
          if (step >= steps) clearInterval(timer);
        }, 25);
      }

      progressAnim.value = 0;
      progressAnim.value = withTiming(nextProgress, {
        duration: 900,
        easing: Easing.out(Easing.cubic),
      });

      return () => { if (timer) clearInterval(timer); };
    }, [totalSavings, nextProgress])
  );

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressAnim.value}%` as any,
  }));

  const handleAddWish = () => {
    if (!wishName.trim()) return;
    addWish({
      name: wishName.trim(),
      description: wishDesc.trim(),
      amount: parseInt(wishAmount, 10) || 0,
      url: wishUrl.trim(),
    });
    setWishName(''); setWishDesc(''); setWishAmount(''); setWishUrl('');
    setShowAddWish(false);
  };

  const handleDeleteWish = (id: string) => {
    Alert.alert('削除', 'このアイテムを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => removeWish(id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── ヒーロー：累計ゲット ─────────────────────── */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>これだけ我慢した</Text>
          <Text style={styles.heroAmount}>{formatCurrency(displayAmount)}</Text>
          <Text style={styles.heroSub}>
            {uniqueDays > 0 ? `${uniqueDays}日間の積み重ね` : 'さあ、最初の我慢をゲットしよう'}
          </Text>
        </View>

        {/* ─── 等価換算グリッド ─────────────────────────── */}
        {totalSavings > 0 && (
          <GlassCard variant="elevated" style={styles.section}>
            <Text style={styles.sectionTitle}>我慢した分で買えたもの</Text>
            <View style={styles.equivGrid}>
              {EQUIV.map(({ label, price, unit }) => {
                const count = Math.floor(totalSavings / price);
                return (
                  <View key={label} style={styles.equivItem}>
                    <Text style={styles.equivCount}>{count.toLocaleString()}</Text>
                    <Text style={styles.equivUnit}>{unit}</Text>
                    <Text style={styles.equivLabel}>{label}</Text>
                  </View>
                );
              })}
            </View>
          </GlassCard>
        )}

        {/* ─── 次の目標カード ────────────────────────────── */}
        {nextMilestone && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>次のご褒美まで</Text>
            <GlassCard variant="elevated" style={styles.nextCard}>
              <View style={styles.nextCardHeader}>
                <TrendingUp size={18} color={colors.electricMint} strokeWidth={2} />
                <Text style={styles.nextCardLabel}>{nextMilestone.label}</Text>
                <Text style={styles.nextCardAmount}>{formatCurrency(nextMilestone.amount)}</Text>
              </View>
              {/* Animated progress bar */}
              <View style={styles.nextProgressBg}>
                <Animated.View style={[styles.nextProgressFill, progressStyle]} />
              </View>
              <View style={styles.nextCardFooter}>
                <Text style={styles.nextRemain}>
                  あと {formatCurrency(nextMilestone.amount - totalSavings)}
                </Text>
                <Pressable
                  style={styles.searchBtn}
                  onPress={() => openGoogle(nextMilestone.query)}
                >
                  <ExternalLink size={12} color={colors.electricMint} strokeWidth={2} />
                  <Text style={styles.searchBtnText}>Googleで探す</Text>
                </Pressable>
              </View>
            </GlassCard>
          </View>
        )}

        {/* ─── マイルストーン一覧 ──────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ご褒美プラン</Text>
          {MILESTONES.map((m) => {
            const achieved = totalSavings >= m.amount;
            const isNext = m === nextMilestone;
            return (
              <GlassCard
                key={m.label}
                style={[
                  styles.milestoneCard,
                  ...(achieved ? [styles.milestoneAchieved] : []),
                  ...(isNext ? [styles.milestoneNext] : []),
                ] as any}
                padding={spacing.lg}
              >
                <View style={styles.milestoneRow}>
                  {achieved
                    ? <CheckCircle2 size={20} color={colors.electricMint} strokeWidth={2} />
                    : <Circle size={20} color={isNext ? colors.electricMint : '#CCCCCA'} strokeWidth={2} />
                  }
                  <View style={styles.milestoneInfo}>
                    <Text style={[
                      styles.milestoneLabel,
                      !achieved && !isNext && styles.milestoneDim,
                    ]}>
                      {m.label}
                    </Text>
                    <Text style={[
                      styles.milestoneAmount,
                      achieved && { color: colors.electricMint },
                      !achieved && !isNext && styles.milestoneDim,
                    ]}>
                      {formatCurrency(m.amount)}
                    </Text>
                  </View>
                  {achieved ? (
                    <Pressable
                      style={styles.searchBtnSmall}
                      onPress={() => openGoogle(m.query)}
                    >
                      <ExternalLink size={11} color={colors.electricMint} strokeWidth={2} />
                      <Text style={styles.searchBtnSmallText}>探す</Text>
                    </Pressable>
                  ) : (
                    <Text style={[
                      styles.milestoneRemain,
                      isNext && { color: colors.electricMint, fontWeight: '700' },
                    ]}>
                      {isNext
                        ? `あと ${formatCurrency(m.amount - totalSavings)}`
                        : formatCurrency(m.amount)}
                    </Text>
                  )}
                </View>
              </GlassCard>
            );
          })}
        </View>

        {/* ─── ウィッシュリスト ────────────────────────── */}
        <View style={styles.section}>
          <View style={styles.wishSectionRow}>
            <Text style={styles.sectionTitle}>ほしいもの・やりたいこと</Text>
            <Pressable style={styles.addWishBtn} onPress={() => setShowAddWish(true)}>
              <Plus size={13} color={colors.electricMint} strokeWidth={2.5} />
              <Text style={styles.addWishBtnText}>追加</Text>
            </Pressable>
          </View>

          {wishList.length === 0 ? (
            <GlassCard>
              <Text style={styles.wishEmpty}>
                目標を追加してモチベアップ！{'\n'}金額を入れると達成度がわかります。
              </Text>
            </GlassCard>
          ) : (
            wishList.map((item) => {
              const pct = item.amount > 0
                ? Math.min(Math.round((totalSavings / item.amount) * 100), 100)
                : 0;
              const achieved = item.amount > 0 && totalSavings >= item.amount;
              return (
                <GlassCard key={item.id} style={styles.wishCard} padding={spacing.lg}>
                  <View style={styles.wishRow}>
                    <View style={styles.wishInfo}>
                      <Text style={[styles.wishName, achieved && { color: colors.electricMint }]}>
                        {item.name}
                      </Text>
                      {item.description ? (
                        <Text style={styles.wishDesc} numberOfLines={2}>{item.description}</Text>
                      ) : null}
                      {item.amount > 0 && (
                        <Text style={styles.wishAmountText}>
                          {formatCurrency(item.amount)}
                          {pct > 0 && (
                            <Text style={{ color: achieved ? colors.electricMint : colors.stone }}>
                              {' · '}{pct}%
                            </Text>
                          )}
                        </Text>
                      )}
                    </View>
                    <View style={styles.wishActions}>
                      {item.url ? (
                        <Pressable
                          style={styles.wishActionBtn}
                          onPress={() => Linking.openURL(item.url)}
                        >
                          <ExternalLink size={14} color={colors.electricMint} strokeWidth={2} />
                        </Pressable>
                      ) : null}
                      <Pressable
                        style={styles.wishActionBtn}
                        onPress={() => handleDeleteWish(item.id)}
                      >
                        <Trash2 size={14} color="#FF6B6B" strokeWidth={2} />
                      </Pressable>
                    </View>
                  </View>
                  {item.amount > 0 && (
                    <View style={styles.wishProgressBg}>
                      <View style={[
                        styles.wishProgressFill,
                        {
                          width: `${pct}%` as any,
                          backgroundColor: achieved ? colors.electricMint : '#B0B0A8',
                        },
                      ]} />
                    </View>
                  )}
                </GlassCard>
              );
            })
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ─── ウィッシュ追加モーダル ─────────────────────── */}
      <Modal
        visible={showAddWish}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddWish(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalWrapper}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowAddWish(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>ほしいもの・やりたいことを追加</Text>

            <Text style={styles.fieldLabel}>名前 *</Text>
            <TextInput
              style={styles.fieldInput}
              placeholder="例: ブランドバッグ、温泉旅行..."
              placeholderTextColor={colors.stone}
              value={wishName}
              onChangeText={setWishName}
              autoFocus
            />

            <Text style={styles.fieldLabel}>メモ</Text>
            <TextInput
              style={[styles.fieldInput, styles.fieldInputMulti]}
              placeholder="詳細・こだわりポイントなど"
              placeholderTextColor={colors.stone}
              value={wishDesc}
              onChangeText={setWishDesc}
              multiline
            />

            <View style={styles.fieldRow}>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>金額</Text>
                <View style={styles.amountFieldRow}>
                  <Text style={styles.amountFieldPrefix}>¥</Text>
                  <TextInput
                    style={[styles.fieldInput, { flex: 1, marginBottom: 0 }]}
                    placeholder="0"
                    placeholderTextColor={colors.stone}
                    keyboardType="number-pad"
                    value={wishAmount}
                    onChangeText={setWishAmount}
                  />
                </View>
              </View>
            </View>

            <Text style={styles.fieldLabel}>リンク（任意）</Text>
            <TextInput
              style={styles.fieldInput}
              placeholder="https://..."
              placeholderTextColor={colors.stone}
              value={wishUrl}
              onChangeText={setWishUrl}
              keyboardType="url"
              autoCapitalize="none"
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowAddWish(false)}>
                <Text style={styles.cancelBtnText}>キャンセル</Text>
              </Pressable>
              <Pressable
                style={[styles.saveBtn, !wishName.trim() && { opacity: 0.4 }]}
                onPress={handleAddWish}
                disabled={!wishName.trim()}
              >
                <Text style={styles.saveBtnText}>追加する</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { padding: layout.screenPadding, paddingTop: spacing.xl },

  // Hero
  hero: { alignItems: 'center', paddingVertical: spacing['2xl'], marginBottom: spacing.lg },
  heroLabel: { ...textStyles.label, color: colors.stone, marginBottom: spacing.sm },
  heroAmount: {
    fontSize: 52,
    fontWeight: '900',
    color: colors.textMain,
    letterSpacing: -2,
    marginBottom: spacing.sm,
  },
  heroSub: { fontSize: 13, color: colors.stone },

  // Section
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...textStyles.sectionTitle, color: colors.textMain, marginBottom: spacing.md },

  // Equivalents
  equivGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  equivItem: { alignItems: 'center', flex: 1, gap: 2 },
  equivCount: { fontSize: 22, fontWeight: '900', color: colors.textMain, letterSpacing: -0.5 },
  equivUnit: { fontSize: 11, color: colors.stone },
  equivLabel: { fontSize: 11, color: colors.stone, fontWeight: '600' },

  // Next milestone card
  nextCard: { marginBottom: 0 },
  nextCardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg,
  },
  nextCardLabel: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.textMain },
  nextCardAmount: { fontSize: 14, fontWeight: '600', color: colors.stone },
  nextProgressBg: {
    height: 8, backgroundColor: '#EAEAE8', borderRadius: 4,
    overflow: 'hidden', marginBottom: spacing.md,
  },
  nextProgressFill: { height: '100%', borderRadius: 4, backgroundColor: colors.electricMint },
  nextCardFooter: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  nextRemain: { fontSize: 13, fontWeight: '700', color: colors.textMain },

  // Search buttons
  searchBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: spacing.md, paddingVertical: 6,
    borderRadius: layout.radius.full,
    backgroundColor: `${colors.electricMint}18`,
  },
  searchBtnText: { fontSize: 12, fontWeight: '700', color: colors.electricMint },
  searchBtnSmall: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: layout.radius.full,
    backgroundColor: `${colors.electricMint}18`,
  },
  searchBtnSmallText: { fontSize: 11, fontWeight: '600', color: colors.electricMint },

  // Milestone list
  milestoneCard: { marginBottom: spacing.sm },
  milestoneAchieved: { borderLeftWidth: 2, borderLeftColor: colors.electricMint },
  milestoneNext: { borderLeftWidth: 2, borderLeftColor: `${colors.electricMint}60` },
  milestoneRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  milestoneInfo: { flex: 1 },
  milestoneLabel: { fontSize: 14, fontWeight: '600', color: colors.textMain, marginBottom: 2 },
  milestoneAmount: { fontSize: 12, color: colors.stone, fontWeight: '500' },
  milestoneDim: { color: '#BBBBBA' },
  milestoneRemain: { fontSize: 12, color: colors.stone, textAlign: 'right' },

  // Wish list section
  wishSectionRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: spacing.md,
  },
  addWishBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: spacing.md, paddingVertical: 6,
    borderRadius: layout.radius.full,
    backgroundColor: `${colors.electricMint}18`,
  },
  addWishBtnText: { fontSize: 12, fontWeight: '700', color: colors.electricMint },
  wishEmpty: { fontSize: 13, color: colors.stone, textAlign: 'center', lineHeight: 20 },

  wishCard: { marginBottom: spacing.sm },
  wishRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  wishInfo: { flex: 1 },
  wishName: { fontSize: 15, fontWeight: '700', color: colors.textMain, marginBottom: 2 },
  wishDesc: { fontSize: 12, color: colors.stone, marginBottom: 4, lineHeight: 16 },
  wishAmountText: { fontSize: 13, fontWeight: '600', color: colors.textMain },
  wishActions: { flexDirection: 'row', gap: spacing.sm },
  wishActionBtn: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: '#F3F3F0', alignItems: 'center', justifyContent: 'center',
  },
  wishProgressBg: {
    height: 4, backgroundColor: '#EAEAE8', borderRadius: 2,
    overflow: 'hidden', marginTop: spacing.md,
  },
  wishProgressFill: { height: '100%', borderRadius: 2 },

  // Add wish modal
  modalWrapper: { flex: 1, justifyContent: 'flex-end' },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: layout.screenPadding,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#DDDDD8', alignSelf: 'center', marginBottom: spacing.xl,
  },
  modalTitle: {
    fontSize: 17, fontWeight: '800', color: '#1C1C1E',
    marginBottom: spacing.xl,
  },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#888884', marginBottom: 6 },
  fieldInput: {
    backgroundColor: '#F5F5F2',
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1C1C1E',
    marginBottom: spacing.lg,
  },
  fieldInputMulti: { height: 72, textAlignVertical: 'top' },
  fieldRow: { flexDirection: 'row', gap: spacing.md },
  fieldHalf: { flex: 1 },
  amountFieldRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  amountFieldPrefix: { fontSize: 16, fontWeight: '700', color: '#1C1C1E', marginBottom: spacing.lg },
  modalActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  cancelBtn: {
    flex: 1, height: 50, borderRadius: 12,
    backgroundColor: '#F0F0ED', alignItems: 'center', justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: '#888884' },
  saveBtn: {
    flex: 2, height: 50, borderRadius: 12,
    backgroundColor: colors.electricMint, alignItems: 'center', justifyContent: 'center',
  },
  saveBtnText: { fontSize: 15, fontWeight: '800', color: '#1C1C1E' },
});
