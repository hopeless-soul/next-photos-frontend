'use client';

import Navbar from "@/components/layout/navbar";
import { Box } from "@mui/material";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={{ height: '100vh', position: 'relative' }}>            
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
                <Navbar />
            </Box>

            <Box>
                {children}
            </Box>
        </Box>
    );
}