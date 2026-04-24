import {
  Utensils, Coffee, Store, Cookie, ShoppingBag,
  Shirt, Gamepad2, Sparkles, CircleDollarSign,
} from 'lucide-react-native';

export const CATEGORY_LABEL: Record<string, string> = {
  food:          '外食',
  drink:         'カフェ',
  convenience:   'コンビニ',
  snack:         'おやつ',
  shopping:      '買い物',
  fashion:       'ファッション',
  entertainment: 'エンタメ',
  beauty:        'コスメ',
  other:         'その他',
};

export const CATEGORY_ICON: Record<string, React.ElementType> = {
  food:          Utensils,
  drink:         Coffee,
  convenience:   Store,
  snack:         Cookie,
  shopping:      ShoppingBag,
  fashion:       Shirt,
  entertainment: Gamepad2,
  beauty:        Sparkles,
  other:         CircleDollarSign,
};
