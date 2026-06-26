// src/components/FeedbackCard.jsx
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
} from '@chakra-ui/react';
import { useRef } from 'react';
import { MdDelete, MdStar, MdDownload } from 'react-icons/md';
import { feedbackService } from './feedbackService';

export const FeedbackCard = ({ feedback, onDelete }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const cancelRef = useRef();

  const handleDelete = async () => {
    try {
      await feedbackService.deleteFeedback(feedback.id);
      onDelete(feedback.id);
      onClose();
    } catch (error) {
      console.error('Failed to delete feedback:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'green';
    if (rating >= 3) return 'yellow';
    return 'red';
  };

  return (
    <>
      <Box
        bg="white"
        borderRadius="lg"
        p={6}
        borderLeft="4px solid"
        borderColor={`${getRatingColor(feedback.rating)}.500`}
        boxShadow="md"
        transition="all 0.3s"
        _hover={{
          boxShadow: 'lg',
          transform: 'translateY(-2px)',
        }}
      >
        {/* Header with name and delete button */}
        <Flex justify="space-between" align="start" mb={4}>
          <VStack align="start" spacing={1}>
            <Text fontWeight="bold" fontSize="lg" color="gray.900">
              {feedback.name}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {feedback.email}
            </Text>
            <Text fontSize="xs" color="gray.500">
              {formatDate(feedback.createdAt || new Date())}
            </Text>
          </VStack>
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

        {/* Subject */}
        <Text fontWeight="600" fontSize="md" color="gray.800" mb={3}>
          {feedback.subject}
        </Text>

        {/* Rating */}
        <HStack spacing={2} mb={4}>
          <HStack spacing={1}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Icon
                key={star}
                as={MdStar}
                w={4}
                h={4}
                color={star <= feedback.rating ? 'yellow.400' : 'gray.300'}
              />
            ))}
          </HStack>
          <Badge colorScheme={getRatingColor(feedback.rating)}>
            {feedback.rating}/5
          </Badge>
        </HStack>

        {/* Message */}
        <Text color="gray.700" lineHeight="1.6" mb={4}>
          {feedback.message}
        </Text>

        {/* File attachment if exists */}
        {feedback.file && (
          <Box
            bg="blue.50"
            p={3}
            borderRadius="md"
            mb={4}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Text fontSize="sm" color="blue.700">
              📎 {feedback.file}
            </Text>
            <Button
              size="sm"
              colorScheme="blue"
              variant="ghost"
              leftIcon={<MdDownload />}
            >
              Download
            </Button>
          </Box>
        )}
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
              Delete Feedback
            </AlertDialogHeader>

            <AlertDialogBody>
              Are you sure? You can't undo this action afterwards.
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

export default FeedbackCard;