import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  Button,
  Flex,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  VStack,
  HStack,
  Input,
  Select,
  Spinner,
  useToast,
  Icon,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Divider,
} from '@chakra-ui/react';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import { FiCheck, FiX } from 'react-icons/fi';
import axios from 'axios';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerified, setFilterVerified] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const [selectedReview, setSelectedReview] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const fetchAllReviews = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await axios.get(`${API_URL}/reviews`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.reviews) {
        setReviews(response.data.reviews);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast({
        title: 'Error fetching reviews',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyReview = async (reviewId) => {
    try {
      const token = localStorage.getItem('token');

      await axios.patch(`${API_URL}/reviews/${reviewId}/verify`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReviews(reviews.map((r) => (r.id === reviewId ? { ...r, verified: true } : r)));
      toast({
        title: 'Review verified successfully',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
      onClose();
    } catch (error) {
      console.error('Error verifying review:', error);
      toast({
        title: 'Error verifying review',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const token = localStorage.getItem('token');

      await axios.delete(`${API_URL}/reviews/${reviewId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReviews(reviews.filter((r) => r.id !== reviewId));
      toast({
        title: 'Review deleted successfully',
        status: 'success',
        duration: 2000,
        isClosable: true,
      });
      onClose();
    } catch (error) {
      console.error('Error deleting review:', error);
      toast({
        title: 'Error deleting review',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.User?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.User?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.User?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.Product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesVerified =
      filterVerified === 'all' ||
      (filterVerified === 'verified' && review.verified) ||
      (filterVerified === 'unverified' && !review.verified);

    return matchesSearch && matchesVerified;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReviews = filteredReviews.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);

  const StarDisplay = ({ rating }) => (
    <HStack gap={1}>
      {[...Array(5)].map((_, i) => (
        <Icon
          key={i}
          as={i < rating ? AiFillStar : AiOutlineStar}
          color={i < rating ? 'yellow.400' : 'gray.600'}
          w={3}
          h={3}
        />
      ))}
    </HStack>
  );

  const getStats = () => {
    const totalReviews = reviews.length;
    const verifiedReviews = reviews.filter((r) => r.verified).length;
    const averageRating = totalReviews > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
      : 0;

    return { totalReviews, verifiedReviews, averageRating };
  };

  const stats = getStats();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minH="100vh">
        <Spinner color="yellow.400" size="lg" />
      </Box>
    );
  }

  return (
    <Box bg="rgb(38, 38, 38)" p={6} borderRadius="lg" shadow="xl" border="1px" borderColor="gray.700">
      {/* Header */}
      <Heading size="lg" mb={6} fontFamily="Raleway, sans-serif" color="white">
        📋 Review Management
      </Heading>

      {/* Stats */}
      <Flex gap={4} mb={8} flexWrap="wrap">
        <Box bg="rgb(28, 28, 28)" p={4} borderRadius="md" border="1px solid" borderColor="gray.700" flex={1} minW="150px">
          <Text fontSize="sm" color="gray.400">Total Reviews</Text>
          <Text fontSize="2xl" fontWeight="bold" color="white">{stats.totalReviews}</Text>
        </Box>
        <Box bg="rgb(28, 28, 28)" p={4} borderRadius="md" border="1px solid" borderColor="gray.700" flex={1} minW="150px">
          <Text fontSize="sm" color="gray.400">Verified Reviews</Text>
          <Text fontSize="2xl" fontWeight="bold" color="green.400">{stats.verifiedReviews}</Text>
        </Box>
        <Box bg="rgb(28, 28, 28)" p={4} borderRadius="md" border="1px solid" borderColor="gray.700" flex={1} minW="150px">
          <Text fontSize="sm" color="gray.400">Average Rating</Text>
          <Text fontSize="2xl" fontWeight="bold" color="yellow.400">{stats.averageRating} ⭐</Text>
        </Box>
        <Box bg="rgb(28, 28, 28)" p={4} borderRadius="md" border="1px solid" borderColor="gray.700" flex={1} minW="150px">
          <Text fontSize="sm" color="gray.400">Pending Review</Text>
          <Text fontSize="2xl" fontWeight="bold" color="orange.400">
            {stats.totalReviews - stats.verifiedReviews}
          </Text>
        </Box>
      </Flex>

      {/* Search and Filter */}
      <Flex gap={4} mb={6} flexDirection={{ base: 'column', md: 'row' }}>
        <Input
          placeholder="Search by user name, email, or product..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          bg="gray.800"
          borderColor="gray.700"
          color="white"
          _focus={{ borderColor: 'yellow.400', boxShadow: '0 0 0 1px #f6d04d' }}
          _placeholder={{ color: 'gray.500' }}
          flex={1}
        />
        <Select
          value={filterVerified}
          onChange={(e) => {
            setFilterVerified(e.target.value);
            setCurrentPage(1);
          }}
          bg="gray.800"
          borderColor="gray.700"
          color="white"
          w={{ base: '100%', md: '200px' }}
        >
          <option value="all">All Reviews</option>
          <option value="verified">Verified Only</option>
          <option value="unverified">Pending Approval</option>
        </Select>
      </Flex>

      {/* Reviews Table */}
      {filteredReviews.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text color="gray.400">No reviews found</Text>
        </Box>
      ) : (
        <>
          <Box overflowX="auto">
            <Table variant="simple" colorScheme="whiteAlpha" size="sm">
              <Thead>
                <Tr>
                  <Th color="gray.400">User</Th>
                  <Th color="gray.400">Product</Th>
                  <Th color="gray.400">Rating</Th>
                  <Th color="gray.400">Comment</Th>
                  <Th color="gray.400">Status</Th>
                  <Th color="gray.400">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {currentReviews.map((review) => (
                  <Tr key={review.id} _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}>
                    <Td fontSize="sm">
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="bold" color="white">
                          {review.User?.firstName} {review.User?.lastName}
                        </Text>
                        <Text fontSize="xs" color="gray.400">
                          {review.User?.email}
                        </Text>
                      </VStack>
                    </Td>
                    <Td fontSize="sm">
                      <Text fontWeight="bold" color="white">
                        {review.Product?.name}
                      </Text>
                    </Td>
                    <Td>
                      <StarDisplay rating={review.rating} />
                    </Td>
                    <Td fontSize="xs" color="gray.300">
                      {review.comment ? review.comment.substring(0, 50) + '...' : 'No comment'}
                    </Td>
                    <Td>
                      <Badge
                        colorScheme={review.verified ? 'green' : 'orange'}
                        fontSize="xs"
                      >
                        {review.verified ? '✓ Verified' : 'Pending'}
                      </Badge>
                    </Td>
                    <Td>
                      <HStack gap={1} spacing={1}>
                        {!review.verified && (
                          <Button
                            size="xs"
                            leftIcon={<FiCheck />}
                            colorScheme="green"
                            onClick={() => {
                              setSelectedReview(review);
                              onOpen();
                            }}
                          >
                            Verify
                          </Button>
                        )}
                        <Button
                          size="xs"
                          leftIcon={<FiX />}
                          colorScheme="red"
                          onClick={() => {
                            setSelectedReview(review);
                            onOpen();
                          }}
                        >
                          Delete
                        </Button>
                      </HStack>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>

          {/* Pagination */}
          {totalPages > 1 && (
            <Flex justify="space-between" align="center" mt={6}>
              <Text color="gray.400" fontSize="sm">
                Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredReviews.length)} of{' '}
                {filteredReviews.length} reviews
              </Text>
              <HStack gt={2}>
                <Button
                  size="sm"
                  variant="outline"
                  colorScheme="gray"
                  isDisabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <Button
                    key={i + 1}
                    size="sm"
                    variant={currentPage === i + 1 ? 'solid' : 'outline'}
                    colorScheme={currentPage === i + 1 ? 'red' : 'gray'}
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant="outline"
                  colorScheme="gray"
                  isDisabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </Button>
              </HStack>
            </Flex>
          )}
        </>
      )}

      {/* Action Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay bg="rgba(0, 0, 0, 0.7)" />
        <ModalContent bg="rgb(38, 38, 38)" border="1px solid" borderColor="gray.700">
          <ModalHeader color="white">
            {selectedReview?.verified ? 'Delete Review' : 'Review Details'}
          </ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody color="white">
            {selectedReview && (
              <VStack align="start" spacing={4}>
                <Box>
                  <Text fontWeight="bold" color="gray.400" fontSize="sm">
                    User
                  </Text>
                  <Text>
                    {selectedReview.User?.firstName} {selectedReview.User?.lastName}
                  </Text>
                  <Text fontSize="sm" color="gray.400">
                    {selectedReview.User?.email}
                  </Text>
                </Box>
                <Divider borderColor="gray.600" />
                <Box>
                  <Text fontWeight="bold" color="gray.400" fontSize="sm">
                    Product
                  </Text>
                  <Text>{selectedReview.Product?.name}</Text>
                </Box>
                <Box>
                  <Text fontWeight="bold" color="gray.400" fontSize="sm">
                    Rating
                  </Text>
                  <HStack>
                    {[...Array(5)].map((_, i) => (
                      <Icon
                        key={i}
                        as={i < selectedReview.rating ? AiFillStar : AiOutlineStar}
                        color={i < selectedReview.rating ? 'yellow.400' : 'gray.600'}
                        w={5}
                        h={5}
                      />
                    ))}
                    <Text fontWeight="bold">{selectedReview.rating}/5</Text>
                  </HStack>
                </Box>
                {selectedReview.comment && (
                  <Box>
                    <Text fontWeight="bold" color="gray.400" fontSize="sm">
                      Comment
                    </Text>
                    <Text>{selectedReview.comment}</Text>
                  </Box>
                )}
              </VStack>
            )}
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            {selectedReview && !selectedReview.verified && (
              <Button
                colorScheme="green"
                onClick={() => {
                  handleVerifyReview(selectedReview.id);
                }}
              >
                Verify & Approve
              </Button>
            )}
            <Button
              colorScheme="red"
              onClick={() => {
                handleDeleteReview(selectedReview.id);
              }}
            >
              Delete Review
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default AdminReviews;
