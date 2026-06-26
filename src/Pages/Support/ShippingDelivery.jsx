import React from 'react';
import {
    Box,
    Heading,
    Text,
    Container,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    TableContainer,
    VStack,
    Alert,
    AlertIcon
} from '@chakra-ui/react';

const ShippingDelivery = () => {
    return (
        <Box p={10} minH="80vh" bg="rgb(38, 38, 38)">
            <Box py={16} bg="rgb(38, 38, 38)" textAlign="center" mb={10} color="white">
                <Container maxW="container.lg">
                    <Heading mb={4} fontFamily="Raleway, sans-serif" >Shipping & Delivery</Heading>
                    <Text fontSize="lg" color="gray.400">Fast, reliable shipping directly to your door or local retailer.</Text>
                </Container>
            </Box>

            <Container maxW="container.md">
                <VStack spacing={8} align="stretch">
                    <Alert status="info" borderRadius="md" colorScheme="red">
                        <AlertIcon />
                        Free shipping on all orders over ₹5,000!
                    </Alert>

                    <Box>
                        <Heading size="md" mb={4} fontFamily="Raleway, sans-serif" color="white" >Shipping Rates & Times</Heading>
                        <TableContainer border="1px" borderColor="gray.700" borderRadius="lg" bg="rgb(16, 16, 16)">
                            <Table variant="simple">
                                <Thead bg="rgb(15, 15, 15)" >
                                    <Tr>
                                        <Th color="gray.400">Method</Th>
                                        <Th color="gray.400">Estimated Time</Th>
                                        <Th color="gray.400" isNumeric>Cost</Th>
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    <Tr>
                                        <Td fontWeight="bold">Standard Ground</Td>
                                        <Td>3-5 Business Days</Td>
                                        <Td isNumeric>₹ 250</Td>
                                    </Tr>
                                    <Tr>
                                        <Td fontWeight="bold">Expedited</Td>
                                        <Td>2 Business Days</Td>
                                        <Td isNumeric>₹ 750</Td>
                                    </Tr>
                                    <Tr>
                                        <Td fontWeight="bold">Overnight</Td>
                                        <Td>1 Business Day</Td>
                                        <Td isNumeric>₹ 1,500</Td>
                                    </Tr>
                                </Tbody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <Box>
                        <Heading size="md" mb={2} fontFamily="Raleway, sans-serif" color="white">Bike Assembly</Heading>
                        <Text color="gray.400">
                            All bikes are mostly assembled. You will just need to install the front wheel, seatpost, and pedals. Tools and instructions are included in the box.
                            Alternatively, you can choose "Pick Up In-Store" to have a professional assemble it for free.
                        </Text>
                    </Box>
                </VStack>
            </Container>
        </Box>
    );
};

export default ShippingDelivery;
