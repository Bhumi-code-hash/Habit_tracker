import { KeyboardAvoidingView, View, StyleSheet, Alert } from "react-native";
import { useEffect, useState } from "react";
import { TextInput, Text, Button, useTheme } from 'react-native-paper';
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "expo-router";



export default function Auth() {
    const [isSignup, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>("");

    const theme = useTheme();
    const router = useRouter();

    const { signUp, signIn } = useAuth();

    const handleSwitchMode = () => {
        setIsSignUp((prev) => !prev);
    }

    const handleAuth = async () => {
        try {
            if (!email || !password) {
                setError("Please fill in all the fields")
                return;
            }

            if (password.length < 6) {
                setError("Password must be at least 6 characters long")
                return;
            }

            setError(null);

            if (isSignup) {
                const error = await signUp(email, password);
                if (error) {
                    setError(error)
                    return;
                }
            } else {
                const error = await signIn(email, password);
                if (error) {
                    setError(error)
                    return;
                }
            }
            router.replace("/"); // Navigate to the main app screen after successful authentication
            Alert.alert("Success", `You have successfully ${isSignup ? "signed up" : "signed in"}`);
        }
        catch (err) {
            setError("Failed to authenticate. Please try again.")
        }
    }

    return (
        <KeyboardAvoidingView style={styles.container} behavior="height">
            <View style={styles.content}>
                <Text style={styles.title} variant="headlineMedium">{isSignup ? "Create Account" : "Welcome Back"}</Text>

                <TextInput
                    autoCapitalize="none"
                    label="Email"
                    placeholder="Example@gmail.com"
                    keyboardType="email-address"
                    mode="outlined"
                    style={styles.input}
                    onChangeText={setEmail}
                />

                <TextInput
                    autoCapitalize="none"
                    label="Password"
                    secureTextEntry
                    keyboardType="default"
                    mode="outlined"
                    style={styles.input}
                    onChangeText={setPassword}
                />

                {error ? <Text style={{ color: theme.colors.error }}>{error}</Text> : null}

                <Button mode="contained"
                    style={styles.button}
                    onPress={handleAuth}>
                    {isSignup ? "Sign up" : "Sign In"}
                </Button>

                <Button
                    style={styles.button}
                    onPress={handleSwitchMode}>
                    {isSignup ?
                        "Already have an account ? Sign In"
                        :
                        "Don't have an account ? Sign Up"
                    }
                </Button>


            </View>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",

    },
    content: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,

    },
    button: {
        marginTop: 8
    },
    switchModeButton: {
        marginTop: 16,
    },
    title: {
        textAlign: 'center',
        marginBottom: 24,
    },
    input: {
        marginBottom: 16,
    }
})