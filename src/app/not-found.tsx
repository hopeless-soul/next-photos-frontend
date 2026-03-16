'use client';
// Fixed: Converted to client component to use useTheme hook
// Issue: Function-based sx props like sx={(theme) => {...)} cannot be serialized during prerendering
import { Box, Typography, Button, useTheme } from "@mui/material";
import Link from "next/link";
import { alpha } from "@mui/material/styles";

export default function NotFound() {
    // Use theme hook instead of accessing theme via sx function parameter
    const theme = useTheme();

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                position: "relative",
                background: theme.palette.background.default,
            }}
        >
            <Box
                sx={{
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
                }}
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