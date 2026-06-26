import React, { useState, useEffect } from "react";
import {
  Box,
  Flex,
  Text,
  Button,
  Divider,
  IconButton,
  Input,
  Image,
  Icon,
  Stack,
  useToast,
  Heading,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
} from "@chakra-ui/react";
import {
  DeleteIcon,
  AddIcon,
  MinusIcon,
  SettingsIcon,
  WarningTwoIcon,
  CheckCircleIcon,
} from "@chakra-ui/icons";
import { TbTruckDelivery } from "react-icons/tb";
import { BsCreditCard2Back } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import {
  decCartQuantity,
  deleteCartProduct,
  getCartProducts,
  incCartQuantity,
} from "../../Redux/action";
import { useNavigate } from "react-router-dom";
import EmptyCartImage from "../../Images/empty_cart.png";
import { getImageUrl } from "../../Utils/ImageUtils";
import UPIPaymentSection from "../../Components/UPIPayment";

const API_URL = process.env.REACT_APP_API_URL;

const Myorder = ({ setSelectedBox }) => {
  const [totalBill, setTotalBill] = useState(0);
  const [orderId, setOrderId] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const { isOpen: isPaymentOpen, onOpen: openPayment, onClose: closePayment } = useDisclosure();
  const dispatch = useDispatch();
  const toast = useToast();

  const cartItems = useSelector((store) => store.cartReducer.cartProducts);
  const currUser = useSelector((store) => store.accountReducer.currUser);
  let userId = currUser.id;

  useEffect(() => {
    dispatch(getCartProducts(userId));
  }, [dispatch, userId]);

  const increaseQuantity = (id) => dispatch(incCartQuantity(id));
  const decreaseQuantity = (id) => dispatch(decCartQuantity(id));

  const removeFromCart = (id) => {
    dispatch(deleteCartProduct(id));
    toast({ title: "Removed from the Cart", status: "error", position: "top-left", isClosable: true });
  };

  const calTotal = () => {
    const total = cartItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
    setTotalBill(total);
  };

  useEffect(() => { calTotal(); }, [cartItems]);

  const navigate = useNavigate();

  const handleMakeOrder = async () => {
    setCheckingOut(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/payment/create-from-cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({
          cartItems: cartItems.map(item => ({
            productId: item.productId || item.id,
            price: item.price,
            quantity: item.quantity,
          })),
          totalAmount: totalBill,
        }),
      });
      const data = await response.json();
      if (response.ok && data.orderId) {
        setOrderId(data.orderId);
        openPayment();
      } else {
        toast({ title: data.error || "Failed to create order", status: "error", position: "top-right" });
      }
    } catch (err) {
      toast({ title: "Network Error", description: err.message, status: "error", position: "top" });
    }
    setCheckingOut(false);
  };

  const handlePaymentSuccess = () => {
    closePayment();
    // Clear cart visually
    cartItems.forEach(item => dispatch(deleteCartProduct(item.id)));
    toast({
      title: "🎉 Order Placed Successfully!",
      description: "Your order is confirmed. Check your email for details.",
      status: "success",
      position: "top",
      duration: 5000,
      isClosable: true,
    });
    setTimeout(() => navigate("/productPage"), 2000);
  };

  if (cartItems.length === 0) {
    return (
      <Box mt="30px">
        <Box w="50%" m="auto" mb={"20px"} color="white">
          <Image src={EmptyCartImage} w="100%" />
          <Heading>
            Your cart is <span style={{ color: "red" }}>Empty!</span>
          </Heading>
          <Text my={"10px"}>
            Looks like you have not added anything to your cart. Go ahead &
            explore top categories.
          </Text>
          <Button colorScheme="red" onClick={() => navigate("/productPage")}>
            Return To Shop
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box bgColor={"#262626"} mt={"20px"}>
      <Box>
        <Text fontSize="4xl" mb={4} color="white" fontWeight="bold">
          YOUR ORDERS
        </Text>
        <Flex direction={"column"} gap="15px">
          {cartItems?.map((item) => (
            <Flex
              key={item.id}
              h={{ base: null, xl: "150px" }}
              direction={{ base: "column", xl: "row" }}
              align={"center"}
              borderRadius={"10px"}
              justifyContent="space-between"
              w={{ base: "95%", sm: "90%", md: "90%", lg: "85%", xl: "90%" }}
              m="auto"
              py={"10px"}
              px={{ base: "5px", md: "20px" }}
              bgColor={"#f3f0f3"}
              gap={{ base: "10px", md: "null" }}
              minW={"300px"}
            >
              <Box
                onClick={() => navigate(`/productPage/details/${item.productId}`)}
                _hover={{ cursor: "pointer" }}
                h={{ base: null, md: "150px" }}
              >
                <Flex align={"center"}>
                  <Box
                    border={"1px solid grey"}
                    borderRadius={"10px"}
                    w={{ base: "50%", md: "40%", lg: "30%" }}
                    h={{ base: "auto", md: "130px" }}
                    m="auto"
                    mt={{ base: null, md: "10px" }}
                    minW={"120px"}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    bg="white"
                    overflow="hidden"
                  >
                    <Image
                      src={getImageUrl(typeof item.images === 'string' ? JSON.parse(item.images)[0] : item.images[0])}
                      alt={item.name}
                      p={{ base: "5px", md: "8px" }}
                      maxW="100%"
                      maxH="100%"
                      objectFit="contain"
                      fallbackSrc="https://via.placeholder.com/120"
                    />
                  </Box>
                  <Flex
                    w={{ base: "50%", md: "55%", lg: "65%" }}
                    m={"auto"}
                    direction={"column"}
                    textAlign={"left"}
                    pl={"10px"}
                    gap={{ base: "0.2em", sm: "0.5em" }}
                  >
                    <Text fontWeight="bold" color="black">{item.name}</Text>
                    <Flex direction={"row"} gap="6px" mr={{ base: "10px", sm: "40px", lg: "100px" }} fontSize={"xs"}>
                      <Text mt={"-4px"} color="grey">{item.discount * 10}</Text>
                      <Text mt="-3px" color={item.discount < 10 ? "red" : "green"}>
                        {item.discount < 10 ? "Only few Left" : "In Stocks"}
                      </Text>
                      {item.discount < 10 ? (
                        <Icon color="red" as={WarningTwoIcon} />
                      ) : (
                        <Icon color={"green"} as={CheckCircleIcon} />
                      )}
                    </Flex>
                    <Flex>
                      <Text as="del" color={"grey"}>
                        ₹{Math.floor(item.price + (item.price / 100) * item.discount)}
                      </Text>
                      <Text color={"white"} fontSize={"xs"} borderRadius={"5px"} ml="5px" py="2px" px={"5px"} bg={"red.500"}>
                        {item.discount}%off
                      </Text>
                    </Flex>
                    <Box><Text>₹{item.price}</Text></Box>
                  </Flex>
                </Flex>
              </Box>
              <Flex alignItems="center">
                <IconButton
                  colorScheme="gray"
                  _hover={{ bgColor: "#f3f0f3" }}
                  bgColor="#f3f0f3"
                  onClick={() => decreaseQuantity(item.id)}
                  disabled={item.quantity === 1}
                >
                  <MinusIcon />
                </IconButton>
                <Input
                  w="50px"
                  textAlign="center"
                  value={item.quantity}
                  isReadOnly
                  border={"#f3f0f3"}
                  _hover={{ bgColor: "#f3f0f3" }}
                />
                <IconButton
                  colorScheme="gray"
                  _hover={{ bgColor: "#f3f0f3" }}
                  bgColor="#f3f0f3"
                  onClick={() => increaseQuantity(item.id)}
                  disabled={item.quantity === 10}
                >
                  <AddIcon />
                </IconButton>
                <Flex mx={"10px"}>
                  <Text mr={"2px"}>₹ </Text>
                  <Text>{item.quantity * item.price}</Text>
                </Flex>
                <IconButton ml={"20px"} colorScheme="red" onClick={() => removeFromCart(item.id)}>
                  <DeleteIcon />
                </IconButton>
              </Flex>
            </Flex>
          ))}
        </Flex>
        <Divider my={8} borderColor="white" />
      </Box>

      <Box>
        <Stack
          w={{ base: "95%", sm: "90%", md: "90%", lg: "85%", xl: "90%" }}
          m="auto"
          gap={"20px"}
          h={{ base: "380px", sm: "350px", xl: "155px" }}
          direction={{ base: "column", xl: "row" }}
          align={"center"}
        >
          <Box bgColor={"white"} borderRadius="10px">
            <Flex justify="space-between">
              <Box p={4}>
                <Flex align="center" direction={"column"}>
                  <TbTruckDelivery fontSize={50} />
                  <Text fontWeight={"extrabold"} fontSize={{ base: "sm", md: "md" }}>FAST DELIVERY</Text>
                </Flex>
                <Text color={"gray.600"} fontSize={{ base: "sm", lg: "md" }}>We will deliver your order within 48 hours</Text>
              </Box>
              <Box p={4}>
                <Flex align="center" direction={"column"}>
                  <SettingsIcon fontSize={50} />
                  <Text fontWeight={"extrabold"} fontSize={{ base: "sm", md: "md" }}>IMPECCABLE SERVICE</Text>
                </Flex>
                <Text color={"gray.600"} fontSize={{ base: "sm", lg: "md" }}>We will help to assemble the bike after delivery</Text>
              </Box>
              <Box p={4}>
                <Flex align="center" direction={"column"}>
                  <BsCreditCard2Back fontSize={50} />
                  <Text fontWeight={"extrabold"} fontSize={{ base: "sm", md: "md" }}>SECURE PAYMENT</Text>
                </Flex>
                <Text color={"gray.600"} fontSize={{ base: "sm", lg: "md" }}>We use 3D-secure to protect all payments</Text>
              </Box>
            </Flex>
          </Box>

          <Box bgColor={"white"} borderRadius="md" height="100%" width="200px">
            <Text fontSize="xl" py={{ base: "10px", sm: "20px", md: "25px" }}>
              TOTAL: ₹ {totalBill}
            </Text>
            <Button
              colorScheme="red"
              mx={"5px"}
              my={"5px"}
              size={"md"}
              onClick={handleMakeOrder}
              isLoading={checkingOut}
              loadingText="Creating Order..."
            >
              MAKE AN ORDER
            </Button>
          </Box>
        </Stack>
      </Box>

      {/* UPI Payment Modal */}
      <Modal isOpen={isPaymentOpen} onClose={closePayment} size="lg" isCentered closeOnOverlayClick={false}>
        <ModalOverlay />
        <ModalContent bg="rgb(38,38,38)" borderRadius="20px" color="white">
          <ModalHeader fontFamily="Raleway, sans-serif" color="white">Complete Your Payment</ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody pb={6}>
            <UPIPaymentSection
              orderId={orderId}
              totalAmount={totalBill}
              onPaymentSuccess={handlePaymentSuccess}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default Myorder;
