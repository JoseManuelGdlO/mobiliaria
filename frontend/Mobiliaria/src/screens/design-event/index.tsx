import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ChevronDown, ChevronUp, Sofa } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@hooks/useTheme';
import AppCard from '@components/AppCard';
import * as designService from '@services/design';
import { designAnalyticsEvents, trackDesignEvent } from '@utils/design-analytics';

const EVENT_TYPES = [
  { label: 'Social', value: 'social' },
  { label: 'Boda', value: 'boda' },
  { label: 'Corporativo', value: 'corporativo' },
];

const STYLES = [
  { label: 'Boho', value: 'boho' },
  { label: 'Minimal', value: 'minimal' },
  { label: 'Corporativo elegante', value: 'corporativo' },
  { label: 'Clásico', value: 'clasico' },
];

const SPACES = [
  { label: 'Cualquiera', value: '' },
  { label: 'Interior', value: 'indoor' },
  { label: 'Exterior', value: 'outdoor' },
  { label: 'Ambos', value: 'both' },
];

const DesignEvent = (): JSX.Element => {
  const { colors, fonts, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const accent = mode === 'light' ? colors.Morado600 : colors.Morado100;
  const [loading, setLoading] = useState(false);
  const [openMenu, setOpenMenu] = useState<'event' | 'style' | null>(null);
  const [refineOpen, setRefineOpen] = useState(false);
  const [eventType, setEventType] = useState('social');
  const [style, setStyle] = useState('boho');
  const [guestCount, setGuestCount] = useState('80');
  const [budget, setBudget] = useState('0');
  const [eventId, setEventId] = useState('0');
  const [filterStyle, setFilterStyle] = useState('');
  const [filterColor, setFilterColor] = useState('');
  const [filterMaterial, setFilterMaterial] = useState('');
  const [filterSpaceUsage, setFilterSpaceUsage] = useState('');
  const [maxWeightKg, setMaxWeightKg] = useState('');
  const [recommendation, setRecommendation] = useState<any>(null);
  const [quote, setQuote] = useState<any>(null);

  React.useEffect(() => {
    trackDesignEvent(designAnalyticsEvents.flowOpened);
    return () => {
      trackDesignEvent(designAnalyticsEvents.flowAbandoned);
    };
  }, []);

  const getErrorLogData = (error: any) => ({
    message: error?.message,
    code: error?.code,
    status: error?.response?.status,
    data: error?.response?.data,
  });

  const buildRecommendation = async (): Promise<void> => {
    setLoading(true);
    try {
      trackDesignEvent(designAnalyticsEvents.recommendationRequested, { eventType, style });
      const payload = {
        eventType,
        style,
        guestCount: Number(guestCount),
        budget: Number(budget),
        filters: {
          style: filterStyle,
          color: filterColor,
          material: filterMaterial,
          spaceUsage: filterSpaceUsage,
          maxWeightKg: Number(maxWeightKg || 0),
        },
      };
      console.log('[DesignEvent] buildRecommendation:start', payload);
      const data = await designService.getMoodboardRecommendation(payload);
      console.log('[DesignEvent] buildRecommendation:moodboard:ok', {
        style: data?.style?.label,
        recommendedItems: data?.recommendedItems?.length ?? 0,
      });
      setRecommendation(data);
      const live = await designService.getLiveQuote({
        items: data.recommendedItems,
        packages: [],
        logisticsFee: 0,
        discountPct: 0,
        applyDiscountToFreight: false,
        applyIva: false,
      });
      console.log('[DesignEvent] buildRecommendation:liveQuote:ok', {
        subtotal: live?.breakdown?.subtotal,
        total: live?.breakdown?.total,
      });
      setQuote(live.breakdown);
      trackDesignEvent(designAnalyticsEvents.recommendationSucceeded, {
        style,
        itemCount: data.recommendedItems?.length ?? 0,
      });
      trackDesignEvent(designAnalyticsEvents.liveQuoteGenerated, { total: live.breakdown?.total ?? 0 });
      Toast.show({ type: 'success', text1: 'Listo', text2: 'Moodboard y cotización generados' });
    } catch (error) {
      console.error('[DesignEvent] buildRecommendation:error', getErrorLogData(error));
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo generar la propuesta' });
    } finally {
      setLoading(false);
    }
  };

  const saveDraft = async (): Promise<void> => {
    if (recommendation == null) {
      Toast.show({ type: 'info', text1: 'Primero genera una propuesta' });
      return;
    }
    setLoading(true);
    try {
      console.log('[DesignEvent] saveDraft:start', {
        eventId: Number(eventId) || 0,
        hasRecommendation: recommendation != null,
        hasQuote: quote != null,
      });
      await designService.saveDesignDraft(Number(eventId) || 0, {
        form: { eventType, style, guestCount: Number(guestCount), budget: Number(budget) },
        recommendation,
        quote,
      });
      console.log('[DesignEvent] saveDraft:ok');
      trackDesignEvent(designAnalyticsEvents.draftSaved, { eventId: Number(eventId) || 0 });
      Toast.show({ type: 'success', text1: 'Guardado', text2: 'Borrador de diseño actualizado' });
    } catch (error) {
      console.error('[DesignEvent] saveDraft:error', getErrorLogData(error));
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo guardar el borrador' });
    } finally {
      setLoading(false);
    }
  };

  const fieldBox = {
    borderWidth: 1,
    borderColor: `${colors.Griss50}22`,
    backgroundColor: colors.background_parts.feedCard,
    borderRadius: 12,
    paddingHorizontal: 12,
  };
  const fieldStyle = {
    ...fieldBox,
    color: colors.Griss50,
    fontFamily: fonts.Inter.Regular,
    fontSize: 16,
    paddingVertical: 12,
  };

  const menu = (
    id: 'event' | 'style',
    value: string,
    items: { label: string, value: string }[],
    onSelect: (next: string) => void,
  ): JSX.Element => {
    const open = openMenu === id
    const current = items.find((item) => item.value === value)?.label ?? 'Selecciona'
    return (
      <View>
        <TouchableOpacity
          onPress={() => setOpenMenu(open ? null : id)}
          style={[fieldBox, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }]}
        >
          <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.Regular, fontSize: 16 }}>{current}</Text>
          {open
            ? <ChevronUp size={18} color={colors.gris300} strokeWidth={2.25} />
            : <ChevronDown size={18} color={colors.gris300} strokeWidth={2.25} />}
        </TouchableOpacity>
        {open && (
          <View style={{ marginTop: 6, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: `${colors.Griss50}22`, backgroundColor: colors.background_parts.feedCard }}>
            {items.map((item) => {
              const selected = item.value === value
              return (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => { onSelect(item.value); setOpenMenu(null); }}
                  style={{ paddingHorizontal: 14, paddingVertical: 13, backgroundColor: selected ? `${colors.Morado600}16` : 'transparent' }}
                >
                  <Text style={{ color: selected ? accent : colors.Griss50, fontFamily: selected ? fonts.Inter.SemiBold : fonts.Inter.Regular, fontSize: 16 }}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        )}
      </View>
    )
  }

  const choice = (label: string, selected: boolean, onPress: () => void): JSX.Element => (
    <TouchableOpacity
      key={label}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: selected ? colors.Morado600 : colors.background_parts.feedCard,
        borderWidth: 1,
        borderColor: selected ? colors.Morado600 : `${colors.Griss50}22`,
      }}
    >
      <Text style={{ color: selected ? '#FFFFFF' : colors.Griss50, fontFamily: selected ? fonts.Inter.SemiBold : fonts.Inter.Medium, fontSize: 14 }}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.DarkViolet300 }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
      >
        <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 22 }}>
          Diseña tu evento
        </Text>
        <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 14, lineHeight: 20, marginTop: 6, maxWidth: 340 }}>
          Tipo, estilo y tamaño bastan para armar la propuesta. El resto puede esperar.
        </Text>

        <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 13, marginTop: 22, marginBottom: 6 }}>
          Qué se celebra
        </Text>
        {menu('event', eventType, EVENT_TYPES, setEventType)}

        <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 13, marginTop: 16, marginBottom: 6 }}>
          Cómo se ve
        </Text>
        {menu('style', style, STYLES, setStyle)}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 22 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 13, marginBottom: 6 }}>Invitados</Text>
            <TextInput
              value={guestCount}
              onChangeText={setGuestCount}
              keyboardType="number-pad"
              style={fieldStyle}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 13, marginBottom: 6 }}>Presupuesto</Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              keyboardType="number-pad"
              style={fieldStyle}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setRefineOpen((open) => !open)}
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, paddingVertical: 4 }}
        >
          <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 15 }}>
            Afinar mobiliario
          </Text>
          {refineOpen
            ? <ChevronUp size={18} color={colors.gris300} strokeWidth={2.25} />
            : <ChevronDown size={18} color={colors.gris300} strokeWidth={2.25} />}
        </TouchableOpacity>
        {!refineOpen && (
          <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 2 }}>
            Color, material, espacio y peso. Opcional.
          </Text>
        )}

        {refineOpen && (
          <View style={{ marginTop: 12, gap: 12 }}>
            <TextInput
              value={filterColor}
              onChangeText={setFilterColor}
              placeholder="Color"
              placeholderTextColor={colors.gris300}
              style={fieldStyle}
            />
            <TextInput
              value={filterMaterial}
              onChangeText={setFilterMaterial}
              placeholder="Material"
              placeholderTextColor={colors.gris300}
              style={fieldStyle}
            />
            <TextInput
              value={filterStyle}
              onChangeText={setFilterStyle}
              placeholder="Estilo del mueble, si es distinto"
              placeholderTextColor={colors.gris300}
              style={fieldStyle}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {SPACES.map((item) => choice(item.label, filterSpaceUsage === item.value, () => setFilterSpaceUsage(item.value)))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TextInput
                value={maxWeightKg}
                onChangeText={setMaxWeightKg}
                keyboardType="number-pad"
                placeholder="Peso máx. kg"
                placeholderTextColor={colors.gris300}
                style={[fieldStyle, { flex: 1 }]}
              />
              <TextInput
                value={eventId}
                onChangeText={setEventId}
                keyboardType="number-pad"
                placeholder="Id evento"
                placeholderTextColor={colors.gris300}
                style={[fieldStyle, { flex: 1 }]}
              />
            </View>
          </View>
        )}

        <TouchableOpacity
          disabled={loading}
          onPress={() => { buildRecommendation().catch(console.error); }}
          style={{ marginTop: 24, borderRadius: 14, backgroundColor: colors.Morado600, paddingVertical: 14, alignItems: 'center', opacity: loading ? 0.6 : 1 }}
        >
          <Text style={{ color: '#FFFFFF', fontFamily: fonts.Inter.SemiBold, fontSize: 16 }}>
            {loading ? 'Generando…' : 'Generar propuesta'}
          </Text>
        </TouchableOpacity>

        {quote != null && (
          <AppCard style={{ marginTop: 22 }}>
            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 13 }}>
              Total estimado
            </Text>
            <Text style={{ color: accent, fontFamily: fonts.Inter.SemiBold, fontSize: 32, marginTop: 2 }}>
              ${Number(quote.total).toFixed(2)}
            </Text>
            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 6 }}>
              Subtotal ${Number(quote.subtotal).toFixed(2)}
            </Text>
            <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Regular, fontSize: 13, marginTop: 2 }}>
              IVA ${Number(quote.ivaAmount).toFixed(2)}
            </Text>
          </AppCard>
        )}

        {recommendation != null && (
          <AppCard style={{ marginTop: 12 }}>
            <Text style={{ color: colors.Griss50, fontFamily: fonts.Inter.SemiBold, fontSize: 16 }}>
              {recommendation.style?.label ?? 'Mobiliario'}
            </Text>
            {recommendation.recommendedItems?.slice(0, 5).map((item: any) => (
              <View key={`rec-${item.id_mob}`} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                <Sofa size={18} color={accent} strokeWidth={2} />
                <Text style={{ marginLeft: 8, color: colors.Griss50, fontFamily: fonts.Inter.Regular, fontSize: 15, flex: 1 }}>
                  {item.nombre_mob}
                </Text>
                <Text style={{ color: colors.gris300, fontFamily: fonts.Inter.Medium, fontSize: 14 }}>
                  ×{item.cantidad}
                </Text>
              </View>
            ))}
            <TouchableOpacity
              disabled={loading}
              onPress={() => { saveDraft().catch(console.error); }}
              style={{ marginTop: 16, borderRadius: 12, borderWidth: 1, borderColor: `${accent}88`, paddingVertical: 12, alignItems: 'center' }}
            >
              <Text style={{ color: accent, fontFamily: fonts.Inter.SemiBold }}>Guardar borrador</Text>
            </TouchableOpacity>
          </AppCard>
        )}
      </ScrollView>
      <Toast />
    </View>
  );
};

export default DesignEvent;
