import { useEffect, useState, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import { Box, Paper, List, ListItemButton, ListItemText, Typography, TextField, Button, Divider } from "@mui/material";
import Sidebar from "./Sidebar";

const API_URL = "https://localhost:7021";

export default function ChatPage() {
    const token = sessionStorage.getItem("token");

    const [connection, setConnection] = useState(null);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");

    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!token) return;

        fetch(`${API_URL}/api/users`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setUsers(data))
            .catch(err => console.error("User fetch error:", err));
    }, [token]);

    useEffect(() => {
        if (!token) return;

        const conn = new signalR.HubConnectionBuilder()
            .withUrl(`${API_URL}/hubs/chat`, {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .build();

        conn.start().catch(err => console.error("SignalR error:", err));

        conn.on("ReceiveMessage", msg => {
            setMessages(prev => [...prev, msg]);
        });

        setConnection(conn);

        return () => conn.stop();
    }, [token]);

    const sendMessage = async () => {
        if (!text || !selectedUser || !connection) return;

        await connection.invoke("SendMessage", selectedUser.id, text);

        setMessages(prev => [
            ...prev,
            { from: "me", text, time: new Date().toISOString() }
        ]);

        setText("");
    };

    const loadHistory = async (userId) => {
        const res = await fetch(`${API_URL}/api/chat/${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(await res.json());
    };

    const deleteChat = async () => {
        if (!selectedUser) return;

        await fetch(`${API_URL}/api/chat/${selectedUser.id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });

        setMessages([]);
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <Box display="flex" height="100vh">
            <Sidebar />

            <Box flex={1} height="100vh" display="flex" ml={{ xs: 0, md: "240px" }}>
                <Paper
                    sx={{
                        width: 260,
                        borderRight: "1px solid #1F2937",
                        bgcolor: "#111827",
                        color: "white"
                    }}
                >
                    <Typography variant="h6" p={2} sx={{ fontWeight: "bold" }}>
                        Users
                    </Typography>
                    <Divider sx={{ borderColor: "#374151" }} />
                    <List>
                        {users.map(u => (
                            <ListItemButton
                                key={u.id}
                                selected={selectedUser?.id === u.id}
                                sx={{
                                    "&.Mui-selected": {
                                        bgcolor: "#0EA5E9",
                                        color: "white",
                                    },
                                    "&:hover": { bgcolor: "#1E3A8A", color: "white" },
                                    borderRadius: 1,
                                    mx: 1,
                                    my: 0.5,
                                    color: "white"
                                }}
                                onClick={() => {
                                    setSelectedUser(u);
                                    loadHistory(u.id);
                                }}
                            >
                                <ListItemText primary={u.name} />
                            </ListItemButton>
                        ))}
                    </List>
                </Paper>

                <Box flex={1} display="flex" flexDirection="column" bgcolor="#F3F4F6">
                    <Paper
                        square
                        elevation={1}
                        sx={{
                            p: 2,
                            bgcolor: "#0F172A",
                            color: "white",
                            borderBottom: "2px solid #0EA5E9"
                        }}
                    >
                        {selectedUser ? (
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography variant="h6">Chat with {selectedUser.name}</Typography>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    onClick={deleteChat}
                                >
                                    Delete chat
                                </Button>
                            </Box>
                        ) : (
                            <Typography variant="h6">Select a user to start chat</Typography>
                        )}
                    </Paper>

                    {!selectedUser ? (
                        <Box flex={1} display="flex" alignItems="center" justifyContent="center" sx={{ opacity: 0.6 }}>
                            <Typography variant="h6">
                                Select a user to start chatting...
                            </Typography>
                        </Box>
                    ) : (
                        <Box
                            flex={1}
                            p={2}
                            sx={{
                                overflowY: "auto",
                                display: "flex",
                                flexDirection: "column",
                                gap: 1
                            }}
                        >
                            {messages.map((m, i) => (
                                <Box
                                    key={i}
                                    sx={{
                                        display: "flex",
                                        justifyContent:
                                            m.from === "me" ? "flex-end" : "flex-start",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            px: 2,
                                            py: 1.2,
                                            maxWidth: "65%",
                                            bgcolor: m.from === "me" ? "#10B981" : "#3B82F6",
                                            color: "white",
                                            borderRadius: 3,
                                            boxShadow: 2,
                                            fontSize: "0.95rem"
                                        }}
                                    >
                                        <Typography>{m.text}</Typography>
                                        <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                            {new Date(m.time).toLocaleTimeString()}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                            <div ref={messagesEndRef} />
                        </Box>
                    )}

                    {selectedUser && (
                        <Paper
                            square
                            sx={{
                                p: 2,
                                display: "flex",
                                gap: 1,
                                bgcolor: "#F9FAFB",
                                borderTop: "1px solid #E5E7EB"
                            }}
                        >
                            <TextField
                                fullWidth
                                size="small"
                                variant="outlined"
                                placeholder="Type a message..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                sx={{
                                    bgcolor: "white",
                                    input: { color: "black" }
                                }}
                            />
                            <Button variant="contained" sx={{ bgcolor: "#0EA5E9", fontWeight: "bold" }} onClick={sendMessage}>
                                Send
                            </Button>
                        </Paper>
                    )}
                </Box>
            </Box>
        </Box>
    );
}
