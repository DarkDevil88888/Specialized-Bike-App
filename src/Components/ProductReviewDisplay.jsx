import React, { useState, useEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  FormControl,
  FormLabel,
  Textarea,
  Select,
  useToast,
  Rating,
  Spinner,
  Divider,
  Avatar,
  Progress,
  Grid,
  GridItem,
} from "@chakra-ui/react";
import { StarIcon } from "@chakra-ui/icons";

export const ProductReviewSection = ({ productId, isUserLoggedIn }) => {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [userReview, setUserReview] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ratingDistribution, setRatingDistribution] = useState({});
  const toast = useToast();

  useEffect(() => {
    fetchProductReviews();
    if (isUserLoggedIn) {
      fetchUserReview();
    }
  }, [productId, isUserLoggedIn]);

  const fetchProductReviews = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/reviews/product/${productId}`
      );
      const data = await response.json();

      if (response.ok) {
        setReviews(data.reviews || []);
        setAverageRating(parseFloat(data.averageRating) || 0);
        setReviewCount(data.reviewCount || 0);

        // Calculate rating distribution
        const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        data.reviews?.forEach(review => {
          if (distribution.hasOwnProperty(review.rating)) {
            distribution[review.rating]++;
          }
        });
        setRatingDistribution(distribution);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserReview = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/reviews/user/${productId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      const data = await response.json();

      if (response.ok && data.id) {
        setUserReview(data);
        setRating(data.rating);
        setComment(data.comment || "");
      }
    } catch (error) {
      console.error("Error fetching user review:", error);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!isUserLoggedIn) {
      toast({
        title: "Login Required",
        description: "Please log in to submit a review",
        status: "warning",
        isClosable: true,
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a rating",
        status: "error",
        isClosable: true,
      });
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${process.env.REACT_APP_API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          productId: parseInt(productId),
          rating,
          comment
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Review Submitted",
          description: "Your review has been submitted and will appear after admin approval",
          status: "success",
          isClosable: true,
        });
        setComment("");
        setRating(0);
        fetchProductReviews();
        fetchUserReview();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to submit review",
          status: "error",
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        isClosable: true,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkHelpful = async (reviewId) => {
    try {
      await fetch(
        `${process.env.REACT_APP_API_URL}/reviews/${reviewId}/helpful`,
        { method: "PATCH" }
      );
      fetchProductReviews();
    } catch (error) {
      console.error("Error marking review:", error);
    }
  };

  if (loading) {
    return (
      <Box textAlign="center" py={8}>
        <Spinner size="lg" color="yellow.500" />
      </Box>
    );
  }

  return (
    <Box bg="gray.900" p={6} borderRadius="lg" color="white">
      <Text fontSize="24px" fontWeight="bold" mb={6}>
        Customer Reviews
      </Text>

      {/* Rating Summary */}
      <Grid templateColumns={{ base: "1fr", md: "200px 1fr" }} gap={6} mb={8}>
        <Box textAlign="center">
          <Text fontSize="48px" fontWeight="bold" color="yellow.500">
            {averageRating.toFixed(1)}
          </Text>
          <HStack justify="center" mb={2}>
            {[...Array(5)].map((_, i) => (
              <StarIcon
                key={i}
                w={4}
                h={4}
                color={i < Math.round(averageRating) ? "yellow.400" : "gray.600"}
              />
            ))}
          </HStack>
          <Text fontSize="12px" color="gray.400">
            Based on {reviewCount} reviews
          </Text>
        </Box>

        <VStack align="stretch" spacing={2}>
          {[5, 4, 3, 2, 1].map((star) => (
            <HStack key={star} spacing={2} align="center">
              <Text fontSize="12px" minW="20px">
                {star} ★
              </Text>
              <Progress
                value={(ratingDistribution[star] / Math.max(reviewCount, 1)) * 100}
                size="sm"
                colorScheme="yellow"
                flex={1}
              />
              <Text fontSize="12px" minW="30px">
                {ratingDistribution[star] || 0}
              </Text>
            </HStack>
          ))}
        </VStack>
      </Grid>

      <Divider my={6} borderColor="gray.700" />

      {/* Submit Review Form */}
      {isUserLoggedIn && (
        <Box mb={8} p={4} bg="gray.800" borderRadius="md">
          <Text fontSize="18px" fontWeight="bold" mb={4}>
            {userReview ? "Update Your Review" : "Share Your Review"}
          </Text>

          <form onSubmit={handleSubmitReview}>
            <VStack spacing={4} align="stretch">
              <FormControl>
                <FormLabel>Rating</FormLabel>
                <HStack>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon
                      key={star}
                      w={8}
                      h={8}
                      cursor="pointer"
                      color={star <= rating ? "yellow.400" : "gray.600"}
                      onClick={() => setRating(star)}
                      _hover={{ color: "yellow.300" }}
                    />
                  ))}
                </HStack>
              </FormControl>

              <FormControl>
                <FormLabel>Your Review</FormLabel>
                <Textarea
                  placeholder="Share your experience with this product..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  bg="gray.700"
                  border="1px solid gray.600"
                  minH="100px"
                />
              </FormControl>

              <Button
                type="submit"
                colorScheme="yellow"
                isLoading={submitting}
                alignSelf="flex-start"
              >
                {userReview ? "Update Review" : "Submit Review"}
              </Button>
            </VStack>
          </form>
        </Box>
      )}

      {!isUserLoggedIn && (
        <Box mb={8} p={4} bg="blue.900" borderRadius="md">
          <Text color="blue.100">
            Log in to share your review and help other customers
          </Text>
        </Box>
      )}

      <Divider my={6} borderColor="gray.700" />

      {/* Reviews List */}
      <VStack align="stretch" spacing={4}>
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <Box key={review.id} p={4} bg="gray.800" borderRadius="md">
              <HStack justify="space-between" mb={2}>
                <HStack>
                  <Avatar
                    name={`${review.User.firstName} ${review.User.lastName}`}
                    size="sm"
                    bg="yellow.500"
                  />
                  <VStack align="flex-start" spacing={0}>
                    <Text fontWeight="bold">
                      {review.User.firstName} {review.User.lastName}
                    </Text>
                    <HStack spacing={1}>
                      {[...Array(5)].map((_, i) => (
                        <StarIcon
                          key={i}
                          w={3}
                          h={3}
                          color={i < review.rating ? "yellow.400" : "gray.600"}
                        />
                      ))}
                    </HStack>
                  </VStack>
                </HStack>
                <Text fontSize="12px" color="gray.400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </Text>
              </HStack>

              {review.comment && (
                <Text color="gray.300" mb={2}>
                  {review.comment}
                </Text>
              )}

              <HStack spacing={4} fontSize="12px">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleMarkHelpful(review.id)}
                >
                  👍 Helpful ({review.helpful})
                </Button>
                <Button size="sm" variant="ghost">
                  👎 ({review.unhelpful})
                </Button>
              </HStack>
            </Box>
          ))
        ) : (
          <Text color="gray.400" textAlign="center" py={8}>
            No reviews yet. Be the first to review this product!
          </Text>
        )}
      </VStack>
    </Box>
  );
};

export default ProductReviewSection;
