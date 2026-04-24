/**
 * Neon Mochi - ランキング/コミュニティ画面
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, layout, textStyles } from '@/theme';
import { GlassCard } from '@/components/ui/GlassCard';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency } from '@/utils/helpers';

// Mock データ（MVP段階）
const MOCK_RANKING = [
  { rank: 1, name: 'セーブの達人', savings: 89500, streak: 45, emoji: '🧘' },
  { rank: 2, name: '節約サムライ', savings: 72300, streak: 38, emoji: '⚔️' },
  { rank: 3, name: 'コインマスター', savings: 65100, streak: 32, emoji: '💎' },
  { rank: 4, name: 'もちもち王', savings: 58000, streak: 28, emoji: '🍡' },
  { rank: 5, name: '福の使者', savings: 45200, streak: 21, emoji: '🏺' },
];

export default function RankingScreen() {
  const { totalSavings, currentStreak, savingsHistory } = useAppStore();

  const RANK_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* === Header === */}
        <View>
          <Text style={styles.screenTitle}>ランキング</Text>
          <Text style={styles.subtitle}>みんなの節約バトル</Text>
        </View>

        {/* === My Stats === */}
        <GlassCard variant="mint" style={styles.myStatsCard}>
          <Text style={styles.myStatsLabel}>あなたの順位</Text>
          <View style={styles.myRankRow}>
            <Text style={styles.myRank}>#6</Text>
            <View style={styles.myStatsRight}>
              <Text style={styles.myStatValue}>
                {formatCurrency(totalSavings)}
              </Text>
              <Text style={styles.myStatSub}>
                {currentStreak}日連続 · {savingsHistory.length}回記録
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* === Leaderboard === */}
        <Text style={styles.sectionTitle}>トップ節約家</Text>
        {MOCK_RANKING.map((user, index) => (
          <GlassCard
            key={user.rank}
            variant={index < 3 ? 'elevated' : 'default'}
            style={styles.rankCard}
          >
            <View style={styles.rankRow}>
              <View
                style={[
                  styles.rankBadge,
                  {
                    backgroundColor: (RANK_COLORS[index] || colors.stone) + '20',
                    borderColor: (RANK_COLORS[index] || colors.stone) + '40',
                  },
                ]}
              >
                <Text style={styles.rankNumber}>{user.rank}</Text>
              </View>
              <Text style={styles.rankEmoji}>{user.emoji}</Text>
              <View style={styles.rankInfo}>
                <Text style={styles.rankName}>{user.name}</Text>
                <Text style={styles.rankStats}>
                  {user.streak}日連続
                </Text>
              </View>
              <Text style={styles.rankSavings}>
                {formatCurrency(user.savings)}
              </Text>
            </View>
          </GlassCard>
        ))}

        {/* === Weekly Challenge === */}
        <GlassCard variant="dark" style={styles.challengeCard}>
          <Text style={styles.challengeTitle}>今週のチャレンジ</Text>
          <Text style={styles.challengeDesc}>
            食費を{formatCurrency(5000)}以内に抑えよう！
          </Text>
          <View style={styles.challengeProgress}>
            <View style={styles.challengeBar}>
              <View style={[styles.challengeFill, { width: '35%' }]} />
            </View>
            <Text style={styles.challengePercent}>35%</Text>
          </View>
        </GlassCard>

        <View style={{ height: layout.tabBarHeight + 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollContent: { padding: layout.screenPadding },

  screenTitle: {
    ...textStyles.screenTitle,
    color: colors.textMain,
    marginBottom: 4,
  },
  subtitle: {
    ...textStyles.body,
    color: colors.stone,
    marginBottom: spacing['2xl'],
  },
  sectionTitle: {
    ...textStyles.sectionTitle,
    color: colors.textMain,
    marginBottom: spacing.md,
  },

  // My Stats
  myStatsCard: { marginBottom: spacing['2xl'] },
  myStatsLabel: {
    ...textStyles.label,
    color: colors.electricMint,
    marginBottom: spacing.sm,
  },
  myRankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  myRank: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.textMain,
  },
  myStatsRight: {
    flex: 1,
  },
  myStatValue: {
    ...textStyles.amountSmall,
    color: colors.textMain,
  },
  myStatSub: {
    ...textStyles.caption,
    color: colors.stone,
    marginTop: 4,
  },

  // Rank card
  rankCard: {
    marginBottom: spacing.sm,
    padding: spacing.lg,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textMain,
  },
  rankEmoji: { fontSize: 28 },
  rankInfo: { flex: 1 },
  rankName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textMain,
  },
  rankStats: {
    ...textStyles.caption,
    color: colors.stone,
    marginTop: 2,
  },
  rankSavings: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.electricMint,
  },

  // Challenge
  challengeCard: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },

  challengeTitle: {
    ...textStyles.sectionTitle,
    color: colors.textMain,
    marginBottom: 4,
  },
  challengeDesc: {
    ...textStyles.body,
    color: colors.stone,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  challengeProgress: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  challengeBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    overflow: 'hidden',
  },
  challengeFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.electricMint,
  },
  challengePercent: {
    ...textStyles.caption,
    color: colors.electricMint,
    fontWeight: '700',
  },
});
