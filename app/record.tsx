import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Animated,
  Image,
  Dimensions,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CATEGORY_WIDTH = Math.floor((SCREEN_WIDTH - layout.screenPadding * 2 - spacing.sm * 2) / 3);
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Utensils,
  Coffee,
  Store,
  Cookie,
  ShoppingBag,
  Shirt,
  Gamepad2,
  Sparkles,
  CircleDollarSign,
} from 'lucide-react-native';
import { colors, spacing, layout, textStyles } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { useHaptics } from '@/hooks/useHaptics';
import { MOCHI_IMAGES } from '@/engine/mochiEvolution';
import { formatCurrency } from '@/utils/helpers';
import { ConfettiOverlay } from '@/components/ui/ConfettiOverlay';

const CATEGORIES = [
  { id: 'food',          Icon: Utensils,          label: '外食' },
  { id: 'drink',         Icon: Coffee,            label: 'カフェ' },
  { id: 'convenience',   Icon: Store,             label: 'コンビニ' },
  { id: 'snack',         Icon: Cookie,            label: 'おやつ' },
  { id: 'shopping',      Icon: ShoppingBag,       label: '買い物' },
  { id: 'fashion',       Icon: Shirt,             label: 'ファッション' },
  { id: 'entertainment', Icon: Gamepad2,          label: 'エンタメ' },
  { id: 'beauty',        Icon: Sparkles,          label: 'コスメ' },
  { id: 'other',         Icon: CircleDollarSign,  label: 'その他' },
];

function getEquivalent(amount: number): string {
  if (amount >= 10000) return 'ディナーコース1回分';
  if (amount >= 5000) return '映画3本分';
  if (amount >= 3000) return '映画1本分';
  if (amount >= 1500) return 'スタバ3杯分';
  if (amount >= 1000) return 'ランチ1食分';
  if (amount >= 600) return 'スタバ1杯分';
  if (amount >= 300) return 'コンビニスイーツ1個分';
  if (amount >= 100) return '自販機ジュース1本分';
  return 'ちょっとしたもの1個分';
}

export default function RecordScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { addSaving, updateStreak, addCoins } = useAppStore();

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState('drink');
  const [showVictory, setShowVictory] = useState(false);
  const [savedAmount, setSavedAmount] = useState(0);

  const victoryScale = useRef(new Animated.Value(0.3)).current;
  const victoryOpacity = useRef(new Animated.Value(0)).current;

  const coinPreview = amount && parseInt(amount, 10) > 0
    ? Math.max(1, Math.floor(parseInt(amount, 10) / 100))
    : null;

  const handleSave = () => {
    const val = parseInt(amount, 10);
    if (!val || val <= 0) {
      haptics.warning();
      return;
    }
    haptics.success();
    addSaving({ amount: val, category, note: note.trim() });
    updateStreak();
    addCoins(Math.max(1, Math.floor(val / 100)));
    setSavedAmount(val);
    setShowVictory(true);

    Animated.parallel([
      Animated.spring(victoryScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 80,
        friction: 7,
      }),
      Animated.timing(victoryOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => {
        Animated.timing(victoryOpacity, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }).start(() => router.back());
      }, 1400);
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>キャンセル</Text>
            </Pressable>
            <Text style={styles.title}>我慢をゲット！</Text>
            <Pressable onPress={handleSave} style={styles.saveBtn}>
              <Text style={styles.saveText}>ゲット！</Text>
            </Pressable>
          </View>

          {/* Amount input */}
          <View style={styles.amountSection}>
            <Text style={styles.amountPrefix}>¥</Text>
            <TextInput
              style={styles.amountInput}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor="#CCCCCC"
              value={amount}
              onChangeText={setAmount}
              autoFocus
            />
          </View>
          <View style={styles.amountDivider} />

          {/* Equivalent hint */}
          {coinPreview !== null && (
            <View style={styles.equivHint}>
              <Text style={styles.equivHintText}>
                {getEquivalent(parseInt(amount, 10))}をゲット！
              </Text>
            </View>
          )}

          {/* Quick presets */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>よくある我慢</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRow}>
              {[
                { label: 'コンビニ', amount: 300,  cat: 'convenience' },
                { label: 'カフェ',   amount: 600,  cat: 'drink' },
                { label: 'ランチ',   amount: 1000, cat: 'food' },
                { label: '外食',     amount: 1500, cat: 'food' },
              ].map((p) => (
                <Pressable
                  key={p.label}
                  style={({ pressed }) => [
                    styles.presetBtn,
                    pressed && styles.categoryBtnPressed,
                  ]}
                  onPress={() => {
                    haptics.tapLight();
                    setAmount(String(p.amount));
                    setCategory(p.cat);
                  }}
                >
                  <Text style={styles.presetLabel}>{p.label}</Text>
                  <Text style={styles.presetAmount}>+¥{p.amount}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>カテゴリ</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map(({ id, Icon, label }) => {
                const selected = category === id;
                return (
                  <Pressable
                    key={id}
                    style={({ pressed }) => [
                      styles.categoryBtn,
                      selected && styles.categoryBtnSelected,
                      pressed && styles.categoryBtnPressed,
                    ]}
                    onPress={() => {
                      haptics.tapLight();
                      setCategory(id);
                    }}
                  >
                    <Icon
                      size={20}
                      color={selected ? colors.electricMint : colors.stone}
                      strokeWidth={1.5}
                    />
                    <Text style={[styles.categoryLabel, selected && styles.categoryLabelSelected]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Note */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>メモ（任意）</Text>
            <TextInput
              style={styles.noteInput}
              placeholder="スタバの新作を我慢した！"
              placeholderTextColor={colors.stone}
              value={note}
              onChangeText={setNote}
              returnKeyType="done"
            />
          </View>
        </ScrollView>

        {/* Submit button */}
        <View style={styles.submitArea}>
          <Pressable
            style={({ pressed }) => [styles.submitBtn, pressed && styles.submitBtnPressed]}
            onPress={handleSave}
          >
            <Text style={styles.submitBtnText}>ゲットする！</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Victory overlay */}
      {showVictory && (
        <Animated.View style={[styles.victoryOverlay, { opacity: victoryOpacity }]}>
          <ConfettiOverlay />
          <Animated.View
            style={[styles.victoryCard, { transform: [{ scale: victoryScale }] }]}
          >
            <Image source={MOCHI_IMAGES.great} style={styles.victoryMochi} />
            <Text style={styles.victoryLabel}>ゲット！</Text>
            <Text style={styles.victoryAmount}>+{formatCurrency(savedAmount)}</Text>
            <Text style={styles.victoryEquiv}>
              {getEquivalent(savedAmount)}をゲットした！
            </Text>
          </Animated.View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: { padding: layout.screenPadding, paddingBottom: spacing['4xl'] },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing['2xl'],
  },
  cancelBtn: { padding: spacing.sm },
  cancelText: { fontSize: 15, color: colors.stone },
  title: { ...textStyles.sectionTitle, color: colors.textMain },
  saveBtn: { padding: spacing.sm },
  saveText: { fontSize: 15, fontWeight: '700', color: colors.electricMint },

  amountSection: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: spacing.sm,
  },
  amountPrefix: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textMain,
    marginRight: spacing.sm,
  },
  amountInput: {
    flex: 1,
    fontSize: 50,
    fontWeight: '800',
    color: colors.textMain,
    letterSpacing: -1,
    padding: 0,
  },
  amountDivider: {
    height: 1,
    backgroundColor: '#E5E5E2',
    marginHorizontal: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },

  presetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: layout.screenPadding,
  },
  presetBtn: {
    paddingHorizontal: spacing.xl,
    backgroundColor: '#FFFFFF',
    borderRadius: layout.radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  presetLabel: { fontSize: 11, fontWeight: '600', color: colors.stone },
  presetAmount: { fontSize: 13, fontWeight: '800', color: colors.electricMint },

  equivHint: {
    alignSelf: 'flex-start',
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xl,
    backgroundColor: `${colors.electricMint}18`,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: layout.radius.full,
  },
  equivHintText: { fontSize: 13, fontWeight: '600', color: colors.electricMint },

  section: { marginBottom: spacing['2xl'] },
  sectionLabel: { ...textStyles.label, color: colors.stone, marginBottom: spacing.md },

  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'flex-start',
  },
  categoryBtn: {
    width: CATEGORY_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 4,
    borderRadius: layout.radius.lg,
    backgroundColor: '#F3F3F0',
    gap: 8,
  },
  categoryBtnSelected: {
    backgroundColor: '#FFFFFF',
    shadowColor: colors.electricMint,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryBtnPressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
  categoryLabel: { fontSize: 13, fontWeight: '500', color: colors.stone, textAlign: 'center' },
  categoryLabelSelected: { color: colors.textMain, fontWeight: '700' },

  noteInput: {
    backgroundColor: '#F3F3F0',
    borderRadius: layout.radius.md,
    padding: spacing.lg,
    fontSize: 15,
    color: colors.textMain,
  },

  submitArea: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing['2xl'],
    paddingTop: spacing.lg,
    backgroundColor: colors.background,
    borderTopWidth: 0.5,
    borderTopColor: '#EAEAE8',
  },
  submitBtn: {
    height: 60,
    backgroundColor: colors.electricMint,
    borderRadius: layout.radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.electricMint,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 4,
  },
  submitBtnPressed: { opacity: 0.85, transform: [{ scale: 0.984 }] },
  submitBtnText: { fontSize: 17, fontWeight: '800', color: '#1C1C1E', letterSpacing: 0.3 },

  victoryOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  victoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingHorizontal: 40,
    paddingVertical: 36,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 20,
    minWidth: 240,
  },
  victoryMochi: { width: 100, height: 100, resizeMode: 'contain', marginBottom: 4 },
  victoryLabel: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1C1C1E',
    letterSpacing: 0.5,
  },
  victoryAmount: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.electricMint,
    letterSpacing: -1,
  },
  victoryEquiv: {
    fontSize: 14,
    color: '#888884',
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
  },
});
