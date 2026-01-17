import React, { useEffect, useState } from "react";
import axios from "axios";
import { Box, Typography, Card, Button, Divider, IconButton, List, ListItem, ListItemText, Chip, Pagination } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import Sidebar from "./Sidebar.jsx";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";

const API_URL = "https://localhost:7021/api";

const MainPage = () => {
    const navigate = useNavigate();
    const { balance: realtimeBalance } = useNotifications();
    const [initialBalance, setInitialBalance] = useState(null);
    const [cards, setCards] = useState([]);
    const [masked, setMasked] = useState(true);
    const [transactions, setTransactions] = useState([]);

    const [page, setPage] = useState(1);
    const rowsPerPage = 10;

    const handleChangePage = (event, value) => {
        setPage(value);
    };

    const getAuthHeader = () => ({
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    });

    const formatCard = (num) => {
        if (!num) return "";
        const last4 = num.slice(-4);
        return masked ? `****-****-****-${last4}` : num;
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const bal = await axios.get(`${API_URL}/profile/get-balance`, {
                    headers: getAuthHeader(),
                });
                setInitialBalance(bal.data);

                const cardsRes = await axios.get(`${API_URL}/profile/my-cards`, {
                    headers: getAuthHeader(),
                });
                setCards(cardsRes.data);

                const trans = await axios.get(`${API_URL}/profile/my-transactions`, {
                    headers: getAuthHeader(),
                });
                setTransactions(trans.data);

            } catch (err) {
                console.log(err);
            }
        };

        loadData();
    }, []);

    const mainCard = cards.length > 0 ? cards[0].cardNumber : "";
    const displayedBalance = realtimeBalance ?? initialBalance;

    const paginatedTransactions = transactions.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );

    return (
        <Box sx={{ display: "flex" }}>
            <Sidebar />

            <Box sx={{ flex: 1, p: 3, ml: { md: "240px" } }}>
                <Typography variant="h4" mb={3}>
                    DigitalBank
                </Typography>

                <Card sx={{
                    p: 3,
                    mb: 4,
                    bgcolor: "rgba(255,255,255,0.06)",
                    backdropFilter: "blur(10px)",
                    borderRadius: 3,
                }}>
                    <Typography variant="h6">Your Balance</Typography>
                    <Typography variant="h4" mt={1} mb={2}>
                        {displayedBalance !== null ? `${displayedBalance}₼` : "Loading..."}
                    </Typography>

                    <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body1">
                            {mainCard ? formatCard(mainCard) : "No Card"}
                        </Typography>
                        <IconButton size="small" onClick={() => setMasked(!masked)}>
                            {masked ? <VisibilityIcon /> : <VisibilityOffIcon />}
                        </IconButton>
                    </Box>

                    <Divider sx={{ my: 2 }} />

                    <Box display="flex" gap={2}>
                        <Button variant="contained" onClick={() => navigate("/send")} sx={{ flex: 1 }}>
                            Send
                        </Button>
                        <Button variant="outlined" onClick={() => navigate("/deposit")} sx={{ flex: 1 }}>
                            Deposit
                        </Button>
                    </Box>
                </Card>

                <Card sx={{
                    p: 3,
                    bgcolor: "rgba(255,255,255,0.06)",
                    backdropFilter: "blur(10px)",
                    borderRadius: 3,
                }}>
                    <Typography variant="h6" mb={2}>
                        Latest Transactions
                    </Typography>

                    <List>
                        {transactions.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                No transactions yet
                            </Typography>
                        ) : (
                            paginatedTransactions.map((t) => (
                                <ListItem key={t.transactionId} divider>
                                    <ListItemText
                                        primary={
                                            t.type === 2
                                                ? "Deposit"
                                                : `From: ${formatCard(t.fromCard)} → To: ${formatCard(t.toCard)}`
                                        }
                                        secondary={new Date(t.executionTime).toLocaleString()}
                                    />
                                    <Chip
                                        label={`${t.amount}₼`}
                                        color={t.fromCard === mainCard ? "error" : "success"}
                                        variant="outlined"
                                    />
                                </ListItem>
                            ))
                        )}
                    </List>

                    {transactions.length > rowsPerPage && (
                        <Box display="flex" justifyContent="center" mt={2}>
                            <Pagination
                                count={Math.ceil(transactions.length / rowsPerPage)}
                                page={page}
                                onChange={handleChangePage}
                                color="primary"
                            />
                        </Box>
                    )}
                </Card>
            </Box>
        </Box>
    );
};

export default MainPage;
