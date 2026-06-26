import React from "react";
import { Box, Button, Flex, Heading, Skeleton, SkeletonText } from "@chakra-ui/react";
import ProductCard from "./ProductCard";
import { useEffect } from "react";
import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const getData = (setData, setLoading) => {
  axios
    .get(`${process.env.REACT_APP_API_URL}/products?_page=7&_limit=4`)
    .then((res) => {
      // Filter products with discount > 0
      const discountedProducts = res.data.data
        .filter((product) => product.discount && product.discount > 0)
        .sort((a, b) => b.discount - a.discount) // Sort by discount descending
        .slice(0, 4); // Take first 4 discounted products
      setData(discountedProducts);
      setLoading(false);
    })
    .catch((err) => {
      console.error("Error fetching discounted products:", err);
      setLoading(false);
    });
};

const Discount = () => {
  const [isLoading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    getData(setData, setLoading);
  }, []);

  return (
    <Box
      textAlign={"left"}
      mx={{ base: "30px", sm: "100px", md: "50px" }}
      my={"40px"}
    >
      {isLoading ? (
        <Heading>Loading...</Heading>
      ) : (
        <>
          <Box my={"20px"}>
            <Heading>BIKES DISCOUNT OF THIS MONTH</Heading>
          </Box>
          <Box my={"20px"} >
            <Flex
              gap={{ base: "9px", md: "20px" }}
              direction={{ base: "column", md: "row" }}
            >
              {data?.map((prod) => {
                return (
                  <ProductCard productData={prod} key={prod.id} w="30%" />
                );
              })}
            </Flex>
          </Box>
          <Box>
            <Button
              variant={"outline"}
              colorScheme="yellow"
              onClick={() => navigate("/productPage")}
            >
              {" "}
              CATALOGUE{" "}
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};

export default Discount;
