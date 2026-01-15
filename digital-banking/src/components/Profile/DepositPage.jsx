import React, { useState } from "react";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Box, Button, TextField, Typography } from "@mui/material";

const stripePromise = loadStripe("pk_test_51SYhO4EXoTr3KUZNiIOmxZfxY6al9L8pMGMzTRQzVfz7ZwK07NcuoGZbfqrL5exrh6KwEF4llQtwszoXETqvbuHT00HoVsn32V");

const CheckoutForm = ({ clientSecret }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setLoading(true);

        const { error: submitError } = await elements.submit();
        if (submitError) {
            alert(submitError.message);
            setLoading(false);
            return;
        }

        const result = await stripe.confirmPayment({
            elements,
            clientSecret,
            confirmParams: { return_url: "http://localhost:5173/deposit-success" },
        });

        if (result.error) {
            alert(result.error.message);
        }

        setLoading(false);
    };

    return (
        <Box component="form" onSubmit={handleSubmit} maxWidth={400} mx="auto">
            <PaymentElement />
            <Button fullWidth variant="contained" type="submit" sx={{ mt: 2 }}>
                {loading ? "Processing..." : "Deposit"}
            </Button>
        </Box>
    );
};

export default function DepositPage() {
    const [amount, setAmount] = useState("");
    const [clientSecret, setClientSecret] = useState(null);
    const [loading, setLoading] = useState(false);

    const createIntent = async () => {
        setLoading(true);
        const res = await axios.post(
            "https://localhost:7021/api/deposit/create-intent",
            { amount: Number(amount) },
            { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
        );
        setClientSecret(res.data.clientSecret);
        setLoading(false);
    };

    return (
        <Box maxWidth={400} mx="auto">
            {!clientSecret && (
                <>
                    <TextField
                        fullWidth
                        type="number"
                        label="Amount"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        margin="normal"
                    />
                    <Button
                        fullWidth
                        variant="contained"
                        onClick={createIntent}
                        disabled={loading}
                    >
                        {loading ? "Preparing..." : "Continue"}
                    </Button>
                </>
            )}
            {clientSecret && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                    <CheckoutForm clientSecret={clientSecret} />
                </Elements>
            )}
        </Box>
    );
}
