import React, { useState } from "react";
import { Box, Input, Textarea, Button, Text, VStack, Container, FormControl, FormErrorMessage, useToast } from "@chakra-ui/react";
import { Validators, ErrorMessages } from "../Utils/validationUtils";

export default function Contact() {
  const [formData, setFormData] = useState({
    email: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email || !formData.email.trim()) {
      newErrors.email = ErrorMessages.required;
    } else if (!Validators.isValidEmail(formData.email)) {
      newErrors.email = ErrorMessages.email;
    }
    
    if (!formData.message || !formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    } else if (formData.message.trim().length > 500) {
      newErrors.message = 'Message must not exceed 500 characters';
    }
    
    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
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

    setLoading(true);
    try {
      // Simulate submission
      setTimeout(() => {
        toast({
          title: "Success",
          description: "Your message has been sent successfully!",
          status: "success",
          duration: 3,
          isClosable: true,
        });
        setFormData({ email: '', message: '' });
        setLoading(false);
      }, 1000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        status: "error",
        duration: 3,
        isClosable: true,
      });
      setLoading(false);
    }
  };

  return (
    <Box py={20} bg="#252424ff">
      <Container maxW="70%">
        <Box p={8} borderRadius="10px" shadow="md" color={'white'} bg={"#1e1e1eff"}>
          <Text fontSize="xl" mb={4} color="white" fontWeight="bold">Contact Support</Text>
          <form onSubmit={handleSubmit}>
            <VStack spacing={4}>
              <FormControl isInvalid={!!errors.email}>
                <Input 
                  type="email"
                  name="email"
                  placeholder="Your Email"
                  value={formData.email}
                  onChange={handleInputChange}
                  bg="gray.700"
                  color="white"
                  _placeholder={{ color: 'gray.400' }}
                  focusBorderColor="yellow.500"
                />
                {errors.email && <FormErrorMessage>{errors.email}</FormErrorMessage>}
              </FormControl>
              <FormControl isInvalid={!!errors.message}>
                <Textarea 
                  name="message"
                  placeholder="Describe your issue..." 
                  value={formData.message}
                  onChange={handleInputChange}
                  bg="gray.700"
                  color="white"
                  _placeholder={{ color: 'gray.400' }}
                  focusBorderColor="yellow.500"
                  minH="120px"
                />
                {errors.message && <FormErrorMessage>{errors.message}</FormErrorMessage>}
              </FormControl>
              <Button 
                colorScheme="red" 
                w="full"
                type="submit"
                isLoading={loading}
                loadingText="Sending..."
              >
                Submit
              </Button>
            </VStack>
          </form>
        </Box>
      </Container>
    </Box>
  );
}
