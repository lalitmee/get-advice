import { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, CircularProgress, Dialog, DialogContent, DialogTitle, List, ListItemButton, Paper, TextField, Typography } from '@mui/material';

export default function SearchAdvice() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!query.trim()) { setResults([]); setMessage(''); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`https://api.adviceslip.com/advice/search/${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        setResults(data.slips || []);
        setMessage(data.message?.text || '');
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') { setResults([]); setMessage('Search failed. Please try again.'); }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h3" component="h1" gutterBottom>Search Advice</Typography>
      <TextField fullWidth label="Search for advice" value={query} onChange={event => setQuery(event.target.value)} />
      {loading && <CircularProgress sx={{ mt: 2 }} />}
      {message && <Typography sx={{ mt: 2 }} role="status">{message}</Typography>}
      <List>{results.map(item => (
        <Paper key={item.slip_id} sx={{ my: 1 }}>
          <ListItemButton onClick={() => setSelected(item)}>{item.advice}</ListItemButton>
        </Paper>
      ))}</List>
      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} fullWidth maxWidth="sm">
        <DialogTitle>Advice</DialogTitle>
        <DialogContent><Typography>{selected?.advice}</Typography></DialogContent>
      </Dialog>
    </Box>
  );
}
