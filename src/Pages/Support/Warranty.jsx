import React from 'react';
import {
    Box,
    Heading,
    Text,
    Container,
    VStack,
    Button,
    List,
    ListItem,
    ListIcon,
    Divider
} from '@chakra-ui/react';
import { CheckCircleIcon } from '@chakra-ui/icons';

const Warranty = () => {
    return (
        <Box py={10} minH="80vh" color="white" bg="rgb(38, 38, 38)">
            <Box bg="rgb(38, 38, 38)" py={16} textAlign="center" mb={10}>
                <Container maxW="container.lg">
                    <Heading mb={4} fontFamily="Raleway, sans-serif">Warranty Policy</Heading>
                    <Text fontSize="lg">We stand behind our bikes. Learn about our lifetime warranty.</Text>
                </Container>
            </Box>

            <Container maxW="container.md">
                <VStack align="start" spacing={6}>
                    <Box >
                        <Heading size="md" mb={2} fontFamily="Raleway, sans-serif">Detailed Warranty Coverage</Heading>
                        <Text  lineHeight="tall">
                            Specialized bicycles are warranted to the original owner for the lifetime of the bicycle against defects in materials and workmanship. This warranty is non-transferable.
                        </Text>
                    </Box>

                    <Divider />

                    <Box>
                        <Heading size="md" mb={4} fontFamily="Raleway, sans-serif">What's Covered?</Heading>
                        <List spacing={3}>
                            <ListItem>
                                <ListIcon as={CheckCircleIcon} color="green.500" />
                                Structural integrity of the frame.
                            </ListItem>
                            <ListItem>
                                <ListIcon as={CheckCircleIcon} color="green.500" />
                                Original fork (for rigid forks).
                            </ListItem>
                            <ListItem>
                                <ListIcon as={CheckCircleIcon} color="green.500" />
                                Swingarm availability for 5 years.
                            </ListItem>
                        </List>
                    </Box>

                    <Box w="full" bg="white" p={6} borderRadius="md" border="1px" borderColor="red.100">
                        <Heading size="sm" mb={2} fontFamily="Raleway, sans-serif" color="red.600">Register Your Bike</Heading>
                        <Text fontSize="sm" mb={4} color="black">Registration is required to activate your lifetime warranty. Please have your serial number ready.</Text>
                        <Button colorScheme="red" w="auto">Register Now</Button>
                    </Box>
                </VStack>
            </Container>
        </Box>
    );
};

export default Warranty;
