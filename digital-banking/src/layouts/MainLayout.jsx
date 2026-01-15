import NotificationToast from "../components/Profile/NotificationToast.jsx";

export default function MainLayout({ children }) {
    return (
        <>
            <NotificationToast />
            {children}
        </>
    );
}
