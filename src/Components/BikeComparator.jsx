import React, { useState } from "react";
import {
    Box,
    Flex,
    Text,
    Button,
    Image,
    IconButton,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Badge,
    useDisclosure,
    Icon,
} from "@chakra-ui/react";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { CloseIcon } from "@chakra-ui/icons";
import { getImageUrl } from "../Utils/ImageUtils";

// Global compare list stored in module scope so it persists across renders
let globalCompareList = [];
let globalSetters = [];

export const addToCompare = (product) => {
    if (globalCompareList.find((p) => p.id === product.id)) return false;
    if (globalCompareList.length >= 3) return "max";
    globalCompareList = [...globalCompareList, product];
    globalSetters.forEach((setter) => setter([...globalCompareList]));
    return true;
};

export const removeFromCompare = (productId) => {
    globalCompareList = globalCompareList.filter((p) => p.id !== productId);
    globalSetters.forEach((setter) => setter([...globalCompareList]));
};

export const isInCompare = (productId) =>
    globalCompareList.some((p) => p.id === productId);

const StarRating = ({ rating }) => (
    <Flex gap="1px" justify="center">
        {[...Array(5)].map((_, i) => (
            <Icon
                key={i}
                as={i < Math.round(rating || 0) ? AiFillStar : AiOutlineStar}
                color="yellow.400"
                w={3}
                h={3}
            />
        ))}
    </Flex>
);

const BikeComparator = () => {
    const [compareList, setCompareList] = useState([]);
    const { isOpen, onOpen, onClose } = useDisclosure();

    // Register setter so addToCompare/removeFromCompare can update this component
    React.useEffect(() => {
        globalSetters.push(setCompareList);
        setCompareList([...globalCompareList]);
        return () => {
            globalSetters = globalSetters.filter((s) => s !== setCompareList);
        };
    }, []);

    const handleClearAll = () => {
        globalCompareList = [];
        globalSetters.forEach((setter) => setter([]));
    };

    const handleRemove = (productId) => removeFromCompare(productId);

    if (compareList.length === 0) return null;

    const specs = [
        { label: "Price", key: "price", format: (v) => `₹${Number(v).toLocaleString("en-IN")}` },
        { label: "Category", key: "category", format: (v) => v || "—" },
        { label: "Discount", key: "discount", format: (v) => v ? `${v}%` : "—" },
        { label: "Rating", key: "averageRating", format: (v, prod) => <StarRating rating={v || 0} /> },
        {
            label: "Reviews",
            key: "reviewCount",
            format: (v) => v ? `${v} review${v !== 1 ? "s" : ""}` : "No reviews",
        },
        {
            label: "Colors",
            key: "color",
            format: (v) => {
                const colors = typeof v === "string" ? JSON.parse(v || "[]") : v || [];
                return (
                    <Flex gap="4px" justify="center" flexWrap="wrap">
                        {colors.map((c, i) => (
                            <Box key={i} w="14px" h="14px" borderRadius="50%" bg={c} border="1px solid #ccc" />
                        ))}
                    </Flex>
                );
            },
        },
    ];

    return (
        <>
            {/* Floating bottom bar */}
            <Box
                position="fixed"
                bottom="0"
                left="0"
                right="0"
                zIndex={1000}
                bg="rgb(28, 28, 28)"
                borderTop="2px solid"
                borderColor="yellow.500"
                px={{ base: 3, md: 6 }}
                py={3}
                boxShadow="0 -4px 20px rgba(0,0,0,0.5)"
            >
                <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
                    <Flex align="center" gap={3} flex={1} flexWrap="wrap">
                        <Text color="yellow.400" fontWeight="bold" fontSize="sm" whiteSpace="nowrap">
                            Compare ({compareList.length}/3)
                        </Text>
                        {compareList.map((prod) => {
                            const images =
                                typeof prod.images === "string"
                                    ? JSON.parse(prod.images)
                                    : prod.images || [];
                            return (
                                <Flex
                                    key={prod.id}
                                    align="center"
                                    bg="gray.700"
                                    borderRadius="md"
                                    px={2}
                                    py={1}
                                    gap={2}
                                >
                                    <Image
                                        src={getImageUrl(images[0])}
                                        w="32px"
                                        h="32px"
                                        objectFit="contain"
                                        borderRadius="sm"
                                        fallbackSrc="https://via.placeholder.com/32"
                                    />
                                    <Text color="white" fontSize="xs" maxW="100px" noOfLines={1}>
                                        {prod.name}
                                    </Text>
                                    <IconButton
                                        icon={<CloseIcon />}
                                        size="xs"
                                        variant="ghost"
                                        colorScheme="red"
                                        aria-label="Remove"
                                        onClick={() => handleRemove(prod.id)}
                                    />
                                </Flex>
                            );
                        })}
                    </Flex>
                    <Flex gap={2}>
                        <Button
                            size="sm"
                            colorScheme="yellow"
                            
                            onClick={onOpen}
                        >
                            Compare Now
                        </Button>
                        <Button size="sm" variant="outline" colorScheme="gray" color="white" onClick={handleClearAll}>
                            Clear
                        </Button>
                    </Flex>
                </Flex>
            </Box>

            {/* Comparison Modal */}
            <Modal isOpen={isOpen} onClose={onClose} size="5xl" scrollBehavior="inside">
                <ModalOverlay bg="rgba(0,0,0,0.85)" />
                <ModalContent bg="rgb(28, 28, 28)" color="white" borderRadius="xl" mx={4}>
                    <ModalHeader
                        borderBottom="1px solid"
                        borderColor="gray.700"
                        fontFamily="Raleway, sans-serif"
                        color="yellow.400"
                    >
                         Bike Comparison
                    </ModalHeader>
                    <ModalCloseButton color="white" />
                    <ModalBody pb={6}>
                        <Box overflowX="auto">
                            <Table variant="simple" colorScheme="whiteAlpha" minW="500px">
                                <Thead>
                                    <Tr>
                                        <Th color="gray.400" w="140px">Feature</Th>
                                        {compareList.map((prod) => {
                                            const images =
                                                typeof prod.images === "string"
                                                    ? JSON.parse(prod.images)
                                                    : prod.images || [];
                                            return (
                                                <Th key={prod.id} textAlign="center">
                                                    <Flex direction="column" align="center" gap={2}>
                                                        <Image
                                                            src={getImageUrl(images[0])}
                                                            w="80px"
                                                            h="80px"
                                                            objectFit="contain"
                                                            borderRadius="md"
                                                            fallbackSrc="https://via.placeholder.com/80"
                                                        />
                                                        <Text
                                                            color="white"
                                                            fontSize="sm"
                                                            fontWeight="bold"
                                                            noOfLines={2}
                                                            textAlign="center"
                                                        >
                                                            {prod.name}
                                                        </Text>
                                                        <IconButton
                                                            icon={<CloseIcon />}
                                                            size="xs"
                                                            colorScheme="red"
                                                            variant="ghost"
                                                            aria-label="Remove from compare"
                                                            onClick={() => handleRemove(prod.id)}
                                                        />
                                                    </Flex>
                                                </Th>
                                            );
                                        })}
                                    </Tr>
                                </Thead>
                                <Tbody>
                                    {specs.map((spec) => (
                                        <Tr key={spec.key} _hover={{ bg: "rgba(255,255,255,0.04)" }}>
                                            <Td color="gray.400" fontWeight="600" fontSize="sm">
                                                {spec.label}
                                            </Td>
                                            {compareList.map((prod) => {
                                                const value = prod[spec.key];
                                                const priceValues = compareList.map((p) => Number(p.price || 0));
                                                const isLowest =
                                                    spec.key === "price" &&
                                                    Number(value) === Math.min(...priceValues);
                                                return (
                                                    <Td key={prod.id} textAlign="center" fontSize="sm">
                                                        {spec.key === "price" ? (
                                                            <Flex direction="column" align="center" gap={1}>
                                                                <Text fontWeight="bold" color={isLowest ? "green.400" : "white"}>
                                                                    {spec.format(value, prod)}
                                                                </Text>
                                                                {isLowest && (
                                                                    <Badge colorScheme="green" fontSize="9px">
                                                                        Best Price
                                                                    </Badge>
                                                                )}
                                                            </Flex>
                                                        ) : (
                                                            <Text color="white">{spec.format(value, prod)}</Text>
                                                        )}
                                                    </Td>
                                                );
                                            })}
                                        </Tr>
                                    ))}
                                </Tbody>
                            </Table>
                        </Box>
                    </ModalBody>
                </ModalContent>
            </Modal>
        </>
    );
};

export default BikeComparator;
