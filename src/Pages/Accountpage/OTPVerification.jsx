import React, { useState, useEffect } from "react";
import {
  FormLabel,
  Input,
  Heading,
  Button,
  Box,
  useToast,
  FormControl,
  FormErrorMessage,
  VStack,
  HStack,
  Text,
  Pin,
  PinInput,
  PinInputField,
  Spinner,
} from "@chakra-ui/react";
import "./accountpage.css";

export const OTPVerification = ({ 
  email, 
  otpId,
  onOTPVerified, 
  onResendOTP,
  otpType = "signup"
}) => {
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const toast = useToast();

  useEffect(() => {
    // Start countdown timer for resend
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(t => t - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleOTPChange = (value) => {
    setOtp(value);
    if (errors.otp) setErrors({ ...errors, otp: '' });
  };

  const validateOTP = () => {
    const newErrors = {};
    if (!otp || otp.length !== 6) {
      newErrors.otp = "Please enter a valid 6-digit OTP";
    }
    return newErrors;
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    const newErrors = validateOTP();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/otp/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          otpId: otpId,
          otpCode: otp,
          email: email
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "OTP Verified Successfully",
          status: "success",
          position: "top",
          isClosable: true,
        });
        onOTPVerified(data.otp);
      } else {
        setErrors({ otp: data.error || "Invalid OTP" });
        toast({
          title: "Invalid OTP",
          description: data.error,
          status: "error",
          position: "top",
          isClosable: true,
        });
      }
    } catch (error) {
      setErrors({ otp: "Failed to verify OTP" });
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResendLoading(true);
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/otp/resend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ otpId: otpId })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "OTP Resent",
          description: data.message,
          status: "success",
          position: "top",
          isClosable: true,
        });
        setTimer(60); // Reset timer
        setOtp("");
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to resend OTP",
          status: "error",
          position: "top",
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        position: "top",
        isClosable: true,
      });
    } finally {
      setResendLoading(false);
    }
  };

  const otpTypeLabel = {
    signup: "Sign Up Verification",
    login: "Login Verification",
    admin_login: "Admin Login Verification",
    password_reset: "Password Reset Verification"
  };

  return (
    <Box
      className="otp_verification_div"
      w={{ base: "90%", sm: "80%", md: "60%", lg: "40%" }}
      m="10px auto"
      p="25px"
      bg={null}
    >
      <Heading fontWeight="600" fontSize="28px" color="white" mb={4}>
        {otpTypeLabel[otpType] || "Verify OTP"}
      </Heading>

      <VStack spacing={6} align="stretch">
        <Box>
          <Text color="gray.300" fontSize="14px" mb={2}>
            We've sent a verification code to:
          </Text>
          <Text color="white" fontWeight="500" fontSize="16px">
            {email}
          </Text>
        </Box>

        <form onSubmit={handleVerifyOTP}>
          <FormControl isInvalid={!!errors.otp}>
            <FormLabel color="white" mb={3}>
              Enter 6-digit OTP
            </FormLabel>
            <HStack spacing={2} mb={4}>
              <Input
                type="text"
                maxLength="6"
                placeholder="000000"
                focusBorderColor="yellow.600"
                value={otp}
                onChange={(e) => handleOTPChange(e.target.value)}
                fontSize="24px"
                textAlign="center"
                letterSpacing="4px"
                fontWeight="bold"
                py={6}
              />
            </HStack>
            {errors.otp && (
              <FormErrorMessage color="red.400" mb={4}>
                {errors.otp}
              </FormErrorMessage>
            )}
          </FormControl>

          <Button
            type="submit"
            width="100%"
            bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            color="white"
            py={6}
            fontSize="16px"
            fontWeight="600"
            mb={4}
            isLoading={loading}
            loader={<Spinner size="sm" />}
            _hover={{
              opacity: 0.9,
              transform: "translateY(-2px)"
            }}
          >
            Verify OTP
          </Button>
        </form>

        <Box textAlign="center">
          <Text color="gray.400" fontSize="14px" mb={2}>
            Didn't receive the code?
          </Text>
          <Button
            variant="ghost"
            color={timer > 0 ? "gray.500" : "yellow.500"}
            isDisabled={timer > 0}
            isLoading={resendLoading}
            onClick={handleResendOTP}
            fontSize="14px"
          >
            {timer > 0 ? `Resend in ${timer}s` : "Resend OTP"}
          </Button>
        </Box>
      </VStack>
    </Box>
  );
};
