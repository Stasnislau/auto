import Svg, { Path, Rect } from 'react-native-svg'
import { STROKE_WIDTH, type IconProps } from './types'

export function CabinFilterIcon({ size, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={3} y={6.5} width={18} height={11} rx={2} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M6 14.5L9 9.5L12 14.5L15 9.5L18 14.5" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}
