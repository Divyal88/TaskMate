import 'react-native-gesture-handler';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar, Dimensions, PixelRatio } from 'react-native';
import { useEffect } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { theme } from './src/theme';

function App() {
  const paperSettings = {
    // Disable all icons from React Native Paper components
    icon: () => null,
  };
  // Log display metrics once on startup (helps diagnose release vs debug layout differences)
  useEffect(() => {
    try {
      const window = Dimensions.get('window');
      const screen = Dimensions.get('screen');
      const pixelRatio = PixelRatio.get();
      const fontScale = PixelRatio.getFontScale();
      console.log('DISPLAY_METRICS', { window, screen, pixelRatio, fontScale });
    } catch (err) {
      console.warn('Failed to read display metrics', err);
    }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={theme} settings={paperSettings}>
          <StatusBar barStyle="dark-content" />
          <AuthProvider>
            <AppNavigator />
          </AuthProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
