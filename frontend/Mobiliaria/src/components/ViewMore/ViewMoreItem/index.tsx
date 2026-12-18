import { View, Text, ViewStyle, TextStyle } from 'react-native'
import React, { memo } from 'react'
import _styles from './styles'
import { TouchableRipple } from 'react-native-paper'
import { useTheme } from '@hooks/useTheme'
import { useNavigation } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { NavigationScreens } from '@interfaces/navigation'
import { ChevronRight } from 'lucide-react-native'

export interface Option {
  name: string
  icon?: JSX.Element
  navigate?: string
  customAction?: () => void
  params?: object
  modalRef?: any
}

interface props {
  modalRef?: any
  containerStyle?: ViewStyle
  textStyle?: TextStyle
  hideBottomLine?: boolean
  hideRightArrow?: boolean
  name?: any
  icon?: any
  navigate?: any
  customAction?: any
  params?: any
}

const ViewMoreItem = ({
  name,
  icon,
  navigate,
  customAction,
  params,
  modalRef,
  containerStyle = {},
  textStyle = {},
  hideBottomLine = false,
  hideRightArrow = false
}: props): JSX.Element => {
  const navigation = useNavigation<StackNavigationProp<NavigationScreens>>()
  const { colors } = useTheme()
  const styles = _styles()
  const goScreen = (): void => {
    if (navigate !== undefined && navigate.length > 0) {
      if (modalRef !== undefined) {
        modalRef.current.close()
      }
      navigation.navigate(navigate, params ?? {})
      return
    }
    if (customAction !== undefined) {
      customAction()
    }
  }
  return (
    <>
      <TouchableRipple
        onPress={goScreen}
        rippleColor={`${colors.Morado600}44`}
        borderless
      >
        <View style={styles.mainContainer}>
          <View style={[styles.container, containerStyle]}>
            {
              icon !== undefined
                ? icon
                : <View style={{ height: 24, width: 24 }} />
            }
            <Text style={[styles.title, textStyle]}>{name}</Text>
          </View>
          {
            !hideRightArrow && <ChevronRight size={18} color={colors.gris300} strokeWidth={2} />
          }
        </View>
      </TouchableRipple>
      {
        !hideBottomLine && <View style={styles.line} />
      }
    </>
  )
}

export default memo(ViewMoreItem)
