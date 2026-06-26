import {
  Box,
  Button,
  Flex,
  Heading,
  IconButton,
  Image,
  Text,
  Badge,
  Icon,
  useToast,
  Tooltip,
} from "@chakra-ui/react";
import React from "react";
import { useState, useRef } from "react";
import { FaRegHeart, FaHeart } from "react-icons/fa";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { BsStarHalf } from "react-icons/bs";
import { addWish, postCartProduct, removeWish } from "../Redux/action";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getImageUrl } from "../Utils/ImageUtils";
import { getCssColor } from "../Utils/ColorUtils";
import { addToCompare, isInCompare } from "./BikeComparator";

const StarRatingDisplay = ({ rating, reviewCount }) => {
  const r = parseFloat(rating) || 0;
  const fullStars = Math.floor(r);
  const fraction = r - fullStars;

  // fraction < 0.25  → ignore (empty)
  // fraction 0.25–0.74 → half star
  // fraction >= 0.75  → counts as full star
  const extraFull = fraction >= 0.75;
  const hasHalf   = !extraFull && fraction >= 0.25;
  const totalFull = fullStars + (extraFull ? 1 : 0);
  const emptyStars = 5 - totalFull - (hasHalf ? 1 : 0);

  return (
    <Flex align="center" gap="2px" my="4px">
      {/* Full stars */}
      {[...Array(totalFull)].map((_, i) => (
        <Icon key={`full-${i}`} as={AiFillStar} color="yellow.400" w={{ base: 3, md: "14px" }} h={{ base: 3, md: "14px" }} />
      ))}
      {/* Half star */}
      {hasHalf && (
        <Icon key="half" as={BsStarHalf} color="yellow.400" w={{ base: 3, md: "14px" }} h={{ base: 3, md: "14px" }} />
      )}
      {/* Empty stars */}
      {[...Array(emptyStars)].map((_, i) => (
        <Icon key={`empty-${i}`} as={AiOutlineStar} color="yellow.400" w={{ base: 3, md: "14px" }} h={{ base: 3, md: "14px" }} />
      ))}
      {r > 0 && (
        <Text fontSize="10px" color="gray.500" ml={1}>
          {r.toFixed(1)} ({reviewCount || 0})
        </Text>
      )}
    </Flex>
  );
};


const ProductCard = ({ productData }) => {
  const [imageIdx, setImageIdx] = useState(0);
  const [wish, setWish] = useState(false);
  const [inCompare, setInCompare] = useState(false);
  const toast = useToast();
  const toastIdRef = useRef();
  const dispatch = useDispatch();
  const currUser = useSelector((store) => store.accountReducer.currUser);

  // Parse images and colors from JSON strings
  const images = typeof productData.images === "string" ? JSON.parse(productData.images) : productData.images || [];
  const colors = typeof productData.color === "string" ? JSON.parse(productData.color) : productData.color || [];

  const cartData = useSelector((store) => store.cartReducer.cartProducts);
  const wishData = useSelector((store) => store.wishReducer.WishProducts);

  const wishProd = wishData.find(
    (prod) => prod.productId === productData.id || prod.id === productData.id
  );
  const existProdInCart = cartData.find(
    (prod) => prod.productId === productData.id || prod.id === productData.id
  );

  const handleColorClick = (index) => setImageIdx(index);

  useEffect(() => {
    setWish(!!wishProd);
  }, [wishData, productData.id, wishProd]);

  useEffect(() => {
    setInCompare(isInCompare(productData.id));
  }, [productData.id]);

  const handleAddToCart = () => {
    if (!currUser || Object.keys(currUser).length === 0) {
      toast({ title: "Need To Login First", status: "error", isClosable: true });
    } else {
      if (existProdInCart) {
        toastIdRef.current = toast({ description: "Product Already Present in cart" });
      } else {
        dispatch(postCartProduct(productData, currUser.id));
        toast({ title: "Item added to Cart", status: "success", isClosable: true });
      }
    }
  };

  const handleAddToWishlist = () => {
    if (!currUser || Object.keys(currUser).length === 0) {
      toast({ title: "Need To Login First", status: "error", isClosable: true });
    } else {
      dispatch(addWish(productData, currUser.id));
      toast({ title: "Added To WishList", status: "success", position: "top-left", isClosable: true });
    }
  };

  const handleRemoveFromWishlist = () => {
    dispatch(removeWish(wishProd.id));
    toast({ title: "Removed From WishList", status: "warning", position: "top-left", isClosable: true });
  };

  const handleCompare = () => {
    if (inCompare) return;
    const result = addToCompare(productData);
    if (result === "max") {
      toast({ title: "Max 3 bikes for comparison", status: "warning", isClosable: true, position: "top" });
    } else if (result) {
      setInCompare(true);
      toast({ title: "Added to Compare", status: "info", isClosable: true, position: "top-left", duration: 1500 });
    }
  };

  const navigate = useNavigate();
  const discount = productData.discount;
  const currentImage = getImageUrl(images[imageIdx]);

  return (
    <Box
      bg={"#f3f0f3"}
      color={"black"}
      borderRadius={"20px"}
      p={{ base: "8px", md: "10px" }}
      textAlign="left"
      w="90%"
      h="100%"
      display="flex"
      flexDirection="column"
      transition="all 0.3s ease"
      _hover={{ boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
    >
      {/* Discount Badge */}
      {discount && (
        <Badge
          position="absolute"
          top="8px"
          right="8px"
          colorScheme="red"
          fontSize="10px"
          borderRadius="full"
          px={2}
        >
          {discount}% OFF
        </Badge>
      )}
      <Image
        w="100%"
        h={{ base: "200px", md: "250px" }}
        src={currentImage}
        borderRadius={"20px"}
        objectFit="contain"
        _hover={{ cursor: "pointer", transform: "scale(1.02)" }}
        onClick={() => navigate(`/productPage/details/${productData.id}`)}
        fallbackSrc="https://via.placeholder.com/250"
        loading="lazy"
      />
      <Flex my={"9px"} gap="4px" wrap="wrap">
        {colors.map((color, index) => (
          <Tooltip key={index} label={color} placement="top" hasArrow>
            <Box
              w={{ base: "16px", md: "18px" }}
              h={{ base: "16px", md: "20px" }}
              borderRadius="50%"
              border={imageIdx === index ? "2px solid #ffffffff" : "1px solid #ccc"}
              backgroundColor={getCssColor(color)}
              cursor="pointer"
              boxShadow={imageIdx === index ? "0 0 6px rgba(214, 213, 213, 0.7)" : "none"}
              _hover={{ transform: "scale(1.25)", boxShadow: "0 0 8px rgba(0,0,0,0.3)" }}
              onClick={() => handleColorClick(index)}
              transition="all 0.2s ease"
            />
          </Tooltip>
        ))}
      </Flex>
      <Box flex="1" py={"8px"}>
        <Heading size={{ base: "xs", md: "sm" }} my={"5px"} noOfLines={2} fontWeight="600">
          {productData.name}
        </Heading>

        {/* Star Rating Display */}
        <StarRatingDisplay
          rating={productData.averageRating > 0 ? productData.averageRating : productData.rating}
          reviewCount={productData.reviewCount || 0}
        />

        {discount && (
          <Flex gap={"5px"} align="center" flexWrap="wrap">
            <Text as="del" color={"grey"} fontSize={{ base: "11px", md: "12px" }}>
              ₹{Math.floor(productData.price + (discount / 100) * productData.price)}
            </Text>
            <Text color={"red"} fontSize={{ base: "11px", md: "12px" }} fontWeight="bold">
              {discount}% off
            </Text>
          </Flex>
        )}
        <Text fontWeight="bold" fontSize={{ base: "13px", md: "14px" }}>
          ₹{productData.price}
        </Text>
      </Box>
      <Flex m={"5px"} justify={"space-between"} align={"center"} gap={{ base: "3px", md: "5px" }}>
        <IconButton
          aria-label="Add to wishlist"
          border="none"
          icon={wish ? <FaHeart size={"20px"} color="red" /> : <FaRegHeart size={"20px"} color="red" />}
          bg={"#f3f0f3"}
          _hover={{ bg: "#e0dde0" }}
          onClick={() => (wish ? handleRemoveFromWishlist() : handleAddToWishlist())}
          size={{ base: "sm", md: "md" }}
        />
        <Button
          colorScheme="red"
          size={{ base: "sm", md: "md" }}
          onClick={handleAddToCart}
          fontSize={{ base: "11px", md: "14px" }}
        >
          ADD TO CART
        </Button>
      </Flex>
      {/* Compare Button */}
      <Button
        size="xs"
        variant={inCompare ? "solid" : "outline"}
        colorScheme={inCompare ? "yellow" : "gray"}
        borderRadius="md"
        mt={1}
        mx="5px"
        mb="5px"
        fontSize="10px"
        onClick={handleCompare}
        isDisabled={inCompare}
      >
        {inCompare ? "✓ In Comparison" : "Compare"}
      </Button>
    </Box>
  );
};

export default ProductCard;
