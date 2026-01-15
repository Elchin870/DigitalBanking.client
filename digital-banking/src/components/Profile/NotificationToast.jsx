import { Snackbar, Alert, Stack } from "@mui/material";
import { useNotifications } from "../../context/NotificationContext";
import { useState, useEffect } from "react";

export default function NotificationToast() {
    const { notifications } = useNotifications();
    const [open, setOpen] = useState(false);
    const [current, setCurrent] = useState(null);

    useEffect(() => {
        if (notifications.length > 0) {
            setCurrent(notifications[0]);
            setOpen(true);
        }
    }, [notifications]);

    const handleClose = (_, reason) => {
        if (reason === "clickaway") return;
        setOpen(false);
    };

    if (!current) return null;

    return (
        <Snackbar
            open={open}
            autoHideDuration={5000}
            onClose={handleClose}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
            <Alert
                onClose={handleClose}
                severity="info"
                variant="filled"
                sx={{
                    minWidth: 300,
                    borderRadius: 2,
                    boxShadow: 3
                }}
            >
                {current.message}
            </Alert>
        </Snackbar>
    );
}
