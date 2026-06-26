// src/pages/FeedbackPage.jsx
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
import { MdEdit, MdViewList } from 'react-icons/md';
import FeedbackForm from './FeedbackForm';
import FeedbackList from './FeedbackList';

export const FeedbackPage = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState(0);

  const handleFeedbackSubmitted = () => {
    // Trigger refresh of feedback list
    setRefreshTrigger(prev => prev + 1);
    // Optionally switch to list view
    setActiveTab(1);
  };

  return (
    <Box minH="100vh" bg="rgb(38, 38, 38)">
      <Container maxW="100%" px={0} py={0}>
        {/* Header Background */}
        <Box bg="rgba(0, 0, 0, 0.2)" py={5} textAlign="center" color="white">
          <Flex justify="center" align="center" gap={3} mb={4}>
            <Icon as={MdEdit} w={8} h={8} />
          </Flex>
          <Box fontSize="3xl" fontWeight="bold" mb={2} _hover={{ cursor: 'pointer', color: 'red' }}>
            Feedback Management System
          </Box>
          <Box fontSize="lg" opacity={0.9}>
            Share your thoughts and help us improve
          </Box>
        </Box>

        {/* Main Content */}
        <Container maxW="7xl" py={12} bg="rgb(38, 38, 38)">
          <Box bg="rgb(28, 28, 28)" borderRadius="2xl" boxShadow="2xl" overflow="hidden" border="1px solid" borderColor="gray.700">
            <Tabs
              variant="soft-rounded"
              colorScheme="blue"
              index={activeTab}
              onChange={setActiveTab}
            >
              <TabList
                bg="rgb(28, 28, 28)"
                p={4}
                borderBottom="1px solid"
                borderColor="gray.700"
              >
                <Tab
                  flex={1}
                  _selected={{
                    boxShadow: 'sm',
                    color: 'blue.600',
                  }}
                  _hover={{ cursor: 'pointer', color: 'red' }}
                  color="gray.400"
                >
                  <Icon as={MdEdit} mr={2} />
                  Submit Feedback
                  <Badge ml={2} colorScheme="green">
                    New
                  </Badge>
                </Tab>
                <Tab
                  flex={1}
                  _selected={{
                    boxShadow: 'sm',
                    color: 'blue.600',
                  }}
                  _hover={{ cursor: 'pointer', color: 'red' }}
                  color="gray.400"
                >
                  <Icon as={MdViewList} mr={2} />
                  View All Feedbacks
                </Tab>
              </TabList>

              <TabPanels>
                {/* Submit Feedback Tab */}
                <TabPanel p={0}>
                  <FeedbackForm onSubmitSuccess={handleFeedbackSubmitted} />
                </TabPanel>

                {/* Feedback List Tab */}
                <TabPanel p={0}>
                  <FeedbackList refresh={refreshTrigger} />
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
          <Box fontSize="sm" opacity={0.8}>
            © 2024 Feedback System. All rights reserved.
          </Box>
          <Box fontSize="xs" opacity={0.6} mt={2}>
            Your feedback helps us deliver better experiences
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default FeedbackPage;