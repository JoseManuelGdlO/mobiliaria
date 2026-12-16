/* eslint-disable  @typescript-eslint/strict-boolean-expressions */
import { View, FlatList, Text, Pressable } from 'react-native'
import React from 'react'
import ViewMoreItem from '@components/ViewMore/ViewMoreItem'
import CloseSessionButton from '@components/ViewMore/CloseSessionButton'
import { useViewMoreMenuOptions } from '@shared/profile/ViewMoreOptions'
import { useTheme } from '@hooks/useTheme'
import useReduxUser from '@hooks/useReduxUser'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons'

export interface Option {
  name: string
  icon?: JSX.Element
  navigate?: string
  customAction?: () => void
  params?: object
  modalRef?: any
}

const ViewMore = (): JSX.Element => {
  const { colors, fonts, mode, setTheme } = useTheme()
  const { user } = useReduxUser()
  const options: Option[] = useViewMoreMenuOptions()
  const renderItem = ({ item }: { item: Option }): JSX.Element => <ViewMoreItem {...item} />
  const keyExtractor = (item: Option, index: number): string => index.toString()
  const listHeader = (): JSX.Element => (
    <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
      <View
        style={{
          borderRadius: 16,
          paddingHorizontal: 14,
          paddingVertical: 14,
          borderWidth: 1,
          borderColor: `${colors.Morado100}33`,
          backgroundColor: colors.background_parts.card,
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: `${colors.Morado600}44`,
            marginRight: 12,
          }}
        >
          <MaterialCommunityIcons name="account-outline" size={24} color={colors.Morado100} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.Inter.SemiBold, fontSize: 16, color: colors.Griss50 }}>
            {user?.nombre_comp ?? 'Usuario'}
          </Text>
          <Text style={{ fontFamily: fonts.Inter.Regular, fontSize: 12, color: colors.gris300, marginTop: 2 }}>
            {user?.correo ?? 'Sin correo'}
          </Text>
        </View>
      </View>
      <Text style={{ fontFamily: fonts.Inter.Medium, fontSize: 13, color: colors.gris300, marginTop: 18, marginLeft: 2 }}>
        Apariencia
      </Text>
      <View
        style={{
          marginTop: 8,
          flexDirection: 'row',
          padding: 4,
          borderRadius: 14,
          backgroundColor: mode === 'light' ? '#E3E7F0' : '#12141C',
        }}
      >
        {([
          { id: 'dark' as const, label: 'Oscuro' },
          { id: 'light' as const, label: 'Claro' },
        ]).map((option) => {
          const selected = mode === option.id
          return (
            <Pressable
              key={option.id}
              onPress={() => setTheme(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 11,
                backgroundColor: selected ? colors.background_parts.card : 'transparent',
              }}
            >
              <Text
                style={{
                  textAlign: 'center',
                  color: selected ? colors.Griss50 : colors.gris300,
                  fontFamily: selected ? fonts.Inter.SemiBold : fonts.Inter.Medium,
                  fontSize: 14,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
      <Text style={{ fontFamily: fonts.Inter.Medium, fontSize: 13, color: colors.gris300, marginTop: 18, marginLeft: 2 }}>
        Herramientas
      </Text>
    </View>
  )

  return (
    <View style={{ flex: 1, backgroundColor: colors.DarkViolet300 }}>
      <FlatList
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 12, paddingBottom: 116 }}
        ListHeaderComponent={listHeader}
        data={options}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListFooterComponent={<CloseSessionButton />}
      />
    </View>
  )
}

export default ViewMore
