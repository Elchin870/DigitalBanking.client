import { Container, Box, TextField, Button, Snackbar, Alert, Avatar, Typography } from "@mui/material";
import PhotoCamera from "@mui/icons-material/PhotoCamera";
import { useForm } from "react-hook-form";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "https://localhost:7021/api";

const SignUpPage = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();

    const [avatar, setAvatar] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [serverError, setServerError] = useState("");
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');

    const navigate = useNavigate();

    const onAvatarChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setAvatar(file);
        setPreview(URL.createObjectURL(file));
    };

    const onSubmit = async (data) => {
        setLoading(true);
        setServerError("");

        try {
            const formData = new FormData();
            formData.append("Username", data.username);
            formData.append("Password", data.password);
            formData.append("Email", data.email);
            formData.append("Firstname", data.firstname);
            formData.append("Lastname", data.lastname);
            formData.append("Address", data.address);
            formData.append("Age", data.age);

            if (avatar) formData.append("avatar", avatar);

            const res = await axios.post(`${API_URL}/auth/register`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            if (res.status === 200) {
                setSnackbarMessage('Register successful!');
                setSnackbarSeverity('success');
                setOpenSnackbar(true);
                setTimeout(() => navigate("/"), 2000);
            }

        } catch (err) {
            if (err.response?.data?.errors) {
                const messages = Object.values(err.response.data.errors).flat().join("\n");
                setServerError(messages);
            } else {
                setServerError("Registration failed");
            }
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
                        Create Account
                    </Typography>

                    {serverError && (
                        <Alert severity="error" sx={{ mb: 2 }}>{serverError}</Alert>
                    )}

                    <Box textAlign="center" mb={3}>
                        <Avatar
                            src={preview}
                            sx={{
                                width: 110,
                                height: 110,
                                margin: "0 auto 14px",
                                border: "1px solid rgba(255,255,255,0.3)"
                            }}
                        />

                        <Button
                            variant="outlined"
                            component="label"
                            sx={{
                                borderRadius: 2,
                                fontWeight: 500,
                                color: "rgba(255,255,255,0.8)",
                                borderColor: "rgba(255,255,255,0.4)",
                                "&:hover": {
                                    borderColor: "rgba(255,255,255,0.8)",
                                }
                            }}
                            startIcon={<PhotoCamera />}
                        >
                            Upload Avatar
                            <input hidden type="file" accept="image/*" onChange={onAvatarChange} />
                        </Button>
                    </Box>

                    <form onSubmit={handleSubmit(onSubmit)}>
                        {[
                            { name: "firstname", label: "First Name" },
                            { name: "lastname", label: "Last Name" },
                            { name: "username", label: "Username" },
                            { name: "email", label: "Email", type: "email" },
                            { name: "password", label: "Password", type: "password" },
                            { name: "age", label: "Age", type: "number" },
                            { name: "address", label: "Address" },
                        ].map((field) => (
                            <TextField
                                key={field.name}
                                {...register(field.name, { required: `${field.label} is required` })}
                                label={field.label}
                                type={field.type || "text"}
                                fullWidth
                                margin="normal"
                                error={!!errors[field.name]}
                                helperText={errors[field.name]?.message}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        backdropFilter: "blur(4px)",
                                        background: "rgba(255,255,255,0.04)",
                                        borderRadius: 2,
                                    },
                                }}
                            />
                        ))}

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
                            {loading ? "Creating..." : "Sign Up"}
                        </Button>
                    </form>
                </Box>

                <Snackbar
                    open={openSnackbar}
                    autoHideDuration={3000}
                    onClose={() => setOpenSnackbar(false)}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                >
                    <Alert onClose={() => setOpenSnackbar(false)} severity={snackbarSeverity}
                        sx={{ width: "100%", textAlign: "center" }}
                    >
                        {snackbarMessage}
                    </Alert>
                </Snackbar>
            </Container>
        </Box>
    );
};

export default SignUpPage;
