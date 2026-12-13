import Svg, { Path, Rect } from 'react-native-svg'
import { STROKE_WIDTH, type IconProps } from './types'

export function SparkPlugIcon({ size, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={10.5} y={2} width={3} height={3} rx={0.5} fill={color} />
      <Rect x={9} y={5} width={6} height={6} rx={1} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={8} y={11} width={8} height={4} rx={1} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 15V18.5L15 20.5" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}
