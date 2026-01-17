import { Snackbar, Alert } from "@mui/material";
import { useNotifications } from "../../context/NotificationContext";
import { useEffect, useState } from "react";

export default function NotificationToast() {
    const { notifications } = useNotifications();
    const [queue, setQueue] = useState([]);

    useEffect(() => {
        if (notifications.length === 0) return;

        const latest = notifications[0];

        setQueue(prev => {
            if (prev.some(n => n.id === latest.id)) return prev;
            return [...prev, latest];
        });
    }, [notifications]);

    const handleClose = (_, reason) => {
        if (reason === "clickaway") return;
        setQueue(prev => prev.slice(1));
    };

    if (queue.length === 0) return null;

    return (
        <Snackbar
            open={true}
            autoHideDuration={5000}
            onClose={handleClose}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
            <Alert
                severity="info"
                variant="filled"
                onClose={handleClose}
            >
                {queue[0].message}
            </Alert>
        </Snackbar>
    );
}

