import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Text,
  Button,
  Flex,
  VStack,
  HStack,
  Badge,
  Spinner,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Image,
  Icon,
  Divider,
  Grid,
  GridItem,
  Input,
  Select,
} from '@chakra-ui/react';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';
import axios from 'axios';
import Breadcrumbs from '../../Components/Breadcrumb';

const UserReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState(null);
  const [filterRating, setFilterRating] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    fetchUserReviews();
  }, []);

  const fetchUserReviews = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      const response = await axios.get(`${API_URL}/reviews/my-reviews`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.data.reviews) {
        setReviews(response.data.reviews);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      if (error.response?.status !== 404) {
        toast({
          title: 'Error fetching reviews',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
      }
    } finally {
      setLoading(false);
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
        description: error.response?.data?.error || 'Please try again',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesRating = filterRating === 'all' || review.rating === parseInt(filterRating);
    const matchesSearch =
      review.Product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRating && matchesSearch;
  });

  const getRatingBadgeColor = (rating) => {
    if (rating >= 4) return 'green';
    if (rating >= 3) return 'blue';
    if (rating >= 2) return 'orange';
    return 'red';
  };

  const StarDisplay = ({ rating }) => (
    <HStack gap={1}>
      {[...Array(5)].map((_, i) => (
        <Icon
          key={i}
          as={i < rating ? AiFillStar : AiOutlineStar}
          color={i < rating ? 'yellow.400' : 'gray.500'}
          w={4}
          h={4}
        />
      ))}
      <Text fontWeight="bold" fontSize="sm">
        {rating}/5
      </Text>
    </HStack>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minH="80vh" bg="rgb(38, 38, 38)">
        <Spinner color="yellow.400" size="lg" />
      </Box>
    );
  }

  return (
    <Box bg="rgb(38, 38, 38)" minH="100vh" color="white" py={8} px={{ base: 4, md: 8 }}>
      <Breadcrumbs />
      <Box maxW="7xl" mx="auto">
        {/* Header */}
        <VStack align="start" mb={8} spacing={4}>
          <Heading fontSize="3xl" fontWeight="bold" fontFamily="Raleway, sans-serif">
            ⭐ My Reviews & Ratings
          </Heading>
          <Text color="gray.400">
            View and manage all the reviews and ratings you've given for products you've purchased.
          </Text>
        </VStack>

        {/* Stats */}
        {reviews.length > 0 && (
          <Grid gridTemplateColumns={{ base: '1fr', md: 'repeat(4, 1fr)' }} gap={4} mb={8}>
            <GridItem bg="rgb(28, 28, 28)" p={4} borderRadius="lg" border="1px solid" borderColor="gray.700">
              <Text fontSize="sm" color="gray.400">Total Reviews</Text>
              <Text fontSize="2xl" fontWeight="bold">{reviews.length}</Text>
            </GridItem>
            <GridItem bg="rgb(28, 28, 28)" p={4} borderRadius="lg" border="1px solid" borderColor="gray.700">
              <Text fontSize="sm" color="gray.400">Average Rating</Text>
              <Text fontSize="2xl" fontWeight="bold">
                {(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)}
              </Text>
            </GridItem>
            <GridItem bg="rgb(28, 28, 28)" p={4} borderRadius="lg" border="1px solid" borderColor="gray.700">
              <Text fontSize="sm" color="gray.400">Verified</Text>
              <Text fontSize="2xl" fontWeight="bold">{reviews.filter((r) => r.verified).length}</Text>
            </GridItem>
            <GridItem bg="rgb(28, 28, 28)" p={4} borderRadius="lg" border="1px solid" borderColor="gray.700">
              <Text fontSize="sm" color="gray.400">Helpful Votes</Text>
              <Text fontSize="2xl" fontWeight="bold">
                {reviews.reduce((sum, r) => sum + (r.helpful || 0), 0)}
              </Text>
            </GridItem>
          </Grid>
        )}

        {/* Filters */}
        <Flex gap={4} mb={6} flexDirection={{ base: 'column', md: 'row' }}>
          <Input
            placeholder="Search by product name or comment..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            bg="rgb(28, 28, 28)"
            border="1px solid"
            borderColor="gray.600"
            _focus={{ borderColor: 'yellow.400', boxShadow: '0 0 0 1px #f6d04d' }}
            _placeholder={{ color: 'gray.500' }}
            flex={1}
          />
          <Select
            value={filterRating}
            onChange={(e) => setFilterRating(e.target.value)}
            bg="rgb(28, 28, 28)"
            border="1px solid"
            borderColor="gray.600"
            w={{ base: '100%', md: '200px' }}
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </Select>
        </Flex>

        {/* Reviews List */}
        {filteredReviews.length === 0 ? (
          <Box
            textAlign="center"
            bg="rgb(28, 28, 28)"
            p={12}
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.700"
          >
            <Heading fontSize="lg" mb={2}>
              No reviews yet
            </Heading>
            <Text color="gray.400">
              Once you've purchased and rated products, your reviews will appear here.
            </Text>
          </Box>
        ) : (
          <VStack spacing={4} align="stretch">
            {filteredReviews.map((review) => (
              <Box
                key={review.id}
                bg="rgb(28, 28, 28)"
                p={6}
                borderRadius="lg"
                border="1px solid"
                borderColor="gray.700"
                _hover={{ borderColor: 'yellow.400', shadow: 'lg' }}
                transition="all 0.3s"
              >
                <Flex justify="space-between" align="start" mb={4}>
                  <Flex gap={4} flex={1}>
                    {review.Product?.images && (() => {
                      const imgs = typeof review.Product.images === 'string'
                        ? JSON.parse(review.Product.images)
                        : review.Product.images;
                      const imgName = Array.isArray(imgs) ? imgs[0] : imgs;
                      const imgUrl = imgName
                        ? (imgName.startsWith('http') ? imgName : `${API_URL}/images/${imgName}`)
                        : null;
                      return imgUrl ? (
                        <Image
                          src={imgUrl}
                          alt={review.Product.name}
                          boxSize="80px"
                          objectFit="cover"
                          borderRadius="md"
                          fallbackSrc="https://via.placeholder.com/80"
                        />
                      ) : null;
                    })()}
                    <VStack align="start" flex={1} spacing={2}>
                      <Text fontWeight="bold" fontSize="lg">
                        {review.Product?.name}
                      </Text>
                      <Flex gap={2} align="center">
                        <StarDisplay rating={review.rating} />
                        {review.verified && (
                          <Badge colorScheme="green" fontSize="xs">
                            ✓ Verified
                          </Badge>
                        )}
                      </Flex>
                      <Text fontSize="sm" color="gray.400">
                        {new Date(review.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Text>
                    </VStack>
                  </Flex>
                  <HStack gap={2}>
                    <Button
                      size="sm"
                      leftIcon={<FiTrash2 />}
                      colorScheme="red"
                      variant="ghost"
                      onClick={() => {
                        setSelectedReview(review);
                        onOpen();
                      }}
                    >
                      Delete
                    </Button>
                  </HStack>
                </Flex>

                {review.comment && (
                  <>
                    <Divider my={3} borderColor="gray.600" />
                    <Text color="gray.300" mb={3} fontSize="sm">
                      {review.comment}
                    </Text>
                  </>
                )}

                {/* Helpful votes */}
                <Flex gap={4} mt={4} fontSize="sm">
                  <Text color="gray.500">
                    👍 {review.helpful || 0} found this helpful
                  </Text>
                  <Text color="gray.500">
                    👎 {review.unhelpful || 0} found this unhelpful
                  </Text>
                </Flex>
              </Box>
            ))}
          </VStack>
        )}

        {/* Results count */}
        {filteredReviews.length > 0 && (
          <Text color="gray.400" mt={6} fontSize="sm">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </Text>
        )}
      </Box>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay bg="rgba(0, 0, 0, 0.7)" />
        <ModalContent bg="rgb(38, 38, 38)" border="1px solid" borderColor="gray.700">
          <ModalHeader color="white">Delete Review?</ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody color="white">
            <Text>
              Are you sure you want to delete your review for{' '}
              <strong>{selectedReview?.Product?.name}</strong>? This action cannot be undone.
            </Text>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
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

export default UserReviews;
