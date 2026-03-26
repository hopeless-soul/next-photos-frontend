'use client';

import Navbar from "@/components/layout/navbar";
import { Box } from "@mui/material";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Box sx={{
                position: 'absolute', minWidth: '100vw'
            }}>
                <Navbar />
            </Box>
            
            <Box sx={{ display: 'flex', flex: 1 }}>
                <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>
                    {children}
                </Box>
            </Box>
        </Box>  
    )
}