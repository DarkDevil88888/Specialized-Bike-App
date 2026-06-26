import React, { useState } from "react";
import {
    Box,
    Button,
    FormControl,
    FormLabel,
    Input,
    VStack,
    Heading,
    Text,
    useToast,
    InputGroup,
    InputRightElement,
    FormErrorMessage,
    Flex,
} from "@chakra-ui/react";
import { API_BASE_URL } from "../../Utils/config";
import { useNavigate } from "react-router-dom";
import { Validators, ErrorMessages, Sanitize } from "../../Utils/validationUtils";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [step, setStep] = useState(1); // 1: Email, 2: New Password
    const [loading, setLoading] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [show, setShow] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const toast = useToast();
    const navigate = useNavigate();

    const handleEmailVerification = async () => {
        const newErrors = {};
        
        // Email validation
        if (!email.trim()) {
            newErrors.email = ErrorMessages.required;
        } else if (!Validators.isValidEmail(email)) {
            newErrors.email = ErrorMessages.email;
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        setErrors({});
        try {
            // Verify email exists in the system
            const response = await fetch(`${API_BASE_URL}/auth/check-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: Sanitize.sanitizeEmail(email) }),
            });

            if (response.ok) {
                toast({
                    title: "✓ Email Verified",
                    description: "Now set your new password",
                    status: "success",
                    duration: 2000,
                    isClosable: true,
                    position: "top",
                });
                setStep(2);
            } else {
                throw new Error("Email not found in our system");
            }
        } catch (error) {
            toast({
                title: "Error",
                description: error.message,
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        const newErrors = {};

        // Password validation
        if (!password.trim()) {
            newErrors.password = ErrorMessages.required;
        } else if (password.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
        } else if (!Validators.isValidPassword(password)) {
            newErrors.password = ErrorMessages.password;
        }

        // Confirm password validation
        if (!confirmPassword.trim()) {
            newErrors.confirmPassword = ErrorMessages.required;
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        setErrors({});
        try {
            const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: Sanitize.sanitizeEmail(email), newPassword: password }),
            });

            if (response.ok) {
                toast({
                    title: "✓ Password Reset Successfully",
                    description: "You can now login with your new password",
                    status: "success",
                    duration: 3000,
                    isClosable: true,
                    position: "top",
                });
                setTimeout(() => navigate("/login"), 1500);
            } else {
                const data = await response.json();
                throw new Error(data.error || "Failed to reset password");
            }
        } catch (error) {
            toast({
                title: "Error",
                description: error.message,
                status: "error",
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleEditEmail = () => {
        setStep(1);
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setErrors({});
    };

    return (
        <Box
            w={{ base: "90%", sm: "80%", md: "60%", lg: "40%" }}
            m="10px auto"
            p={{ base: "25px" }}
        >
            <VStack spacing={6} align="stretch">
                {/* Step 1: Email Entry */}
                {step === 1 && (
                    <>
                        <Heading fontWeight="600" fontSize="32px" color={"white"} textAlign="center">
                            Forgot Your Password?
                        </Heading>

                        <FormControl isInvalid={!!errors.email}>
                            <FormLabel fontWeight="600" mb={3} color="white">
                                Enter Your Email Address
                            </FormLabel>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (errors.email) setErrors({ ...errors, email: '' });
                                }}
                                placeholder="you@example.com"
                                size="lg"
                                focusBorderColor="blue.500"
                                bg="white"
                                color="black"
                            />
                            {errors.email && <FormErrorMessage>{errors.email}</FormErrorMessage>}
                        </FormControl>

                        <Text fontSize="sm" color="gray.300">
                            We'll send a verification code to this email address
                        </Text>

                        <Button
                            width="100%"
                            bg="blue.500"
                            color="white"
                            _hover={{ bg: "blue.600" }}
                            height="44px"
                            fontSize="md"
                            fontWeight="700"
                            onClick={handleEmailVerification}
                            isLoading={loading}
                            isDisabled={!email.trim()}
                        >
                            Verify Email
                        </Button>

                        <Button
                            variant="link"
                            color="blue.500"
                            onClick={() => navigate("/login")}
                            fontWeight="600"
                        >
                            ← Back to Login
                        </Button>
                    </>
                )}

                {/* Step 2: New Password */}
                {step === 2 && (
                    <>
                        <Heading fontWeight="600" fontSize="32px" color={"white"} textAlign="center">
                            Create New Password
                        </Heading>

                        <Text textAlign="center" fontSize="sm" color="green.300" fontWeight="600">
                            ✓ Email verified successfully!
                        </Text>

                        <FormControl isInvalid={!!errors.password}>
                            <FormLabel fontWeight="600" mb={3} color="white">
                                New Password
                            </FormLabel>
                            <InputGroup size="lg">
                                <Input
                                    type={show ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errors.password) setErrors({ ...errors, password: '' });
                                    }}
                                    placeholder="Min 8 characters"
                                    focusBorderColor="blue.500"
                                    bg="white"
                                    color="black"
                                />
                                <InputRightElement>
                                    <Button
                                        h="1.75rem"
                                        size="sm"
                                        onClick={() => setShow(!show)}
                                        variant="ghost"
                                        fontWeight="500"
                                    >
                                        {show ? "Hide" : "Show"}
                                    </Button>
                                </InputRightElement>
                            </InputGroup>
                            {errors.password && <FormErrorMessage>{errors.password}</FormErrorMessage>}
                        </FormControl>

                        <FormControl isInvalid={!!errors.confirmPassword}>
                            <FormLabel fontWeight="600" mb={3} color="white">
                                Confirm Password
                            </FormLabel>
                            <InputGroup size="lg">
                                <Input
                                    type={showConfirm ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                                    }}
                                    placeholder="Re-enter your password"
                                    focusBorderColor="blue.500"
                                    bg="white"
                                    color="black"
                                />
                                <InputRightElement>
                                    <Button
                                        h="1.75rem"
                                        size="sm"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        variant="ghost"
                                        fontWeight="500"
                                    >
                                        {showConfirm ? "Hide" : "Show"}
                                    </Button>
                                </InputRightElement>
                            </InputGroup>
                            {errors.confirmPassword && <FormErrorMessage>{errors.confirmPassword}</FormErrorMessage>}
                        </FormControl>

                        <Text fontSize="xs" color="gray.300">
                            Password must be at least 8 characters long
                        </Text>

                        <Button
                            width="100%"
                            bg="green.500"
                            color="white"
                            _hover={{ bg: "green.600" }}
                            height="44px"
                            fontSize="md"
                            fontWeight="700"
                            onClick={handleResetPassword}
                            isLoading={loading}
                            isDisabled={!password || !confirmPassword}
                        >
                            Reset Password
                        </Button>

                        <Button
                            variant="link"
                            color="blue.500"
                            onClick={() => navigate("/login")}
                            fontWeight="600"
                        >
                            Back to Login
                        </Button>
                    </>
                )}
            </VStack>
        </Box>
    );
};

export default ForgotPassword;
