BLUEPRINT.md - チリつも
(Mochi Refined Edition)

1. プロダクト・ビジョンアプリ名: チリつも (Mochi)コンセプト: 「節約を、静かな快感に。」コアバリュー: 日々の小さな「買わない選択」を、美しく心地よい体験として積み上げる。ターゲット: 余白の美しさや「手触りの良さ」を重視する洗練されたユーザー。

2. デザイン戦略：Minimalist Tactile White「無印良品」のような「空（エンプティ）」の美しさをベースに、微細なインタラクションを追加。ベースカラー:Foundation: 暖かみのあるオフホワイト（Warm White / #F9F9F7）を基調。Text: 深いチャコールグレー（#2D2D2D）。純粋な黒を避け、紙のような質感を出す。質感 (Tactile):Soft Shadow: 非常に薄いシャドウによるニューモーフィズム表現。ボタンが浮かんでいるのではなく、表面がわずかに盛り上がっている感覚。キャラクター「Mochi」の表現:イラストベース: ユーザーが用意したイラスト（PNG/SVG）をコンポーネントとして扱う。動的変化: 達成率に応じて「画像アセットの切り替え」と「Animated APIによる発光エフェクト」を組み合わせる。

3. コア・機能：月間目標と「Mochi」の共鳴「記録」を「育成」に変換する独自のロジック。月間セービング・目標設定:月初に目標金額を設定。週ごとに「理想のペース」との乖離を計算。達成度に応じた進化 (Evolution):0-30%: ニュートラルな表情。ゆったりとした呼吸のような上下の揺れ（Reanimated withRepeat + withTiming による loop アニメーション）。50-80%: 穏やかな微笑。イラストを差し替え、周囲にわずかなパールの輝き（shadowColor / shadowRadius の interpolate 変化）を付与。90-100%: 喜びに満ちた表情。色が温かみのある琥珀色へ変化し、タップするとプルプルと嬉しそうに揺れる（Reanimated の withSpring + keyframe によるWiggle）。

4. 実装の指針 (Architecture)フレームワーク: Expo (React Native) + Expo Router (App Router 相当のファイルベースルーティング)。スタイリング: NativeWind v4（Tailwind CSS の RN 移植）を使用。Tailwind クラスは StyleSheet の代わりに className prop で記述。アニメーション: react-native-reanimated v3 を使用。framer-motion は使用しない。物理演算ベースの動きは withSpring / withDecay、シーケンスは withSequence / withTiming で表現。AE/Lottieは使用しない方針はそのまま維持。ジェスチャー: react-native-gesture-handler の GestureDetector + Gesture API でスワイプ・タップを処理。データ保存: AsyncStorage で完結させ、設定情報を保存する（Zustand の persist ミドルウェアでラップ）。

5. 成功の定義派手な演出がなくても、指先に吸い付くような「触り心地の良さ」があること。白い空間の中で、Mochiの表情が変わる瞬間に「あ、嬉しい」と感じる体験。
