import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import React, { useMemo } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../../hooks/useTheme'
import { NavigationScreens } from '../../interfaces/navigation'
import ViewMore from '@screens/ViewMore'
import MenuScreens from '@navigation/MenuScreens'
import Workers from '@screens/workers'
import Home from '@screens/home'
import CatalogSection from '@screens/packages/CatalogSection'
import DeliveryMap from '@screens/delivery-map'
import useReduxUser from '@hooks/useReduxUser'
import { canAccess } from '@utils/permissions'
import FloatingTabBar from './FloatingTabBar'

const Tab = createBottomTabNavigator()
const Stack = createStackNavigator<NavigationScreens>()

const withTabSafeTop = <P extends object>(
  Component: React.ComponentType<P>,
  useHeaderBg = false,
): React.FC<P> => {
  const Wrapped: React.FC<P> = (props) => {
    const insets = useSafeAreaInsets()
    const { colors } = useTheme()
    const backgroundColor = useHeaderBg
      ? colors.background_parts.header
      : colors.DarkViolet300

    return (
      <View style={{ flex: 1, paddingTop: insets.top, backgroundColor }}>
        <Component {...props} />
      </View>
    )
  }
  return Wrapped
}

const HomeScreen = withTabSafeTop(Home, true)
const CatalogScreen = withTabSafeTop(CatalogSection)
const DeliveryMapScreen = withTabSafeTop(DeliveryMap)
const WorkersScreen = withTabSafeTop(Workers)
const ViewMoreScreen = withTabSafeTop(ViewMore)

const HomeStak = (): JSX.Element => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        options={{ title: 'Inicio', headerShown: false }}
        name='Home'
        component={HomeScreen}
      />
    </Stack.Navigator>
  )
}

const PackageStak = (): JSX.Element => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        options={{ title: 'Paquetes', headerShown: false }}
        name='Package'
        component={CatalogScreen}
      />
    </Stack.Navigator>
  )
}

const DeliveryStak = (): JSX.Element => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        options={{ title: 'Repartidores', headerShown: false }}
        name='Delivery'
        component={DeliveryMapScreen}
      />
    </Stack.Navigator>
  )
}

const WorkerStack = (): JSX.Element => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        options={{ title: 'Administrador de trabajadores', headerShown: false }}
        name='Workers'
        component={WorkersScreen}
      />
    </Stack.Navigator>
  )
}

const ViewMoreStack = (): JSX.Element => {
  const { user } = useReduxUser()
  const visibleMenuScreens = useMemo(
    () =>
      MenuScreens.filter((screen) => {
        if (screen.name === 'Estadisticas') return canAccess(user?.rol_usuario, 'statistics')
        if (screen.name === 'GastosFinanzas') return canAccess(user?.rol_usuario, 'finance')
        return true
      }),
    [user?.rol_usuario],
  )

  return (
    <Stack.Navigator>
      <Stack.Screen
        options={{ title: 'Ajustes', headerShown: false }}
        name='ViewMore'
        component={ViewMoreScreen}
      />
      {visibleMenuScreens.map((s, index) => (
        <React.Fragment key={`sharedScreed-${index}`}>
          <Stack.Screen options={{ header: s.header }} name={s.name} component={s.component} />
          {s.childrens?.map((c, indexC) => (
            <Stack.Screen
              key={`sharedScreed-${index}-${indexC}`}
              options={{ header: c.header }}
              name={c.name}
              component={c.component}
            />
          ))}
        </React.Fragment>
      ))}
    </Stack.Navigator>
  )
}

export const FooterMenu = (): JSX.Element => {
  const { user } = useReduxUser()
  const canSeeWorkers = canAccess(user?.rol_usuario, 'workers')

  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tab.Screen
        options={{ title: 'Inicio' }}
        name='HomeStack'
        component={HomeStak}
      />
      <Tab.Screen
        options={{ title: 'Paquetes' }}
        name='CatalogoPaquetesStack'
        component={PackageStak}
      />
      <Tab.Screen
        options={{ title: 'Repartidores' }}
        name='DeliveryMapStack'
        component={DeliveryStak}
      />
      {canSeeWorkers && (
        <Tab.Screen
          options={{ title: 'Trabajadores' }}
          name='TrabajadoresStak'
          component={WorkerStack}
        />
      )}
      <Tab.Screen
        options={{ title: 'Ajustes' }}
        name='ViewMoreStack'
        component={ViewMoreStack}
      />
    </Tab.Navigator>
  )
}
