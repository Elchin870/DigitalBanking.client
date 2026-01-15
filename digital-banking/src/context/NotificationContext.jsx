import { createContext, useContext, useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";

const NotificationContext = createContext();
const API_URL = "https://localhost:7021";

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);
    const [balance, setBalance] = useState(null); 

    useEffect(() => {
        const token = sessionStorage.getItem("token");

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(`${API_URL}/hubs/notifications`, {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .build();

        connection.start()
            .then(() => console.log("Notification hub connected"))
            .catch(err => console.error(err));

        connection.on("ReceiveNotification", (message) => {
            setNotifications(prev => [
                { message, time: new Date() },
                ...prev
            ]);
        });

        connection.on("BalanceUpdated", (newBalance) => {
            setBalance(newBalance);
        });

        return () => {
            connection.stop();
        };
    }, []);

    return (
        <NotificationContext.Provider value={{ notifications, balance }}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const ctx = useContext(NotificationContext);
    if (!ctx) {
        throw new Error("useNotifications must be used inside NotificationProvider");
    }
    return ctx;
};
