import {
  Heading, ButtonGroup, Button, Box, Text, VStack,
  Icon, Flex, Textarea, FormControl, FormLabel,
  FormErrorMessage, Badge, Modal, ModalOverlay,
  ModalContent, ModalHeader, ModalCloseButton, ModalBody,
  useDisclosure, useToast, Spinner,
} from "@chakra-ui/react";
import { CheckCircleIcon } from "@chakra-ui/icons";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const API_URL = process.env.REACT_APP_API_URL;
const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

const ReviewPrompt = ({ productId, productName, onDone }) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const handleSubmit = async () => {
    const newErrors = {};
    if (!rating) newErrors.rating = "Please select a rating";
    if (!comment.trim() || comment.trim().length < 10) newErrors.comment = "Write at least 10 characters";
    if (Object.keys(newErrors).length > 0) { setErrors(newErrors); return; }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ productId: parseInt(productId), rating, comment }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: "Review Submitted! 🎉", description: "Pending admin approval.", status: "success", isClosable: true });
        onDone();
      } else {
        toast({ title: "Review Failed", description: data.error, status: "error", isClosable: true });
      }
    } catch {
      toast({ title: "Error submitting review", status: "error", isClosable: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box p={4} bg="rgba(255,255,0,0.05)" border="1px solid rgba(255,255,0,0.2)" borderRadius="lg" mb={4}>
      <Text color="white" fontWeight="bold" mb={3}>Rate: {productName}</Text>
      <FormControl isInvalid={!!errors.rating} mb={3}>
        <FormLabel color="gray.300" fontSize="sm">Your Rating</FormLabel>
        <Flex gap={2} align="center">
          {[1, 2, 3, 4, 5].map((star) => (
            <Icon
              key={star}
              as={star <= (hoverRating || rating) ? AiFillStar : AiOutlineStar}
              w={8} h={8}
              color={star <= (hoverRating || rating) ? "yellow.400" : "gray.600"}
              cursor="pointer"
              _hover={{ transform: "scale(1.2)" }}
              transition="all 0.1s"
              onClick={() => { setRating(star); setErrors({ ...errors, rating: "" }); }}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
            />
          ))}
          {(hoverRating || rating) > 0 && (
            <Badge colorScheme="yellow" ml={1} fontSize="xs">{ratingLabels[hoverRating || rating]}</Badge>
          )}
        </Flex>
        {errors.rating && <FormErrorMessage>{errors.rating}</FormErrorMessage>}
      </FormControl>
      <FormControl isInvalid={!!errors.comment} mb={3}>
        <FormLabel color="gray.300" fontSize="sm">Your Review</FormLabel>
        <Textarea
          placeholder="Share your experience..."
          value={comment}
          onChange={(e) => { setComment(e.target.value); setErrors({ ...errors, comment: "" }); }}
          bg="rgba(255,255,255,0.05)"
          color="white"
          borderColor="gray.600"
          _focus={{ borderColor: "yellow.400" }}
          minH="80px"
          maxLength={500}
          fontSize="sm"
        />
        <Text fontSize="11px" color="gray.500" mt={1}>{comment.length}/500</Text>
        {errors.comment && <FormErrorMessage>{errors.comment}</FormErrorMessage>}
      </FormControl>
      <Flex gap={2} justify="flex-end">
        <Button size="sm" variant="ghost" color="gray.400" onClick={onDone}>Skip</Button>
        <Button size="sm" colorScheme="yellow" isLoading={isSubmitting} onClick={handleSubmit}>Submit Review</Button>
      </Flex>
    </Box>
  );
};

export const Ordersuccessfull = ({ setModalNumber, purchasedProducts }) => {
  const [orderID, setOrderID] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [reviewedIndex, setReviewedIndex] = useState(0);
  const { isOpen: isReviewOpen, onOpen: onReviewOpen, onClose: onReviewClose } = useDisclosure();
  const navigate = useNavigate();
  const isLogin = useSelector((store) => store.accountReducer.isLogin);

  const cartProducts = useSelector((store) => store.cartReducer.cartProducts);
  const products = purchasedProducts || cartProducts || [];

  useEffect(() => {
    setOrderID(Math.floor(Math.random() * 1000000));
  }, []);

  // Auto-redirect to order history after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/order-history");
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  const currentProduct = products[reviewedIndex];

  const handleNextReview = () => {
    if (reviewedIndex < products.length - 1) {
      setReviewedIndex((i) => i + 1);
    } else {
      onReviewClose();
      setShowReview(false);
    }
  };

  return (
    <div style={{ color: "white" }}>
      <marquee>
        <Heading size="xl" mt="10px">
          Congratulations <CheckCircleIcon w={8} h={8} color="green.500" />
        </Heading>
      </marquee>
      <Heading size="md" my="5px">Your order has been placed successfully</Heading>
      <Heading size="lg">Order ID — {orderID}</Heading>
      <h6 style={{ fontSize: "small" }}>Please keep this Order ID for future reference</h6>

      <ButtonGroup variant="outline" margin="20px" flexWrap="wrap" gap={2}>
        <Button
          onClick={() => { navigate("/"); setModalNumber(0); }}
          colorScheme="yellow"
          className="btn"
        >
          Continue Shopping
        </Button>
        <Button
          colorScheme="blue"
          variant="solid"
          onClick={() => navigate("/order-history")}
        >
          View Order History
        </Button>
        {isLogin && (
          <Button
            colorScheme="green"
            variant="outline"
            onClick={() => { setShowReview(true); onReviewOpen(); }}
          >
            ⭐ Rate Your Purchase
          </Button>
        )}
      </ButtonGroup>
      <Text fontSize="xs" color="gray.400" mt={2}>
        Redirecting to Order History in 3 seconds...
      </Text>

      {/* Review Modal */}
      <Modal isOpen={isReviewOpen} onClose={() => { onReviewClose(); setShowReview(false); }} size="lg">
        <ModalOverlay bg="rgba(0,0,0,0.85)" />
        <ModalContent bg="rgb(38, 38, 38)" color="white" borderRadius="xl">
          <ModalHeader borderBottom="1px solid" borderColor="gray.700" color="yellow.400">
            ⭐ Rate Your Purchase ({reviewedIndex + 1}/{Math.max(products.length, 1)})
          </ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody pb={6}>
            {currentProduct ? (
              <ReviewPrompt
                productId={currentProduct.productId || currentProduct.id}
                productName={currentProduct.name || currentProduct.Product?.name || "Your Product"}
                onDone={handleNextReview}
              />
            ) : (
              <Box py={4} textAlign="center">
                <ReviewPrompt
                  productId={null}
                  productName="Your Recent Purchase"
                  onDone={() => { onReviewClose(); setShowReview(false); }}
                />
              </Box>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
};
