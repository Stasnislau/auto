import { useEffect } from 'react';
import { Stack } from 'expo-router';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { PartsDrawerProvider } from '@/features/parts-drawer/PartsDrawerProvider';
import { Loader } from '@/components/Loader';
import { HapticIndicator } from '@/components/HapticIndicator';
import { CarDrawerProvider } from '@/features/car-drawer/CarDrawerProvider';
import { PartSheetProvider } from '@/features/part-sheet/PartSheetProvider';
import { GarageProvider } from '@/state/GarageProvider';
import { colors } from '@/theme/colors';
import { draw } from '@/theme/motion';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ duration: 300, fade: true });

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  const reduced = useReducedMotion();

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return <Loader wordmark />;

  return (
    <Animated.View style={{ flex: 1, backgroundColor: colors.background }} entering={reduced ? undefined : FadeIn.duration(draw.handoffMs)}>
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <GarageProvider>
          <PartSheetProvider>
            <CarDrawerProvider>
              <PartsDrawerProvider>
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
              </PartsDrawerProvider>
            </CarDrawerProvider>
          </PartSheetProvider>
        </GarageProvider>
        <HapticIndicator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
    </Animated.View>
  );
}
