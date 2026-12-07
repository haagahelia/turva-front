// app/(auth)/signup.tsx
import { authApi } from "@/src/api/auth";
import { useToast } from "@/src/hooks/useToast";
import { getApiErrorMessage } from "@/src/util";
import { useLanguageStore } from "@/src/zustand/store";
import { Feather } from "@expo/vector-icons";
import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { ImageBackground, Pressable, StyleSheet, View } from "react-native";
import { Button, HelperText, Surface, TextInput, Title, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Language = "en" | "fi";

const LOGIN_ROUTE: Href = "/(auth)/login"
const ORGANIZATION_ID = 1;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SignupText = {
    title: string
    email: string
    username: string
    signup: string
    fillAll: string
    invalidEmail: string
    network: string
    failed: string
    created: string
}

export const SignupTexts: Record<Language, SignupText> = {
    en: {
        title: "Sign up",
        email: "Email",
        username: "Username",
        signup: "Sign up",
        fillAll: "Please enter both username and email",
        invalidEmail: "Please enter a valid email address",
        network: "Could not connect to the server",
        failed: "Could not create the account. Try again.",
        created: "Account created",
    },
    fi: {
        title: "Rekisteröidy",
        email: "Sähköposti",
        username: "Käyttäjänimi",
        signup: "Rekisteröidy",
        fillAll: "Syötä käyttäjänimi ja sähköposti",
        invalidEmail: "Syötä kelvollinen sähköpostiosoite",
        network: "Palvelimeen ei saatu yhteyttä",
        failed: "Tilin luominen epäonnistui. Yritä uudelleen.",
        created: "Tili luotu",
    },
};

export default function SignupScreen() {
    const theme = useTheme();
    const styles = makeStyles(theme);
    const navigation = useRouter();

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { show } = useToast();
    const { requestRegister } = authApi;

    const language = useLanguageStore((state) => state.language) as Language;
    const text = SignupTexts[language];

    const handleRegister = async () => {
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

        setIsSubmitting(true);
        try {
            await requestRegister({
                username: cleanUsername,
                email: cleanEmail,
                organizationId: ORGANIZATION_ID,
            });

            show(text.created);
            navigation.replace(LOGIN_ROUTE);
        } catch (err) {
            show(getApiErrorMessage(err, text));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <ImageBackground
            source={require("../../assets/images/Login_Page.png")}
            style={{ flex: 1 }}
            resizeMode="cover"
        >
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Go back to login"
                            onPress={() => navigation.replace(LOGIN_ROUTE)}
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
                                    onPress={handleRegister}
                                    disabled={isSubmitting}
                                    contentStyle={styles.buttonContent}
                                    style={styles.button}
                                    buttonColor={theme.colors.primary}
                                    labelStyle={{ color: theme.colors.onPrimary }}
                                >
                                    {text.signup}
                                </Button>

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
            flex: 1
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