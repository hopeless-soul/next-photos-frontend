'use client';
import {
    Drawer, List, ListItem, ListItemIcon, ListItemButton,
    ListItemText, Tooltip, Divider,
} from '@mui/material';
import {
    DashboardOutlined, PeopleOutlined, PhotoLibraryOutlined,
    ChevronRightOutlined, ChevronLeftOutlined,
} from '@mui/icons-material';
import { useState } from 'react';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';

const SIDEBAR_W = 220;
const COLLAPSED_W = 64;

const navItems = [
    { href: '/admin', label: 'Dashboard', icon: <DashboardOutlined /> },
    { href: '/admin/users', label: 'Users', icon: <PeopleOutlined /> },
    { href: '/admin/photos', label: 'Photos', icon: <PhotoLibraryOutlined /> },
];

export default function AdminSidebar() {
    const [expanded, setExpanded] = useState(false);
    const pathname = usePathname();
    const w = expanded ? SIDEBAR_W : COLLAPSED_W;

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: w, flexShrink: 0, transition: 'width .2s',
                '& .MuiDrawer-paper': {
                    width: w, transition: 'width .2s', overflowX: 'hidden',
                    position: 'relative', border: 'none',
                    borderRight: '1px solid', borderColor: 'divider',
                },
            }}
        >
            <List disablePadding>
                {navItems.map(item => (
                    <Tooltip key={item.href} title={expanded ? '' : item.label} placement="right">
                        <ListItem disablePadding>
                            <ListItemButton
                                component={NextLink}
                                href={item.href}
                                selected={pathname === item.href}
                                sx={{ px: 2, py: 1.5 }}
                            >
                                <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                                {expanded && <ListItemText primary={item.label} />}
                            </ListItemButton>
                        </ListItem>
                    </Tooltip>
                ))}
            </List>

            <Divider />

            <List disablePadding sx={{ mt: 'auto' }}>
                <ListItem disablePadding>
                    <ListItemButton onClick={() => setExpanded(p => !p)} sx={{ px: 2, py: 1.5 }}>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                            {expanded ? <ChevronLeftOutlined /> : <ChevronRightOutlined />}
                        </ListItemIcon>
                        {expanded && <ListItemText primary="Collapse" />}
                    </ListItemButton>
                </ListItem>
            </List>
        </Drawer>
    );
}