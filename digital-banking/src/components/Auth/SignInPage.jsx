import { Container, Box, TextField, Button, Snackbar, Alert, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const API_URL = "https://localhost:7021/api";

const SignInPage = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();

    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError("");

        try {
            const res = await axios.post(`${API_URL}/auth/login`, data);

            sessionStorage.setItem("token", res.data.token);
            window.dispatchEvent(new Event("storage"));
            const decoded = jwtDecode(res.data.token);
            const role = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
            sessionStorage.setItem("role", role);

            if (res.status === 200) {
                setSnackbarMessage('Login successful!');
                setSnackbarSeverity('success');
                setOpenSnackbar(true);

                setTimeout(() => {
                    navigate("/mainpage");
                }, 2000);
            }

        } catch (err) {
            console.error(err);
            setServerError("Username or password is incorrect");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0E0E0E"
        }}>
            <Container maxWidth="sm">
                <Box sx={{
                    backdropFilter: "blur(16px)",
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "20px",
                    p: 4,
                    boxShadow: "0 4px 24px rgba(0,0,0,0.4)"
                }}>

                    <Typography variant="h4" textAlign="center" mb={3}
                        sx={{ fontWeight: 600, color: "rgba(255,255,255,0.92)" }}>
                        Sign In
                    </Typography>

                    {serverError && (
                        <Alert severity="error" sx={{ mb: 2, textAlign: "center" }}>
                            {serverError}
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <TextField
                            {...register("username", {
                                required: "Username is required",
                                minLength: { value: 3, message: "Minimum 3 characters" }
                            })}
                            label="Username"
                            fullWidth
                            margin="normal"
                            error={!!errors.username}
                            helperText={errors.username?.message}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    backdropFilter: "blur(4px)",
                                    background: "rgba(255,255,255,0.04)",
                                    borderRadius: 2,
                                },
                            }}
                        />

                        <TextField
                            {...register("password", { required: "Password is required" })}
                            label="Password"
                            type="password"
                            fullWidth
                            margin="normal"
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    backdropFilter: "blur(4px)",
                                    background: "rgba(255,255,255,0.04)",
                                    borderRadius: 2,
                                },
                            }}
                        />

                        <Button
                            type="submit"
                            fullWidth
                            size="large"
                            disabled={loading}
                            sx={{
                                mt: 2,
                                borderRadius: 2,
                                background: "#9BBDF2",
                                fontWeight: 600,
                                color: "#000",
                                "&:hover": { background: "#8FB3ED" }
                            }}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </Button>
                    </form>

                    <Box textAlign="center" mt={3}>
                        <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.6)" }}>
                            Don't have an account?{" "}
                            <a href="/signup" style={{ textDecoration: "none", color: "#9BBDF2" }}>
                                Sign Up
                            </a>
                        </Typography>
                    </Box>
                </Box>

                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={4000}
                    onClose={() => setOpenSnackbar(false)}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                >
                    <Alert
                        onClose={() => setOpenSnackbar(false)}
                        severity={snackbarSeverity}
                        sx={{ width: "100%", textAlign: "center" }}
                    >
                        {snackbarMessage}
                    </Alert>
                </Snackbar>
            </Container>
        </Box>
    );
};

export default SignInPage;
