import React, { useState, useEffect, useRef } from "react";
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalCloseButton,
    Button,
    HStack,
    PinInput,
    PinInputField,
    Text,
    VStack,
    useToast,
} from "@chakra-ui/react";

const OtpModal = ({ isOpen, onClose, onVerify, onResend, email, phone, title }) => {
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [timer, setTimer] = useState(120);
    const toast = useToast();
    const intervalRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            setTimer(120);
            setOtp("");
            intervalRef.current = setInterval(() => {
                setTimer((prev) => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isOpen]);

    const handleVerify = async () => {
        if (otp.length < 6) {
            toast({
                title: "Enter complete 6-digit OTP",
                status: "error",
                isClosable: true,
                position: "top",
            });
            return;
        }
        setLoading(true);
        await onVerify(otp);
        setLoading(false);
    };

    const handleResend = async () => {
        setResending(true);
        await onResend();
        setResending(false);
        setTimer(120);
        clearInterval(intervalRef.current);
        intervalRef.current = setInterval(() => {
            setTimer((prev) => {
                if (prev <= 1) {
                    clearInterval(intervalRef.current);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        toast({
            title: "OTP Resent",
            description: `New OTP sent to ${email || phone}`,
            status: "success",
            isClosable: true,
            position: "top",
        });
    };

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60).toString().padStart(2, "0");
        const s = (secs % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            isCentered
            size={{ base: "xs", md: "sm" }}
            closeOnOverlayClick={false}
        >
            <ModalOverlay />
            <ModalContent bg="rgb(38,38,38)" borderRadius="20px" color="white">
                <ModalHeader fontFamily="Raleway, sans-serif" color="white">
                    {title || "Verify OTP"}
                </ModalHeader>
                <ModalCloseButton color="white" />
                <ModalBody pb={8}>
                    <VStack spacing={6}>
                        <Text color="gray.400" textAlign="center" fontSize="sm">
                            A 6-digit verification code was sent to{" "}
                            <Text as="span" color="yellow.400" fontWeight="bold">
                                {email || phone}
                            </Text>
                        </Text>

                        <HStack justifyContent="center">
                            <PinInput
                                otp
                                size="lg"
                                value={otp}
                                onChange={setOtp}
                                focusBorderColor="yellow.500"
                            >
                                {[0, 1, 2, 3, 4, 5].map((i) => (
                                    <PinInputField
                                        key={i}
                                        bg="gray.700"
                                        border="1px solid"
                                        borderColor="gray.600"
                                        color="white"
                                        _focus={{ borderColor: "yellow.500", boxShadow: "0 0 0 1px #D69E2E" }}
                                    />
                                ))}
                            </PinInput>
                        </HStack>

                        <Button
                            colorScheme="yellow"
                            width="100%"
                            isLoading={loading}
                            onClick={handleVerify}
                            isDisabled={otp.length < 6}
                        >
                            Verify OTP
                        </Button>

                        <HStack justify="center" spacing={2}>
                            <Text color="gray.500" fontSize="sm">
                                {timer > 0 ? `Resend in ${formatTime(timer)}` : "OTP expired."}
                            </Text>
                            {timer === 0 && (
                                <Button
                                    variant="link"
                                    colorScheme="yellow"
                                    size="sm"
                                    onClick={handleResend}
                                    isLoading={resending}
                                >
                                    Resend OTP
                                </Button>
                            )}
                        </HStack>
                    </VStack>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default OtpModal;
