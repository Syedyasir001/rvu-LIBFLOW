import { Dimensions, PixelRatio, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BASE_WIDTH = 375;

export const scale = (size: number) => {
  const ratio = SCREEN_WIDTH / BASE_WIDTH;
  return Math.round(size * Math.min(ratio, 1.5));
};

export const fontScale = (size: number) => {
  const ratio = SCREEN_WIDTH / BASE_WIDTH;
  const scaled = size * Math.min(ratio, 1.5);
  return PixelRatio.getFontScale() * scaled;
};

export const screenWidth = SCREEN_WIDTH;
export const screenHeight = SCREEN_HEIGHT;

export const isSmallDevice = SCREEN_WIDTH < 375;
export const isLargeDevice = SCREEN_WIDTH >= 428;

export const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 };

export const platformSelect = <T, D>({
  ios,
  android,
  default: def,
}: {
  ios?: T;
  android?: T;
  default: D;
}): T | D => {
  if (Platform.OS === 'ios' && ios !== undefined) return ios;
  if (Platform.OS === 'android' && android !== undefined) return android;
  return def;
};
