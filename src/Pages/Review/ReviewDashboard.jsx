// src/components/ReviewDashboard.jsx
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Input,
  Button,
  SimpleGrid,
  Tabs,
  TabList,
  Tab,
  Spinner,
  Center,
  Icon,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
} from '@chakra-ui/react';
import { useState, useEffect, useCallback } from 'react';
import { MdSearch, MdRefresh, MdStar } from 'react-icons/md';
import ReviewCard from './ReviewCard';
import { reviewService } from './reviewService';

export const ReviewDashboard = ({ refresh }) => {
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRating, setSelectedRating] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    avgRating: 0,
    ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reviewService.getAllReviews();
      setReviews(data);
      calculateStats(data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const filterReviews = useCallback(() => {
    let filtered = [...reviews];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (review) =>
          review.reviewerName.toLowerCase().includes(query) ||
          review.productName.toLowerCase().includes(query) ||
          review.title.toLowerCase().includes(query) ||
          review.review.toLowerCase().includes(query)
      );
    }

    // Filter by rating
    if (selectedRating !== 'all') {
      filtered = filtered.filter((review) => review.rating === parseInt(selectedRating));
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((review) => review.category === selectedCategory);
    }

    setFilteredReviews(filtered);
  }, [reviews, searchQuery, selectedRating, selectedCategory]);

  useEffect(() => {
    fetchReviews();
  }, [refresh, fetchReviews]);

  useEffect(() => {
    filterReviews();
  }, [searchQuery, selectedRating, selectedCategory, reviews, filterReviews]);



  const calculateStats = (data) => {
    if (data.length === 0) {
      setStats({
        total: 0,
        avgRating: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      });
      return;
    }

    const total = data.length;
    const sumRating = data.reduce((acc, review) => acc + (review.rating || 0), 0);
    const avgRating = (sumRating / total).toFixed(1);

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    data.forEach(review => {
      if (review.rating) {
        distribution[review.rating]++;
      }
    });

    setStats({ total, avgRating, ratingDistribution: distribution });
  };



  const handleDeleteReview = (id) => {
    setReviews(prev => prev.filter(review => review.id !== id));
  };

  const handleHelpful = (id) => {
    setReviews(prev =>
      prev.map(review =>
        review.id === id
          ? { ...review, helpfulCount: (review.helpfulCount || 0) + 1 }
          : review
      )
    );
  };

  const handleRefresh = () => {
    fetchReviews();
  };

  if (loading) {
    return (
      <Center minH="400px" bg="rgb(38, 38, 38)">
        <VStack spacing={4}>
          <Spinner size="xl" color="white" />
          <Text color="gray.400">Loading reviews...</Text>
        </VStack>
      </Center>
    );
  }

  return (
    <Container maxW="7xl" py={{ base: 8, md: 12 }} bg="rgb(38, 38, 38)" minH="100vh">
      <VStack spacing={8} align="start" width="100%">
        {/* Header */}
        <VStack spacing={4} align="start" width="100%">
          <Heading as="h2" size="lg" color="white" fontFamily="Raleway, sans-serif">
            Reviews Dashboard 📊
          </Heading>
          <Text color="gray.400">
            Browse and manage all customer reviews
          </Text>
        </VStack>

        {/* Statistics Cards */}
        <SimpleGrid columns={{ base: 1, md: 4 }} gap={6} width="100%">
          <Box
            bg="gradient"
            bgGradient="linear(to-r, blue.400, blue.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Stat>
              <StatLabel>Total Reviews</StatLabel>
              <StatNumber fontSize="3xl">{stats.total}</StatNumber>
            </Stat>
          </Box>

          <Box
            bg="gradient"
            bgGradient="linear(to-r, green.400, green.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Stat>
              <StatLabel>Average Rating</StatLabel>
              <StatNumber fontSize="3xl">{stats.avgRating} ⭐</StatNumber>
            </Stat>
          </Box>

          <Box
            bg="gradient"
            bgGradient="linear(to-r, purple.400, purple.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Stat>
              <StatLabel>5-Star Reviews</StatLabel>
              <StatNumber fontSize="3xl">{stats.ratingDistribution[5]}</StatNumber>
            </Stat>
          </Box>

          <Box
            bg="gradient"
            bgGradient="linear(to-r, orange.400, orange.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Stat>
              <StatLabel>Low Ratings (&lt;3)</StatLabel>
              <StatNumber fontSize="3xl">
                {stats.ratingDistribution[1] + stats.ratingDistribution[2]}
              </StatNumber>
            </Stat>
          </Box>
        </SimpleGrid>

        {/* Rating Distribution */}
        <Box width="100%" bg="rgb(28, 28, 28)" p={6} borderRadius="lg" boxShadow="md" border="1px solid" borderColor="gray.700">
          <Heading as="h3" size="md" mb={6} color="white" fontFamily="Raleway, sans-serif">
            Rating Distribution
          </Heading>
          <VStack spacing={3} align="start" width="100%">
            {[5, 4, 3, 2, 1].map((rating) => (
              <HStack key={rating} width="100%" spacing={4}>
                <HStack spacing={2} minW="120px">
                  {[...Array(rating)].map((_, i) => (
                    <Icon key={i} as={MdStar} color="yellow.400" w={4} h={4} />
                  ))}
                  <Text fontSize="sm" fontWeight="600" color="gray.400">
                    ({stats.ratingDistribution[rating]})
                  </Text>
                </HStack>
                <Progress
                  value={
                    stats.total > 0
                      ? (stats.ratingDistribution[rating] / stats.total) * 100
                      : 0
                  }
                  width="100%"
                  colorScheme={
                    rating >= 4 ? 'green' : rating >= 3 ? 'orange' : 'red'
                  }
                  height="8px"
                  borderRadius="full"
                />
              </HStack>
            ))}
          </VStack>
        </Box>

        {/* Controls */}
        <Box width="100%" bg="rgb(28, 28, 28)" p={6} borderRadius="lg" boxShadow="md" border="1px solid" borderColor="gray.700">
          <VStack spacing={4} align="start" width="100%">
            {/* Search Bar */}
            <Box width="100%">
              <HStack>
                <Icon as={MdSearch} color="gray.400" />
                <Input
                  placeholder="Search by reviewer name, product, or title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  focusBorderColor="green.500"
                />
                <Button
                  leftIcon={<MdRefresh />}
                  onClick={handleRefresh}
                  colorScheme="green"
                  variant="outline"
                >
                  Refresh
                </Button>
              </HStack>
            </Box>

            {/* Filter Tabs */}
            <HStack width="100%" spacing={4}>
              <Text fontWeight="600" fontSize="sm">
                Filter by:
              </Text>
              <Tabs variant="soft-rounded" colorScheme="green" size="sm">
                <TabList>
                  <Tab onClick={() => setSelectedRating('all')}>All Ratings</Tab>
                  <Tab onClick={() => setSelectedRating('5')}>5 Stars</Tab>
                  <Tab onClick={() => setSelectedRating('4')}>4 Stars</Tab>
                  <Tab onClick={() => setSelectedRating('3')}>3 Stars</Tab>
                  <Tab onClick={() => setSelectedRating('2-')}>Low Ratings</Tab>
                </TabList>
              </Tabs>
            </HStack>
          </VStack>
        </Box>

        {/* Reviews List */}
        {filteredReviews.length > 0 ? (
          <SimpleGrid columns={{ base: 1 }} spacing={6} width="100%">
            {filteredReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onDelete={handleDeleteReview}
                onHelpful={handleHelpful}
              />
            ))}
          </SimpleGrid>
        ) : (
          <Center width="100%" minH="300px" bg="gray.50" borderRadius="lg">
            <VStack spacing={2}>
              <Text fontSize="lg" color="gray.600" fontWeight="600">
                No reviews found
              </Text>
              <Text fontSize="sm" color="gray.500">
                {searchQuery && 'Try adjusting your search query or'}
                {selectedRating !== 'all' && ' Try a different rating or'}
                {selectedCategory !== 'all' && ' Try a different category or'}
                {!searchQuery && selectedRating === 'all' && selectedCategory === 'all'
                  ? 'Be the first to submit a review!'
                  : ' adjust your filters'}
              </Text>
            </VStack>
          </Center>
        )}

      </VStack>
    </Container>
  );
};

export default ReviewDashboard;