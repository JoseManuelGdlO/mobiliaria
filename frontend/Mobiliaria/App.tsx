/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect } from 'react';
import { bootstrapRemoteConfig } from './src/utils/remote-config';
import type { ReactElement } from 'react';
export { type RootState } from './src/redux/reducers'
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StatusBarStyle,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ConnectedApp from './src/components/ConnectedApp';
import { useTheme } from './src/hooks/useTheme';
import { Provider } from 'react-redux';
import rootReducer, { persistor } from './src/redux/reducers'
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PersistGate } from 'redux-persist/lib/integration/react';
// @ts-expect-error
import GlobalFont from 'react-native-global-font'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';


const MyStatusBar = ({ backgroundColor, barStyle, ...props }: { backgroundColor: string, barStyle: StatusBarStyle }): ReactElement => (
  <View style={{ height: StatusBar.currentHeight, backgroundColor }}>
    <SafeAreaView>
      <StatusBar translucent backgroundColor={backgroundColor} {...props} barStyle={barStyle} />
    </SafeAreaView>
  </View>
)

const ThemedStatusBar = (): ReactElement => {
  const { mode, colors } = useTheme()
  return (
    <MyStatusBar
      backgroundColor={colors.background_parts.header}
      barStyle={mode === 'light' ? 'dark-content' : 'light-content'}
    />
  )
}

const App = (): JSX.Element => {
  GlobalFont.applyGlobal('Inter')

  useEffect(() => {
    MaterialCommunityIcons.loadFont();
    Ionicons.loadFont();
    bootstrapRemoteConfig().catch(() => {});
  }, []);

  return (
    <>
      <GestureHandlerRootView style={{ flex: 1 }}>

        <Provider store={rootReducer}>
          <PersistGate loading={null} persistor={persistor}>
            <ThemedStatusBar />
            <SafeAreaProvider>
              <ConnectedApp />
            </SafeAreaProvider>
          </PersistGate>
        </Provider>
      </GestureHandlerRootView>
    </>
  );
}

export default App;
