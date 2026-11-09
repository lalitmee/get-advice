import { useState } from 'react';
import { AppBar, Box, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import SearchIcon from '@mui/icons-material/Search';
import RandomAdvice from '../RandomAdvice';
import SearchAdvice from '../SearchAdvice';

export default function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState('random');
  const chooseView = nextView => { setView(nextView); setDrawerOpen(false); };

  return (
    <>
      <AppBar position="static" color="primary">
        <Toolbar>
          <IconButton color="inherit" aria-label="Open menu" onClick={() => setDrawerOpen(true)}><MenuIcon /></IconButton>
          <Typography variant="h6" sx={{ ml: 2 }}>Get Advice</Typography>
        </Toolbar>
      </AppBar>
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 240 }} role="navigation">
          <List>
            <ListItemButton selected={view === 'random'} onClick={() => chooseView('random')}><ListItemIcon><ShuffleIcon /></ListItemIcon><ListItemText primary="Random Advice" /></ListItemButton>
            <ListItemButton selected={view === 'search'} onClick={() => chooseView('search')}><ListItemIcon><SearchIcon /></ListItemIcon><ListItemText primary="Search Advice" /></ListItemButton>
          </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ py: 4 }}>{view === 'random' ? <RandomAdvice /> : <SearchAdvice />}</Box>
    </>
  );
}
