import { Box, Typography, Button } from "@mui/material";
import Link from "next/link";
import { alpha } from "@mui/material/styles";

export default function NotFound() {
    return (
        <Box
            sx={(theme) => ({
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                position: "relative",
                background: theme.palette.background.default,
            })}
        >
            <Box
                sx={(theme) => ({
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background: `linear-gradient(
            to bottom,
            ${alpha(theme.palette.background.default, 0.85)} 0%,
            ${alpha(theme.palette.background.default, 0)} 40%,
            ${alpha(theme.palette.background.default, 0)} 60%,
            ${alpha(theme.palette.background.default, 0.85)} 100%
          )`,
                })}
            />

            <Box sx={{ zIndex: 1 }}>
                <Typography variant="h2" fontWeight={700}>
                    404
                </Typography>

                <Typography variant="body1" color="text.secondary" mb={3}>
                    The page you are looking for does not exist.
                </Typography>

                <Button component={Link} href="/" variant="contained">
                    Back to home
                </Button>
            </Box>
        </Box>
    );
}