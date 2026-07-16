// src/pages/user/TripsList.jsx
import { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Divider,
  IconButton,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EventIcon from '@mui/icons-material/Event';
import PeopleIcon from '@mui/icons-material/People';
import ArrowBackIcon from '@mui/icons-material/ArrowBack'; // ✅ أيقونة الرجوع

const TripsList = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await api.get('/trips');
        let data = [];
        if (Array.isArray(response.data)) data = response.data;
        else if (response.data?.data) data = response.data.data;
        setTrips(data);
      } catch (error) {
        toast.error('فشل تحميل الرحلات');
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4, direction: 'rtl' }}>
      {/* ✅ زر الرجوع */}
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton
          onClick={() => navigate('/home')}
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 1,
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" fontWeight="bold" sx={{ fontFamily: 'Cairo' }}>
          استكشف الرحلات
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {trips.map((trip) => (
          <Grid item xs={12} sm={6} md={4} key={trip.id}>
            <Card sx={{ borderRadius: 4, transition: '0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
              <CardMedia
                component="img"
                height="200"
                image={trip.image || 'https://via.placeholder.com/400x200?text=No+Image'}
              />
              <CardContent>
                <Typography variant="h6" fontWeight="bold" sx={{ fontFamily: 'Cairo' }}>
                  {trip.trip_type || 'رحلة'}
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOnIcon fontSize="small" color="primary" />
                    <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
                      {trip.destination || 'غير محدد'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <EventIcon fontSize="small" color="primary" />
                    <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
                      {trip.start_time ? trip.start_time.split('T')[0] : 'غير محدد'}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PeopleIcon fontSize="small" color="primary" />
                    <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
                      {trip.available_seats || 0} / {trip.total_seats || 0} مقعد
                    </Typography>
                  </Box>
                </Stack>
                <Button
                  variant="contained"
                  fullWidth
                  sx={{ mt: 2, fontFamily: 'Cairo' }}
                  onClick={() => navigate(`/home/trips/${trip.id}`)}
                >
                  عرض التفاصيل
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default TripsList;



// // src/pages/user/TripsList.jsx
// import { useEffect, useState } from 'react';
// import { Box, Container, Typography, Grid, Card, CardMedia, CardContent, Button, Chip, CircularProgress, Stack, Divider } from '@mui/material';
// import { useNavigate } from 'react-router-dom';
// import api from '../../api/axios';
// import toast from 'react-hot-toast';
// import LocationOnIcon from '@mui/icons-material/LocationOn';
// import EventIcon from '@mui/icons-material/Event';
// import PeopleIcon from '@mui/icons-material/People';
// import AccessTimeIcon from '@mui/icons-material/AccessTime';

// const TripsList = () => {
//   const [trips, setTrips] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchTrips = async () => {
//       try {
//         const response = await api.get('/trips');
//         let data = [];
//         if (Array.isArray(response.data)) data = response.data;
//         else if (response.data?.data) data = response.data.data;
//         setTrips(data);
//       } catch (error) {
//         toast.error('فشل تحميل الرحلات');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchTrips();
//   }, []);

//   if (loading) return <CircularProgress />;

//   return (
//     <Container maxWidth="lg" sx={{ py: 4, direction: 'rtl' }}>
//       <Typography variant="h4" fontWeight="bold" sx={{ mb: 4, fontFamily: 'Cairo' }}>
//         استكشف الرحلات
//       </Typography>
//       <Grid container spacing={3}>
//         {trips.map((trip) => (
//           <Grid item xs={12} sm={6} md={4} key={trip.id}>
//             <Card sx={{ borderRadius: 4, transition: '0.3s', '&:hover': { transform: 'translateY(-4px)' } }}>
//               <CardMedia
//                 component="img"
//                 height="200"
//                 image={trip.image || 'https://via.placeholder.com/400x200?text=No+Image'}
//               />
//               <CardContent>
//                 <Typography variant="h6" fontWeight="bold" sx={{ fontFamily: 'Cairo' }}>
//                   {trip.trip_type || 'رحلة'}
//                 </Typography>
//                 <Stack spacing={1} sx={{ mt: 1 }}>
//                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                     <LocationOnIcon fontSize="small" color="primary" />
//                     <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
//                       {trip.destination || 'غير محدد'}
//                     </Typography>
//                   </Box>
//                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                     <EventIcon fontSize="small" color="primary" />
//                     <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
//                       {trip.start_time ? trip.start_time.split('T')[0] : 'غير محدد'}
//                     </Typography>
//                   </Box>
//                   <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
//                     <PeopleIcon fontSize="small" color="primary" />
//                     <Typography variant="body2" sx={{ fontFamily: 'Cairo' }}>
//                       {trip.available_seats || 0} / {trip.total_seats || 0} مقعد
//                     </Typography>
//                   </Box>
//                 </Stack>
//                 <Button
//                   variant="contained"
//                   fullWidth
//                   sx={{ mt: 2, fontFamily: 'Cairo' }}
//                   onClick={() => navigate(`/home/trips/${trip.id}`)}
//                 >
//                   عرض التفاصيل
//                 </Button>
//               </CardContent>
//             </Card>
//           </Grid>
//         ))}
//       </Grid>
//     </Container>
//   );
// };

// export default TripsList;