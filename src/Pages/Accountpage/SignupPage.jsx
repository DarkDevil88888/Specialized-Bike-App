import React, { useState } from "react";
import {
  FormLabel,
  Input,
  Heading,
  Checkbox,
  Button,
  ButtonGroup,
  InputGroup,
  InputRightElement,
  Link,
  Box,
  useToast,
  FormControl,
  FormErrorMessage,
} from "@chakra-ui/react";
import "./accountpage.css";
import { useDispatch } from "react-redux";
import { postNewUser } from "../../Redux/action";
import { Validators, ErrorMessages, Sanitize } from "../../Utils/validationUtils";
import OtpModal from "../../Components/OtpModal";

const API_URL = process.env.REACT_APP_API_URL;

export const Signup = ({ onClose }) => {
  const [email, setemail] = useState("");
  const [firstName, setfirstName] = useState("");
  const [lastName, setlastName] = useState("");
  const [contact, setcontact] = useState("");
  const [password, setpassword] = useState("");
  const [errors, setErrors] = useState({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otpId, setOtpId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dispatch = useDispatch();
  const toast = useToast();
  const [show, setShow] = useState(false);
  const handleClick = () => setShow(!show);

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = ErrorMessages.required;
    } else if (!Validators.isValidEmail(email)) {
      newErrors.email = ErrorMessages.email;
    }
    if (!firstName.trim()) {
      newErrors.firstName = ErrorMessages.required;
    } else if (!Validators.isValidName(firstName)) {
      newErrors.firstName = "First name must be 2-50 letters only";
    }
    if (!lastName.trim()) {
      newErrors.lastName = ErrorMessages.required;
    } else if (!Validators.isValidName(lastName)) {
      newErrors.lastName = "Last name must be 2-50 letters only";
    }
    if (!contact.trim()) {
      newErrors.contact = ErrorMessages.required;
    } else if (!Validators.isValidPhone(contact)) {
      newErrors.contact = ErrorMessages.phone;
    }
    if (!password.trim()) {
      newErrors.password = ErrorMessages.required;
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!Validators.isValidPassword(password)) {
      newErrors.password = ErrorMessages.password;
    }
    if (!termsAccepted) {
      newErrors.terms = "You must accept the terms & conditions";
    }
    return newErrors;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setIsSubmitting(true);

    try {
      // Step 1: Initiate Signup to check if user exists
      const res = await fetch(`${API_URL}/signup/initiate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: Sanitize.sanitizeEmail(email)
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({
          title: "Signup Failed",
          description: data.error === "UserAlreadyExists" ? "Email already registered. Please login." : data.error || "Something went wrong",
          status: "error",
          position: "top-right",
          isClosable: true,
        });
        setIsSubmitting(false);
        return;
      }

      // Step 2: Request OTP
      const otpRes = await fetch(`${API_URL}/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: Sanitize.sanitizeEmail(email), otpType: "signup" }),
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
        setIsSubmitting(false);
        return;
      }

      setOtpId(otpData.otpId);
      setOtpStep(true);

    } catch (err) {
      toast({
        title: "Signup Error",
        description: err.message || "Something went wrong",
        status: "error",
        position: "top-right",
        isClosable: true,
      });
    }

    setIsSubmitting(false);
  };


  const handleVerifyOtp = async (otpCode) => {
    try {
      // Step 2: Verify OTP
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

      // Step 3: OTP verified — now create the account
      const userDetails = {
        email: Sanitize.sanitizeEmail(email),
        firstName: Sanitize.sanitizeString(firstName),
        lastName: Sanitize.sanitizeString(lastName),
        contact: Sanitize.sanitizePhone(contact),
        password,
        otpId, // backend requires this to complete signup
      };

      const result = await dispatch(postNewUser(userDetails));

      if (result === true) {
        toast({ title: "Account Created! 🎉", description: "You can now log in.", status: "success", position: "top-left", isClosable: true });
        setOtpStep(false);
        if (onClose) onClose();
      } else if (result === false) {
        toast({ title: "User Already Exists. Please Login.", status: "error", position: "top-left", isClosable: true });
        setOtpStep(false);
        if (onClose) onClose();
      } else {
        toast({ title: "Signup Failed. Please try again.", status: "error", position: "top-right", isClosable: true });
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
        body: JSON.stringify({ email: Sanitize.sanitizeEmail(email), otpType: "signup" }),
      });
      const otpData = await otpRes.json();
      if (otpRes.ok) setOtpId(otpData.otpId);
    } catch { }
  };

  return (
    <Box className="model_signup" maxW={"100%"}>
      <Heading fontWeight="600" fontSize="32px" color={"white"}>
        Create an Account
      </Heading>
      <br />
      <form onSubmit={handleSignup} style={{ color: "white" }}>
        <FormControl isInvalid={!!errors.email}>
          <FormLabel mb={"2px"}> Email </FormLabel>
          <Input
            mb={"10px"}
            type="email"
            placeholder="Email"
            focusBorderColor="yellow.600"
            value={email}
            onChange={(e) => { setemail(e.target.value); if (errors.email) setErrors({ ...errors, email: '' }); }}
          />
          {errors.email && <FormErrorMessage mb="10px" color="red.400">{errors.email}</FormErrorMessage>}
        </FormControl>
        <br />

        <FormControl isInvalid={!!errors.firstName}>
          <FormLabel mb={"2px"}> First Name </FormLabel>
          <Input
            mb={"10px"}
            type="text"
            placeholder="First Name"
            focusBorderColor="yellow.600"
            value={firstName}
            onChange={(e) => { setfirstName(e.target.value); if (errors.firstName) setErrors({ ...errors, firstName: '' }); }}
          />
          {errors.firstName && <FormErrorMessage mb="10px" color="red.400">{errors.firstName}</FormErrorMessage>}
        </FormControl>
        <br />

        <FormControl isInvalid={!!errors.lastName}>
          <FormLabel mb={"2px"}> Last Name </FormLabel>
          <Input
            mb={"10px"}
            type="text"
            placeholder="Last Name"
            focusBorderColor="yellow.600"
            value={lastName}
            onChange={(e) => { setlastName(e.target.value); if (errors.lastName) setErrors({ ...errors, lastName: '' }); }}
          />
          {errors.lastName && <FormErrorMessage mb="10px" color="red.400">{errors.lastName}</FormErrorMessage>}
        </FormControl>
        <br />

        <FormControl isInvalid={!!errors.contact}>
          <FormLabel mb={"2px"}> Contact Info </FormLabel>
          <Input
            mb={"10px"}
            type="text"
            placeholder="Contact Info (10 digits)"
            focusBorderColor="yellow.600"
            value={contact}
            onChange={(e) => { setcontact(e.target.value); if (errors.contact) setErrors({ ...errors, contact: '' }); }}
          />
          {errors.contact && <FormErrorMessage mb="10px" color="red.400">{errors.contact}</FormErrorMessage>}
        </FormControl>
        <br />

        <FormControl isInvalid={!!errors.password}>
          <FormLabel mb={"2px"}> Create Password </FormLabel>
          <InputGroup size="md">
            <Input
              type={show ? "text" : "password"}
              placeholder="Create Password (min 8 chars)"
              focusBorderColor="yellow.600"
              value={password}
              onChange={(e) => { setpassword(e.target.value); if (errors.password) setErrors({ ...errors, password: '' }); }}
            />
            <InputRightElement width="4.5rem">
              <Button h="1.75rem" size="sm" onClick={handleClick} colorScheme="yellow">
                {show ? "Hide" : "Show"}
              </Button>
            </InputRightElement>
          </InputGroup>
          {errors.password && <FormErrorMessage color="red.400">{errors.password}</FormErrorMessage>}
        </FormControl>
        <br />
        <br />
        <div>
          <div className="item_center">
            <Checkbox
              colorScheme="yellow"
              fontSize={{ base: "xs", sm: "sm", md: "md" }}
              isChecked={termsAccepted}
              onChange={(e) => { setTermsAccepted(e.target.checked); if (errors.terms) setErrors({ ...errors, terms: '' }); }}
            >
              I Accept The{" "}
              <Link className="hover_text_color" fontSize={{ base: "xs", sm: "sm", md: "md" }}>
                Specialized Terms & Conditions
              </Link>{" "}
            </Checkbox>
            {errors.terms && <Box color="red.400" fontSize="xs" mt="5px">{errors.terms}</Box>}
          </div>
          <Box style={{ textAlign: "center", color: "grey" }} py="10px">
            <p>
              I acknowledge Specialized will use my information in accordance with its{" "}
              <Link className="hover_text_color"> Privacy Policy.</Link>
            </p>
          </Box>
        </div>
        <br />
        <ButtonGroup variant="outline" width="100%">
          <Button type="submit" colorScheme="yellow" className="btn" isLoading={isSubmitting}>
            {" "}Create Account{" "}
          </Button>
        </ButtonGroup>
      </form>

      {/* OTP Verification Modal */}
      <OtpModal
        isOpen={otpStep}
        onClose={() => setOtpStep(false)}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        email={email}
        title="Verify Your Email"
      />
    </Box>
  );
};
