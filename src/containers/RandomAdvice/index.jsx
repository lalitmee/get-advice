import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Button, CircularProgress, Typography } from '@mui/material';
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded';
import Advice from '../../components/Advice/Advice';

export default function RandomAdvice() {
  const [advice, setAdvice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const loadAdvice = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get('https://api.adviceslip.com/advice', { params: { t: Date.now() } });
      setAdvice(data.slip.advice);
    } catch {
      setError('Could not load advice. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { loadAdvice(); }, [loadAdvice]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <Advice advice={advice} />
      {error && <Typography role="alert" color="error">{error}</Typography>}
      <Button variant="contained" color="secondary" onClick={loadAdvice} disabled={loading} aria-label="Get another advice">
        {loading ? <CircularProgress size={24} color="inherit" /> : <NavigateNextRoundedIcon />}
      </Button>
    </Box>
  );
}
