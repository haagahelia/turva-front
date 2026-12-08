// app/(auth)/login.tsx
import { useLanguageStore } from "@/src/zustand/store";
import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { ImageBackground, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, HelperText, Surface, TextInput, Title, useTheme } from "react-native-paper";
import { useAuthStore } from "@/src/zustand/authStore";
import { authApi } from "@/src/api/auth";
import { useToast } from "@/src/hooks/useToast";
import { useShallow } from "zustand/shallow";
import { LoginText } from "@/src/types/auth";
import { getApiErrorMessage } from "@/src/util";

const SIGNUP_ROUTE: Href = "/(auth)/signup"
const VERIFY_ROUTE = "/(auth)/verify";
const PREVIOUS_ROUTE: Href = "/(onboarding)"

type Language = "en" | "fi";

export const LoginTexts: Record<Language, LoginText> = {
    en: {
        title: "Sign in",
        email: "Email",
        username: "Username",
        login: "Send code",
        signup: "Sign up",
        fillAll: "Please enter both username and email",
        invalidEmail: "Please enter a valid email address",
        network: "Could not connect to the server",
        failed: "Could not send the request. Try again.",
    },
    fi: {
        title: "Kirjaudu sisään",
        email: "Sähköposti",
        username: "Käyttäjänimi",
        login: "Lähetä koodi",
        signup: "Rekisteröidy",
        fillAll: "Syötä käyttäjänimi ja sähköposti",
        invalidEmail: "Syötä kelvollinen sähköpostiosoite",
        network: "Palvelimeen ei saatu yhteyttä",
        failed: "Pyynnön lähettäminen epäonnistui. Yritä uudelleen.",
    },

};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default function LoginScreen() {
    const theme = useTheme();
    const styles = makeStyles(theme);
    const navigation = useRouter();

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");

    const {show} = useToast()
    const {requestLogin} = authApi;
    const setLoading = useAuthStore((state) => state.setLoading);
    const {error, setError} = useAuthStore(useShallow((state) => ({
        setError: state.setError,
        error: state.error
    })));
    const isLoading = useAuthStore((state) => state.isLoading);

    const language = useLanguageStore((state) => state.language) as Language;
    const text = LoginTexts[language];

    const handleLogin = async () => {
        setError(null);

        const cleanUsername = username.trim();
        const cleanEmail = email.trim();

        if (!cleanUsername || !cleanEmail) {
            setError(text.fillAll);
            return;
        }
        if (!EMAIL_PATTERN.test(cleanEmail)) {
            setError(text.invalidEmail);
            return;
        }

        setLoading(true);
        try {
            await requestLogin({
                email: cleanEmail,
                username: cleanUsername
            })

            navigation.push({
                pathname: VERIFY_ROUTE,
                params: { username: cleanUsername, email: cleanEmail },
            });
        } catch (err) {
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
            <SafeAreaView
                style={styles.safeArea}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Go back to last onboarding step"
                            onPress={() => navigation.replace(PREVIOUS_ROUTE)}
                            style={({ pressed }) => [
                                styles.backButton,
                                pressed ? styles.backButtonPressed : null,
                                { backgroundColor: theme.colors.surfaceVariant },
                            ]}
                        >
                            <Feather name="arrow-left" size={20} color={theme.colors.onSurface} />
                        </Pressable>
                    </View>
                    <View style={styles.outer}>

                        <View style={styles.center}>

                            <Surface style={styles.card} elevation={2}>

                                <Title style={styles.title}>{text.title}</Title>

                                <TextInput
                                    label={text.email}
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    mode="outlined"
                                    style={styles.input}
                                />

                                <TextInput
                                    label={text.username}
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                    autoCorrect={false}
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
                                    onPress={handleLogin}
                                    disabled={isLoading}
                                    contentStyle={styles.buttonContent}
                                    style={styles.button}
                                    buttonColor={theme.colors.primary}
                                    labelStyle={{ color: theme.colors.onPrimary }}
                                >
                                    {text.login}
                                </Button>

                                <View style={styles.row}>
                                    <Button onPress={() => navigation.replace(SIGNUP_ROUTE)}>{text.signup}</Button>
                                </View>
                            </Surface>

                        </View>
                    </View>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

function makeStyles(theme: any) {
    return StyleSheet.create({
        safeArea: {
            flex: 1,
        },
        container: {
            flex: 1,
            paddingHorizontal: 24,
            paddingVertical: 32,
            alignItems: "center",
            justifyContent: "center",

        },
        outer: { flex: 1, width: "100%" },
        center: { flex: 1, justifyContent: "center", paddingHorizontal: 20 },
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
        input: { marginTop: 10 },
        button: { marginTop: 14 },
        buttonContent: { height: 46 },
        row: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
        logo: {
            width: 200,
            height: 200,
            alignSelf: "center",
            marginBottom: 10
        },
        backButton: {
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
        },
        backButtonPressed: {
            opacity: 0.8,
        },
        header: {
            width: "100%",
            alignItems: "flex-start",
        },
    });
}