import { MaterialCommunityIcons } from '@expo/vector-icons'
import type { ComponentProps, JSX } from 'react'
import { BrakeDiscIcon } from './icons/BrakeDiscIcon'
import { CabinFilterIcon } from './icons/CabinFilterIcon'
import { FuelFilterIcon } from './icons/FuelFilterIcon'
import { ShockAbsorberIcon } from './icons/ShockAbsorberIcon'
import { SparkPlugIcon } from './icons/SparkPlugIcon'
import { TimingBeltIcon } from './icons/TimingBeltIcon'
import type { IconProps } from './icons/types'

type GlyphName = ComponentProps<typeof MaterialCommunityIcons>['name']

const GLYPHS: Record<string, GlyphName> = {
  tyres: 'tire',
  'brake-pads-front': 'car-brake-worn-linings',
  'brake-fluid': 'car-brake-fluid-level',
  'engine-oil-service': 'oil',
  'battery-12v': 'car-battery',
  'air-filter': 'air-filter',
  wipers: 'wiper',
}

const CUSTOM: Record<string, (props: IconProps) => JSX.Element> = {
  'brake-discs-front': BrakeDiscIcon,
  'shock-front': ShockAbsorberIcon,
  'spark-plugs': SparkPlugIcon,
  'timing-belt-kit': TimingBeltIcon,
  'fuel-filter': FuelFilterIcon,
  'cabin-filter': CabinFilterIcon,
}

const FALLBACK_GLYPH: GlyphName = 'car-cog'

type Props = IconProps & { partKey: string }

export function PartIcon({ partKey, size, color }: Props) {
  const Custom = CUSTOM[partKey]
  if (Custom) return <Custom size={size} color={color} />
  return <MaterialCommunityIcons name={GLYPHS[partKey] ?? FALLBACK_GLYPH} size={size} color={color} />
}
