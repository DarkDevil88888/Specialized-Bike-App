import React from "react";
import {
  Box,
  Flex,
  Image,
  Input,
  InputGroup,
  InputRightAddon,
  Text,
} from "@chakra-ui/react";

import { 
  RiYoutubeLine ,
  RiFacebookBoxFill , 
  RiInstagramLine , 
  RiTwitterXLine ,
  RiLinkedinBoxFill,
} from '@remixicon/react';
import { Link } from "react-router-dom";
import Logo from "../Images/Mainlogo.png";
import "./Footer.css";

const Footer = () => {
  return (
    <Box
      maxW={"100%"}
      bg={"rgb(28,28,28)"}
      px={"40px"}
      pt={"40px"}
      pb="60px"
      mt="50px"
    >
      <Flex
        pb={"90px"}
        gap="20px"
        textAlign={"left"}
        justify={"space-between"}
        direction={{ base: "column", md: "row" }}
        wrap={"wrap"}
      >
        <Box
          w={{ base: "50%", lg: "15%" }}
          _hover={{ cursor: "pointer" }}
          m="auto"
        >
          <Box>
            <Link to="/" _hover={{ underLine: "none" }}>
              <Image src={Logo} w={"100%"} />
            </Link>
          </Box>
          <Box color='white' className="footIcon">
            <Link to="https://www.youtube.in" target="_blank">
           <RiYoutubeLine size={'33px'} />
            </Link>
            <Link to="https://www.Facebook.com" target="_blank">
          <RiFacebookBoxFill size={'33px'} />
            </Link>
            <Link to="https://www.instagram.com/" target="_blank">
           <RiInstagramLine size={'33px'} />
            </Link>
            {/* <Link to="https://x.com" target="_blank">
           <RiTwitterXLine size={'33px'} />
            </Link> */}
            <Link to="https://www.linkedin.com" target="_blank">
           <RiLinkedinBoxFill size={'33px'} />
            </Link>
          </Box>
        </Box>
        <Flex className="middleFlex" gap="20px" wrap={"wrap"}>
          <Link to="/productPage" _hover={{ underLine: "none" }}><Box>
            <h2>MOUNTAIN</h2>
            <ul>
              <li>Cross Country</li>
              <li>Downhill</li>
              <li>Dirt Jump</li>
              <li>Frames</li>
            </ul>
          </Box></Link>
          <Link to="/productPage" _hover={{ underLine: "none" }}><Box>
            <h2>ROAD</h2>
            <ul>
              <li>Performance</li>
              <li>Gravel</li>
              <li>Cyclocross</li>
              <li>Triathlon</li>
            </ul>
          </Box></Link>

          <Link to="/productPage" _hover={{ underLine: "none" }}><Box>
            <h2>ACTIVE</h2>
            <ul>
              <li>Fitness</li>
              <li>Transport</li>
              <li>Comfort</li>
            </ul>
          </Box></Link>

          <Link to="/productPage" _hover={{ underLine: "none" }}><Box>
            <h2>ELECTRIC</h2>
            <ul>
              <li>Road</li>
              <li>Mountain</li>
              <li>Active</li>
            </ul>
          </Box></Link>
          <Link to="/productPage" _hover={{ underLine: "none" }}><Box>
            <h2>KIDS</h2>
            <ul>
              <li>Toddler</li>
              <li>Little kids</li>
            </ul>
          </Box></Link>
          <Box>
            <h2>CUSTOMERS</h2>
            <ul>
              <Link to="/Knowmore" > <li>About us</li></Link>
              <Link to="/payment"><li>Payment</li></Link>
              <Link to="/contact"><li>Contact</li></Link>
            </ul>
          </Box>
          <Box>
            <h2>SUPPORT</h2>
            <ul>
              <Link to="/support-center" ><li>Support center</li></Link>
              <Link to="/warranty"><li>Warranty</li></Link>
            </ul>
          </Box>
        </Flex>
        <Box
          w={{ base: "90%", lg: "20%" }}
          m="auto"
          mt="10px"
          className="newsletterfooter"
        >
          <Text fontWeight={800}>NEWSLETTER</Text>
          <InputGroup my={"20px"}>
            <Input
              type="tel"
              placeholder="join our newsletter"
              focusBorderColor="white"
            />
            <InputRightAddon
              children="JOIN"
              bg={"grey"}
              _hover={{ cursor: "pointer", bg: "#262626" }}
              _active={{ color: "red" }}
            />
          </InputGroup>
          <Text fontSize={"sm"}>
            By submitting your email address you agree to the{" "}
            <Text as="u" _hover={{ cursor: "pointer", color: "red" }}>
              Terms & Conditions
            </Text>
          </Text>
        </Box>
      </Flex>
      <Text className="footerlast">
        © 1997 - {new Date().getFullYear()}. Specialized Bicycle Components, Inc. All Rights Reserved
      </Text>
    </Box>
  );
};

export default Footer;
