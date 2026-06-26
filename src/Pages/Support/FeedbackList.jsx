// src/components/FeedbackList.jsx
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
  TabPanels,
  Tab,
  TabPanel,
  Spinner,
  Center,
  Icon,
} from '@chakra-ui/react';
import { useState, useEffect, useCallback } from 'react';
import { MdSearch, MdRefresh } from 'react-icons/md';
import FeedbackCard from './FeedbackCard';
import { feedbackService } from './feedbackService';

export const FeedbackList = ({ refresh }) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [filteredFeedbacks, setFilteredFeedbacks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRating, setSelectedRating] = useState('all');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    avgRating: 0,
    highestRating: 0,
  });

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await feedbackService.getAllFeedbacks();
      setFeedbacks(data);
      calculateStats(data);
    } catch (error) {
      console.error('Failed to fetch feedbacks:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const filterFeedbacks = useCallback(() => {
    let filtered = [...feedbacks];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (fb) =>
          fb.name.toLowerCase().includes(query) ||
          fb.email.toLowerCase().includes(query) ||
          fb.subject.toLowerCase().includes(query) ||
          fb.message.toLowerCase().includes(query)
      );
    }

    // Filter by rating
    if (selectedRating !== 'all') {
      filtered = filtered.filter((fb) => fb.rating === parseInt(selectedRating));
    }

    setFilteredFeedbacks(filtered);
  }, [searchQuery, selectedRating, feedbacks]);

  useEffect(() => {
    fetchFeedbacks();
  }, [refresh, fetchFeedbacks]);

  useEffect(() => {
    filterFeedbacks();
  }, [searchQuery, selectedRating, feedbacks, filterFeedbacks]);



  const calculateStats = (data) => {
    if (data.length === 0) {
      setStats({ total: 0, avgRating: 0, highestRating: 0 });
      return;
    }

    const total = data.length;
    const sumRating = data.reduce((acc, fb) => acc + (fb.rating || 0), 0);
    const avgRating = (sumRating / total).toFixed(1);
    const highestRating = Math.max(...data.map(fb => fb.rating || 0));

    setStats({ total, avgRating, highestRating });
  };



  const handleDeleteFeedback = (id) => {
    setFeedbacks(prev => prev.filter(fb => fb.id !== id));
  };

  const handleRefresh = () => {
    fetchFeedbacks();
  };

  if (loading) {
    return (
      <Center minH="400px">
        <VStack spacing={4}>
          <Spinner size="xl" color="white" />
          <Text color="gray.400">Loading feedbacks...</Text>
        </VStack>
      </Center>
    );
  }

  return (
    <Container maxW="6xl" py={{ base: 8, md: 12 }} bg="rgb(38, 38, 38)" minH="100vh">
      <VStack spacing={8} align="start" width="100%">
        {/* Header */}
        <VStack spacing={4} align="start" width="100%">
          <Heading as="h2" size="lg" color="white" fontFamily="Raleway, sans-serif">
            Feedback Dashboard 📊
          </Heading>
          <Text color="gray.400">
            View and manage all collected feedback
          </Text>
        </VStack>

        {/* Statistics */}
        <SimpleGrid columns={{ base: 1, md: 3 }} gap={6} width="100%">
          <Box
            bg="gradient"
            bgGradient="linear(to-r, blue.400, blue.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Text fontSize="sm" opacity={0.9} mb={2}>
              Total Feedbacks
            </Text>
            <Text fontSize="3xl" fontWeight="bold">
              {stats.total}
            </Text>
          </Box>

          <Box
            bg="gradient"
            bgGradient="linear(to-r, green.400, green.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Text fontSize="sm" opacity={0.9} mb={2}>
              Average Rating
            </Text>
            <Text fontSize="3xl" fontWeight="bold">
              {stats.avgRating} ⭐
            </Text>
          </Box>

          <Box
            bg="gradient"
            bgGradient="linear(to-r, yellow.400, yellow.600)"
            p={6}
            borderRadius="lg"
            color="white"
            boxShadow="md"
          >
            <Text fontSize="sm" opacity={0.9} mb={2}>
              Highest Rating
            </Text>
            <Text fontSize="3xl" fontWeight="bold">
              {stats.highestRating}/5
            </Text>
          </Box>
        </SimpleGrid>

        {/* Controls */}
        <Box width="100%" bg="rgb(28, 28, 28)" p={6} borderRadius="lg" boxShadow="md" border="1px solid" borderColor="gray.700">
          <VStack spacing={4} align="start" width="100%">
            {/* Search Bar */}
            <Box width="100%">
              <HStack>
                <Icon as={MdSearch} color="gray.400" />
                <Input
                  placeholder="Search by name, email, subject, or message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  focusBorderColor="blue.500"
                  bg="gray.800"
                  color="white"
                  borderColor="gray.700"
                  _placeholder={{ color: 'gray.500' }}
                />
                <Button
                  leftIcon={<MdRefresh />}
                  onClick={handleRefresh}
                  colorScheme="blue"
                  variant="outline"
                >
                  Refresh
                </Button>
              </HStack>
            </Box>

            {/* Rating Filter Tabs */}
            <Tabs
              variant="soft-rounded"
              colorScheme="blue"
              width="100%"
              onChange={(index) => {
                const ratings = ['all', '5', '4', '3', '2', '1'];
                setSelectedRating(ratings[index]);
              }}
            >
              <TabList>
                <Tab>All Ratings</Tab>
                <Tab>5 Stars ⭐⭐⭐⭐⭐</Tab>
                <Tab>4 Stars ⭐⭐⭐⭐</Tab>
                <Tab>3 Stars ⭐⭐⭐</Tab>
                <Tab>2 Stars ⭐⭐</Tab>
                <Tab>1 Star ⭐</Tab>
              </TabList>
              <TabPanels>
                <TabPanel></TabPanel>
                <TabPanel></TabPanel>
                <TabPanel></TabPanel>
                <TabPanel></TabPanel>
                <TabPanel></TabPanel>
                <TabPanel></TabPanel>
              </TabPanels>
            </Tabs>
          </VStack>
        </Box>

        {/* Feedback List */}
        {filteredFeedbacks.length > 0 ? (
          <SimpleGrid columns={{ base: 1 }} spacing={6} width="100%">
            {filteredFeedbacks.map((feedback) => (
              <FeedbackCard
                key={feedback.id}
                feedback={feedback}
                onDelete={handleDeleteFeedback}
              />
            ))}
          </SimpleGrid>
        ) : (
          <Center width="100%" minH="300px" bg="rgb(28, 28, 28)" borderRadius="lg" border="1px solid" borderColor="gray.700">
            <VStack spacing={2}>
              <Text fontSize="lg" color="gray.400" fontWeight="600">
                No feedbacks found
              </Text>
              <Text fontSize="sm" color="gray.500">
                {searchQuery && 'Try adjusting your search query or'}
                {selectedRating !== 'all' && ' Try a different rating or'}
                {!searchQuery && selectedRating === 'all' && 'Be the first to submit feedback!'}
              </Text>
            </VStack>
          </Center>
        )}

        {/* Footer Stats */}
        <Box width="100%" textAlign="center" py={4}>
          <Text fontSize="sm" color="gray.600">
            Showing {filteredFeedbacks.length} of {feedbacks.length} feedbacks
          </Text>
        </Box>
      </VStack>
    </Container>
  );
};

export default FeedbackList;