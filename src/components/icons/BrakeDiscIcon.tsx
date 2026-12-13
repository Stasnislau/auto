import Svg, { Circle } from 'react-native-svg'
import { STROKE_WIDTH, type IconProps } from './types'

export function BrakeDiscIcon({ size, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={12} cy={6.2} r={1} fill={color} />
      <Circle cx={17.8} cy={12} r={1} fill={color} />
      <Circle cx={12} cy={17.8} r={1} fill={color} />
      <Circle cx={6.2} cy={12} r={1} fill={color} />
    </Svg>
  )
}
