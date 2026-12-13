import Svg, { Circle, Path } from 'react-native-svg'
import { STROKE_WIDTH, type IconProps } from './types'

export function TimingBeltIcon({ size, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 5H16A7 7 0 0 1 16 19H8A7 7 0 0 1 8 5Z" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1.6 2.2" />
      <Circle cx={8} cy={12} r={2.2} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={16} cy={12} r={2.2} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}
