import {
  Box,
  Button,
  Flex,
  FormControl,
  Input,
  Select,
  Stack,
  Text,
  useRadio,
  useRadioGroup,
  FormErrorMessage,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { postNewAddress } from "../../Redux/action";
import { Validators, ErrorMessages } from "../../Utils/validationUtils";

function CustomRadio(props) {
  const { ele, ...radioProps } = props;

  const { state, getInputProps, getRadioProps, htmlProps, getLabelProps } =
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
        <Text color="black">{ele.name}</Text>
        <Text>{ele.email}</Text>
        <Text>phone no: {ele.number}</Text>
        <Flex gap="5%">
          {" "}
          <Text>address: {ele.address}</Text>
          <Text>{ele.pincode}</Text>
        </Flex>
      </Box>
    </label>
  );
}

const PersonalInfo = ({ setSelectedBox }) => {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const toast = useToast();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name || !formData.name.trim()) {
      newErrors.name = ErrorMessages.required;
    } else if (!Validators.isValidName(formData.name)) {
      newErrors.name = 'Name must be 2-50 letters only';
    }
    
    if (!formData.email || !formData.email.trim()) {
      newErrors.email = ErrorMessages.required;
    } else if (!Validators.isValidEmail(formData.email)) {
      newErrors.email = ErrorMessages.email;
    }
    
    if (!formData.number || !formData.number.trim()) {
      newErrors.number = ErrorMessages.required;
    } else if (!Validators.isValidPhone(formData.number)) {
      newErrors.number = 'Phone must be 10 digits';
    }
    
    if (!formData.address || !formData.address.trim()) {
      newErrors.address = ErrorMessages.required;
    } else if (!Validators.isValidAddress(formData.address)) {
      newErrors.address = 'Address must be 5-200 characters';
    }
    
    if (!formData.pincode || !formData.pincode.trim()) {
      newErrors.pincode = ErrorMessages.required;
    } else if (!Validators.isValidPincode(formData.pincode)) {
      newErrors.pincode = 'Pincode must be 6 digits';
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
        description: "Please fill all fields correctly",
        status: "error",
        duration: 3,
        isClosable: true,
      });
      return;
    }
    
    if (formData.name !== undefined) {
      dispatch(postNewAddress(formData));
      toast({
        title: "Address Added",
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
    if (name === 'number') {
      finalValue = value.replace(/\D/g, '').slice(0, 10);
    } else if (name === 'pincode') {
      finalValue = value.replace(/\D/g, '').slice(0, 6);
    }
    
    setFormData({ ...formData, [name]: finalValue });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({...errors, [name]: ''});
    }
  };

  const AddressArray = useSelector((store) => {
    return store.paymentReducer.AddressData;
  });

  const { value, getRadioProps, getRootProps } = useRadioGroup({
    defaultValue: "Kevin",

    // onChange: handleChange,
  });

  return (
    <Box p={4} w="90%" m="auto" color={"white"} textAlign={"left"}>
      <Text
        fontSize="xl"
        fontWeight="bold"
        mb={4}
        paddingTop={10}
        color="white"
      >
        PERSONAL INFO
      </Text>
      <form onSubmit={handleFormSubmit}>
        <Stack spacing={4}>
          <Flex gap={4}>
            <FormControl isInvalid={!!errors.name} flex="1">
              <Input
                type="text"
                placeholder="Enter your name"
                focusBorderColor="yellow.500"
                name="name"
                value={formData.name || ''}
                onChange={handleChange}
              />
              {errors.name && <FormErrorMessage>{errors.name}</FormErrorMessage>}
            </FormControl>
            <FormControl isInvalid={!!errors.email} flex="1">
              <Input
                type="email"
                placeholder="Enter your email"
                focusBorderColor="yellow.500"
                name="email"
                value={formData.email || ''}
                onChange={handleChange}
              />
              {errors.email && <FormErrorMessage>{errors.email}</FormErrorMessage>}
            </FormControl>
          </Flex>
          <Flex gap={4}>
            <FormControl isInvalid={!!errors.number} flex="1">
              <Input
                type="tel"
                placeholder="Enter 10-digit phone"
                name="number"
                focusBorderColor="yellow.500"
                value={formData.number || ''}
                onChange={handleChange}
                maxLength="10"
              />
              {errors.number && <FormErrorMessage>{errors.number}</FormErrorMessage>}
            </FormControl>
            <FormControl flex="1">
              <Select
                placeholder="Select your gender"
                focusBorderColor="yellow.500"
                name="gender"
                value={formData.gender || ''}
                onChange={handleChange}
              >
                <option style={{ color: "black" }} value="male">
                  Male
                </option>
                <option style={{ color: "black" }} value="female">
                  Female
                </option>
                <option style={{ color: "black" }} value="other">
                  Other
                </option>
              </Select>
            </FormControl>
          </Flex>
        </Stack>
        <Text fontSize="xl" fontWeight="bold" mt={10} mb={4} color="white">
          DELIVERY ADDRESS
        </Text>
        <Stack spacing={4} w="102%">
          <FormControl isInvalid={!!errors.address}>
            <Input
              type="text"
              placeholder="Enter your address (min 5 chars)"
              focusBorderColor="yellow.500"
              name="address"
              value={formData.address || ''}
              onChange={handleChange}
            />
            {errors.address && <FormErrorMessage>{errors.address}</FormErrorMessage>}
          </FormControl>
          <FormControl isInvalid={!!errors.pincode}>
            <Input
              type="tel"
              placeholder="Enter 6-digit pincode"
              focusBorderColor="yellow.500"
              name="pincode"
              value={formData.pincode || ''}
              onChange={handleChange}
              maxLength="6"
            />
            {errors.pincode && <FormErrorMessage>{errors.pincode}</FormErrorMessage>}
          </FormControl>
        </Stack>

        <Button colorScheme="red" mt={6} color="white" p={6} type="submit">
          ADD NEW ADDRESS
        </Button>
      </form>

      {/* Saved Address */}
      {AddressArray.length === 0 ? (
        <>
          <Text
            fontSize="xl"
            fontWeight="bold"
            mb={4}
            paddingTop={10}
            color="white"
          >
            NO SAVED ADDRESS
          </Text>
          <Text fontSize={"sm"} color={"yellow"}>
            You need to save an address in order to continue with the purchase.
          </Text>
        </>
      ) : (
        <Box>
          <Text
            fontSize="xl"
            fontWeight="bold"
            mb={4}
            paddingTop={10}
            color="white"
          >
            SAVED ADDRESS
          </Text>
          <Flex direction={"column"} gap="10px">
            {AddressArray.map((ele) => {
              return (
                <CustomRadio
                  key={ele.name}
                  ele={ele}
                  {...getRadioProps({ value: ele.name })}
                />
              );
            })}
            <Button
              colorScheme="yellow"
              mt={6}
              color="black"
              p={6}
              alignSelf={"center"}
              fontWeight="bold"
              onClick={() => setSelectedBox(2)}
            >
              CONTINUE TO COUPON →
            </Button>
          </Flex>
        </Box>
      )}
    </Box>
  );
};

export default PersonalInfo;
