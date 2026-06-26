import React, { useState } from "react";
import "./accountpage.css";
import {
  FormLabel,
  Input,
  Heading,
  Button,
  InputGroup,
  InputRightElement,
  Box,
  Link,
  Text,
  FormControl,
  useToast,
  FormErrorMessage,
  VStack,
  Divider,
  Icon,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Validators, ErrorMessages, Sanitize } from "../../Utils/validationUtils";
import { OTPVerification } from "./OTPVerification";
import { LockIcon } from "@chakra-ui/icons";

export const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState("credentials"); // credentials or otp
  const [otpId, setOtpId] = useState(null);
  const [loading, setLoading] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isLogin = useSelector((store) => store.accountReducer?.isLogin);

  if (isLogin) {
    navigate("/");
  }

  const validateForm = () => {
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = ErrorMessages.required;
    } else if (!Validators.isValidEmail(email)) {
      newErrors.email = ErrorMessages.email;
    }

    if (!password.trim()) {
      newErrors.password = ErrorMessages.required;
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    return newErrors;
  };

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});

    setLoading(true);
    try {
      // Step 1: Verify admin credentials
      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/login/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: Sanitize.sanitizeEmail(email),
          password: password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: "Login Failed",
          description: data.error || "Invalid admin credentials",
          status: "error",
          position: "top",
          isClosable: true,
        });
        setLoading(false);
        return;
      }

      // Step 2: Request OTP
      const otpRes = await fetch(`${process.env.REACT_APP_API_URL}/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: Sanitize.sanitizeEmail(email), otpType: "admin_login" }),
      });

      const otpData = await otpRes.json();

      if (otpRes.ok) {
        setOtpId(otpData.otpId);
        setStep("otp");
      } else {
        toast({
          title: "Failed to send OTP",
          description: otpData.error || "Something went wrong",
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
      setLoading(false);
    }
  };

  const handleOTPVerified = async (otpData) => {
    setLoading(true);
    try {
      // Step 3: Complete login with OTP
      const response = await fetch(`${process.env.REACT_APP_API_URL}/admin/login/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: Sanitize.sanitizeEmail(email),
          otpId: otpData.id
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Store token and admin data
        localStorage.setItem('token', data.token);
        localStorage.setItem('adminData', JSON.stringify(data.admin));
        localStorage.setItem('isAuth', 'true');
        localStorage.setItem('userRole', 'admin');

        toast({
          title: "Admin Login Successful",
          status: "success",
          position: "top",
          isClosable: true,
        });

        // Redirect to admin dashboard
        navigate("/admin/dashboard");
      } else {
        toast({
          title: "Login Failed",
          description: data.error || "Failed to complete login",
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
      setLoading(false);
    }
  };

  if (step === "otp") {
    return (
      <OTPVerification
        email={email}
        otpId={otpId}
        onOTPVerified={handleOTPVerified}
        otpType="admin_login"
      />
    );
  }

  return (
    <Box>
      <Box
        className="main_form_div"
        w={{ base: "90%", sm: "80%", md: "60%", lg: "45%" }}
        m="10px auto"
        p="25px"
        bg={null}
      >
        <VStack spacing={1} mb={6} align="center">
          <Icon as={LockIcon} w={10} h={10} color="yellow.500" />
          <Heading fontWeight="700" fontSize="32px" color="white">
            Admin Portal
          </Heading>
          <Text color="gray.400" fontSize="14px">
            Secure login with two-factor authentication
          </Text>
        </VStack>

        <Divider my={6} borderColor="gray.600" />

        <form onSubmit={handleCredentialsSubmit}>
          <VStack spacing={4} align="stretch">
            {errors.general && (
              <Box p={3} bg="red.900" borderRadius="md" mb={4}>
                <Text color="red.100" fontSize="14px">
                  {errors.general}
                </Text>
              </Box>
            )}

            <FormControl isInvalid={!!errors.email}>
              <FormLabel color="white" mb={2}>
                Admin Email
              </FormLabel>
              <Input
                type="email"
                placeholder="admin@example.com"
                focusBorderColor="yellow.600"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                bg="gray.700"
                color="white"
                border="1px solid gray.600"
              />
              {errors.email && (
                <FormErrorMessage color="red.300">
                  {errors.email}
                </FormErrorMessage>
              )}
            </FormControl>

            <FormControl isInvalid={!!errors.password}>
              <FormLabel color="white" mb={2}>
                Password
              </FormLabel>
              <InputGroup size="md">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  focusBorderColor="yellow.600"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  bg="gray.700"
                  color="white"
                  border="1px solid gray.600"
                />
                <InputRightElement width="4.5rem">
                  <Button
                    h="1.75rem"
                    size="sm"
                    onClick={() => setShowPassword(!showPassword)}
                    bg="transparent"
                    color="gray.400"
                    _hover={{ color: "white" }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </Button>
                </InputRightElement>
              </InputGroup>
              {errors.password && (
                <FormErrorMessage color="red.300">
                  {errors.password}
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
              isLoading={loading}
              _hover={{
                opacity: 0.9,
                transform: "translateY(-2px)"
              }}
            >
              Proceed with OTP
            </Button>
          </VStack>
        </form>

        <Divider my={6} borderColor="gray.600" />

        <Box textAlign="center">
          <Text color="gray.400" fontSize="12px">
            User login?{" "}
            <Link color="yellow.500" href="/login" _hover={{ textDecoration: "underline" }}>
              Sign in here
            </Link>
          </Text>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLogin;
