"use client";
import Navbar from "@/components/layout/navbar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";

export default function PrivacyPolicy() {
    const theme = useTheme();

    const sections = [
        {
            title: "Data Collection",
            content: "Our application accesses your Pinterest account via official API tokens only. We do not collect or store your Pinterest password."
        },
        {
            title: "Usage of Information",
            content: "Data retrieved from Pinterest (such as pins or boards) is used strictly for display within the app's interface and is not shared with third parties."
        },
        {
            title: "Storage",
            content: "Authentication tokens are stored locally in your browser's session and are cleared upon logout."
        }
    ];

    const contactEmail = 'r3al.hum4n@gmail.com';

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                bgcolor: "background.default",
            }}
        >
            <Navbar />

            {/* Hero Section */}
            <Box sx={{ pt: "15vh", pb: 4, textAlign: "center", zIndex: 2 }}>
                <Typography variant="h3" fontWeight={700}>
                    Privacy Policy
                </Typography>
                <Typography variant="body1" color="text.secondary" mt={1}>
                    Last updated: March 2026
                </Typography>
            </Box>

            {/* Content Window */}
            <Box
                sx={{
                    flexGrow: 1,
                    mx: "auto",
                    width: "100%",
                    maxWidth: "800px",
                    px: 3,
                    pb: 10,
                    overflowY: "auto",
                    position: "relative",
                }}
            >
                <Box
                    sx={{
                        p: 4,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.background.paper, 0.5),
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        backdropFilter: "blur(10px)",
                    }}
                >
                    {sections.map((section, index) => (
                        <Box key={index} sx={{ mb: 4 }}>
                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                {section.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                                {section.content}
                            </Typography>
                        </Box>
                    ))}

                    <Typography variant="caption" color="text.disabled">
                        Contact: [{contactEmail}]
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
}