import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function DepositSuccess() {
    const navigate = useNavigate();

    return (
        <Box maxWidth={400} mx="auto" textAlign="center" mt={5}>
            <Typography variant="h5" gutterBottom>
                Successfully added to your account!
            </Typography>
            <Typography variant="body1" gutterBottom>
                Your deposit was completed successfully.
            </Typography>
            <Button
                variant="contained"
                onClick={() => navigate("/mainpage")}
                sx={{ mt: 3 }}
            >
                Go to Main Page
            </Button>
        </Box>
    );
}
