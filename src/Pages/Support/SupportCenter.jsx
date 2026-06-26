import React, { useState } from 'react';
import { Box, Heading, Text, Input, InputGroup, InputLeftElement, Accordion, AccordionItem, AccordionButton, AccordionPanel, AccordionIcon, Container, VStack, Button, FormControl, FormLabel, Textarea, useToast, Divider, Flex,
} from '@chakra-ui/react';
import { Search2Icon } from '@chakra-ui/icons';
import { useNavigate } from 'react-router-dom';

const SupportCenter = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const toast = useToast();
    const navigate = useNavigate();

    const handleSearch = (e) => setSearchQuery(e.target.value);

    const handleSubmit = (e) => {
        e.preventDefault();
        toast({
            title: "Message Sent",
            description: "We've received your inquiry and will get back to you shortly.",
            status: "success",
            duration: 5000,
            isClosable: true,
        });
    };

    const faqs = [
        { question: "How do I track my order?", answer: "You can track your order by logging into your account and visiting the 'Orders' section, or by using the tracking number sent to your email." },
        { question: "What is your return policy?", answer: "We accept returns within 30 days of purchase. The item must be unused and in its original packaging." },
        { question: "Do you ship internationally?", answer: "Yes, we ship to select countries. Please check our Shipping & Delivery page for more details." },
        { question: "How can I register my bike?", answer: "You can register your bike on our Warranty page. You'll need your serial number and proof of purchase." },
    ];

    const filteredFaqs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Box py={10} minH="80vh" bg="rgb(38, 38, 38)">
            {/* Hero Section */}
            <Box color="white" py={20} textAlign="center" mb={10}>
                <Container maxW="container.md">
                    <Heading mb={4} fontFamily="Raleway, sans-serif">How can we help you?</Heading>
                    <InputGroup data-testid="search-input">
                        <InputLeftElement pointerEvents="none" children={<Search2Icon color="gray.400" />} />
                        <Input
                            placeholder="Search for answers..."
                            bg="gray.800"
                            color="white"
                            borderColor="gray.700"
                            _placeholder={{ color: 'gray.500' }}
                            value={searchQuery}
                            onChange={handleSearch}
                        />
                    </InputGroup>
                </Container>
            </Box>

            <Container maxW="container.lg">
                {/* FAQ Section */}
                <VStack align="start" spacing={8} mb={16} color={'white'}>
                    <Heading size="lg" fontFamily="Raleway, sans-serif">Frequently Asked Questions</Heading>
                    <Accordion allowMultiple w="100%">
                        {filteredFaqs.map((faq, index) => (
                            <AccordionItem key={index}>
                                <h2>
                                    <AccordionButton>
                                        <Box flex="1" textAlign="left" fontWeight="bold">
                                            {faq.question}
                                        </Box>
                                        <AccordionIcon />
                                    </AccordionButton>
                                </h2>
                                <AccordionPanel pb={4}>
                                    {faq.answer}
                                </AccordionPanel>
                            </AccordionItem>
                        ))}
                        {filteredFaqs.length === 0 && <Text color="gray.500">No results found for "{searchQuery}"</Text>}
                    </Accordion>
                </VStack>

                {/* Contact Form */}
                <Box p={8} borderRadius="lg" shadow="md" color={'white'}
                bg="rgb(28, 28, 28)"
                >
                    <Heading size="md" mb={6} fontFamily="Raleway, sans-serif">Still need help? Contact Us</Heading>
                    <form onSubmit={handleSubmit}>
                        <VStack spacing={4}>
                            <FormControl isRequired>
                                <FormLabel>Subject</FormLabel>
                                <Input placeholder="What is this regarding?" bg="gray.800" color={'white'} borderColor="gray.700" _placeholder={{ color: 'gray.500' }} />
                            </FormControl>
                            <FormControl isRequired>
                                <FormLabel>Message</FormLabel>
                                <Textarea placeholder="Describe your issue..." bg="gray.800" color={'white'} borderColor="gray.700" rows={6} _placeholder={{ color: 'gray.500' }} />
                            </FormControl>
                            <Button type="submit" colorScheme="red" w="full">Send Message</Button>
                        </VStack>
                    </form>
                </Box>

                {/* Services Section */}
                <Divider my={12} borderColor="gray.600" />
                <Box textAlign="center" color="white" py={8}>
                    <Heading size="md" mb={4} fontFamily="Raleway, sans-serif">Learn About Our Services</Heading>
                    <Text mb={6} color="gray.300">
                        Explore our comprehensive range of services designed for your convenience.
                    </Text>
                    <Button
                        colorScheme="yellow"
                        bg="yellow.400"
                        color="black"
                        fontWeight="600"
                        onClick={() => navigate('/services')}
                        _hover={{ bg: "yellow.500" }}
                    >
                        View All Services
                    </Button>
                </Box>
            </Container>
        </Box>
    );
};

export default SupportCenter;