import { requestVerify } from "@/src/api/auth";
import { ApiError } from "@/src/api/client";
import { useToast } from "@/src/hooks/useToast";
import { getApiErrorMessage } from "@/src/util";
import { useAuthStore } from "@/src/zustand/authStore";
import { useLanguageStore } from "@/src/zustand/store";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";
import {
  Button,
  HelperText,
  Surface,
  Text,
  TextInput,
  Title,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Language = "en" | "fi";

type VerifyText = {
  title: string;
  info: string;
  code: string;
  verify: string;
  back: string;
  enterCode: string;
  invalidCode: string;
  network: string;
  failed: string;
};

export const VerifyTexts: Record<Language, VerifyText> = {
  en: {
    title: "Enter code",
    info: "We sent a 6-digit code to",
    code: "Verification code",
    verify: "Verify",
    back: "Request a new code",
    enterCode: "Please enter the code",
    invalidCode: "The code is invalid or has expired",
    network: "Could not connect to the server",
    failed: "Verification failed. Try again.",
  },
  fi: {
    title: "Syötä koodi",
    info: "Lähetimme 6-numeroisen koodin osoitteeseen",
    code: "Vahvistuskoodi",
    verify: "Vahvista",
    back: "Pyydä uusi koodi",
    enterCode: "Syötä koodi",
    invalidCode: "Koodi on virheellinen tai vanhentunut",
    network: "Palvelimeen ei saatu yhteyttä",
    failed: "Vahvistus epäonnistui. Yritä uudelleen.",
  },
};

export default function VerifyScreen() {
  const theme = useTheme();
  const {show} = useToast()
  const styles = makeStyles(theme);
  const navigation = useRouter();
  const { username, email } = useLocalSearchParams<{
    username: string;
    email: string;
  }>();

  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((state) => state.login);
  const language = useLanguageStore((state) => state.language) as Language;
  const text = VerifyTexts[language];

  if (!username || !email) return <Redirect href="/(auth)/login" />;

  const handleVerify = async () => {
    setError(null);

    const cleanCode = code.trim();
    if (!cleanCode) {
      setError(text.enterCode);
      return;
    }

    setLoading(true);
    try {
      const response = await requestVerify({
        email,
        username,
        verificationCode: cleanCode
      })

      if (!response?.token) {
        show(text.failed);
        return;
      }

      login(response.token);
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        setError(text.invalidCode);
        return;
      }

      show(getApiErrorMessage(err, text));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/Login_Page.png")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <Surface style={styles.card} elevation={2}>
            <Title style={styles.title}>{text.title}</Title>
            <Text style={styles.info}>
              {text.info} {email}
            </Text>

            <TextInput
              label={text.code}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              mode="outlined"
              style={styles.input}
            />

            {error ? (
              <HelperText type="error" visible>
                {error}
              </HelperText>
            ) : null}

            <Button
              mode="contained"
              onPress={handleVerify}
              loading={loading}
              disabled={loading}
              contentStyle={styles.buttonContent}
              style={styles.button}
              buttonColor={theme.colors.primary}
              labelStyle={{ color: theme.colors.onPrimary }}
            >
              {text.verify}
            </Button>

            <Button onPress={() => navigation.replace("/(auth)/login")} style={styles.link}>
              {text.back}
            </Button>
          </Surface>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

function makeStyles(theme: any) {
  return StyleSheet.create({
    safeArea: { flex: 1 },
    center: { flex: 1, justifyContent: "center", paddingHorizontal: 24 },
    card: {
      padding: 18,
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
    },
    title: {
      textAlign: "center",
      marginBottom: 8,
      color: theme.colors.onSurface,
    },
    info: {
      textAlign: "center",
      color: theme.colors.onSurfaceVariant,
    },
    input: { marginTop: 10 },
    button: { marginTop: 14 },
    buttonContent: { height: 46 },
    link: { marginTop: 8 },
  });
}