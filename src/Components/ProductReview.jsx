import React, { useState, useEffect } from 'react';
import {
    Box,
    Heading,
    Text,
    Button,
    VStack,
    HStack,
    Textarea,
    FormControl,
    FormLabel,
    FormErrorMessage,
    useToast,
    Flex,
    Icon,
    Divider,
    Avatar,
    Spinner,
    Badge,
} from '@chakra-ui/react';
import { AiFillStar, AiOutlineStar } from 'react-icons/ai';
import { useSelector } from 'react-redux';

const API_URL = process.env.REACT_APP_API_URL;

const ProductReview = ({ productId }) => {
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [reviewCount, setReviewCount] = useState(0);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [loadingReviews, setLoadingReviews] = useState(true);
    const [hasPurchased, setHasPurchased] = useState(false);
    const toast = useToast();

    const currUser = useSelector((store) => store.accountReducer.currUser);
    const isLogin = useSelector((store) => store.accountReducer.isLogin);
    const token = localStorage.getItem('token');

    // Load reviews from backend
    useEffect(() => {
        if (!productId) return;
        setLoadingReviews(true);
        fetch(`${API_URL}/reviews/product/${productId}`)
            .then((r) => r.json())
            .then((data) => {
                setReviews(data.reviews || []);
                setAverageRating(data.averageRating || 0);
                setReviewCount(data.reviewCount || 0);
            })
            .catch(() => { })
            .finally(() => setLoadingReviews(false));
    }, [productId]);

    // Check if user has purchased this product
    useEffect(() => {
        if (!isLogin || !token || !productId) return;
        // Check orders for this product — we'll just allow the form to show and let backend validate
        setHasPurchased(true);
    }, [isLogin, token, productId]);

    const validateForm = () => {
        const newErrors = {};
        if (!rating || rating === 0) newErrors.rating = "Please select a rating";
        if (!comment.trim()) {
            newErrors.comment = "Review comment is required";
        } else if (comment.trim().length < 10) {
            newErrors.comment = "Review must be at least 10 characters";
        } else if (comment.trim().length > 500) {
            newErrors.comment = "Review cannot exceed 500 characters";
        }
        return newErrors;
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!isLogin) {
            toast({ title: "Please Login", description: "You need to login to submit a review", status: "error", duration: 3000, isClosable: true });
            return;
        }
        const newErrors = validateForm();
        if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

        setIsSubmitting(true);
        setErrors({});
        try {
            const res = await fetch(`${API_URL}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ productId: parseInt(productId), rating, comment }),
            });
            const data = await res.json();
            if (res.ok) {
                toast({
                    title: "Review Submitted!",
                    description: "Your review will be visible after admin approval.",
                    status: "success",
                    duration: 4000,
                    isClosable: true,
                });
                setRating(0);
                setComment('');
                setShowForm(false);
            } else {
                toast({ title: "Cannot Submit Review", description: data.error || "Failed to submit review", status: "error", duration: 4000, isClosable: true });
            }
        } catch {
            toast({ title: "Error", description: "Failed to submit review", status: "error", duration: 3000, isClosable: true });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleHelpful = async (reviewId) => {
        try {
            await fetch(`${API_URL}/reviews/${reviewId}/helpful`, { method: 'PATCH' });
            setReviews((prev) => prev.map((r) => r.id === reviewId ? { ...r, helpful: (r.helpful || 0) + 1 } : r));
        } catch { }
    };

    const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

    return (
        <Box my={8} p={6} bg="rgba(255, 255, 255, 0.05)" borderRadius="10px" border="1px solid rgb(100, 100, 100)">
            {/* Reviews Header */}
            <VStack align="start" spacing={4} mb={6}>
                <Heading size="lg" color="white">Customer Reviews</Heading>

                {/* Rating Summary */}
                {Number(averageRating) > 0 && (
                    <HStack spacing={6} align="center" w="100%">
                        <VStack align="center" spacing={2}>
                            <Text fontSize="48px" fontWeight="bold" color="yellow.400" lineHeight={1}>
                                {Number(averageRating).toFixed(1)}
                            </Text>
                            <Flex gap="2px">
                                {[...Array(5)].map((_, i) => (
                                    <Icon key={i} as={i < Math.round(averageRating) ? AiFillStar : AiOutlineStar} color="yellow.400" w={5} h={5} />
                                ))}
                            </Flex>
                            <Text fontSize="sm" color="gray.300">
                                Based on {reviewCount} review{reviewCount !== 1 ? 's' : ''}
                            </Text>
                        </VStack>
                    </HStack>
                )}
            </VStack>

            <Divider my={6} borderColor="gray.600" />

            {/* Write Review Button */}
            {!showForm && isLogin && (
                <Button
                    bg="yellow.400"
                    color="black"
                    fontWeight="600"
                    mb={6}
                    _hover={{ bg: "yellow.500" }}
                    onClick={() => setShowForm(true)}
                >
                 Write a Review
                </Button>
            )}

            {!isLogin && (
                <Text color="gray.400" mb={4} fontSize="sm">
                    <Button variant="link" colorScheme="yellow" onClick={() => window.location.href = '/login'}>Log in</Button> to write a review
                </Text>
            )}

            {/* Review Form */}
            {showForm && (
                <Box bg="rgba(0,0,0,0.3)" p={6} borderRadius="10px" mb={6} border="1px solid rgba(255,255,0,0.1)">
                    <form onSubmit={handleSubmitReview}>
                        {/* Star Rating Input */}
                        <FormControl isInvalid={!!errors.rating} mb={4}>
                            <FormLabel color="white" fontWeight="600">Your Rating</FormLabel>
                            <Flex gap={2} align="center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Icon
                                        key={star}
                                        as={star <= (hoverRating || rating) ? AiFillStar : AiOutlineStar}
                                        w={9} h={9}
                                        color={star <= (hoverRating || rating) ? "yellow.400" : "gray.500"}
                                        cursor="pointer"
                                        _hover={{ color: "yellow.300", transform: "scale(1.2)" }}
                                        transition="all 0.1s"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                    />
                                ))}
                                {(hoverRating || rating) > 0 && (
                                    <Badge colorScheme="yellow" ml={2}>{ratingLabels[hoverRating || rating]}</Badge>
                                )}
                            </Flex>
                            {errors.rating && <FormErrorMessage>{errors.rating}</FormErrorMessage>}
                        </FormControl>

                        {/* Comment */}
                        <FormControl isInvalid={!!errors.comment} mb={4}>
                            <FormLabel color="white" fontWeight="600">Your Review</FormLabel>
                            <Textarea
                                placeholder="Share your experience with this bike..."
                                value={comment}
                                onChange={(e) => { setComment(e.target.value); if (errors.comment) setErrors({ ...errors, comment: '' }); }}
                                bg="rgba(255,255,255,0.05)"
                                color="white"
                                borderColor="gray.600"
                                _hover={{ borderColor: "yellow.400" }}
                                _focus={{ borderColor: "yellow.400" }}
                                minH="120px"
                                maxLength={500}
                            />
                            <Text fontSize="12px" color="gray.400" mt={1}>{comment.length}/500 characters</Text>
                            {errors.comment && <FormErrorMessage mt={2}>{errors.comment}</FormErrorMessage>}
                        </FormControl>

                        <Flex gap={3} justify="flex-end">
                            <Button variant="ghost" color="white" onClick={() => { setShowForm(false); setRating(0); setComment(''); setErrors({}); }}>
                                Cancel
                            </Button>
                            <Button bg="yellow.400" color="black" fontWeight="600" isLoading={isSubmitting} type="submit" _hover={{ bg: "yellow.500" }}>
                                Submit Review
                            </Button>
                        </Flex>
                    </form>
                </Box>
            )}

            {/* Reviews List */}
            {loadingReviews ? (
                <Flex justify="center" py={6}><Spinner color="yellow.400" /></Flex>
            ) : (
                <VStack align="stretch" spacing={4}>
                    {reviews.length > 0 ? (
                        reviews.map((review) => {
                            const userName = review.User
                                ? `${review.User.firstName} ${review.User.lastName}`
                                : (review.userName || 'Anonymous');
                            const date = new Date(review.createdAt || review.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
                            return (
                                <Box key={review.id} p={4} bg="rgba(0,0,0,0.25)" borderRadius="10px" borderLeft="4px solid" borderLeftColor="yellow.400">
                                    <HStack justify="space-between" mb={2} flexWrap="wrap" gap={2}>
                                        <HStack spacing={3}>
                                            <Avatar name={userName} size="sm" bg="yellow.500" />
                                            <VStack align="start" spacing={0}>
                                                <Text fontWeight="600" color="white">{userName}</Text>
                                                <Text fontSize="12px" color="gray.400">{date}</Text>
                                            </VStack>
                                        </HStack>
                                        <Flex gap="2px">
                                            {[...Array(5)].map((_, i) => (
                                                <Icon key={i} as={i < review.rating ? AiFillStar : AiOutlineStar} color="yellow.400" w={4} h={4} />
                                            ))}
                                        </Flex>
                                    </HStack>
                                    <Text color="gray.200" fontSize="14px" mb={2}>{review.comment}</Text>
                                    <Flex align="center" gap={2}>
                                        <Button size="xs" variant="ghost" color="gray.400" _hover={{ color: "white" }} onClick={() => handleHelpful(review.id)}>
                                            👍 Helpful {review.helpful > 0 && `(${review.helpful})`}
                                        </Button>
                                    </Flex>
                                </Box>
                            );
                        })
                    ) : (
                        <Text color="gray.400" textAlign="center" py={6}>
                            No reviews yet. Be the first to review this bike!
                        </Text>
                    )}
                </VStack>
            )}
        </Box>
    );
};

export default ProductReview;
