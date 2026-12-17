import React, { useState } from 'react'
import { ScrollView, Text, TouchableOpacity, View, ViewStyle } from 'react-native'
import { ChevronDown, ChevronUp } from 'lucide-react-native'
import { useTheme } from '@hooks/useTheme'

export interface DropdownItem {
  label: string
  value: string | number
}

interface Props {
  items: DropdownItem[]
  value?: string | number | null
  onValueChange: (value: string | number) => void
  placeholder?: string
  disabled?: boolean
  style?: ViewStyle
}

const AppDropdown = ({
  items,
  value,
  onValueChange,
  placeholder = 'Selecciona',
  disabled = false,
  style,
}: Props): JSX.Element => {
  const { colors, fonts, mode } = useTheme()
  const [open, setOpen] = useState(false)
  const accent = mode === 'light' ? colors.Morado600 : colors.Morado100
  const current = items.find((item) => item.value === value)?.label

  return (
    <View style={style}>
      <TouchableOpacity
        disabled={disabled}
        onPress={() => setOpen((prev) => !prev)}
        activeOpacity={0.85}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 48,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: `${colors.Griss50}22`,
          backgroundColor: colors.background_parts.card,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            marginRight: 8,
            color: current != null ? colors.Griss50 : colors.gris300,
            fontFamily: fonts.Inter.Regular,
            fontSize: 15,
          }}
        >
          {current ?? placeholder}
        </Text>
        {open
          ? <ChevronUp size={18} color={colors.gris300} strokeWidth={2.25} />
          : <ChevronDown size={18} color={colors.gris300} strokeWidth={2.25} />}
      </TouchableOpacity>
      {open && (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={{
            maxHeight: 220,
            marginTop: 6,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: `${colors.Griss50}22`,
            backgroundColor: colors.background_parts.card,
          }}
        >
          {items.map((item) => {
            const selected = item.value === value
            return (
              <TouchableOpacity
                key={String(item.value)}
                onPress={() => {
                  onValueChange(item.value)
                  setOpen(false)
                }}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  backgroundColor: selected ? `${colors.Morado600}16` : 'transparent',
                }}
              >
                <Text
                  style={{
                    color: selected ? accent : colors.Griss50,
                    fontFamily: selected ? fonts.Inter.SemiBold : fonts.Inter.Regular,
                    fontSize: 15,
                  }}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      )}
    </View>
  )
}

export default AppDropdown
