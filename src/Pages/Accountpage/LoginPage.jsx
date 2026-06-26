import React, { useState } from "react";
import "./accountpage.css";
import {
  FormLabel,
  Input,
  Heading,
  Checkbox,
  Button,
  ButtonGroup,
  InputGroup,
  InputRightElement,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalCloseButton,
  useDisclosure,
  Box,
  Link,
  Text,
  FormControl,
  useToast,
  FormErrorMessage,
} from "@chakra-ui/react";
import { Signup } from "./SignupPage";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LoginUser } from "../../Redux/action";
import { Validators, ErrorMessages, Sanitize } from "../../Utils/validationUtils";
import OtpModal from "../../Components/OtpModal";

const API_URL = process.env.REACT_APP_API_URL;

export const Login = () => {
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const [errors, setErrors] = useState({});
  const [otpStep, setOtpStep] = useState(false);
  const [otpId, setOtpId] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const isLogin = useSelector((store) => store.accountReducer.isLogin);

  const toast = useToast();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  if (isLogin) {
    navigate("/");
  }

  const [show, setShow] = useState(false);
  const handleClick = () => setShow(!show);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setLoginLoading(true);

    try {
      // Step 1: Initiate Login and get OTP
      const res = await fetch(`${API_URL}/login/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: Sanitize.sanitizeEmail(email),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({
          title: "Login Failed",
          description: data.error || "Invalid credentials",
          status: "error",
          position: "top-right",
          isClosable: true,
        });
        setLoginLoading(false);
        return;
      }

      // Step 2: Request OTP
      const otpRes = await fetch(`${API_URL}/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: Sanitize.sanitizeEmail(email), otpType: "login" }),
      });

      const otpData = await otpRes.json();

      if (!otpRes.ok) {
        toast({
          title: "Failed to send OTP",
          description: otpData.error || "Please try again later",
          status: "error",
          position: "top-right",
          isClosable: true,
        });
        setLoginLoading(false);
        return;
      }

      setOtpId(otpData.otpId);
      setOtpStep(true);

    } catch (err) {
      toast({
        title: "Login Error",
        description: err.message || "Something went wrong",
        status: "error",
        position: "top-right",
        isClosable: true,
      });
    }
    setLoginLoading(false);
  };


  const handleVerifyOtp = async (otpCode) => {
    try {
      // Verify OTP
      const verifyRes = await fetch(`${API_URL}/otp/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otpId, otpCode }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok) {
        toast({ title: verifyData.error || "Invalid OTP", status: "error", position: "top", isClosable: true });
        return;
      }

      // Complete login after OTP verified
      const result = await dispatch(LoginUser({ email: Sanitize.sanitizeEmail(email), password, otpVerified: true, otpId }));

      if (result === true) {
        setOtpStep(false);
        toast({ title: "SIGNIN SUCCESSFUL", status: "success", position: "top-left", isClosable: true });
      } else {
        toast({ title: "Login Failed", status: "error", position: "top-right" });
      }
    } catch (err) {
      toast({ title: "Verification Failed", description: err.message, status: "error", position: "top" });
    }
  };

  const handleResendOtp = async () => {
    try {
      const otpRes = await fetch(`${API_URL}/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: Sanitize.sanitizeEmail(email), otpType: "login" }),
      });
      const otpData = await otpRes.json();
      if (otpRes.ok) setOtpId(otpData.otpId);
    } catch (err) {
      toast({ title: "Resend Failed", status: "error", position: "top" });
    }
  };

  return (
    <Box>
      <Box
        className="main_form_div"
        w={{ base: "90%", sm: "80%", md: "60%", lg: "40%" }}
        m="10px auto"
        p={{ base: "25px" }}
        bg={null}
      >
        <Heading fontWeight="600" fontSize="32px" color={"white"}>
          Sign in to your Account
        </Heading>
        <br />
        <form onSubmit={handleSubmit} style={{ color: "white" }}>
          <FormControl isInvalid={!!errors.email}>
            <FormLabel mb={"5px"}> Email </FormLabel>
            <Input
              mb={"10px"}
              type="email"
              placeholder="Email"
              focusBorderColor="yellow.600"
              value={email}
              onChange={(e) => {
                setemail(e.target.value);
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
            />
            {errors.email && <FormErrorMessage mb="10px" color="red.400">{errors.email}</FormErrorMessage>}
            <br />

            <FormLabel mb={"5px"}> Password </FormLabel>
            <FormControl isInvalid={!!errors.password}>
              <InputGroup size="md">
                <Input
                  type={show ? "text" : "password"}
                  placeholder="Password"
                  focusBorderColor="yellow.600"
                  value={password}
                  onChange={(e) => {
                    setpassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                />
                <InputRightElement width="4.5rem">
                  <Button h="1.75rem" size="sm" colorScheme="yellow" onClick={handleClick}>
                    {show ? "Hide" : "Show"}
                  </Button>
                </InputRightElement>
              </InputGroup>
              {errors.password && <FormErrorMessage color="red.400">{errors.password}</FormErrorMessage>}
            </FormControl>

            <br />
            <br />
            <Box className="item_display_corner" mb={"10px"} fontSize={{ base: "sm", sm: "md" }}>
              <div>
                <Checkbox colorScheme="yellow" fontSize={{ base: "sm", sm: "md" }}>
                  Remember Me
                </Checkbox>
              </div>
              <div>
                <Link as="button" color="blue.400" _hover={{ textDecoration: "underline" }} onClick={() => navigate("/forgot-password")}>
                  Forgot your password?
                </Link>{" "}
              </div>
            </Box>

            <Box className="item_center" my={"10px"}>
              <Text className="small_font" color={"grey"}>
                I accept the Specialized{" "}
                <Link className="hover_text_color">Terms of Use</Link> and
                acknowledge Specialized will use my information in accordance
                with its{" "}
                <a href="https://www.specialized.com/sg/en/privacy-policy" className="hover_text_color">
                  Privacy Policy.
                </a>
              </Text>
            </Box>
            <br />
            <ButtonGroup variant="outline" width="100%">
              <Button type="submit" className="btn" colorScheme="yellow" isLoading={loginLoading}>
                {" "}Sign In{" "}
              </Button>
            </ButtonGroup>

            <br />
            <br />
            <ButtonGroup variant="outline" width="100%">
              <Button onClick={onOpen} className="btn" colorScheme="yellow">
                Create Account
              </Button>
            </ButtonGroup>
          </FormControl>
        </form>

        <Modal isOpen={isOpen} onClose={onClose} closeOnOverlayClick={false} size={{ base: "xs", sm: "sm", md: "lg" }}>
          <ModalOverlay />
          <ModalContent bg="rgb(38,38,38)" borderRadius={"20px"}>
            <ModalCloseButton color={"white"} />
            <Signup onClose={onClose} />
          </ModalContent>
        </Modal>
      </Box>

      {/* OTP Modal */}
      <OtpModal
        isOpen={otpStep}
        onClose={() => setOtpStep(false)}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        email={email}
        title="Verify Your Login"
      />
    </Box>
  );
};
