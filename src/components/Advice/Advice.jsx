import { Card, CardContent, CardMedia, Typography } from '@mui/material';

export default function Advice({ advice }) {
  return (
    <Card sx={{ maxWidth: 800, width: '100%', mx: 'auto' }}>
      <CardMedia component="img" height="400" image="https://images.pexels.com/photos/2177009/pexels-photo-2177009.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Landscape" />
      <CardContent>
        <Typography variant="h4" component="h2" align="center">{advice || 'Find advice for today'}</Typography>
      </CardContent>
    </Card>
  );
}
