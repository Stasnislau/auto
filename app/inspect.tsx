import { useRouter } from 'expo-router';
import { InspectScreen } from '@/features/inspect/InspectScreen';

export default function Inspect() {
  const router = useRouter();
  return <InspectScreen onBack={router.back} />;
}
