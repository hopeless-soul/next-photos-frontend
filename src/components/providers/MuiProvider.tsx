'use client';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import MuiRegistry from './MuiRegistry';

const theme = createTheme({
    palette: { mode: 'dark' },
});

export default function MuiProvider({ children }: { children: React.ReactNode }) {
    return (
        <MuiRegistry>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </MuiRegistry>
    );
}