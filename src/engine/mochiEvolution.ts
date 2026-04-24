import { ImageSourcePropType } from 'react-native';

export type MochiPacingState = 'great' | 'good' | 'neutral' | 'bad' | 'terrible';

export interface FormDisplay {
  image: ImageSourcePropType;
  name: string;
  description: string;
  message: string;
  color: string;
  state: MochiPacingState;
}

export const MOCHI_IMAGES: Record<MochiPacingState, ImageSourcePropType> = {
  great:    require('../../assets/images/mochi-great.png'),
  good:     require('../../assets/images/mochi-good.png'),
  neutral:  require('../../assets/images/mochi-neutral.png'),
  bad:      require('../../assets/images/mochi-bad.png'),
  terrible: require('../../assets/images/mochi-terrible.png'),
};

export function getCurrentWeekOfMonth(): number {
  const date = new Date();
  return Math.ceil(date.getDate() / 7);
}

export function getMochiState(
  thisMonthSavings: number,
  monthlyTarget: number
): FormDisplay {
  if (monthlyTarget <= 0) {
    return {
      image: MOCHI_IMAGES.neutral,
      name: 'ふわふわもち',
      description: '目標を設定するともちが動き出すよ！',
      message: '目標、決めてね〜',
      color: '#A8D8B0',
      state: 'neutral',
    };
  }

  const progress = thisMonthSavings / monthlyTarget;
  const currentWeek = Math.min(getCurrentWeekOfMonth(), 4);
  const expectedProgress = currentWeek * 0.25;
  const pacingRatio = expectedProgress > 0 ? progress / expectedProgress : 1;

  if (progress >= 1.0) {
    return {
      image: MOCHI_IMAGES.great,
      name: 'きらきらもち',
      description: '目標たっせい！もちが輝いてる✨',
      message: '今月も最高だよ！',
      color: '#FFD84D',
      state: 'great',
    };
  }

  if (pacingRatio >= 1.0) {
    return {
      image: MOCHI_IMAGES.good,
      name: 'ほかほかもち',
      description: 'いい調子！この感じで続けよう',
      message: 'いい感じ、続けてね！',
      color: '#00C875',
      state: 'good',
    };
  }

  if (pacingRatio >= 0.6) {
    return {
      image: MOCHI_IMAGES.neutral,
      name: 'ふわふわもち',
      description: 'のんびりペースかな。ちょっとずつがんばろ',
      message: 'のんびりいこっか〜',
      color: '#F59E0B',
      state: 'neutral',
    };
  }

  if (pacingRatio >= 0.25) {
    return {
      image: MOCHI_IMAGES.bad,
      name: 'しゅんしゅんもち',
      description: 'もちがしょんぼり…一緒にがんばろう！',
      message: '一緒にがんばろう...',
      color: '#EF4444',
      state: 'bad',
    };
  }

  return {
    image: MOCHI_IMAGES.terrible,
    name: 'どんよりもち',
    description: 'もちが元気なさそう…少しずつ取り戻そう',
    message: 'ずっと待ってるよ...',
    color: '#7C3AED',
    state: 'terrible',
  };
}
