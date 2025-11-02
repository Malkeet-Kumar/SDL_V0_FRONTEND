import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Button,
  Typography,
  useMediaQuery,
  useTheme,
  Stack,
  IconButton,
  Grid,
} from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

const Carousel = ({ clients, visibleCards }) => {
  const theme = useTheme();

  // Detect screen size using MUI's useMediaQuery
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // <600
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md')); // 600-900
  // Otherwise desktop

  const screenSize = isMobile ? 'mobile' : isTablet ? 'tablet' : 'pc';
  const visibleCount = visibleCards[screenSize];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  const handleImageError = useCallback((id) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  }, []);

  // Next slide
  const handleNext = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev + 1) % clients.length);
  }, [isTransitioning, clients.length]);

  // Previous slide
  const handlePrev = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev - 1 + clients.length) % clients.length);
  }, [isTransitioning, clients.length]);

  // Transition end simulation
  useEffect(() => {
    if (isTransitioning) {
      const timer = setTimeout(() => setIsTransitioning(false), 400);
      return () => clearTimeout(timer);
    }
  }, [isTransitioning]);

  // Auto-play every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isTransitioning) handleNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [handleNext, isTransitioning]);

  const visibleClients = Array.from({ length: visibleCount }).map((_, i) => {
    const idx = (currentIndex + i) % clients.length;
    return clients[idx];
  });

  return (
    <Box py={8} px={2}>
      <Box position="relative" sx={{ width: '100%' }} mx="auto">
        {/* Navigation Buttons */}
        <IconButton
          aria-label="Previous"
          onClick={handlePrev}
          disabled={isTransitioning}
          sx={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: 'translateY(-50%)',
            bgcolor: 'background.paper',
            boxShadow: 3,
            '&:hover': { bgcolor: 'grey.100' },
            opacity: isTransitioning ? 0.5 : 1,
            cursor: isTransitioning ? 'not-allowed' : 'pointer',
            zIndex: 10,
          }}
        >
          <ChevronLeft />
        </IconButton>

        <IconButton
          aria-label="Next"
          onClick={handleNext}
          disabled={isTransitioning}
          sx={{
            position: 'absolute',
            top: '50%',
            right: 0,
            transform: 'translateY(-50%)',
            bgcolor: 'background.paper',
            boxShadow: 3,
            '&:hover': { bgcolor: 'grey.100' },
            opacity: isTransitioning ? 0.5 : 1,
            cursor: isTransitioning ? 'not-allowed' : 'pointer',
            zIndex: 10,
          }}
        >
          <ChevronRight />
        </IconButton>

        <Grid
          container
          spacing={2}
          wrap="nowrap"
          mb={2}
          minWidth={'100%'}
          mx="auto"
          sx={{ overflow: 'hidden', width: '100%' }}
        >
          {visibleClients.map((client) => {
            const showFallback = imageErrors[client.id] || !client.logo;

            return (
              <Grid
                item
                key={client.id}
                sx={{
                  flex: `0 0 ${100 / visibleCount}%`,
                  maxWidth: `${100 / visibleCount}%`,
                  minWidth: `${100 / visibleCount}%`,
                }}
                mb={1}
              >
                <Box
                  sx={{
                    width: '100%',
                    height: 200,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    p: 1,
                    boxShadow: 1,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: 4,
                    },
                    overflow: 'hidden',
                  }}
                >
                  {showFallback ? (
                    <Box
                      sx={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textAlign: 'center',
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          color: client.color || 'text.secondary',
                          fontWeight: 'bold',
                          wordBreak: 'break-word',
                          width: '100%',
                          px: 2,
                        }}
                      >
                        {client.name}
                      </Typography>
                    </Box>
                  ) : (
                    <img
                      src={client.logo}
                      alt={client.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        // filter: 'grayscale(100%)',
                        transition: 'filter 0.3s ease',
                      }}
                      // onMouseEnter={(e) =>
                      //   (e.currentTarget.style.filter = 'grayscale(0%)')
                      // }
                      // onMouseLeave={(e) =>
                      //   (e.currentTarget.style.filter = 'grayscale(100%)')
                      // }
                      onError={() => handleImageError(client.id)}
                    />
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>

        {/* Progress Dots */}
        <Stack direction="row" spacing={1} justifyContent="center" mt={4}>
          {clients.map((_, index) => (
            <Button
              key={index}
              size="small"
              onClick={() => {
                if (!isTransitioning) {
                  setIsTransitioning(true);
                  setCurrentIndex(index);
                }
              }}
              sx={{
                minWidth: 8,
                width: currentIndex === index ? 32 : 8,
                height: 8,
                borderRadius: 4,
                bgcolor: currentIndex === index ? 'primary.main' : 'grey.300',
                transition: 'all 0.3s ease',
                '&:hover': {
                  bgcolor: currentIndex === index ? 'primary.dark' : 'grey.400',
                },
                px: 0,
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </Stack>
      </Box>
    </Box>
  );
};

Carousel.propTypes = {
  clients: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      logo: PropTypes.string,
      color: PropTypes.string,
    }),
  ).isRequired,
  visibleCards: PropTypes.shape({
    mobile: PropTypes.number.isRequired,
    tablet: PropTypes.number.isRequired,
    pc: PropTypes.number.isRequired,
  }).isRequired,
};

export default Carousel;
