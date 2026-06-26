import React from 'react';
import {
    Box,
    Container,
    Heading,
    Text,
    Grid,
    GridItem,
    Icon,
    VStack,
    HStack,
    Button,
    Flex,
} from '@chakra-ui/react';
import { CheckCircleIcon } from '@chakra-ui/icons';
import { BiTime, BiShield, BiDollarCircle } from 'react-icons/bi';
import { MdLocalShipping, MdAutorenew, MdSupport } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

const Services = () => {
    const navigate = useNavigate();

    const services = [
        {
            icon: MdLocalShipping,
            title: 'Fast & Free Delivery',
            description: 'Ships within 48 hours to most locations. Free shipping on orders over ₹5000.',
            features: ['48-hour delivery', 'Free shipping eligible', 'Tracking included']
        },
        {
            icon: BiTime,
            title: 'Easy Returns',
            description: '30-day return policy on all products. Return shipping is free.',
            features: ['30-day returns', 'Free return shipping', 'No questions asked']
        },
        {
            icon: BiShield,
            title: 'Warranty & Protection',
            description: 'Lifetime warranty on frames. Full protection on all components.',
            features: ['Lifetime frame warranty', '2-year parts warranty', 'Damage protection']
        },
        {
            icon: MdSupport,
            title: '24/7 Customer Support',
            description: 'Our dedicated support team is always ready to help you.',
            features: ['Email support', 'Phone support', 'Live chat available']
        },
        {
            icon: MdAutorenew,
            title: 'Free Maintenance',
            description: 'Complimentary bike maintenance and tune-ups for 2 years.',
            features: ['Free tune-ups', 'Regular maintenance', 'Expert service']
        },
        {
            icon: BiDollarCircle,
            title: 'Flexible Payment',
            description: 'Multiple payment options including EMI for your convenience.',
            features: ['Credit/Debit cards', 'Wallets & UPI', '0% EMI available']
        },
    ];

    return (
        <Box bg="rgb(38, 38, 38)" minH="100vh" py={20} color="white">
            <Container maxW="7xl">
                {/* Header */}
                <VStack spacing={8} mb={16} textAlign="center">
                    <Heading fontSize={{ base: "28px", md: "40px" }} fontWeight="700">
                        Our Services
                    </Heading>
                    <Text fontSize={{ base: "14px", md: "16px" }} color="gray.300" maxW="600px">
                        We are committed to providing you with the best shopping experience. 
                        From fast delivery to excellent customer support, we have everything you need.
                    </Text>
                </VStack>

                {/* Services Grid */}
                <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }} gap={8} mb={16}>
                    {services.map((service, idx) => (
                        <Box
                            key={idx}
                            bg="rgb(50, 50, 50)"
                            borderRadius="10px"
                            p={6}
                            border="1px solid rgb(80, 80, 80)"
                            _hover={{
                                borderColor: "yellow.400",
                                transform: "translateY(-5px)",
                                transition: "all 0.3s ease"
                            }}
                        >
                            <Flex align="center" mb={4}>
                                <Icon as={service.icon} w={10} h={10} color="yellow.400" mr={4} />
                                <Heading size="md" fontWeight="600">{service.title}</Heading>
                            </Flex>
                            <Text fontSize="14px" color="gray.300" mb={6}>
                                {service.description}
                            </Text>
                            <VStack align="start" spacing={2}>
                                {service.features.map((feature, featureIdx) => (
                                    <HStack key={featureIdx} spacing={3}>
                                        <Icon as={CheckCircleIcon} color="yellow.400" w={4} h={4} />
                                        <Text fontSize="13px">{feature}</Text>
                                    </HStack>
                                ))}
                            </VStack>
                        </Box>
                    ))}
                </Grid>

                {/* Call to Action */}
                <Box
                    bg="linear-gradient(135deg, rgba(237, 165, 21, 0.1) 0%, rgba(237, 165, 21, 0.05) 100%)"
                    borderRadius="10px"
                    p={10}
                    textAlign="center"
                    border="1px solid rgb(237, 165, 21, 0.2)"
                >
                    <Heading mb={4} fontSize={{ base: "20px", md: "28px" }}>
                        Ready to Choose Your Perfect Bike?
                    </Heading>
                    <Text mb={6} color="gray.300" fontSize="14px">
                        Browse our collection of premium bicycles and experience the Specialized difference.
                    </Text>
                    <Flex gap={4} justify="center" flexWrap="wrap">
                        <Button
                            bg="yellow.400"
                            color="black"
                            fontWeight="600"
                            px={8}
                            _hover={{ bg: "yellow.500" }}
                            onClick={() => navigate('/productPage')}
                        >
                            Shop Now
                        </Button>
                        <Button
                            variant="outline"
                            borderColor="yellow.400"
                            color="yellow.400"
                            fontWeight="600"
                            px={8}
                            _hover={{ bg: "rgba(237, 165, 21, 0.1)" }}
                            onClick={() => navigate('/support-center')}
                        >
                            Get Help
                        </Button>
                    </Flex>
                </Box>
            </Container>
        </Box>
    );
};

export default Services;
