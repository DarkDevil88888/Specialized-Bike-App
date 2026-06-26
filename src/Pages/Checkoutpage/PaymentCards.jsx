import {
  Box,
  Button,
  Flex,
  FormControl,
  Input,
  Modal,
  ModalCloseButton,
  ModalContent,
  ModalOverlay,
  Stack,
  Text,
  useDisclosure,
  useRadio,
  useRadioGroup,
  FormErrorMessage,
  useToast,
  Divider,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { postnewCard } from "../../Redux/action";
import { useDispatch, useSelector } from "react-redux";
import { Ordersuccessfull } from "./Ordersuccessfull";
import { Validators, ErrorMessages } from "../../Utils/validationUtils";
import { useNavigate } from "react-router-dom";
import { UPIPaymentSection } from "../../Components/UPIPayment";

function CustomRadio(props) {
  const { ele, ...radioProps } = props;

  const { state, getInputProps, htmlProps, } =
    useRadio(radioProps);

  return (
    <label {...htmlProps} cursor="pointer">
      <input {...getInputProps({})} hidden />

      <Box
        bg={state.isChecked ? "yellow.400" : "white"}
        color="grey"
        borderRadius={"10px"}
        _hover={{ cursor: "pointer" }}
        m="auto"
        p="10px"
      >
        <Text color="black">Name: {ele.cardName}</Text>
        <Text>Card no: {ele.cardNumber}</Text>
        <Flex gap="5%">
          <Text>Expires on: {ele.cardDate}</Text>
          {/* <Text>{ele.CVV}</Text> */}
        </Flex>
      </Box>
    </label>
  );
}

const PaymentCards = () => {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [modalNumber, setModalNumber] = useState(0);
  const dispatch = useDispatch();
  const toast = useToast();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!formData.cardName || !formData.cardName.trim()) {
      newErrors.cardName = ErrorMessages.required;
    } else if (!Validators.isValidName(formData.cardName)) {
      newErrors.cardName = 'Cardholder name must be 2-50 letters only';
    }

    if (!formData.cardNumber || !formData.cardNumber.trim()) {
      newErrors.cardNumber = ErrorMessages.required;
    } else if (!Validators.isValidCardNumber(formData.cardNumber)) {
      newErrors.cardNumber = 'Invalid card number (must be 16 digits)';
    }

    if (!formData.cardDate) {
      newErrors.cardDate = ErrorMessages.required;
    } else if (!Validators.isValidExpiryDate(formData.cardDate)) {
      newErrors.cardDate = 'Card is expired or invalid date';
    }

    if (!formData.CVV || !formData.CVV.trim()) {
      newErrors.CVV = ErrorMessages.required;
    } else if (!Validators.isValidCVV(formData.CVV)) {
      newErrors.CVV = 'CVV must be 3-4 digits';
    }

    return newErrors;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast({
        title: "Validation Error",
        description: "Please enter valid card details",
        status: "error",
        duration: 3,
        isClosable: true,
      });
      return;
    }

    if (formData.cardName !== undefined) {
      dispatch(postnewCard(formData));
      toast({
        title: "Card Added Successfully",
        status: "success",
        duration: 2,
        isClosable: true,
      });
    }
    setFormData({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Restrict input based on field type
    let finalValue = value;
    if (name === 'cardNumber') {
      finalValue = value.replace(/\D/g, '').slice(0, 16);
    } else if (name === 'CVV') {
      finalValue = value.replace(/\D/g, '').slice(0, 4);
    }

    setFormData({ ...formData, [name]: finalValue });

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const CardsArray = useSelector((store) => {
    return store.paymentReducer.CardsData;
  });

  const { getRadioProps } = useRadioGroup({
    defaultValue: "Kevin",
    // onChange: handleChange,
  });

  const { isOpen, onOpen, onClose } = useDisclosure();
  const cartProducts = useSelector((store) => store.cartReducer.cartProducts);

  const handlePayment = () => {
    const newErrors = validateForm();
    if (Object.keys(newErrors).length === 0) {
      setModalNumber(1);
      onOpen();
    }
  };

  const handleUPISuccess = () => {
    // UPI section handles its own success state and auto-redirect to /order-history
    // No need to open modal here
  };

  return (
    <Box w="90%" m="auto" color={"white"} textAlign={"left"}>
      <Text fontSize="xl" fontWeight="bold" mt={10} mb={4} color="white">
        PAYMENT INFO
      </Text>

      {/* Payment Method Tabs */}
      <Tabs colorScheme="yellow" variant="soft-rounded" mb={6}>
        <TabList gap={2}>
          <Tab color="white" _selected={{ bg: "yellow.500", color: "black", fontWeight: "bold" }}>
            💳 Card Payment
          </Tab>
          <Tab color="white" _selected={{ bg: "yellow.500", color: "black", fontWeight: "bold" }}>
            📱 UPI Payment
          </Tab>
        </TabList>
        <TabPanels>
          {/* Card Payment Tab */}
          <TabPanel px={0}>
            <form onSubmit={handleFormSubmit}>
              <Stack spacing={4}>
                <FormControl isInvalid={!!errors.cardName}>
                  <Input
                    type="text"
                    placeholder="Enter cardholder name"
                    focusBorderColor="yellow.500"
                    name="cardName"
                    value={formData.cardName || ''}
                    onChange={handleChange}
                  />
                  {errors.cardName && <FormErrorMessage>{errors.cardName}</FormErrorMessage>}
                </FormControl>
                <FormControl isInvalid={!!errors.cardNumber}>
                  <Input
                    type="tel"
                    placeholder="Enter 16-digit card number"
                    focusBorderColor="yellow.500"
                    name="cardNumber"
                    value={formData.cardNumber || ''}
                    onChange={handleChange}
                    maxLength="16"
                  />
                  {errors.cardNumber && <FormErrorMessage>{errors.cardNumber}</FormErrorMessage>}
                </FormControl>
                <Flex gap="20px" justify={"space-between"}>
                  <FormControl isInvalid={!!errors.cardDate} flex="1">
                    <Input
                      type="date"
                      placeholder="MM/YY"
                      focusBorderColor="yellow.500"
                      name="cardDate"
                      value={formData.cardDate || ''}
                      onChange={handleChange}
                    />
                    {errors.cardDate && <FormErrorMessage>{errors.cardDate}</FormErrorMessage>}
                  </FormControl>
                  <FormControl isInvalid={!!errors.CVV} flex="1">
                    <Input
                      type="tel"
                      placeholder="Enter 3-4 digit CVV"
                      focusBorderColor="yellow.500"
                      name="CVV"
                      value={formData.CVV || ''}
                      onChange={handleChange}
                      maxLength="4"
                    />
                    {errors.CVV && <FormErrorMessage>{errors.CVV}</FormErrorMessage>}
                  </FormControl>
                </Flex>
              </Stack>
              <Button colorScheme="red" mt={6} color="white" p={6} type="submit">
                ADD NEW CARD
              </Button>
            </form>

            {/* Saved Cards */}
            {CardsArray.length === 0 ? (
              <>
                <Text fontSize="xl" fontWeight="bold" mb={4} paddingTop={10} color="white">
                  NO SAVED CARDS
                </Text>
                <Text fontSize={"sm"} color={"yellow"}>
                  You need to save a card in order to continue with the purchase.
                </Text>
              </>
            ) : (
              <Box>
                <Text fontSize="xl" fontWeight="bold" mb={4} paddingTop={10} color="white">
                  SAVED CARDS
                </Text>
                <Flex direction={"column"} gap="10px">
                  {CardsArray.map((ele) => (
                    <CustomRadio key={ele.name} ele={ele} {...getRadioProps({ value: ele.cardName })} />
                  ))}
                  <Button colorScheme="red" mt={6} color="white" p={6} alignSelf={"center"} onClick={handlePayment}>
                    MAKE PAYMENT
                  </Button>
                </Flex>
              </Box>
            )}
          </TabPanel>

          {/* UPI Payment Tab */}
          <TabPanel px={0}>
            <UPIPaymentSection
              orderId={null}
              totalAmount={cartProducts.reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.quantity) || 1), 0)}
              onPaymentSuccess={handleUPISuccess}
            />
          </TabPanel>
        </TabPanels>
      </Tabs>

      {/* Support & Feedback Section */}
      <Divider my={8} borderColor="whiteAlpha.300" />
      <Box py={6} px={4} bg="rgba(255,255,255,0.05)" borderRadius="md" mt={8}>
        <Text fontSize="lg" fontWeight="bold" mb={6} color="white">
          Feedback & Questions
        </Text>
        <Flex gap={4} direction={{ base: "column", sm: "row" }} mb={6}>
          <Button colorScheme="yellow" variant="outline" onClick={() => navigate("/support-center")} flex={{ base: "1", sm: "auto" }}>
            Visit Support Center
          </Button>
          <Button colorScheme="red" variant="outline" onClick={() => navigate("/FeedbackPage")} flex={{ base: "1", sm: "auto" }}>
            Send Feedback
          </Button>
        </Flex>
      </Box>

      {/* Services Section */}
      <Divider my={8} borderColor="whiteAlpha.300" />
      <Box py={6} px={4} bg="rgba(255,255,255,0.05)" borderRadius="md" mt={8}>
        <Text fontSize="lg" fontWeight="bold" mb={4} color="white">
          Services
        </Text>
        <Text fontSize="sm" color="gray.300" mb={4}>
          Explore our comprehensive range of services including fast delivery, warranty support,
          free maintenance, and flexible payment options designed for your convenience.
        </Text>
        <Button colorScheme="blue" variant="outline" onClick={() => navigate("/services")} width={{ base: "100%", sm: "auto" }}>
          View All Services
        </Button>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} size={"2xl"}>
        <ModalOverlay />
        <ModalContent bg="rgb(38, 38, 38)" textAlign={"center"} p="20px" color="white">
          <ModalCloseButton color={"white"} />
          <Ordersuccessfull setModalNumber={setModalNumber} purchasedProducts={cartProducts} />
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default PaymentCards;
