import Navbar from "@/components/layout/navbar";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function Home() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '80vh' }}>
      <Navbar />
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={700}>
            Photos feed app
          </Typography>
          <Typography variant="body1" color="text.secondary" mt={1}>
            Welcome to the Home page!
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}