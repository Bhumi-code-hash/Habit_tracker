import Auth from "@/app/auth";
import { useEffect, useState } from "react";
import { createContext, useContext } from "react";
import { ID, Models } from "react-native-appwrite";
import { account, } from "./appwrite";

type AuthContextType = {
    user: Models.User<Models.Preferences> | null;
    isLoadingUser: boolean;
    signUp: (email: string, password: string) => Promise<string | undefined>;
    signIn: (email: string, password: string) => Promise<string | undefined>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);

    const [isLoadingUser, setIsLoadingUser] = useState(true);

    useEffect(() => {
        getUser();
    }, []);

    const getUser = async () => {
        try {
            const session = await account.get();
            setUser(session);
        } catch (error) {
            setUser(null);
        }
    }

    const signUp = async (email: string, password: string) => {
        try {
            await account.create(ID.unique(), email, password);
            await signIn(email, password);
        } catch (error) {
            if (error instanceof Error) {
                return error.message;
            }
            return "Error occurred during sign up";
        }
    }
    const signIn = async (email: string, password: string) => {
        try {
            await account.createEmailPasswordSession( email, password);
            const session = await account.get()
            setUser(session);
        } catch (error) {
            if (error instanceof Error) {
                return error.message;
            }
            return "Error occurred during sign in";
        }

    }

    const signOut = async () => {
        try {
            await account.deleteSession("current");  // removes current session
            setUser(null);
        } catch (error) {
            console.log("Error signing out:", error);
        }

    };


    return (
        <AuthContext.Provider value={{ user, isLoadingUser, signUp, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    )

}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};