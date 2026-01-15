import React, { useEffect, useState } from "react";
import axios from "axios";
import {
    Box, TextField, Button, Paper, Typography, Avatar,
    CircularProgress, Snackbar, Alert
} from "@mui/material";
import Sidebar from "./Sidebar";
import { useForm } from "react-hook-form";

const ProfilePage = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const { register, handleSubmit, setValue, formState: { errors } } = useForm();

    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    const handleSnackbarClose = () =>
        setSnackbar({ ...snackbar, open: false });

    const getAuthHeader = () => ({
        Authorization: `Bearer ${sessionStorage.getItem("token")}`,
    });

    const fetchProfile = async () => {
        try {
            const res = await axios.get(
                "https://localhost:7021/api/profile/get-profile-info",
                { headers: getAuthHeader() }
            );
            setProfile(res.data);

            Object.entries(res.data).forEach(([key, value]) => {
                setValue(key, value);
            });

        } catch {
            setSnackbar({ open: true, message: "Profile info cannot be fetch", severity: "error" });
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const onSubmit = async (data) => {
        try {
            await axios.put(
                "https://localhost:7021/api/profile/update-profile",
                {
                    firstname: data.firstname,
                    lastname: data.lastname,
                    address: data.address,
                    age: data.age,
                    photoUrl: data.photoUrl,
                    email: data.email,
                    userName: data.userName
                },
                { headers: getAuthHeader() }
            );

            setSnackbar({ open: true, message: "Profile updated successfully!", severity: "success" });
        } catch {
            setSnackbar({ open: true, message: "Profile cannot updated!", severity: "error" });
        }
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            const res = await axios.post(
                "https://localhost:7021/api/profile/avatar",
                formData,
                { headers: getAuthHeader() }
            );
            setProfile({ ...profile, photoUrl: res.data.photoUrl });
            setValue("photoUrl", res.data.photoUrl);

            setSnackbar({ open: true, message: "Photo updated!", severity: "success" });
        } catch {
            setSnackbar({ open: true, message: "Photo cannot updated!", severity: "error" });
        }
    };

    if (loading) return <CircularProgress />;

    return (
        <Box sx={{ display: "flex" }}>
            <Sidebar />

            <Box sx={{ p: 4, flexGrow: 1, display: "flex", justifyContent: "center" }}>
                <Paper sx={{ p: 4, width: 500 }}>
                    <Typography variant="h5" mb={2}>
                        Profile Information
                    </Typography>

                    <Box sx={{ textAlign: "center", mb: 2 }}>
                        <Avatar
                            src={profile.photoUrl || ""}
                            sx={{ width: 100, height: 100, margin: "auto", mb: 1 }}
                        />
                        <Button variant="contained" component="label">
                            Change Photo
                            <input hidden accept="image/*" type="file" onChange={handleAvatarChange} />
                        </Button>
                    </Box>

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <TextField
                            label="Firstname"
                            fullWidth
                            margin="normal"
                            {...register("firstname", { required: "Firstname cannot be empty" })}
                            error={!!errors.firstname}
                            helperText={errors.firstname?.message}
                        />

                        <TextField
                            label="Lastname"
                            fullWidth
                            margin="normal"
                            {...register("lastname", { required: "Lastname cannot be empty" })}
                            error={!!errors.lastname}
                            helperText={errors.lastname?.message}
                        />

                        <TextField
                            label="Address"
                            fullWidth
                            margin="normal"
                            {...register("address", { required: "Address cannot be empty" })}
                            error={!!errors.address}
                            helperText={errors.address?.message}
                        />

                        <TextField
                            label="Age"
                            type="number"
                            fullWidth
                            margin="normal"
                            {...register("age", {
                                required: "Age cannot be empty",
                                min: { value: 18, message: "Minimum yaş 18 olmalıdır" },
                                max: { value: 120, message: "Maximum yaş 120 olmalıdır" }
                            })}
                            error={!!errors.age}
                            helperText={errors.age?.message}
                        />

                        <TextField
                            label="Email"
                            fullWidth
                            margin="normal"
                            {...register("email")}
                            disabled
                        />

                        <TextField
                            label="Username"
                            fullWidth
                            margin="normal"
                            {...register("userName")}
                            disabled
                        />

                        <Button
                            variant="contained"
                            fullWidth
                            sx={{ mt: 2 }}
                            type="submit"
                        >
                            Save Changes
                        </Button>
                    </form>
                </Paper>
            </Box>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={handleSnackbarClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert severity={snackbar.severity} onClose={handleSnackbarClose} sx={{ width: "100%" }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default ProfilePage;
