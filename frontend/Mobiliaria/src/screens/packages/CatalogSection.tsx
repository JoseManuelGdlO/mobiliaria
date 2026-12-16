import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useTheme } from '@hooks/useTheme'
import Packages from './index'
import Inventary from '@screens/inventary'

type Section = 'packages' | 'inventory'

const TABS: { id: Section; label: string }[] = [
  { id: 'packages', label: 'Paquetes' },
  { id: 'inventory', label: 'Inventario' },
]

const CatalogSection = (): JSX.Element => {
  const { colors, fonts, mode } = useTheme()
  const [section, setSection] = useState<Section>('packages')
  const page = colors.DarkViolet300
  const strip = mode === 'light' ? '#E3E7F0' : '#12141C'

  return (
    <View style={[styles.root, { backgroundColor: page }]}>
      <View style={[styles.strip, { backgroundColor: strip }]}>
        {TABS.map((tab) => {
          const active = section === tab.id
          return (
            <Pressable
              key={tab.id}
              onPress={() => setSection(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.tab,
                active
                  ? { backgroundColor: page }
                  : { backgroundColor: 'transparent' },
              ]}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: active ? fonts.Inter.SemiBold : fonts.Inter.Medium,
                  fontSize: 14,
                  color: active ? colors.Griss50 : colors.gris300,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
      <View style={styles.pane}>
        <View style={[styles.paneFill, section !== 'packages' && styles.hidden]}>
          <Packages />
        </View>
        <View style={[styles.paneFill, section !== 'inventory' && styles.hidden]}>
          <Inventary />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  strip: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingTop: 10,
    gap: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  pane: {
    flex: 1,
  },
  paneFill: {
    flex: 1,
  },
  hidden: {
    display: 'none',
  },
})

export default CatalogSection
