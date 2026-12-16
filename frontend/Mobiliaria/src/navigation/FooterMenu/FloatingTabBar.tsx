import React, { useEffect, useState } from 'react'
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Ionicons from 'react-native-vector-icons/Ionicons'
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg'
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { useTheme } from '@hooks/useTheme'
import { useLayoutMetrics } from '@theme/layout'

type IonName = React.ComponentProps<typeof Ionicons>['name']

interface TabIconPair {
  outline: IonName
  filled: IonName
}

const TAB_ICONS: Record<string, TabIconPair> = {
  HomeStack: { outline: 'home-outline', filled: 'home' },
  CatalogoPaquetesStack: { outline: 'gift-outline', filled: 'gift' },
  DeliveryMapStack: { outline: 'car-outline', filled: 'car' },
  TrabajadoresStak: { outline: 'people-outline', filled: 'people' },
  ViewMoreStack: { outline: 'settings-outline', filled: 'settings' },
}

const DEFAULT_ICON: TabIconPair = { outline: 'ellipse-outline', filled: 'ellipse' }

const SvgLinearGradient = LinearGradient as React.ComponentType<any>

export const FLOATING_TAB_BAR_HEIGHT = 76
export const FLOATING_TAB_BAR_CLEARANCE = 116

interface TabPillItemProps {
  routeName: string
  label: string
  focused: boolean
  circleSize: number
  fontFamily: string
  isTablet: boolean
  inactiveIcon: string
  labelColor: string
  onPress: () => void
  onLongPress: () => void
}

const TabPillItem = ({
  routeName,
  label,
  focused,
  circleSize,
  fontFamily,
  isTablet,
  inactiveIcon,
  labelColor,
  onPress,
  onLongPress,
}: TabPillItemProps): JSX.Element => {
  const icons = TAB_ICONS[routeName] ?? DEFAULT_ICON
  const scale = useSharedValue(focused ? 1 : 0.92)
  const pressed = useSharedValue(1)

  useEffect(() => {
    scale.value = withSpring(focused ? 1 : 0.92, {
      damping: 16,
      stiffness: 220,
      mass: 0.7,
    })
  }, [focused, scale])

  const animatedCircleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * pressed.value }],
  }))

  const animatedInactiveStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value }],
  }))

  const gradientId = `tab-grad-${routeName}`
  const radius = circleSize / 2

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        pressed.value = withSpring(0.92, { damping: 18, stiffness: 320 })
      }}
      onPressOut={() => {
        pressed.value = withSpring(1, { damping: 16, stiffness: 260 })
      }}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
      style={[
        styles.tabItem,
        focused ? styles.tabItemActive : styles.tabItemInactive,
      ]}
    >
      {focused ? (
        <View style={styles.activeContent}>
          <Animated.View
            style={[
              styles.activeCircleWrap,
              {
                width: circleSize,
                height: circleSize,
                borderRadius: radius,
              },
              animatedCircleStyle,
            ]}
          >
            <Svg
              width={circleSize}
              height={circleSize}
              viewBox={`0 0 ${circleSize} ${circleSize}`}
              style={StyleSheet.absoluteFill}
            >
              <Defs>
                <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#7C3AED" />
                  <Stop offset="50%" stopColor="#C026D3" />
                  <Stop offset="100%" stopColor="#EC4899" />
                </SvgLinearGradient>
              </Defs>
              <Circle cx={radius} cy={radius} r={radius} fill={`url(#${gradientId})`} />
              <Circle
                cx={radius}
                cy={radius}
                r={radius - 0.75}
                fill="none"
                stroke="rgba(255, 255, 255, 0.28)"
                strokeWidth={1}
              />
            </Svg>
            <Ionicons name={icons.filled} size={isTablet ? 23 : 21} color="#FFFFFF" />
          </Animated.View>
          <Animated.View entering={FadeIn.duration(160)}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              style={[
                styles.activeLabel,
                {
                  fontFamily,
                  fontSize: isTablet ? 11 : 10,
                  color: labelColor,
                },
              ]}
            >
              {label}
            </Text>
          </Animated.View>
        </View>
      ) : (
        <Animated.View style={[styles.inactiveIconWrap, animatedInactiveStyle]}>
          <Ionicons
            name={icons.outline}
            size={isTablet ? 24 : 23}
            color={inactiveIcon}
          />
        </Animated.View>
      )}
    </Pressable>
  )
}

const FloatingTabBar = ({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps): JSX.Element | null => {
  const { fonts, colors, mode } = useTheme()
  const { isTablet } = useLayoutMetrics()
  const insets = useSafeAreaInsets()
  const [keyboardVisible, setKeyboardVisible] = useState(false)

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true))
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false))
    return () => {
      showSub.remove()
      hideSub.remove()
    }
  }, [])

  if (keyboardVisible) {
    return null
  }

  const pillHeight = isTablet ? 80 : FLOATING_TAB_BAR_HEIGHT
  const circleSize = isTablet ? 50 : 46
  const bottomOffset = Math.max(insets.bottom, 12) + 4

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outerContainer,
        {
          bottom: bottomOffset,
          paddingHorizontal: isTablet ? 24 : 14,
        },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            height: pillHeight,
            borderRadius: pillHeight / 2,
            maxWidth: isTablet ? 540 : 440,
            backgroundColor: colors.dock.background,
            borderColor: colors.dock.border,
            shadowOpacity: mode === 'light' ? 0.16 : 0.48,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]
          const focused = state.index === index
          const rawLabel =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
                ? options.title
                : route.name
          const label = typeof rawLabel === 'string' ? rawLabel : route.name

          const onPress = (): void => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            })

            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name)
            }
          }

          const onLongPress = (): void => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            })
          }

          return (
            <TabPillItem
              key={route.key}
              routeName={route.name}
              label={label}
              focused={focused}
              circleSize={circleSize}
              fontFamily={fonts.Inter.SemiBold}
              isTablet={isTablet}
              inactiveIcon={colors.dock.inactiveIcon}
              labelColor={colors.dock.label}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  pill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.48,
        shadowRadius: 22,
      },
      android: {
        elevation: 18,
      },
    }),
  },
  tabItem: {
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItemActive: {
    flex: 1.38,
  },
  tabItemInactive: {
    flex: 1,
  },
  activeContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  activeCircleWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#D946EF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.42,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  activeLabel: {
    marginTop: 2,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  inactiveIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default FloatingTabBar
