import {
  Box,
  Image,
  Show,
  Flex,
  HStack,
  Hide,
  InputGroup,
  Input,
  InputRightAddon,
  Spacer,
  Text,
  MenuButton,
  Button,
  Menu,
  MenuList,
  MenuItem,
  useDisclosure,
  Avatar,
  MenuDivider,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  useToast,
} from "@chakra-ui/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Logo from "../Images/Mainlogo.png";
import { EmailIcon, PhoneIcon, Search2Icon } from "@chakra-ui/icons";
import wishIcon from "../Images/Wishlist icon.png";
import cartIcon from "../Images/CartIcon.png";
import accountIcon from "../Images/AccountIcon.png";
import "./Navbar.css";
import MenuBtn from "./MenuBtn";
import { useDispatch, useSelector } from "react-redux";
import {
  debouncingFunction,
  getCartProducts,
  getCurrentUser,
  getWishList,
  logOutUser,
  resetDebouncing,
} from "../Redux/action";
import { Link, useNavigate } from "react-router-dom";
import DebouncingBox from "./DebouncingBox";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cartReducer = useSelector((store) => {
    return store.cartReducer;
  });
  const wishReducer = useSelector((store) => {
    return store.wishReducer;
  });
  const currUser = useSelector((store) => {
    return store.accountReducer.currUser;
  });

  const number = cartReducer.cartProducts.length;
  const wishNumber = wishReducer.WishProducts.length;

  const { onClose } = useDisclosure();
  const [isLogoutAlertOpen, setIsLogoutAlertOpen] = useState(false);
  const btnRef = useRef();

  const handleLogout = () => {
    setIsLogoutAlertOpen(true);
  };

  const cancelLogout = () => {
    setIsLogoutAlertOpen(false);
  };

  const toast = useToast();

  const confirmLogout = () => {
    setIsLogoutAlertOpen(false);
    onClose();
    dispatch(logOutUser);
    toast({
      title: "LOGOUT SUCCESSFULL",
      status: "success",
      position: "top-left",
      isClosable: true,
    });
  };

  const [searchQuery, setSearchQuery] = useState("");
  const timeout = useRef(null);
  const debouncingProducts = useSelector((store) => {
    return store.productsReducer.debouncingArr;
  });

  // Debouncing
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  useEffect(() => {
    timeout.current = setTimeout(() => {
      if (searchQuery !== "") {
        dispatch(debouncingFunction(searchQuery));
      }
    }, 500);
    return () => {
      clearTimeout(timeout.current);
    };
  }, [searchQuery, dispatch]);

  const handleClick = useCallback(() => {
    dispatch(resetDebouncing);
  }, [dispatch]);


  useEffect(() => {
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [handleClick]);

  useEffect(() => {
    const userEmail = JSON.parse(localStorage.getItem("userEmail"));
    if (userEmail) {
      let currUser = { email: userEmail };
      getCurrentUser(currUser, dispatch);
    }
  }, [dispatch]);
  return (
    <>
      <Box
        maxW={"100%"}
        bg={"rgb(28,28,28)"}
        // m={"auto"}
        h={["45px", "55px", "65px", "65px", "65px", "65px"]}
        position={"sticky"}
        top={0}
        zIndex={"1000"}
      >
        <Flex align={"center"} mx={{ base: null, sm: "20px" }}>
          {/* Hidden menu */}
          <Box position="relative" ml={{ base: null, sm: "10px" }}>
            <Show below="lg">
              <MenuBtn
                cartNumber={number}
                currUser={currUser}
                wishNumber={wishNumber}
              />
            </Show>
          </Box>

          {/* LogoBox */}
          <Box ml={{ base: '2px', sm: "10px" }} w={{ base: "80px", md: "120px" }} mr={{ base: null, sm: "10px" }}>
            <Link to="/">
              <Image maxW={"100%"} src={Logo} py={"5px"} />
            </Link>
          </Box>

          {/* Categories */}
          <Box>
            <Hide below="md">
              <HStack color={"white"} spacing="15px">
                <Link
                  to="/productPage"
                  className="categories"
                  _hover={{ underLine: "none" }}
                >
                  MOUNTAIN
                </Link>
                <Link
                  to="/productPage"
                  className="categories"
                  _hover={{ underLine: "none" }}
                >
                  ROAD
                </Link>
                <Link
                  to="/productPage"
                  className="categories"
                  _hover={{ underLine: "none" }}
                >
                  ACTIVE
                </Link>
                <Link
                  to="/productPage"
                  className="categories"
                  _hover={{ underLine: "none" }}
                >
                  ELECTRIC
                </Link>
              </HStack>
            </Hide>
          </Box>
          <Spacer />

          {/* Search Box */}
          <Box mx={[null, "sm", "md", "lg", "xl", "2xl"]} pt="5px" >
            <InputGroup borderRadius={"20px"} align={'center'}>
              <Input
                className="searchInput"
                focusBorderColor="none"
                placeholder="Search"
                size={["sm", "sm", "sm", "sm", "xl", "2xl"]}
                w={["180px", "250px", "200px", "200px", "320px", "400px"]}
                style={{
                  fontSize: "small",
                  outline: "none",
                  border: "0.13rem solid white",
                  paddingLeft: "15px",
                  paddingRight: "50px",
                  background: "black",
                  color: "white",
                  borderRadius: "20px",
                }}
                onChange={handleSearch}
              />
              <InputRightAddon
                zIndex="1"
                // as={"Button"}
                ml={"-50px"}
                mt={["-4px", null, null, "-3px", "-3px", "1px"]}
                // mr={['-2px', null, null,'-8px','-3px','4px']}
                border={"none"}
                borderRadius={"20px"}
                bg={"none"}
                color={"grey"}
                cursor={"pointer"}
              >
                <Search2Icon />
              </InputRightAddon>
            </InputGroup>
            <Box
              position="absolute"
              top="50px"
              bg="rgb(38,38,38)"
              borderRadius="10px"
              w={["150px", "250px", "200px", "200px", "320px", "400px"]}
              color="white"
              px={"10px"}
            >
              {debouncingProducts.length > 0 && searchQuery && (
                <DebouncingBox debouncingProducts={debouncingProducts} />
              )}
            </Box>
          </Box>
          <Spacer />

          <Hide below="lg">
            <Box mr={"20px"}>
              <HStack spacing={"10px"}>
                <Link to="/wishlist">
                  <Text
                    position={"absolute"}
                    ml={"33px"}
                    color={"white"}
                    bg={"red.500"}
                    borderRadius={"100%"}
                    px={"0.4%"}
                    fontSize={'small'}
                  >
                    {wishNumber > 0 && <span>{wishNumber}</span>}
                  </Text>
                  <Image
                    src={wishIcon}
                    alt="wishIcon"
                    color={"white"}
                    w={"40px"}
                  />
                </Link>
                <Link to="/CartPage">
                  <Text
                    position={"absolute"}
                    ml={"35px"}
                    color={"white"}
                    bg={"blue.500"}
                    borderRadius={"100%"}
                    px={"0.4%"}
                    fontSize={'small'}
                  >
                    {number > 0 && <span>{number}</span>}
                  </Text>
                  <Image
                    src={cartIcon}
                    alt="cartIcon"
                    color={"white"}
                    w={"39px"}
                    pt="4px"
                  />
                </Link>
                <Link>
                  <Menu>
                    {({ isOpen }) => (
                      <>
                        <MenuButton>
                          <Image
                            // isActive={isOpen}
                            src={accountIcon}
                            alt="accountIcon"
                            color={"white"}
                            w={"40px"}
                            pt={"8px"}
                          />
                        </MenuButton>
                        <MenuList
                          p={"10px"}
                          bg={"rgb(38,38,38)"}
                          color={"white"}
                          textAlign={"center"}
                          border={"none"}
                          boxShadow="rgba(60, 64, 67, 0.3) 0px 1px 2px 0px, white 0px 1px 3px 1px"
                        >
                          {Object.keys(currUser).length === 0 ? (
                            <>
                              <MenuItem
                                bg={"yellow.500"}
                                borderRadius={"5px"}
                                color={"black"}
                              >
                                YOU ARE NOT LOGGED IN
                              </MenuItem>{" "}
                              <MenuDivider />
                              <MenuItem
                                bg={"rgb(38,38,38)"}
                                _hover={{ bg: "red" }}
                                borderRadius={"10px"}
                              >
                                <Link to="/login">
                                  <Text w="100%" px={"20px"}>
                                    SIGN IN / SIGN UP
                                  </Text>
                                </Link>
                              </MenuItem>
                            </>
                          ) : (
                            <Box borderRadius={"10px"} minW="200px">
                              <Text py={"5px"} fontWeight="bold">ACCOUNT</Text>
                              <MenuDivider />

                              {localStorage.getItem('userRole') === 'admin' && (
                                <Link to="/admin"><Button
                                  w="100%"
                                  colorScheme="red"
                                  variant="solid"
                                  mb={3}
                                >
                                  ADMIN DASHBOARD
                                </Button></Link>
                              )}

                              <Button
                                leftIcon={<Avatar size={"xs"} bg="blue.600" />}
                                w="100%"
                                borderRadius={"10px 10px 0 0"}
                                variant="outline"
                                colorScheme="facebook"
                              >
                                {currUser.firstName + " " + currUser.lastName}
                              </Button>
                              <br />
                              <Button
                                leftIcon={<PhoneIcon />}
                                w="100%"
                                borderRadius={"0"}
                                colorScheme="facebook"
                              >
                                {currUser.contact}
                              </Button>
                              <Button
                                leftIcon={<EmailIcon />}
                                w="100%"
                                borderRadius={"0"}
                                variant="outline"
                                colorScheme="facebook"
                              >
                                {currUser.email}
                              </Button>
                              <br />
                              <Link to="/order-history" style={{ width: "100%" }}>
                                <Button
                                  w="100%"
                                  colorScheme="yellow"
                                  borderRadius={"5px"}
                                  mt={"10px"}
                                  mb={"5px"}
                                >
                                ORDER HISTORY
                                </Button>
                              </Link>
                              <Link to="/my-reviews" style={{ width: "100%" }}>
                                <Button
                                  w="100%"
                                  colorScheme="orange"
                                  borderRadius={"5px"}
                                  mb={"5px"}
                                >
                                MY REVIEWS
                                </Button>
                              </Link>
                              <Button
                                w="100%"
                                colorScheme="red"
                                borderRadius={"10"}
                                mt={"5px"}
                                onClick={() => {
                                  handleLogout();
                                  navigate("/");
                                }}
                              >
                                LOGOUT
                              </Button>
                            </Box>
                          )}
                        </MenuList>
                      </>
                    )}
                  </Menu>
                </Link>
              </HStack>
            </Box>
          </Hide>
        </Flex>
      </Box>

      {/* White line */}
      <Box
        position={"sticky"}
        zIndex={200}
        top={["45px", "55px", "65px", "65px", "65px", "65px"]}
        bg="white"
        maxW={"100%"}
        h={"1px"}
        mx={["10px", "20px", "30px", "40px"]}
      ></Box>

      {/* navBelow */}
      {/* <Box
        maxW={"100%"}
        h={["25px", "30px", "35px"]}
        position={"sticky"}
        top={["0", "0", "66px", "66px", "66px", "66px"]}
        //border="1px solid white"
        zIndex={"100"}
        bgGradient="linear(rgb(28,28,28) 30%, rgba(213, 37, 37, 1) 15%, rgb(28,28,28) 0%)"
      >
        <HStack
          color="white"
          justify={"flex-end"}
          mx={{ base: "10px", sm: "40px" }}
          spacing={{ base: "5px", sm: "15px" }}
          className="navBelow"
        >
          <Link to="/Knowmore" className="navBelowLink" _hover={{ underLine: "none" }}>
            About us
          </Link>
          <Link to="/shipping" className="navBelowLink" _hover={{ underLine: "none" }}>
            Delivery
          </Link>
          <Link to="/payment" className="navBelowLink" _hover={{ underLine: "none" }}>
            Payment
          </Link>
          <Link to="/contact" className="navBelowLink" _hover={{ underLine: "none" }}>
            Contact
          </Link>
        </HStack>
      </Box> */}
      {/* Logout Alert */}
      <AlertDialog
        isOpen={isLogoutAlertOpen}
        leastDestructiveRef={btnRef}
        onClose={cancelLogout}
        size={{ base: "xs", md: "md" }}
      >
        <AlertDialogOverlay />
        <AlertDialogContent bg="rgb(28,28,28)">
          <AlertDialogHeader color="white">Confirm Logout</AlertDialogHeader>
          <AlertDialogBody color="white">
            Are you sure you want to log out?
          </AlertDialogBody>
          <AlertDialogFooter gap={"10px"}>
            <Button colorScheme="red" onClick={confirmLogout}>
              Logout
            </Button>
            <Button ref={btnRef} onClick={cancelLogout}>
              Cancel
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default Navbar;
