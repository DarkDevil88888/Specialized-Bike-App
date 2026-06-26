// src/components/ReviewForm.jsx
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
  Select,
} from '@chakra-ui/react';
import { useState } from 'react';
import { MdStar } from 'react-icons/md';
import { reviewService } from './reviewService';
import { validateReviewForm } from './validationReview';

export const ReviewForm = ({ onSubmitSuccess }) => {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    productName: '',
    reviewerName: '',
    email: '',
    title: '',
    review: '',
    category: 'product',
    verifiedPurchase: false,
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    let finalValue = type === 'checkbox' ? checked : value;
    
    // Input restrictions
    if (type !== 'checkbox') {
      if (name === 'productName') {
        finalValue = value.slice(0, 100);
      } else if (name === 'reviewerName') {
        // Allow only letters and spaces
        finalValue = value.replace(/[^a-zA-Z\s]/g, '').slice(0, 50);
      } else if (name === 'email') {
        finalValue = value.trim();
      } else if (name === 'title') {
        finalValue = value.slice(0, 100);
      } else if (name === 'review') {
        finalValue = value.slice(0, 1000);
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: finalValue,
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateReviewForm({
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
      const reviewData = {
        ...formData,
        rating,
        createdAt: new Date().toISOString(),
      };

      await reviewService.submitReview(reviewData);

      setFormData({
        productName: '',
        reviewerName: '',
        email: '',
        title: '',
        review: '',
        category: 'product',
        verifiedPurchase: false,
      });
      setRating(0);
      setErrors({});

      toast({
        title: 'Success!',
        description: 'Your review has been submitted successfully!',
        status: 'success',
        duration: 4,
        isClosable: true,
        position: 'top',
      });

      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit review',
        status: 'error',
        duration: 4,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxW="2xl" py={{ base: 12, md: 20 }} bg="rgb(38, 38, 38)" minH="100vh">
      <Box
        bg="rgb(28, 28, 28)"
        p={{ base: 6, md: 8 }}
        borderRadius="lg"
        boxShadow="lg"
        borderTop="4px solid green.500"
        border="1px solid"
        borderColor="gray.700"
        color="white"
      >
        <VStack spacing={8} align="start" width="100%">
          {/* Header */}
          <VStack spacing={2} align="start" width="100%">
            <Heading as="h1" size="lg" color="white" fontFamily="Raleway, sans-serif">
              Share Your Review ⭐
            </Heading>
            <Text color="gray.400" fontSize="sm">
              Help other customers make informed decisions
            </Text>
          </VStack>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <VStack spacing={6} width="100%">
              {/* Product Name and Reviewer Name */}
              <Grid
                templateColumns={{ base: '1fr', md: '1fr 1fr' }}
                gap={4}
                width="100%"
              >
                <FormControl isInvalid={!!errors.productName}>
                  <FormLabel fontSize="sm" fontWeight="600" color="white">
                    Product/Service Name *
                  </FormLabel>
                  <Input
                    type="text"
                    name="productName"
                    value={formData.productName}
                    onChange={handleInputChange}
                    placeholder="e.g., Samsung 65 QLED TV"
                    focusBorderColor="green.500"
                    size="md"
                    bg="gray.800"
                    color="white"
                    borderColor="gray.700"
                    _placeholder={{ color: 'gray.500' }}
                  />
                  {errors.productName && (
                    <FormErrorMessage>{errors.productName}</FormErrorMessage>
                  )}
                </FormControl>

                <FormControl isInvalid={!!errors.reviewerName}>
                  <FormLabel fontSize="sm" fontWeight="600" color="white">
                    Your Name *
                  </FormLabel>
                  <Input
                    type="text"
                    name="reviewerName"
                    value={formData.reviewerName}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    focusBorderColor="green.500"
                    size="md"
                    bg="gray.800"
                    color="white"
                    borderColor="gray.700"
                    _placeholder={{ color: 'gray.500' }}
                  />
                  {errors.reviewerName && (
                    <FormErrorMessage>{errors.reviewerName}</FormErrorMessage>
                  )}
                </FormControl>
              </Grid>

              {/* Email */}
              <FormControl isInvalid={!!errors.email}>
                <FormLabel fontSize="sm" fontWeight="600">
                  Email Address *
                </FormLabel>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john@example.com"
                  focusBorderColor="green.500"
                  size="md"
                />
                {errors.email && (
                  <FormErrorMessage>{errors.email}</FormErrorMessage>
                )}
              </FormControl>

              {/* Category and Verified Purchase */}
              <Grid
                templateColumns={{ base: '1fr', md: '1fr 1fr' }}
                gap={4}
                width="100%"
              >
                <FormControl>
                  <FormLabel fontSize="sm" fontWeight="600" color="white">
                    Category
                  </FormLabel>
                  <Select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    focusBorderColor="green.500"
                    bg="gray.800"
                    color="white"
                    borderColor="gray.700"
                  >
                    <option value="product">Product</option>
                    <option value="service">Service</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="hotel">Hotel</option>
                    <option value="app">App</option>
                    <option value="other">Other</option>
                  </Select>
                </FormControl>

                <FormControl display="flex" alignItems="flex-end">
                  <HStack>
                    <Input
                      type="checkbox"
                      name="verifiedPurchase"
                      checked={formData.verifiedPurchase}
                      onChange={handleInputChange}
                      width="auto"
                    />
                    <FormLabel mb={0} fontSize="sm">
                      Verified Purchase
                    </FormLabel>
                  </HStack>
                </FormControl>
              </Grid>

              {/* Star Rating */}
              <FormControl isInvalid={!!errors.rating}>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  How would you rate this? *
                </FormLabel>
                <HStack spacing={1}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Icon
                      key={star}
                      as={MdStar}
                      w={10}
                      h={10}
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
                        transform: 'scale(1.15)',
                      }}
                    />
                  ))}
                  {rating > 0 && (
                    <Text fontSize="sm" color="gray.600" ml={4} fontWeight="600">
                      {rating === 5 && '⭐⭐⭐⭐⭐ Excellent!'}
                      {rating === 4 && '⭐⭐⭐⭐ Very Good!'}
                      {rating === 3 && '⭐⭐⭐ Good'}
                      {rating === 2 && '⭐⭐ Fair'}
                      {rating === 1 && '⭐ Poor'}
                    </Text>
                  )}
                </HStack>
                {errors.rating && (
                  <FormErrorMessage>{errors.rating}</FormErrorMessage>
                )}
              </FormControl>

              {/* Review Title */}
              <FormControl isInvalid={!!errors.title}>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  Review Title *
                </FormLabel>
                <Input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Summarize your review"
                  focusBorderColor="green.500"
                  size="md"
                  bg="gray.800"
                  color="white"
                  borderColor="gray.700"
                  _placeholder={{ color: 'gray.500' }}
                />
                {errors.title && (
                  <FormErrorMessage>{errors.title}</FormErrorMessage>
                )}
              </FormControl>

              {/* Review Content */}
              <FormControl isInvalid={!!errors.review}>
                <FormLabel fontSize="sm" fontWeight="600" color="white">
                  Your Review *
                </FormLabel>
                <Textarea
                  name="review"
                  value={formData.review}
                  onChange={handleInputChange}
                  placeholder="Share your detailed review..."
                  focusBorderColor="green.500"
                  minH="160px"
                  resize="vertical"
                  bg="gray.800"
                  color="white"
                  borderColor="gray.700"
                  _placeholder={{ color: 'gray.500' }}
                />
                <Text fontSize="xs" color="gray.500" mt={2}>
                  {formData.review.length}/1000
                </Text>
                {errors.review && (
                  <FormErrorMessage>{errors.review}</FormErrorMessage>
                )}
              </FormControl>

              {/* Submit Button */}
              <Button
                type="submit"
                colorScheme="green"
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
                Submit Review
              </Button>

              {/* Footer Text */}
              <Text fontSize="xs" color="gray.500" textAlign="center" width="100%">
                Your review helps us improve and helps other customers make better choices.
              </Text>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Container>
  );
};

export default ReviewForm;