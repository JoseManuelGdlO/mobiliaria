import { NavigationScreens } from "@interfaces/navigation";
import { StackNavigationProp, StackScreenProps } from "@react-navigation/stack";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AppModal from "@components/AppModal";
import * as eventService from "../../services/events";
import { Linking } from "react-native";
import { useTheme } from "@hooks/useTheme";
import {
  IEventDetail,
  IInventaryRent,
  IPayment,
} from "@interfaces/event-details";
import Toast from "react-native-toast-message";
import * as paymentService from "../../services/payments";
import ConfirmDialog, { ConfirmDialogTone } from "@components/ConfirmDialog";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ModalActions, { ModalButton } from "@components/ModalActions";
import {
  Archive,
  Banknote,
  BanknoteX,
  Box,
  Check,
  CircleCheck,
  CirclePlus,
  FileText,
  Plus,
  History,
  MapPinned,
  PackageCheck,
  PackageOpen,
  Pencil,
  Trash2,
  Truck,
  UserPen,
  Warehouse,
  X,
} from "lucide-react-native";
import SelectStreetMap from "@components/select-street-map";
import HistoryEvent from "@components/history";
import AppCard from "@components/AppCard";

/** Texto/icono sobre Morado, rojo, etc.; el token `colors.white` en modo oscuro del tema es #000. */
const LABEL_ON_SOLID = "#FFFFFF";

const formatMoney = (value: unknown) => `$${Number(value ?? 0).toFixed(2)}`;

const MONTHS_SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const formatEventWhen = (fecha?: string, hora?: string) => {
  const day = String(fecha ?? "").split("T")[0];
  const [year, month, date] = day.split("-");
  const monthLabel = MONTHS_SHORT[Number(month) - 1];
  const time = String(hora ?? "").slice(0, 5);
  if (!year || !monthLabel || !date) {
    return [day, time].filter(Boolean).join(" · ");
  }
  return `${Number(date)} ${monthLabel} ${year} · ${time}`;
};

const cleanAddress = (value?: string) =>
  String(value ?? "").replace(/^la dirección es\s+/i, "");

const EventDetail = ({
  route,
}: StackScreenProps<NavigationScreens, "EventDetail">): JSX.Element => {
  const navigation = useNavigation<StackNavigationProp<NavigationScreens>>();
  const id = route.params.id;
  const [event, setEvent] = useState<IEventDetail>({} as IEventDetail);
  const [itemRemove, setItemRemove] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [abono, setAbono] = useState<string>("");
  const [flete, setFlete] = useState<string>("");
  const [editingDiscount, setEditingDiscount] = useState<boolean>(false);
  const [discountText, setDiscountText] = useState<string>("");
  const [obs, setObs] = useState<string>("");
  const [openAlert, setOpenAlert] = useState<number>(0);
  const [openEdit, setOpenEdit] = useState<boolean>(false);
  const [titular, SetTitular] = useState<string>("");
  const [telefono, SetTelefono] = useState<string>("");
  const [direccion, SetDireccion] = useState<string>("");
  const [openMap, setOpenMap] = useState<boolean>(false);
  const [seeHistory, setSeeHistory] = useState<boolean>(false);
  const [latLon, setLatLon] = useState<any>({});
  const [url, SetURL] = useState<string>("");
  const [detailTab, setDetailTab] = useState<"evento" | "pagos" | "material">(
    "evento",
  );

  const { fonts, colors, layout, mode } = useTheme();
  const accent = mode === "light" ? colors.Morado600 : colors.Morado100;
  const page = colors.DarkViolet300;
  const tabStrip = mode === "light" ? "#E3E7F0" : "#12141C";
  const insets = useSafeAreaInsets();

  const getDetails = async () => {
    try {
      const response = (await eventService.getEventDetail(id)) as IEventDetail;

      SetTitular(response?.event?.nombre_titular_evento);
      SetTelefono(response?.event?.telefono_titular_evento);
      SetDireccion(response?.event?.direccion_evento);
      SetURL(response?.event?.url);

      setFlete(response?.event?.flete.toString());

      setObs(response?.event?.observaciones);

      setEvent(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const saveDiscount = async () => {
    const value = Number(String(discountText).replace(",", "."));
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      Toast.show({
        type: "error",
        text1: "Descuento inválido",
        text2: "Escribe un porcentaje entre 0 y 100",
        visibilityTime: 1500,
        autoHide: true,
      });
      return;
    }
    setLoading(true);
    try {
      await paymentService.updateDiscount(value, event?.event?.id_evento);
      Toast.show({
        type: "success",
        text1: "Hecho",
        text2: "Se actualizó el descuento",
        visibilityTime: 1000,
        autoHide: true,
      });
      setEditingDiscount(false);
      getDetails();
    } catch (error) {
      console.log(error);
      setLoading(false);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo actualizar el descuento",
        visibilityTime: 1500,
        autoHide: true,
      });
    }
  };

  const submitDirection = async () => {
    try {
      const body = {
        url: latLon.url,
        lat: latLon.lat,
        lng: latLon.lng,
      };
      eventService.addDirection(event?.event?.id_evento, body);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    setLoading(true);
    getDetails();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      setLoading(true);
      getDetails();
    });

    return unsubscribe;
  }, [navigation]);

  const keyExtractor = (item: IInventaryRent, index: number): string =>
    item.id_mob.toString() + index;

  const renderItem = ({
    item,
    index,
  }: {
    item: IInventaryRent;
    index: number;
  }): JSX.Element => {
    return (
      <View style={styles.itemRow}>
        <View
          style={{
            flex: 1,
            paddingRight: 8,
            flexDirection: "row",
            alignItems: "flex-start",
          }}
        >
          <Box
            size={20}
            color={accent}
            strokeWidth={2}
            style={{ marginRight: 10, marginTop: 1 }}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: colors.Griss50,
                fontFamily: fonts.Inter.SemiBold,
                fontSize: 15,
              }}
            >
              {item.nombre_mob ? item.nombre_mob : item.nombre}
              {item.package === 1 && (
                <Text
                  style={{
                    color: colors.gris400,
                    fontFamily: fonts.Inter.Medium,
                    fontSize: 12,
                  }}
                >
                  {" "}
                  · paquete
                </Text>
              )}
            </Text>
            <Text
              style={{
                fontFamily: fonts.Inter.Regular,
                fontSize: 13,
                color: colors.gris300,
                marginTop: 4,
              }}
            >
              {item.ocupados} rentado{item.ocupados !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => {
            setItemRemove(item.id_mob);
            setOpenAlert(3);
          }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <Trash2 size={18} color={colors.red} strokeWidth={2} />
        </TouchableOpacity>
      </View>
    );
  };

  const changeStatus = async () => {
    if (event?.event?.entregado === 0) {
      event.event.entregado = 1;
      setEvent(event);
    } else if (event?.event?.recolectado === 0) {
      event.event.recolectado = 1;
      setEvent(event);
    } else {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "El evento ya esta entregado y recolectado",
        visibilityTime: 1000,
        autoHide: true,
      });
      return;
    }

    try {
      await eventService.changeStatus(
        event?.event?.id_evento,
        event?.event?.entregado,
        event?.event?.recolectado,
      );
      Toast.show({
        type: "success",
        text1: "Hecho",
        text2: "se ha agregado la observacion",
        visibilityTime: 1000,
        autoHide: true,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const addItems = () => {
    navigation.navigate("Available", {
      date: event?.event?.fecha_envio_evento.split("T")[0],
      id: event?.event?.id_evento,
    });
  };

  const removeEvent = async () => {
    const eventId = event?.event?.id_evento ?? id;
    if (!eventId) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo identificar el evento",
        visibilityTime: 2000,
        autoHide: true,
      });
      return;
    }

    try {
      setLoading(true);
      await eventService.removeEvent(eventId);
      Toast.show({
        type: "success",
        text1: "Hecho",
        text2: "Se ha eliminado el evento",
        visibilityTime: 1000,
        autoHide: true,
      });
      navigation.navigate("Home", { refresh: false });
    } catch (error) {
      console.log(error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "No se pudo eliminar el evento",
        visibilityTime: 2000,
        autoHide: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async () => {
    try {
      setLoading(true);
      await eventService.removeItem(event?.event?.id_evento, itemRemove);
      Toast.show({
        type: "success",
        text1: "Hecho",
        text2: "Se ha eliminado",
        visibilityTime: 2000,
        autoHide: true,
      });
      getDetails();
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  const confirmDialog = useMemo(() => {
    if (openAlert === 1) {
      const pendingDelivery = event?.event?.entregado === 0;
      return {
        headline: pendingDelivery
          ? "Confirmar entrega"
          : "Confirmar recolección",
        title: pendingDelivery
          ? "¿Marcar este evento como entregado? Luego podrás registrar la recolección."
          : "¿Marcar este evento como recolectado?",
        confirmLabel: pendingDelivery ? "Sí, entregar" : "Sí, recolectar",
        cancelLabel: "Ahora no",
        tone: "default" as ConfirmDialogTone,
      };
    }
    if (openAlert === 2) {
      return {
        headline: "Eliminar evento",
        title:
          "Se eliminará el evento y la información asociada en la app. Esta acción no se puede deshacer.",
        confirmLabel: "Sí, eliminar",
        cancelLabel: "Conservar evento",
        tone: "danger" as ConfirmDialogTone,
      };
    }
    if (openAlert === 3) {
      return {
        headline: "Quitar material",
        title:
          "Este artículo dejará de aparecer en el evento. ¿Deseas continuar?",
        confirmLabel: "Sí, quitar",
        cancelLabel: "Conservar",
        tone: "danger" as ConfirmDialogTone,
      };
    }
    return {
      headline: "Confirmar",
      title: "¿Deseas continuar?",
      confirmLabel: "Sí, continuar",
      cancelLabel: "No, volver",
      tone: "default" as ConfirmDialogTone,
    };
  }, [openAlert, event?.event?.entregado]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.DarkViolet300 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          paddingHorizontal: 10,
          paddingTop: 10,
          gap: 6,
          backgroundColor: tabStrip,
        }}
      >
        {[
          { key: "evento" as const, label: "Evento" },
          { key: "pagos" as const, label: "Pagos" },
          { key: "material" as const, label: "Material" },
        ].map(({ key, label }) => {
          const active = detailTab === key;
          return (
            <TouchableOpacity
              key={key}
              onPress={() => setDetailTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              activeOpacity={0.85}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 11,
                paddingHorizontal: 12,
                borderTopLeftRadius: 14,
                borderTopRightRadius: 14,
                backgroundColor: active ? page : "transparent",
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: active
                    ? fonts.Inter.SemiBold
                    : fonts.Inter.Medium,
                  fontSize: 14,
                  color: active ? colors.Griss50 : colors.gris300,
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <ScrollView
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: 12,
          paddingBottom: insets.bottom + 28,
        }}
      >
        {detailTab === "evento" && (
          <View
            style={{
              paddingHorizontal: layout.contentHorizontalPadding,
              paddingTop: 0,
            }}
          >
            <AppCard>
              <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text
                    style={{
                      fontFamily: fonts.Inter.SemiBold,
                      fontSize: 22,
                      color: colors.Griss50,
                      lineHeight: 28,
                    }}
                    numberOfLines={3}
                  >
                    {event?.event?.nombre_titular_evento}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      flexWrap: "wrap",
                      marginTop: 4,
                    }}
                  >
                    {Boolean(event?.event?.nombre_evento) && (
                      <Text
                        style={{
                          fontFamily: fonts.Inter.Regular,
                          fontSize: 13,
                          color: colors.gris300,
                        }}
                      >
                        {event?.event?.nombre_evento}
                      </Text>
                    )}
                    {Boolean(event?.event?.telefono_titular_evento) && (
                      <TouchableOpacity
                        onPress={() =>
                          Linking.openURL(
                            `tel:${event?.event?.telefono_titular_evento}`,
                          )
                        }
                      >
                        <Text
                          style={{
                            fontFamily: fonts.Inter.Regular,
                            fontSize: 13,
                            color: colors.gris300,
                          }}
                        >
                          {event?.event?.nombre_evento ? " · " : ""}
                          {event?.event?.telefono_titular_evento}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  {Boolean(event?.event?.repartidor_nombre) && (
                    <Text
                      style={{
                        fontFamily: fonts.Inter.Regular,
                        fontSize: 13,
                        color: colors.gris300,
                        marginTop: 4,
                      }}
                    >
                      Repartidor: {event?.event?.repartidor_nombre}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => setOpenEdit(true)}
                  accessibilityLabel="Editar evento"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${colors.Morado600}14`,
                    marginRight: 8,
                  }}
                >
                  <Pencil size={16} color={accent} strokeWidth={2.25} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setOpenAlert(2)}
                  accessibilityLabel="Eliminar evento"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${colors.red}14`,
                  }}
                >
                  <Trash2 size={18} color={colors.red} strokeWidth={2.25} />
                </TouchableOpacity>
              </View>
              <View
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: `${colors.Griss50}18`,
                }}
              >
                <Text
                  style={{
                    color: colors.Griss50,
                    fontFamily: fonts.Inter.Medium,
                    fontSize: 15,
                    lineHeight: 22,
                  }}
                >
                  {cleanAddress(event?.event?.direccion_evento)}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 8,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.Inter.Regular,
                      fontSize: 13,
                      color: colors.gris300,
                      flex: 1,
                      paddingRight: 8,
                    }}
                  >
                    {formatEventWhen(
                      event?.event?.fecha_envio_evento,
                      event?.event?.hora_envio_evento,
                    )}
                  </Text>
                  {event?.event?.url ? (
                    <TouchableOpacity
                      onPress={() => Linking.openURL(event?.event?.url ?? "")}
                    >
                      <Text
                        style={{
                          color: accent,
                          fontFamily: fonts.Inter.Medium,
                          fontSize: 13,
                        }}
                      >
                        Ver en mapa
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
              <View
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: `${colors.Griss50}18`,
                }}
              >
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      borderRadius: 999,
                      paddingVertical: 8,
                      paddingLeft: 10,
                      paddingRight: 14,
                      backgroundColor:
                        event?.event?.entregado === 0
                          ? mode === "light"
                            ? "#2A2E36"
                            : "#232830"
                          : colors.Morado600,
                    }}
                  >
                    {event?.event?.entregado === 0 ? (
                      <Truck
                        size={16}
                        color={LABEL_ON_SOLID}
                        strokeWidth={2.25}
                      />
                    ) : (
                      <CircleCheck
                        size={16}
                        color={LABEL_ON_SOLID}
                        strokeWidth={2.25}
                      />
                    )}
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        fontSize: 13,
                        color: LABEL_ON_SOLID,
                        marginLeft: 8,
                      }}
                    >
                      {event?.event?.entregado === 0
                        ? "No entregado"
                        : "Entregado"}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      borderRadius: 999,
                      paddingVertical: 8,
                      paddingLeft: 10,
                      paddingRight: 14,
                      backgroundColor:
                        event?.event?.recolectado === 0
                          ? mode === "light"
                            ? "#2A2E36"
                            : "#232830"
                          : colors.Morado600,
                    }}
                  >
                    {event?.event?.recolectado === 0 ? (
                      <PackageOpen
                        size={16}
                        color={LABEL_ON_SOLID}
                        strokeWidth={2.25}
                      />
                    ) : (
                      <PackageCheck
                        size={16}
                        color={LABEL_ON_SOLID}
                        strokeWidth={2.25}
                      />
                    )}
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        fontSize: 13,
                        color: LABEL_ON_SOLID,
                        marginLeft: 8,
                      }}
                    >
                      {event?.event?.recolectado === 0
                        ? "No recolectado"
                        : "Recolectado"}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => setOpenAlert(1)}
                  style={{
                    backgroundColor: colors.Morado600,
                    borderRadius: 12,
                    paddingVertical: 12,
                    marginTop: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {event?.event?.entregado === 0 ? (
                    <Truck
                      size={18}
                      color={LABEL_ON_SOLID}
                      strokeWidth={2.25}
                    />
                  ) : (
                    <Archive
                      size={18}
                      color={LABEL_ON_SOLID}
                      strokeWidth={2.25}
                    />
                  )}
                  <Text
                    style={{
                      fontFamily: fonts.Inter.SemiBold,
                      fontSize: 15,
                      color: LABEL_ON_SOLID,
                      marginLeft: 8,
                    }}
                  >
                    {event?.event?.entregado === 0 ? "Entregar" : "Recolectar"}
                  </Text>
                </TouchableOpacity>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  width: "100%",
                  marginTop: 8,
                  flexWrap: "wrap",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 4,
                  }}
                >
                  {seeHistory ? (
                    <History size={18} color={accent} strokeWidth={2} />
                  ) : (
                    <FileText size={18} color={accent} strokeWidth={2} />
                  )}
                  <Text
                    style={{
                      fontFamily: fonts.Inter.SemiBold,
                      fontSize: 15,
                      color: colors.Griss50,
                      marginLeft: 8,
                    }}
                  >
                    {seeHistory ? "Historial" : "Observaciones"}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  {!seeHistory && (
                    <TouchableOpacity
                      onPress={async () => {
                        if (obs === event.event.observaciones) {
                          Toast.show({
                            type: "error",
                            text1: "Error",
                            text2: "No hay cambios en las observaciones",
                            visibilityTime: 1000,
                            autoHide: true,
                          });
                          return;
                        }
                        setLoading(true);
                        try {
                          await eventService.addObservation(
                            obs,
                            event?.event?.id_evento,
                          );
                          Toast.show({
                            type: "success",
                            text1: "Hecho",
                            text2: "se ha agregado la observacion",
                            visibilityTime: 1000,
                            autoHide: true,
                          });
                          getDetails();
                        } catch (error) {
                          console.log(error);
                          setLoading(false);
                        }
                      }}
                      accessibilityLabel="Agregar observación"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        backgroundColor: colors.Morado600,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Plus
                        size={20}
                        color={LABEL_ON_SOLID}
                        strokeWidth={2.4}
                      />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => setSeeHistory(!seeHistory)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginLeft: 12,
                    }}
                  >
                    <History size={16} color={accent} strokeWidth={2.25} />
                    <Text
                      style={{
                        fontFamily: fonts.Inter.Medium,
                        fontSize: 14,
                        color: accent,
                        marginLeft: 6,
                      }}
                    >
                      {seeHistory ? "Observaciones" : "Historial"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              {!seeHistory ? (
                <View
                  style={{
                    backgroundColor: `${colors.Griss50}10`,
                    width: "100%",
                    minHeight: 40,
                    borderRadius: 12,
                    marginTop: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderWidth: 1,
                    borderColor: `${colors.Griss50}18`,
                  }}
                >
                  <TextInput
                    placeholder="Agrega observaciones aquí"
                    placeholderTextColor={colors.gris400}
                    onChangeText={setObs}
                    value={obs}
                    style={{
                      fontFamily: fonts.Inter.Regular,
                      fontSize: 13,
                      color: colors.Griss50,
                      paddingVertical: 4,
                    }}
                  />
                </View>
              ) : (
                <View style={{ marginTop: 8 }}>
                  <HistoryEvent historial={event.historial} />
                </View>
              )}
            </AppCard>
          </View>
        )}
        {detailTab === "pagos" && (
          <View
            style={{
              paddingHorizontal: layout.contentHorizontalPadding,
              paddingTop: 0,
            }}
          >
            {event?.payments && event.payments.length > 0 ? (
              <AppCard>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 12,
                  }}
                >
                  <Banknote size={26} color={accent} strokeWidth={2} />
                  <Text
                    style={{
                      fontFamily: fonts.Inter.SemiBold,
                      fontSize: 22,
                      color: colors.Griss50,
                      marginLeft: 10,
                    }}
                  >
                    Seguimiento al pago
                  </Text>
                </View>
                <View style={{ width: "100%" }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: fonts.Inter.Medium,
                        fontSize: 13,
                        color: colors.gris300,
                      }}
                    >
                      IVA {event?.event?.iva === 1 ? "incluido" : "no incluido"}
                    </Text>
                    <View
                      style={{
                        marginTop: 12,
                        marginBottom: 2,
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 12,
                        backgroundColor: `${accent}12`,
                        flexDirection: "row",
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          flex: 1,
                          fontFamily: fonts.Inter.Medium,
                          fontSize: 13,
                          color: colors.gris300,
                        }}
                      >
                        Descuento
                      </Text>
                      {editingDiscount ? (
                        <>
                          <TextInput
                            value={discountText}
                            onChangeText={setDiscountText}
                            keyboardType="decimal-pad"
                            placeholder="0"
                            placeholderTextColor={colors.gris300}
                            autoFocus
                            selectTextOnFocus
                            style={{
                              minWidth: 52,
                              paddingVertical: 2,
                              paddingHorizontal: 4,
                              fontFamily: fonts.Inter.SemiBold,
                              fontSize: 22,
                              color: colors.Griss50,
                              textAlign: "right",
                              borderBottomWidth: 1,
                              borderBottomColor: `${accent}55`,
                            }}
                          />
                          <Text
                            style={{
                              fontFamily: fonts.Inter.SemiBold,
                              fontSize: 18,
                              color: colors.Griss50,
                              marginLeft: 2,
                              marginRight: 8,
                            }}
                          >
                            %
                          </Text>
                          <TouchableOpacity
                            onPress={() => setEditingDiscount(false)}
                            accessibilityLabel="Cancelar edición de descuento"
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 12,
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: `${colors.Griss50}10`,
                              marginRight: 6,
                            }}
                          >
                            <X size={18} color={colors.Griss50} strokeWidth={2.25} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={saveDiscount}
                            accessibilityLabel="Guardar descuento"
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 12,
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: colors.Morado600,
                            }}
                          >
                            <Check size={18} color={LABEL_ON_SOLID} strokeWidth={2.5} />
                          </TouchableOpacity>
                        </>
                      ) : (
                        <>
                          <Text
                            style={{
                              fontFamily: fonts.Inter.SemiBold,
                              fontSize: 22,
                              color: colors.Griss50,
                              marginRight: 10,
                            }}
                          >
                            {event?.event?.descuento ?? 0}%
                          </Text>
                          <TouchableOpacity
                            onPress={() => {
                              setDiscountText(String(event?.event?.descuento ?? 0));
                              setEditingDiscount(true);
                            }}
                            accessibilityLabel="Editar descuento"
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: 12,
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: colors.Morado600,
                            }}
                          >
                            <Pencil size={16} color={LABEL_ON_SOLID} strokeWidth={2.25} />
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                    <View
                      style={{
                        marginTop: 14,
                        paddingTop: 4,
                      }}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "baseline",
                          paddingVertical: 8,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.Inter.Regular,
                            fontSize: 14,
                            color: colors.gris300,
                          }}
                        >
                          Costo del evento
                        </Text>
                        <Text
                          style={{
                            fontFamily: fonts.Inter.SemiBold,
                            fontSize: 16,
                            color: colors.Griss50,
                          }}
                        >
                          {formatMoney(
                            event?.payments[event?.payments.length - 1]
                              ?.costo_total,
                          )}
                        </Text>
                      </View>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "baseline",
                          paddingVertical: 8,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.Inter.Regular,
                            fontSize: 14,
                            color: colors.gris300,
                          }}
                        >
                          Anticipo
                        </Text>
                        <Text
                          style={{
                            fontFamily: fonts.Inter.SemiBold,
                            fontSize: 16,
                            color: colors.Griss50,
                          }}
                        >
                          {formatMoney(
                            event?.payments[event?.payments.length - 1]
                              ?.anticipo,
                          )}
                        </Text>
                      </View>
                      <View
                        style={{
                          marginTop: 4,
                          paddingTop: 12,
                          borderTopWidth: StyleSheet.hairlineWidth,
                          borderTopColor: `${colors.Griss50}22`,
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "flex-end",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.Inter.Medium,
                            fontSize: 14,
                            color: colors.Griss50,
                            paddingBottom: 4,
                          }}
                        >
                          Saldo al corte
                        </Text>
                        <Text
                          style={{
                            fontFamily: fonts.Inter.SemiBold,
                            fontSize: 28,
                            lineHeight: 32,
                            color: colors.Griss50,
                          }}
                        >
                          {formatMoney(
                            event?.payments[event?.payments.length - 1]?.saldo,
                          )}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        marginTop: 18,
                        fontSize: 15,
                        color: colors.Griss50,
                      }}
                    >
                      Abonos
                    </Text>
                    {(event?.payments ?? []).filter(
                      (item) => Number(item.abono) > 0,
                    ).length === 0 ? (
                      <Text
                        style={{
                          fontFamily: fonts.Inter.Regular,
                          fontSize: 13,
                          color: colors.gris300,
                          marginTop: 6,
                        }}
                      >
                        Sin abonos
                      </Text>
                    ) : (
                      (event?.payments ?? [])
                        .filter((item) => Number(item.abono) > 0)
                        .map((item, index) => (
                          <View
                            key={`${item.id_pago ?? index}-${item.abono}`}
                            style={{
                              flexDirection: "row",
                              justifyContent: "space-between",
                              alignItems: "center",
                              paddingVertical: 8,
                              borderBottomWidth: StyleSheet.hairlineWidth,
                              borderBottomColor: `${colors.Griss50}14`,
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: fonts.Inter.Regular,
                                fontSize: 13,
                                color: colors.gris300,
                              }}
                            >
                              Abono {index + 1}
                            </Text>
                            <Text
                              style={{
                                fontFamily: fonts.Inter.SemiBold,
                                fontSize: 15,
                                color: colors.Griss50,
                              }}
                            >
                              {formatMoney(item.abono)}
                            </Text>
                          </View>
                        ))
                    )}
                    <TextInput
                      placeholder="Ingrese abono"
                      placeholderTextColor={colors.gris400}
                      onChangeText={setAbono}
                      keyboardType="decimal-pad"
                      style={{
                        width: "100%",
                        marginTop: 10,
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: `${colors.Griss50}22`,
                        fontFamily: fonts.Inter.Regular,
                        fontSize: 13,
                        color: colors.Griss50,
                        backgroundColor: `${colors.Griss50}08`,
                      }}
                    />
                    <TouchableOpacity
                      disabled={abono.length === 0}
                      onPress={async () => {
                        if (
                          Number(abono) >
                          event?.payments[event?.payments.length - 1]?.saldo
                        ) {
                          Toast.show({
                            type: "error",
                            text1: "Error",
                            text2: "El abono es mayor al saldo",
                            visibilityTime: 1000,
                            autoHide: true,
                          });
                          return;
                        }
                        setLoading(true);
                        const body = {
                          saldo:
                            event?.payments[event?.payments.length - 1]?.saldo -
                            Number(abono),
                          abono: Number(abono),
                          id_evento: event?.event?.id_evento,
                          total:
                            event?.payments[event?.payments.length - 1]
                              ?.costo_total,
                          anticipo:
                            event?.payments[event?.payments.length - 1]
                              ?.anticipo,
                        };
                        try {
                          await paymentService.addPayment(body);
                          Toast.show({
                            type: "success",
                            text1: "Hecho",
                            text2: "se ha abonado al evento",
                            visibilityTime: 1000,
                            autoHide: true,
                          });
                          getDetails();
                        } catch (error) {
                          console.log(error);
                          setLoading(false);
                        }
                      }}
                      style={{
                        backgroundColor:
                          abono.length !== 0
                            ? colors.Morado600
                            : colors.gray500,
                        alignItems: "center",
                        marginTop: 10,
                        borderRadius: 10,
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.Inter.SemiBold,
                          fontSize: 13,
                          color: abono.length !== 0 ? LABEL_ON_SOLID : "#1A1D27",
                        }}
                      >
                        Agregar abono
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View
                  style={{
                    marginTop: 16,
                    paddingTop: 16,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: `${colors.Griss50}18`,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginBottom: 10,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        fontSize: 15,
                        color: colors.Griss50,
                      }}
                    >
                      Flete
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        fontSize: 16,
                        color: colors.Griss50,
                      }}
                    >
                      {formatMoney(event?.event?.flete)}
                    </Text>
                  </View>
                  <TextInput
                    placeholder="Ingrese flete"
                    placeholderTextColor={colors.gris400}
                    onChangeText={setFlete}
                    value={flete}
                    keyboardType="decimal-pad"
                    style={{
                      width: "100%",
                      paddingVertical: 10,
                      paddingHorizontal: 12,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: `${colors.Griss50}22`,
                      fontFamily: fonts.Inter.Regular,
                      fontSize: 13,
                      color: colors.Griss50,
                      backgroundColor: `${colors.Griss50}08`,
                    }}
                  />
                  <TouchableOpacity
                    disabled={flete.length === 0}
                    onPress={async () => {
                      try {
                        setLoading(true);
                        const body = { flete: Number(flete) };
                        await paymentService.addFlete(
                          body,
                          event?.event?.id_evento,
                        );
                        Toast.show({
                          type: "success",
                          text1: "Hecho",
                          text2: "se ha agregado el flete",
                          visibilityTime: 1000,
                          autoHide: true,
                        });
                        getDetails();
                      } catch (error) {
                        console.log(error);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    style={{
                      backgroundColor:
                        flete.length !== 0 ? colors.Morado600 : colors.gray500,
                      alignItems: "center",
                      marginTop: 10,
                      borderRadius: 10,
                      paddingHorizontal: 16,
                      paddingVertical: 10,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        fontSize: 13,
                        color: flete.length !== 0 ? LABEL_ON_SOLID : "#1A1D27",
                      }}
                    >
                      Agregar flete
                    </Text>
                  </TouchableOpacity>
                </View>
              </AppCard>
            ) : (
              <AppCard>
                <View
                  style={{
                    alignItems: "center",
                    paddingVertical: 28,
                    paddingHorizontal: 12,
                  }}
                >
                  <BanknoteX
                    size={48}
                    color={colors.gris400}
                    strokeWidth={1.75}
                  />
                  <Text
                    style={{
                      fontFamily: fonts.Inter.SemiBold,
                      fontSize: 17,
                      color: colors.Griss50,
                      marginTop: 14,
                      textAlign: "center",
                    }}
                  >
                    Sin seguimiento de pago
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.Inter.Regular,
                      fontSize: 14,
                      color: colors.gris300,
                      marginTop: 8,
                      textAlign: "center",
                    }}
                  >
                    No hay información de pagos para este evento todavía.
                  </Text>
                </View>
              </AppCard>
            )}
          </View>
        )}
        {detailTab === "material" && (
          <View
            style={{
              paddingHorizontal: layout.contentHorizontalPadding,
              paddingTop: 0,
              paddingBottom: 24,
            }}
          >
            <AppCard>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <Warehouse size={26} color={accent} strokeWidth={2} />
                <Text
                  style={{
                    fontFamily: fonts.Inter.SemiBold,
                    fontSize: 22,
                    color: colors.Griss50,
                    marginLeft: 10,
                  }}
                >
                  Material
                </Text>
              </View>
              <FlatList
                scrollEnabled={false}
                nestedScrollEnabled
                ItemSeparatorComponent={() => (
                  <View
                    style={{
                      height: StyleSheet.hairlineWidth,
                      backgroundColor: `${colors.Griss50}18`,
                    }}
                  />
                )}
                data={event?.items}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                ListFooterComponent={() => (
                  <TouchableOpacity
                    onPress={addItems}
                    style={{
                      justifyContent: "center",
                      alignItems: "center",
                      paddingVertical: 16,
                      flexDirection: "row",
                    }}
                  >
                    <CirclePlus size={22} color={accent} strokeWidth={2} />
                    <Text
                      style={{
                        fontFamily: fonts.Inter.SemiBold,
                        color: accent,
                        fontSize: 16,
                        marginLeft: 8,
                      }}
                    >
                      Agregar material
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </AppCard>
          </View>
        )}
      </ScrollView>
      {loading && (
        <View style={styles.loadingOverlay} pointerEvents="auto">
          <ActivityIndicator size="large" color={colors.Morado600} />
        </View>
      )}
      <Toast />
      <ConfirmDialog
        open={openAlert !== 0}
        headline={confirmDialog.headline}
        title={confirmDialog.title}
        confirmLabel={confirmDialog.confirmLabel}
        cancelLabel={confirmDialog.cancelLabel}
        tone={confirmDialog.tone}
        sure={() => {
          const alertType = openAlert;
          setOpenAlert(0);
          if (alertType === 1) {
            changeStatus();
          } else if (alertType === 2) {
            removeEvent();
          } else if (alertType === 3) {
            removeItem();
          }
        }}
        notsure={() => {
          setItemRemove(0);
          setOpenAlert(0);
        }}
      />
      <View pointerEvents="box-none">
        <SelectStreetMap
          open={openMap}
          props={(p: any) => {
            console.log("p", p);

            if (!p) {
              setOpenEdit(true);
              setOpenMap(false);
              return;
            }
            setLatLon(p);
            if (p.direccion) SetDireccion(p.description);

            setOpenMap(false);
            setOpenEdit(true);
          }}
        ></SelectStreetMap>
      </View>
      <View>
        <AppModal
          visible={openEdit}
          onRequestClose={() => setOpenEdit(false)}
          animationType="fade"
          keyboardAvoiding
          maxHeight={layout.modalMaxHeight}
        >
          <View
            style={{
              borderRadius: 16,
            }}
          >
            <ScrollView
              style={{
                paddingHorizontal: 18,
                paddingTop: 18,
                maxHeight: layout.modalMaxHeight - 40,
              }}
              contentContainerStyle={{ paddingBottom: 12 }}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <UserPen size={30} color={accent} strokeWidth={2} />
                <Text
                  style={{
                    fontFamily: fonts.Inter.SemiBold,
                    fontSize: 22,
                    color: colors.Griss50,
                    marginLeft: 10,
                  }}
                >
                  Editar evento
                </Text>
              </View>
              <View
                style={{
                  alignSelf: "flex-start",
                  marginTop: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: `${colors.Morado600}33`,
                  borderWidth: 1,
                  borderColor: `${colors.Morado100}44`,
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.Inter.SemiBold,
                    fontSize: 13,
                    color: accent,
                  }}
                >
                  Datos de contacto y ubicación
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: fonts.Inter.Medium,
                  fontSize: 13,
                  color: colors.gris300,
                  marginTop: 16,
                }}
              >
                Titular
              </Text>
              <View
                style={{
                  backgroundColor: `${colors.Griss50}0C`,
                  width: "100%",
                  borderRadius: 12,
                  marginTop: 8,
                  paddingHorizontal: 14,
                  borderWidth: 1,
                  borderColor: `${colors.Morado100}44`,
                }}
              >
                <TextInput
                  keyboardType="default"
                  value={titular}
                  onChangeText={SetTitular}
                  placeholder="Nombre del titular"
                  placeholderTextColor={colors.gris400}
                  style={{
                    fontFamily: fonts.Inter.Regular,
                    fontSize: 15,
                    color: colors.Griss50,
                    paddingVertical: 12,
                  }}
                />
              </View>
              <Text
                style={{
                  fontFamily: fonts.Inter.Medium,
                  fontSize: 13,
                  color: colors.gris300,
                  marginTop: 16,
                }}
              >
                Teléfono
              </Text>
              <View
                style={{
                  backgroundColor: `${colors.Griss50}0C`,
                  width: "100%",
                  borderRadius: 12,
                  marginTop: 8,
                  paddingHorizontal: 14,
                  borderWidth: 1,
                  borderColor: `${colors.Morado100}44`,
                }}
              >
                <TextInput
                  keyboardType="phone-pad"
                  value={telefono}
                  onChangeText={SetTelefono}
                  placeholder="Teléfono de contacto"
                  placeholderTextColor={colors.gris400}
                  style={{
                    fontFamily: fonts.Inter.Regular,
                    fontSize: 15,
                    color: colors.Griss50,
                    paddingVertical: 12,
                  }}
                />
              </View>
              <Text
                style={{
                  fontFamily: fonts.Inter.Medium,
                  fontSize: 13,
                  color: colors.gris300,
                  marginTop: 16,
                }}
              >
                Dirección
              </Text>
              <View
                style={{
                  backgroundColor: `${colors.Griss50}0C`,
                  width: "100%",
                  borderRadius: 12,
                  marginTop: 8,
                  paddingHorizontal: 14,
                  borderWidth: 1,
                  borderColor: `${colors.Morado100}44`,
                }}
              >
                <TextInput
                  keyboardType="default"
                  value={direccion}
                  onChangeText={SetDireccion}
                  placeholder="Dirección del evento"
                  placeholderTextColor={colors.gris400}
                  style={{
                    fontFamily: fonts.Inter.Regular,
                    fontSize: 15,
                    color: colors.Griss50,
                    paddingVertical: 12,
                  }}
                />
              </View>
              <View style={{ marginTop: 16 }}>
                <ModalButton
                  variant="secondary"
                  label={`Modificar mapa${latLon && latLon.lat ? " · listo" : ""}`}
                  onPress={() => {
                    setOpenEdit(false);
                    setOpenMap(!openMap);
                  }}
                  icon={
                    <MapPinned
                      size={18}
                      color={mode === "light" ? "#1A1D27" : "#F4F4F5"}
                      strokeWidth={2}
                    />
                  }
                />
              </View>
            </ScrollView>
            <View
              style={{
                paddingHorizontal: 18,
                paddingTop: 8,
                paddingBottom: 18,
              }}
            >
              <ModalActions
                cancelLabel="Cancelar"
                confirmLabel="Guardar cambios"
                onCancel={() => setOpenEdit(false)}
                onConfirm={() => {
                  setLoading(true);
                  setOpenEdit(false);
                  submitDirection();
                  eventService
                    .editEvent(
                      event?.event?.id_evento,
                      titular,
                      telefono,
                      direccion,
                    )
                    .then(() => {
                      getDetails();
                      setOpenEdit(false);
                    })
                    .catch((error) => {
                      console.log(error);
                      setLoading(false);
                    });
                }}
              />
            </View>
          </View>
        </AppModal>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  loadingOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.56)",
  },
});

export default EventDetail;
