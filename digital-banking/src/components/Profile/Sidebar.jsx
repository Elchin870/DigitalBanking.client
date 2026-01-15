import React, { useState } from "react";
import { Drawer, List, ListItemButton, ListItemText, Toolbar, useMediaQuery, IconButton, Box } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Sidebar = () => {
    const theme = useTheme();
    const navigate = useNavigate();
    const isMobile = !useMediaQuery(theme.breakpoints.up("md"));
    const [open, setOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await axios.post(
                "https://localhost:7021/api/auth/logout"    
            );

            sessionStorage.removeItem("token");

            navigate("/");
        } catch (err) {
            console.error("Logout failed:", err);
            alert("Logout failed. Please try again.");
        }
    };

    const menuItems = [
        { label: "Main", to: "/mainpage" },
        { label: "Profile", to: "/profile" },
        { label: "Chat", to: "/chat" },
        { label: "Logout", action: handleLogout },
    ];

    const SidebarContent = (
        <Box sx={{ width: 240, p: 2 }}>
            <List>
                {menuItems.map((item) => (
                    <ListItemButton
                        key={item.label}
                        onClick={() => {
                            if (item.action) {
                                item.action();
                            } else if (item.to) {
                                navigate(item.to);
                            }
                            setOpen(false);
                        }}
                    >
                        <ListItemText primary={item.label} />
                    </ListItemButton>
                ))}
            </List>
        </Box>
    );

    return (
        <>
            {isMobile ? (
                <>
                    <Toolbar
                        sx={{
                            position: "fixed",
                            left: 0,
                            top: 0,
                            zIndex: 1200,
                            bgcolor: "background.paper",
                        }}
                    >
                        <IconButton color="inherit" onClick={() => setOpen(true)}>
                            <MenuIcon />
                        </IconButton>
                    </Toolbar>
                    <Drawer open={open} onClose={() => setOpen(false)}>
                        {SidebarContent}
                    </Drawer>
                </>
            ) : (
                <Drawer variant="permanent" open>
                    {SidebarContent}
                </Drawer>
            )}
        </>
    );
};

export default Sidebar;
