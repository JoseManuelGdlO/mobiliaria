import React, { useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Dimensions,
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { NavigationScreens } from "@interfaces/navigation";
import { StackNavigationProp } from "@react-navigation/stack";
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import _styles from "./styles";
import { useTheme } from "@hooks/useTheme";
import {
  ChevronLeft,
  EllipsisVertical,
  LogOut,
  Moon,
  Sun,
} from "lucide-react-native";
import useReduxUser from "@hooks/useReduxUser";
import useLogout from "@hooks/useLogout";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
  title?: string;
  backButtonAction?: () => void;
  /** @deprecated use theme defaults; kept for backwards compatibility */
  color?: string;
  hideBackArrow?: boolean;
  backgroundColor?: string;
  showLogout?: boolean;
}

export const headerHeight = 56;

const BasicHeader = ({
  title = "",
  color,
  backButtonAction,
  hideBackArrow = false,
  backgroundColor: backgroundColorProp,
  showLogout,
}: Props): JSX.Element => {
  const isBlockedRef = useRef(false);
  const [titleState, setTitleState] = React.useState("");
  const { user } = useReduxUser();
  const navigation = useNavigation<StackNavigationProp<NavigationScreens>>();
  const { colors, fonts, mode, setTheme } = useTheme();
  const menuAnchor = useRef<View>(null);
  const [menuFrame, setMenuFrame] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const insets = useSafeAreaInsets();
  const { logout } = useLogout(() => {});
  const ink = mode === "light" ? "#1A1A1A" : "#F4F4F5";

  const backgroundColor = showLogout
    ? "transparent"
    : backgroundColorProp ?? colors.background_parts.header;
  const titleColor = showLogout ? ink : color ?? colors.Griss50;
  const borderColor = showLogout ? ink : `${colors.Griss50}22`;

  const styles = _styles(headerHeight, insets.top, backgroundColor);

  const back = (): void => {
    if (isBlockedRef.current) {
      return;
    }
    setTimeout(() => {
      isBlockedRef.current = false;
    }, 1000);
    isBlockedRef.current = true;

    if (backButtonAction !== undefined) {
      backButtonAction();
      return;
    }
    navigation.goBack();
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = (): boolean => {
        const state = navigation.getState();
        if (state.routes.length === 1) {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: "SignedInStack" }],
            }),
          );
        } else {
          return false;
        }
        return true;
      };
      BackHandler.addEventListener("hardwareBackPress", onBackPress);
      return () =>
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
    }, [navigation]),
  );

  const firstName = user?.nombre_comp?.trim().split(" ")[0];
  const greeting =
    firstName != null && firstName.length > 0 ? `Hola ${firstName}` : "Hola";

  const openMenu = (): void => {
    menuAnchor.current?.measureInWindow((x, y, width, height) => {
      setMenuFrame({ x, y, width, height });
    });
  };

  const getTitle = (): void => {
    if (showLogout) {
      setTitleState(greeting);
      return;
    }
    if (title === "Home") {
      setTitleState(
        user?.nombre_comp != null ? `Hola ${user.nombre_comp}` : "Inicio",
      );
      return;
    }
    setTitleState(title);
  };

  useEffect(() => {
    getTitle();
  }, [title, user, greeting, showLogout]);

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: borderColor,
          backgroundColor,
          paddingBottom: showLogout ? 14 : styles.container.paddingBottom,
          ...(showLogout
            ? { borderBottomWidth: 1, shadowOpacity: 0, elevation: 0 }
            : null),
        },
      ]}
    >
      {!hideBackArrow && (
        <TouchableOpacity
          hitSlop={{
            top: 10,
            left: 8,
            right: 10,
            bottom: 10,
          }}
          onPress={back}
        >
          <ChevronLeft size={28} color={colors.Griss100} strokeWidth={2} />
        </TouchableOpacity>
      )}

      <Text
        style={[
          styles.title,
          {
            color: titleColor,
            marginLeft: hideBackArrow ? 0 : 8,
            ...(showLogout ? { fontSize: 32, lineHeight: 38 } : null),
          },
        ]}
        numberOfLines={1}
        accessibilityRole="header"
      >
        {titleState}
      </Text>
      {showLogout && (
        <View ref={menuAnchor} collapsable={false}>
          <TouchableOpacity
            onPress={openMenu}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Menú"
            style={{
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <EllipsisVertical size={26} color={ink} strokeWidth={2.4} />
          </TouchableOpacity>
        </View>
      )}
      <Modal
        visible={menuFrame != null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuFrame(null)}
      >
        <Pressable style={{ flex: 1 }} onPress={() => setMenuFrame(null)}>
          {menuFrame != null && (
            <View
              style={{
                position: "absolute",
                top: menuFrame.y + menuFrame.height + 8,
                left: Math.max(
                  12,
                  Math.min(
                    menuFrame.x + menuFrame.width - 220,
                    Dimensions.get("window").width - 232,
                  ),
                ),
                width: 220,
                borderRadius: 14,
                overflow: "hidden",
                backgroundColor: colors.background_parts.card,
                borderWidth: 1,
                borderColor: `${colors.Griss50}22`,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  setTheme(mode === "light" ? "dark" : "light");
                  setMenuFrame(null);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                }}
              >
                {mode === "light" ? (
                  <Moon size={18} color={colors.Griss50} strokeWidth={2.25} />
                ) : (
                  <Sun size={18} color={colors.Griss50} strokeWidth={2.25} />
                )}
                <Text
                  style={{
                    color: colors.Griss50,
                    fontFamily: fonts.Inter.Medium,
                    fontSize: 15,
                  }}
                >
                  {mode === "light" ? "Modo oscuro" : "Modo claro"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setMenuFrame(null);
                  logout();
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 14,
                  borderTopWidth: 1,
                  borderTopColor: `${colors.Griss50}18`,
                }}
              >
                <LogOut size={18} color={mode === 'light' ? colors.red : '#FF9AA0'} strokeWidth={2.25} />
                <Text
                  style={{
                    color: mode === 'light' ? colors.red : '#FF9AA0',
                    fontFamily: fonts.Inter.Medium,
                    fontSize: 15,
                  }}
                >
                  Cerrar sesión
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Pressable>
      </Modal>
    </View>
  );
};

export default BasicHeader;
