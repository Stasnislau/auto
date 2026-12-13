import Svg, { Path, Rect } from 'react-native-svg'
import { STROKE_WIDTH, type IconProps } from './types'

export function FuelFilterIcon({ size, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={2.5} width={6} height={3} rx={0.5} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={6.5} y={5.5} width={11} height={15} rx={2} stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M12 9.5C12 9.5 9.5 12.5 9.5 14.5A2.5 2.5 0 0 0 14.5 14.5C14.5 12.5 12 9.5 12 9.5Z" fill={color} />
    </Svg>
  )
}
