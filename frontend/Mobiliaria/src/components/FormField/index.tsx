import React from 'react'
import { Text, TextInput, TextInputProps, View } from 'react-native'
import { useTheme } from '@hooks/useTheme'

type FieldProps = Pick<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'keyboardType' | 'autoCapitalize'> & {
  label: string
}

const FormField = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize,
}: FieldProps): JSX.Element => {
  const { colors, fonts } = useTheme()

  return (
    <View className="min-w-0 flex-1 pt-4">
      <Text
        className="text-[13px]"
        style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium }}
      >
        {label}
      </Text>
      <TextInput
        className="mt-2 w-full rounded-xl border px-3.5 py-3 text-[15px]"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.gris400}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={{
          marginTop: 8,
          width: '100%',
          borderRadius: 12,
          borderWidth: 1,
          paddingHorizontal: 14,
          paddingVertical: 12,
          fontSize: 15,
          borderColor: `${colors.Morado100}44`,
          backgroundColor: `${colors.Griss50}0C`,
          color: colors.Griss50,
          fontFamily: fonts.Inter.Regular,
        }}
      />
    </View>
  )
}

export default FormField
