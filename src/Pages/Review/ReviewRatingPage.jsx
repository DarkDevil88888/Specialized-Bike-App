// src/pages/ReviewRatingPage.jsx
import {
  Box,
  Container,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  Flex,
  Icon,
} from '@chakra-ui/react';
import { useState } from 'react';
import { MdRateReview, MdViewList } from 'react-icons/md';
import ReviewDashboard from './ReviewDashboard';
import ReviewForm from './ReviewForm';

export const ReviewRatingPage = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState(0);

  const handleReviewSubmitted = () => {
    setRefreshTrigger(prev => prev + 1);
    setActiveTab(1);
  };

  return (
    <Box minH="100vh" bg="rgb(38, 38, 38)">
      <Container maxW="100%" px={0} py={0}>
        {/* Header Background */}
        <Box bg="rgba(0, 0, 0, 0.2)" py={12} textAlign="center" color="white" >
          <Flex justify="center" align="center" gap={3} mb={4} >
            <Icon as={MdRateReview} w={10} h={10} color='white'/>
          </Flex>
          <Box fontSize="3xl" fontWeight="bold" mb={2} fontFamily="Raleway, sans-serif" color="white" >
            Reviews & Ratings Management
          </Box>
          <Box fontSize="lg" opacity={0.95} color="gray.400">
            Share your experience and read what others think
          </Box>
        </Box>

        {/* Main Content */}
        <Container maxW="7xl" py={12}>
          <Box bg="white" borderRadius="2xl" boxShadow="2xl" overflow="hidden">
            <Tabs
              variant="soft-rounded"
              colorScheme="green"
              index={activeTab}
              onChange={setActiveTab}
            >
              <TabList
              bg='rgb(28, 28, 28)'
                p={4}
                borderBottom="1px solid"
                borderColor="gray.700"
              >
                <Tab
                  flex={1}
                  _selected={{
                    boxShadow: 'sm',
                    color: 'green.600',
                  }}
                  _hover={{ cursor: 'pointer', color: 'red' }}
                  color="gray.400"
                >
                  <Icon as={MdRateReview} mr={2} />
                  Write Review
                  <Badge ml={2} colorScheme="green">
                    New
                  </Badge>
                </Tab>
                <Tab
                  flex={1}
                  _selected={{
                    boxShadow: 'sm',
                    color: 'green.600',
                  }}
                  _hover={{ cursor: 'pointer', color: 'red' }}
                  color="gray.400"
                >
                  <Icon as={MdViewList} mr={2} />
                  Browse Reviews
                </Tab>
              </TabList>

              <TabPanels>
                {/* Submit Review Tab */}
                <TabPanel p={0}>
                  <ReviewForm onSubmitSuccess={handleReviewSubmitted} />
                </TabPanel>

                {/* Reviews Dashboard Tab */}
                <TabPanel p={0}>
                  <ReviewDashboard refresh={refreshTrigger} />
                </TabPanel>
              </TabPanels>
            </Tabs>
          </Box>
        </Container>

        {/* Footer */}
        <Box
          bg="rgba(0, 0, 0, 0.2)"
          color="white"
          py={8}
          textAlign="center"
          mt={12}
        >
          <Box fontSize="sm" opacity={0.9}>
            © 2025 Review & Rating System. All rights reserved.
          </Box>
          <Box fontSize="xs" opacity={0.7} mt={2}>
            Your honest reviews help us improve and help customers make better decisions
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default ReviewRatingPage;