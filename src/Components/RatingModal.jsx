import React, { useState } from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Box,
  Flex,
  Icon,
  Textarea,
  useToast,
  Spinner,
  Text,
  Image,
  VStack,
} from '@chakra-ui/react';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import axios from 'axios';

const RatingModal = ({ isOpen, onClose, order, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  const handleSubmitReview = async () => {
    if (rating === 0) {
      toast({
        title: 'Please select a rating',
        status: 'warning',
        duration: 2000,
        isClosable: true,
      });
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');

      const reviewData = {
        userId: parseInt(userId),
        productId: order.productId,
        rating: rating,
        comment: comment.trim() || '',
        orderId: order.id,
      };

      const response = await axios.post(`${API_URL}/reviews`, reviewData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 201 || response.status === 200) {
        toast({
          title: 'Review submitted successfully!',
          status: 'success',
          duration: 2000,
          isClosable: true,
        });
        setRating(0);
        setComment('');
        onClose();
        if (onSuccess) onSuccess();
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast({
        title: 'Error submitting review',
        description: error.response?.data?.error || 'Please try again',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  const StarRating = ({ value, onHover, onLeave, onClick }) => {
    return (
      <Flex gap={2} justify="center" align="center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            as={star <= (hoveredRating || value) ? AiFillStar : AiOutlineStar}
            w={8}
            h={8}
            color={star <= (hoveredRating || value) ? 'yellow.400' : 'gray.400'}
            cursor="pointer"
            onMouseEnter={() => onHover(star)}
            onMouseLeave={onLeave}
            onClick={() => onClick(star)}
            transition="all 0.2s"
            _hover={{ transform: 'scale(1.2)', color: 'yellow.300' }}
          />
        ))}
      </Flex>
    );
  };

  if (!order || !order.Product) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={handleSkip} isCentered size="lg" closeOnOverlayClick={false}>
      <ModalOverlay bg="rgba(0, 0, 0, 0.7)" />
      <ModalContent bg="rgb(38, 38, 38)" border="2px solid" borderColor="yellow.400">
        <ModalHeader color="white" fontFamily="Raleway, sans-serif" fontSize="2xl" textAlign="center">
          ⭐ Rate Your Product
        </ModalHeader>
        <ModalCloseButton color="white" isDisabled={loading} />

        <ModalBody color="white">
          <VStack spacing={6}>
            {/* Product Info */}
            <Box w="full" bg="rgb(28, 28, 28)" p={4} borderRadius="lg" textAlign="center">
              {order.Product?.images && (
                <Image
                  src={
                    typeof order.Product.images === 'string'
                      ? JSON.parse(order.Product.images)[0]
                      : order.Product.images[0]
                  }
                  alt={order.Product.name}
                  maxH="200px"
                  objectFit="contain"
                  mx="auto"
                  mb={3}
                />
              )}
              <Text fontWeight="bold" fontSize="lg">
                {order.Product.name}
              </Text>
              <Text fontSize="sm" color="gray.400">
                Order ID: {order.orderId}
              </Text>
            </Box>

            {/* Rating Section */}
            <Box w="full" textAlign="center">
              <Text fontSize="lg" fontWeight="bold" mb={4}>
                How satisfied are you with this product?
              </Text>
              <StarRating
                value={rating}
                onHover={setHoveredRating}
                onLeave={() => setHoveredRating(0)}
                onClick={setRating}
              />
              {rating > 0 && (
                <Text fontSize="sm" color="yellow.300" mt={2}>
                  You rated: {rating}/5 stars
                </Text>
              )}
            </Box>

            {/* Comment Section */}
            <Box w="full">
              <Text fontSize="sm" fontWeight="bold" mb={2}>
                Share your feedback (Optional):
              </Text>
              <Textarea
                placeholder="Tell us about your experience with this product..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                bg="rgb(28, 28, 28)"
                borderColor="gray.600"
                color="white"
                _focus={{ borderColor: 'yellow.400', boxShadow: '0 0 0 1px #f6d04d' }}
                _placeholder={{ color: 'gray.500' }}
                rows={4}
              />
              <Text fontSize="xs" color="gray.500" mt={1}>
                {comment.length}/500 characters
              </Text>
            </Box>

            {/* Info Message */}
            <Box w="full" bg="rgba(255, 193, 7, 0.1)" p={3} borderRadius="md" border="1px solid" borderColor="yellow.400">
              <Text fontSize="sm" color="yellow.300">
                ✓ Your verified review will help other customers make informed decisions
              </Text>
            </Box>
          </VStack>
        </ModalBody>

        <ModalFooter gap={3}>
          <Button
            variant="ghost"
            color="white"
            onClick={handleSkip}
            isDisabled={loading}
            _hover={{ bg: 'rgba(255, 255, 255, 0.1)' }}
          >
            Skip for now
          </Button>
          <Button
            colorScheme="yellow"
            onClick={handleSubmitReview}
            isDisabled={rating === 0 || loading}
            isLoading={loading}
            loadingText="Submitting..."
          >
            Submit Review
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default RatingModal;
