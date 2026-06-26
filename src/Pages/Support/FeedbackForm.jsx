// src/components/FeedbackForm.jsx
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  HStack,
  Container,
  Heading,
  Text,
  Icon,
  useToast,
  Spinner,
  FormErrorMessage,
  Grid,
} from '@chakra-ui/react';
import { useState } from 'react';
import { MdStar, MdAttachFile } from 'react-icons/md';
import { feedbackService } from './feedbackService';
import { validateForm } from './validation';


export const FeedbackForm = ({ onSubmitSuccess }) => {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [fileName, setFileName] = useState('');
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    file: null,
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let finalValue = value;
    
    // Input restrictions
    if (name === 'name') {
      // Allow only letters and spaces
      finalValue = value.replace(/[^a-zA-Z\s]/g, '').slice(0, 50);
    } else if (name === 'email') {
      finalValue = value.trim();
    } else if (name === 'subject') {
      finalValue = value.slice(0, 100);
    } else if (name === 'message') {
      finalValue = value.slice(0, 500);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: finalValue,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: 'File too large',
          description: 'Maximum file size is 5MB',
          status: 'error',
          duration: 3,
          isClosable: true,
        });
        return;
      }
      setFormData(prev => ({
        ...prev,
        file: file,
      }));
      setFileName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const newErrors = validateForm({
      ...formData,
      rating,
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast({
        title: 'Validation Error',
        description: 'Please fill all required fields correctly',
        status: 'error',
        duration: 3,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      // Prepare form data
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('email', formData.email);
      submitData.append('subject', formData.subject);
      submitData.append('message', formData.message);
      submitData.append('rating', rating);
      if (formData.file) {
        submitData.append('file', formData.file);
      }

      // Send feedback
      await feedbackService.submitFeedback(submitData);

      // Reset form
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
        file: null,
      });
      setRating(0);
      setFileName('');
      setErrors({});

      toast({
        title: 'Success!',
        description: 'Thank you for your feedback!',
        status: 'success',
        duration: 4,
        isClosable: true,
        position: 'top',
      });

      // Trigger parent update
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit feedback',
        status: 'error',
        duration: 4,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxW="lg" py={{ base: 12, md: 20 }} bg="rgb(38, 38, 38)" minH="100vh">
      <Box
        bg="rgb(28, 28, 28)"
        p={{ base: 6, md: 8 }}
        borderRadius="lg"
        boxShadow="lg"
        borderTop="4px solid"
        borderColor="blue.500"
        border="1px solid"
        borderColor="gray.700"
        color="white"
      >
        <VStack spacing={8} align="start" width="100%">
          {/* Header */}
          <VStack spacing={2} align="start" width="100%">
            <Heading as="h1" size="lg" color="white" fontFamily="Raleway, sans-serif">
              We'd Love Your Feedback! 🎯
            </Heading>
            <Text color="gray.400" fontSize="sm">
              Help us improve by sharing your thoughts and suggestions
            </Text>
          </VStack>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <VStack spacing={6} width="100%">
              {/* Name and Email */}
              <Grid
                templateColumns={{ base: '1fr', md: '1fr 1fr' }}
                gap={4}
                width="100%"
              >
                <FormControl isInvalid={!!errors.name}>
                  <FormLabel fontSize="sm" fontWeight="600" color="white">
                    Full Name *
                  </FormLabel>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    focusBorderColor="blue.500"
                    size="md"
                    bg="gray.800"
                    color="white"
                    borderColor="gray.700"
                    _placeholder={{ color: 'gray.500' }}
                  />
                  {errors.name && (
                    <FormErrorMessage>{errors.name}</FormErrorMessage>
                  )}
                </FormControl>

                <FormControl isInvalid={!!errors.email}>
                  <FormLabel fontSize="sm" fontWeight="600" color="white">
                    Email Address *
                  </FormLabel>
                  <Input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                    focusBorderColor="blue.500"
                    size="md"
                    bg="gray.800"
                    color="white"
                    borderColor="gray.700"
                    _placeholder={{ color: 'gray.500' }}
                  />
                  {errors.email && (
                    <FormErrorMessage>{errors.email}</FormErrorMessage>
                  )}
                </FormControl>
              </Grid>

              {/* Subject */}
              <FormControl isInvalid={!!errors.subject}>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  Subject *
                </FormLabel>
                <Input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="Brief subject of your feedback"
                  focusBorderColor="blue.500"
                  size="md"
                  bg="gray.800"
                  color="white"
                  borderColor="gray.700"
                  _placeholder={{ color: 'gray.500' }}
                />
                {errors.subject && (
                  <FormErrorMessage>{errors.subject}</FormErrorMessage>
                )}
              </FormControl>

              {/* Rating */}
              <FormControl isInvalid={!!errors.rating}>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  How would you rate us? *
                </FormLabel>
                <HStack spacing={1}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Icon
                      key={star}
                      as={MdStar}
                      w={8}
                      h={8}
                      cursor="pointer"
                      color={
                        star <= (hoveredRating || rating)
                          ? 'yellow.400'
                          : 'gray.300'
                      }
                      transition="all 0.2s"
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      onClick={() => setRating(star)}
                      _hover={{
                        transform: 'scale(1.1)',
                      }}
                    />
                  ))}
                  {rating > 0 && (
                    <Text fontSize="sm" color="gray.400" ml={4}>
                      {rating === 5 && 'Excellent!'}
                      {rating === 4 && 'Very Good!'}
                      {rating === 3 && 'Good'}
                      {rating === 2 && 'Fair'}
                      {rating === 1 && 'Poor'}
                    </Text>
                  )}
                </HStack>
                {errors.rating && (
                  <FormErrorMessage>{errors.rating}</FormErrorMessage>
                )}
              </FormControl>

              {/* Feedback Message */}
              <FormControl isInvalid={!!errors.message}>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  Your Feedback *
                </FormLabel>
                <Textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Tell us what you think... (minimum 10 characters)"
                  focusBorderColor="blue.500"
                  minH="150px"
                  resize="vertical"
                  bg="gray.800"
                  color="white"
                  borderColor="gray.700"
                  _placeholder={{ color: 'gray.500' }}
                />
                <Text fontSize="xs" color="gray.500" mt={2}>
                  {formData.message.length}/500
                </Text>
                {errors.message && (
                  <FormErrorMessage>{errors.message}</FormErrorMessage>
                )}
              </FormControl>

              {/* File Upload */}
              <FormControl>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  Attachment (Optional)
                </FormLabel>
                <Box
                  borderWidth="2px"
                  borderStyle="dashed"
                  borderColor="gray.700"
                  borderRadius="md"
                  p={4}
                  textAlign="center"
                  cursor="pointer"
                  transition="all 0.3s"
                  bg="gray.800"
                  _hover={{
                    borderColor: 'blue.500',
                    bg: 'gray.700',
                  }}
                >
                  <Input
                    type="file"
                    onChange={handleFileChange}
                    display="none"
                    id="file-input"
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                  />
                  <label htmlFor="file-input" style={{ cursor: 'pointer' }}>
                    <Icon as={MdAttachFile} w={6} h={6} color="gray.500" />
                    <Text fontSize="sm" color="gray.400" mt={2}>
                      {fileName ? `Selected: ${fileName}` : 'Click to upload or drag and drop'}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      PNG, JPG, PDF, DOC (Max 5MB)
                    </Text>
                  </label>
                </Box>
              </FormControl>

              {/* Submit Button */}
              <Button
                type="submit"
                colorScheme="blue"
                size="lg"
                width="100%"
                fontWeight="bold"
                isLoading={loading}
                loadingText="Submitting..."
                spinner={<Spinner size="sm" />}
                _hover={{
                  transform: 'translateY(-2px)',
                  boxShadow: 'lg',
                }}
                transition="all 0.3s"
              >
                Submit Feedback
              </Button>

              {/* Footer Text */}
              <Text fontSize="xs" color="gray.500" textAlign="center" width="100%">
                Your feedback is confidential and will help us serve you better.
              </Text>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Container>
  );
};

export default FeedbackForm;