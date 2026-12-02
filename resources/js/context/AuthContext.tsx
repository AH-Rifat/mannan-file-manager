import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import api from "@/lib/api";

export interface User {
    id: number;
    name: string;
    phone: string;
    email: string | null;
    image?: string | null;
    image_url: string | null;
}

interface Credentials {
    phone: string;
    password: string;
}

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (credentials: Credentials) => Promise<void>;
    logout: () => Promise<void>;
    setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get<User>("/api/user")
            .then(({ data }) => setUser(data))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const login = async (credentials: Credentials): Promise<void> => {
        await api.get("/sanctum/csrf-cookie");
        const { data } = await api.post<User>("/api/login", credentials);
        setUser(data);
    };

    const logout = async (): Promise<void> => {
        await api.post("/api/logout");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);

    if (context === null) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}
