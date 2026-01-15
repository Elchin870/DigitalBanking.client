import React, { useEffect, useState } from "react";
import axios from "axios";
import { Box, Card, Typography, TextField, Button, MenuItem, Alert } from "@mui/material";
import Sidebar from "./Sidebar.jsx";
import { useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";

const API_URL = "https://localhost:7021/api";

const SendPage = () => {
    const [cards, setCards] = useState([]);
    const [message, setMessage] = useState(null);
    const navigate = useNavigate();

    const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            fromCardId: "",
            toCardNumber: "",
            amount: "",
        }
    });

    const fromCardId = watch("fromCardId");

    const getAuthHeader = () => ({
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    });

    useEffect(() => {
        const loadCards = async () => {
            try {
                const res = await axios.get(`${API_URL}/profile/my-cards`, {
                    headers: getAuthHeader(),
                });
                setCards(res.data);
                if (res.data.length > 0) {
                    setValue("fromCardId", res.data[0].id);
                }
            } catch (err) {
                console.log(err);
            }
        };
        loadCards();
    }, [setValue]);

    const onSubmit = async (data) => {
        try {
            await axios.post(`${API_URL}/transfer/transfer`, {
                fromCardId: data.fromCardId,
                toCardNumber: data.toCardNumber,
                amount: parseFloat(data.amount),
            }, {
                headers: getAuthHeader(),
            });

            setMessage({ type: "success", text: "Transfer completed! Redirecting..." });
            setTimeout(() => navigate("/mainpage"), 2000);
        } catch (err) {
            setMessage({ type: "error", text: err.response?.data || "Transfer failed" });
        }
    };

    return (
        <Box sx={{ display: "flex" }}>
            <Sidebar />

            <Box sx={{ flex: 1, p: 3, ml: { md: "240px" } }}>
                <Typography variant="h4" mb={3}>Send Money</Typography>

                <Card sx={{ p: 3, borderRadius: 3, bgcolor: "rgba(255,255,255,0.06)", backdropFilter: "blur(10px)" }}>
                    {message && (
                        <Alert severity={message.type} sx={{ mb: 2 }}>
                            {message.text}
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Controller
                            name="fromCardId"
                            control={control}
                            rules={{ required: "Please select a card" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    select
                                    label="From Card"
                                    sx={{ mb: 2 }}
                                    error={!!errors.fromCardId}
                                    helperText={errors.fromCardId?.message}
                                >
                                    {cards.map((c) => (
                                        <MenuItem key={c.id} value={c.id}>
                                            {c.cardNumber}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />

                        <Controller
                            name="toCardNumber"
                            control={control}
                            rules={{ required: "Please enter the recipient card number" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    label="To Card Number"
                                    sx={{ mb: 2 }}
                                    error={!!errors.toCardNumber}
                                    helperText={errors.toCardNumber?.message}
                                />
                            )}
                        />

                        <Controller
                            name="amount"
                            control={control}
                            rules={{ required: "Please enter amount" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    label="Amount"
                                    type="number"
                                    sx={{ mb: 2 }}
                                    error={!!errors.amount}
                                    helperText={errors.amount?.message}
                                />
                            )}
                        />

                        <Button variant="contained" fullWidth type="submit">
                            Send
                        </Button>
                    </form>
                </Card>
            </Box>
        </Box>
    );
};

export default SendPage;
