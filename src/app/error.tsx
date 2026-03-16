"use client";
// Fixed: Converted to client component to use useTheme hook
// Issue: Function-based sx props like sx={(theme) => {...)} cannot be serialized during prerendering
import { Box, Typography, Button, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error;
    reset: () => void;
}) {
    // Use theme hook instead of accessing theme via sx function parameter
    const theme = useTheme();
    console.error(error);

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                textAlign: "center",
                background: theme.palette.background.default,
            }}
        >
            {/* gradient mask */}
            <Box
                sx={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background: `linear-gradient(
            to bottom,
                ${alpha(theme.palette.background.default, 0.9)} 0%,
                ${alpha(theme.palette.background.default, 0)} 35%,
                ${alpha(theme.palette.background.default, 0)} 65%,
                ${alpha(theme.palette.background.default, 0.9)} 100%
            )`,
                }}
            />

            <Box sx={{ zIndex: 1 }}>
                <Typography variant="h3" fontWeight={700} gutterBottom>
                    Something went wrong
                </Typography>

                <Typography variant="body1" color="text.secondary" mb={3}>
                    An unexpected error occurred while loading this page.
                </Typography>

                <Button variant="contained" href="/">
                    Back to home page
                </Button>
            </Box>
        </Box >
    );
}