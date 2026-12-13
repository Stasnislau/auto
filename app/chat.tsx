import { useRouter } from 'expo-router';
import { ChatScreen } from '@/features/chat/ChatScreen';

export default function Chat() {
  const router = useRouter();
  return <ChatScreen onBack={router.back} />;
}
