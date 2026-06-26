import { Box } from "@chakra-ui/react";
import React from "react";
import Bikediv1 from "../../Components/Bikediv1";
import Bikediv2 from "../../Components/Bikediv2";
import Slider from "../../Components/Slider";
import AboutDiv from "../../Components/AboutDiv";
import RootsOfBrain from "../../Components/RootsOfBrain";
import Knowmore from "../../Components/Knowmore";
import Bestsellers from "../../Components/Bestsellers";
import Discount from "../../Components/Discount";

const Homepage = () => {
  return (
    <Box color="white" maxW={"100%"}>
      <Slider />
      <Bikediv2 />
      <Bestsellers />
      <RootsOfBrain />
      <Bikediv1 />
      <Discount />
      <AboutDiv />
      <Knowmore />
    </Box>
  );
};

export default Homepage;
