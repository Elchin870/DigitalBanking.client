import { createContext, useContext, useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";

const NotificationContext = createContext(null);
const API_URL = "https://localhost:7021";

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [balance, setBalance] = useState(null);
    const [token, setToken] = useState(
        sessionStorage.getItem("token")
    );

    const connectionRef = useRef(null);

    useEffect(() => {
        const onStorageChange = () => {
            setToken(sessionStorage.getItem("token"));
        };

        window.addEventListener("storage", onStorageChange);
        return () => window.removeEventListener("storage", onStorageChange);
    }, []);

    useEffect(() => {
        if (!token) return;

        if (connectionRef.current) {
            connectionRef.current.stop();
            connectionRef.current = null;
        }

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${API_URL}/hubs/notifications`, {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .build();

        connection.on("ReceiveNotification", (message) => {
            setNotifications(prev => [
                {
                    id: crypto.randomUUID(),
                    message,
                    time: Date.now()
                },
                ...prev
            ]);
        });


        connection.on("BalanceUpdated", (newBalance) => {
            setBalance(newBalance);
        });

        connection.onreconnecting(() => {
            console.warn("SignalR reconnecting...");
        });

        connection.onreconnected(() => {
            console.log("SignalR reconnected");
        });

        connection.onclose(() => {
            console.warn("SignalR disconnected");
        });

        connection.start()
            .then(() => {
                console.log("SignalR connected");
            })
            .catch(err => {
                console.error("SignalR connection error:", err);
            });

        connectionRef.current = connection;

        return () => {
            connection.stop();
        };
    }, [token]);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                balance,
                isConnected: !!connectionRef.current
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error("useNotifications must be used inside NotificationProvider");
    }
    return context;
};
