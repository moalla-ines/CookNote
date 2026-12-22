import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme';
import { PreviewTabs } from '@/screens/preview/PreviewTabs';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <PreviewTabs />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
