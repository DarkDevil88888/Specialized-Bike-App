// src/components/ReviewCard.jsx
import {
  Box,
  Flex,
  HStack,
  VStack,
  Text,
  Button,
  Icon,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
  Badge,
  Divider,
} from '@chakra-ui/react';
import { useRef } from 'react';
import { MdDelete, MdStar, MdThumbUp } from 'react-icons/md';
import { reviewService } from './reviewService';

export const ReviewCard = ({ review, onDelete, onHelpful }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef();

  const handleDelete = async () => {
    try {
      await reviewService.deleteReview(review.id);
      onDelete(review.id);
      onClose();
    } catch (error) {
      console.error('Failed to delete review:', error);
    }
  };

  const handleHelpful = async () => {
    try {
      await reviewService.markHelpful(review.id);
      onHelpful(review.id);
    } catch (error) {
      console.error('Failed to mark as helpful:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'green';
    if (rating >= 3) return 'orange';
    return 'red';
  };

  const getRatingLabel = (rating) => {
    const labels = {
      5: 'Excellent',
      4: 'Very Good',
      3: 'Good',
      2: 'Fair',
      1: 'Poor',
    };
    return labels[rating] || 'Unrated';
  };

  return (
    <>
      <Box
        bg="white"
        borderRadius="lg"
        p={6}
        borderLeft="5px solid"
        borderColor={`${getRatingColor(review.rating)}.500`}
        boxShadow="md"
        transition="all 0.3s"
        _hover={{
          boxShadow: 'lg',
          transform: 'translateY(-4px)',
        }}
      >
        {/* Header */}
        <Flex justify="space-between" align="start" mb={4}>
          <VStack align="start" spacing={1} flex={1}>
            {/* Reviewer Info */}
            <HStack spacing={3} width="100%">
              <VStack align="start" spacing={0}>
                <Flex align="center" gap={2}>
                  <Text fontWeight="700" fontSize="md" color="gray.900">
                    {review.reviewerName}
                  </Text>
                  {review.verifiedPurchase && (
                    <Badge colorScheme="blue" fontSize="xs">
                      ✓ Verified
                    </Badge>
                  )}
                </Flex>
                <Text fontSize="sm" color="gray.600">
                  {review.productName}
                </Text>
              </VStack>
            </HStack>

            {/* Date and Category */}
            <HStack spacing={4} fontSize="xs" color="gray.500">
              <Text>{formatDate(review.createdAt)}</Text>
              <Text textTransform="capitalize">{review.category}</Text>
            </HStack>
          </VStack>

          {/* Delete Button */}
          <Button
            size="sm"
            colorScheme="red"
            variant="ghost"
            leftIcon={<MdDelete />}
            onClick={onOpen}
            _hover={{
              bg: 'red.50',
            }}
          >
            Delete
          </Button>
        </Flex>

        <Divider my={4} />

        {/* Rating and Title */}
        <VStack align="start" spacing={2} mb={4}>
          <HStack spacing={2}>
            {/* Stars */}
            <HStack spacing={0.5}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Icon
                  key={star}
                  as={MdStar}
                  w={5}
                  h={5}
                  color={star <= review.rating ? 'yellow.400' : 'gray.300'}
                />
              ))}
            </HStack>

            {/* Rating Badge */}
            <Badge colorScheme={getRatingColor(review.rating)} fontSize="sm">
              {review.rating}/5 - {getRatingLabel(review.rating)}
            </Badge>
          </HStack>

          {/* Review Title */}
          <Text fontWeight="600" fontSize="lg" color="gray.900">
            {review.title}
          </Text>
        </VStack>

        {/* Review Content */}
        <Text color="gray.700" lineHeight="1.7" mb={4} fontSize="sm">
          {review.review}
        </Text>

        {/* Helpful Section */}
        <Box
          bg="blue.50"
          p={3}
          borderRadius="md"
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          gap={3}
        >
          <Text fontSize="sm" color="blue.700" fontWeight="500">
            Was this review helpful?
          </Text>
          <Button
            size="sm"
            colorScheme="blue"
            variant="outline"
            leftIcon={<MdThumbUp />}
            onClick={handleHelpful}
          >
            Helpful ({review.helpfulCount || 0})
          </Button>
        </Box>
      </Box>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        isOpen={isOpen}
        leastDestructiveRef={cancelRef}
        onClose={onClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Delete Review
            </AlertDialogHeader>

            <AlertDialogBody>
              Are you sure you want to delete this review? This action cannot be undone.
            </AlertDialogBody>

            <AlertDialogFooter>
              <Button ref={cancelRef} onClick={onClose}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleDelete} ml={3}>
                Delete
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
};

export default ReviewCard;