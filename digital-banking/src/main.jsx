import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

const theme = createTheme({
    palette: {
        mode: "dark",
        background: {
            default: "#0E0E0E",
            paper: "rgba(255,255,255,0.06)",
        },
        primary: {
            main: "#9BBDF2",
        },
        text: {
            primary: "rgba(255,255,255,0.92)",
            secondary: "rgba(255,255,255,0.6)",
        },
    },
    shape: {
        borderRadius: 12,
    },
});


ReactDOM.createRoot(document.getElementById("root")).render(
    <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
    </ThemeProvider>
);
