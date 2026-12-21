import { ThemeProvider } from '@/theme';
import { DesignPreviewScreen } from '@/screens/DesignPreviewScreen';

export default function App() {
  return (
    <ThemeProvider>
      <DesignPreviewScreen />
    </ThemeProvider>
  );
}