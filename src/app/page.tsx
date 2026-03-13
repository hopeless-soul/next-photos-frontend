"use client";
import Navbar from "@/components/layout/navbar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import RecentPosts from "@/components/home/RecentPosts";

import { alpha } from "@mui/material/styles";

export default function Home() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <Navbar />

      {/* Hero text */}
      <Box
        sx={{
          position: "absolute",
          top: "20vh",
          left: 0,
          right: 0,
          textAlign: "center",
          zIndex: 2,
        }}
      >
        <Typography variant="h3" fontWeight={700}>
          Photos feed app
        </Typography>

        <Typography variant="body1" color="text.secondary" mt={1}>
          Welcome to the Home page!
        </Typography>
      </Box>

      {/* RecentPosts window */}
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "60vh",
          overflow: "hidden",
          zIndex: 1,
        }}
      >
        <RecentPosts />

        {/* Gradient mask */}
        <Box
          sx={(theme) => ({
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background: `linear-gradient(
              to bottom,
              ${alpha(theme.palette.background.default, 1)} 0%,
              ${alpha(theme.palette.background.default, 0)} 35%,
              ${alpha(theme.palette.background.default, 0)} 65%,
              ${alpha(theme.palette.background.default, 1)} 100%
            )`,
          })}
        />
      </Box>
    </Box>
  );
}