import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    FormControl,
    FormLabel,
    Input,
    Select,
    Textarea,
    VStack,
    HStack,
    Heading,
    useToast,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Badge,
    IconButton,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalFooter,
    ModalBody,
    ModalCloseButton,
    useDisclosure,
    Tooltip,
    Wrap,
    WrapItem,
    Tag,
    TagLabel,
    TagCloseButton,
    Text,
    Flex,
} from '@chakra-ui/react';
import { FiEdit, FiTrash2 } from 'react-icons/fi';
import { API_BASE_URL } from '../../Utils/config';
import { COLOR_OPTIONS, getCssColor } from '../../Utils/ColorUtils';

const AdminProducts = () => {
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: '',
        type: '',
        rating: '0',
        discount: '0',
        color: '',
        images: ''
    });

    const [products, setProducts] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const toast = useToast();
    const { isOpen, onOpen, onClose } = useDisclosure();

    // Pagination & search state
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const ITEMS_PER_PAGE = 8;

    // Fetch products on component mount
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/products?_limit=100`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            setProducts(data.data || []);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to fetch products',
                status: 'error',
                duration: 3000,
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate required fields
        if (!formData.name || !formData.price || !formData.category) {
            toast({
                title: 'Validation Error',
                description: 'Name, Price, and Category are required',
                status: 'warning',
                duration: 3000,
            });
            return;
        }

        try {
            const payload = {
                name: formData.name,
                price: parseFloat(formData.price),
                category: formData.category,
                type: formData.type,
                rating: parseFloat(formData.rating) || 0,
                discount: parseFloat(formData.discount) || 0,
                color: formData.color ? formData.color.split(',').map(c => c.trim()) : [],
                images: formData.images ? formData.images.split(',').map(img => img.trim()) : []
            };

            let response;
            if (editingId) {
                // Update product
                response = await fetch(`${API_BASE_URL}/products/${editingId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(payload),
                });
            } else {
                // Create new product
                response = await fetch(`${API_BASE_URL}/products`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify(payload),
                });
            }

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: editingId ? 'Product updated successfully' : 'Product added successfully',
                    status: 'success',
                    duration: 3000,
                });

                // Reset form
                setFormData({
                    name: '',
                    price: '',
                    category: '',
                    type: '',
                    rating: '0',
                    discount: '0',
                    color: '',
                    images: ''
                });
                setEditingId(null);
                onClose();
                fetchProducts();
            } else {
                const error = await response.json();
                toast({
                    title: 'Error',
                    description: error.error || 'Failed to save product',
                    status: 'error',
                    duration: 3000,
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: error.message || 'An error occurred',
                status: 'error',
                duration: 3000,
            });
        }
    };

    const handleEdit = (product) => {
        setEditingId(product.id);
        setFormData({
            name: product.name,
            price: product.price.toString(),
            category: product.category,
            type: product.type || '',
            rating: product.rating.toString(),
            discount: product.discount.toString(),
            color: Array.isArray(product.color) ? product.color.join(', ') : product.color || '',
            images: Array.isArray(product.images) ? product.images.join(', ') : product.images || ''
        });
        onOpen();
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const response = await fetch(`${API_BASE_URL}/products/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                if (response.ok) {
                    toast({
                        title: 'Success',
                        description: 'Product deleted successfully',
                        status: 'success',
                        duration: 3000,
                    });
                    fetchProducts();
                } else {
                    toast({
                        title: 'Error',
                        description: 'Failed to delete product',
                        status: 'error',
                        duration: 3000,
                    });
                }
            } catch (error) {
                toast({
                    title: 'Error',
                    description: error.message,
                    status: 'error',
                    duration: 3000,
                });
            }
        }
    };

    const handleAddNew = () => {
        setEditingId(null);
        setFormData({
            name: '',
            price: '',
            category: '',
            type: '',
            rating: '0',
            discount: '0',
            color: '',
            images: ''
        });
        onOpen();
    };

    // Derived: filtered + paginated products
    const filteredProducts = products.filter((p) => {
        const matchesSearch =
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (p.type || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = categoryFilter === '' || p.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };
    const handleCategoryChange = (e) => {
        setCategoryFilter(e.target.value);
        setCurrentPage(1);
    };

    return (
        <Box maxW="7xl" mx="auto" pt={5} px={{ base: 2, sm: 12, md: 17 }} color="white" bg="rgb(38, 38, 38)" minH="100vh">
            <Heading
                textAlign="left"
                fontSize="3xl"
                py={10}
                fontWeight="bold"
                fontFamily="Raleway, sans-serif"
                color="white"
            >
                Products Management
            </Heading>

            <Flex mb={6} gap={3} direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }}>
                <Button
                    colorScheme="red"
                    onClick={handleAddNew}
                    _hover={{ bg: 'red.600' }}
                    flexShrink={0}
                >
                    Add New Product
                </Button>
                <Input
                    placeholder="Search by name or type..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    bg="gray.800"
                    borderColor="gray.700"
                    color="white"
                    _placeholder={{ color: 'gray.500' }}
                    _hover={{ borderColor: 'gray.500' }}
                    maxW={{ md: '280px' }}
                />
                <Select
                    value={categoryFilter}
                    onChange={handleCategoryChange}
                    bg="gray.800"
                    borderColor="gray.700"
                    color="white"
                    maxW={{ md: '180px' }}
                    sx={{ '> option': { background: '#1a202c' } }}
                >
                    <option value="">All Categories</option>
                    <option value="Road">Road</option>
                    <option value="Active">Active</option>
                    <option value="Mountain">Mountain</option>
                    <option value="Kids">Kids</option>
                    <option value="BMX">BMX</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="City">City</option>
                    <option value="Gravel">Gravel</option>
                </Select>
                <Text color="gray.500" fontSize="sm" ml={{ md: 'auto' }} flexShrink={0}>
                    {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
                </Text>
            </Flex>

            {/* Modal for Add/Edit Product */}
            <Modal isOpen={isOpen} onClose={onClose} size="2xl">
                <ModalOverlay />
                <ModalContent bg="rgb(38, 38, 38)" border="1px solid" borderColor="black" color={'white'}>
                    <ModalHeader fontFamily="Raleway, sans-serif">
                        {editingId ? 'Edit Product' : 'Add New Product'}
                    </ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4} as="form" onSubmit={handleSubmit}>
                            <FormControl isRequired>
                                <FormLabel>Product Name</FormLabel>
                                <Input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter product name"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormLabel>Price (₹)</FormLabel>
                                <Input
                                    name="price"
                                    type="number"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    placeholder="Enter price"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                    step="0.01"
                                />
                            </FormControl>

                            <FormControl isRequired>
                                <FormLabel>Category</FormLabel>
                                <Select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    bg="gray.800"
                                    color={'white'}
                                    sx={{
                                        '> option': {
                                            background: 'gray.800',
                                            color: 'white'
                                        }
                                    }}
                                    border="1px solid"
                                    borderColor="gray.700"
                                >
                                    <option value="">Select Category</option>
                                    <option value="Road">Road</option>
                                    <option value="Active">Active</option>
                                    <option value="Mountain">Mountain</option>
                                    <option value="Kids">Kids</option>
                                    <option value="BMX">BMX</option>
                                    <option value="Electric">Electric</option>
                                    <option value="Hybrid">Hybrid</option>
                                </Select>
                            </FormControl>

                            <FormControl>
                                <FormLabel>Type</FormLabel>
                                <Input
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Full Suspension, Hardtail"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel>Rating (0-5)</FormLabel>
                                <Input
                                    name="rating"
                                    type="number"
                                    value={formData.rating}
                                    onChange={handleInputChange}
                                    min="0"
                                    max="5"
                                    step="0.1"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel>Discount (%)</FormLabel>
                                <Input
                                    name="discount"
                                    type="number"
                                    value={formData.discount}
                                    onChange={handleInputChange}
                                    min="0"
                                    max="100"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel>Colors</FormLabel>
                                {/* Selected color tags */}
                                {formData.color && (
                                    <Wrap mb={2} spacing={2}>
                                        {formData.color.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
                                            <WrapItem key={i}>
                                                <Tag size="md" borderRadius="full" variant="solid"
                                                    bg={getCssColor(c)}
                                                    color={['White','Gloss White','Satin White','Metallic White','Pearl White'].includes(c) ? 'black' : 'white'}
                                                >
                                                    <TagLabel fontSize="xs">{c}</TagLabel>
                                                    <TagCloseButton onClick={() => {
                                                        const updated = formData.color.split(',').map(x => x.trim()).filter((x, idx) => idx !== i).join(', ');
                                                        setFormData(prev => ({ ...prev, color: updated }));
                                                    }} />
                                                </Tag>
                                            </WrapItem>
                                        ))}
                                    </Wrap>
                                )}
                                {/* Color swatch picker */}
                                <Text fontSize="xs" color="gray.400" mb={1}>Click swatches to add colors:</Text>
                                <Wrap spacing="6px" mb={3}>
                                    {COLOR_OPTIONS.map((opt) => {
                                        const selected = formData.color.split(',').map(c => c.trim()).includes(opt.name);
                                        return (
                                            <WrapItem key={opt.name}>
                                                <Tooltip label={opt.name} placement="top" hasArrow>
                                                    <Box
                                                        as="button"
                                                        type="button"
                                                        w="22px" h="22px"
                                                        borderRadius="full"
                                                        bg={opt.css}
                                                        border={selected ? '3px solid #E53E3E' : '2px solid #444'}
                                                        boxShadow={selected ? '0 0 6px rgba(229,62,62,0.8)' : 'none'}
                                                        cursor="pointer"
                                                        transition="all 0.15s"
                                                        _hover={{ transform: 'scale(1.3)' }}
                                                        onClick={() => {
                                                            const current = formData.color.split(',').map(c => c.trim()).filter(Boolean);
                                                            const updated = selected
                                                                ? current.filter(c => c !== opt.name)
                                                                : [...current, opt.name];
                                                            setFormData(prev => ({ ...prev, color: updated.join(', ') }));
                                                        }}
                                                    />
                                                </Tooltip>
                                            </WrapItem>
                                        );
                                    })}
                                </Wrap>
                                {/* Fallback: free-text for custom colors */}
                                <Input
                                    name="color"
                                    value={formData.color}
                                    onChange={handleInputChange}
                                    placeholder="Or type custom: Gloss Metal, Satin Metallic Deep Marine"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                    fontSize="sm"
                                />
                            </FormControl>

                            <FormControl>
                                <FormLabel>Images (comma-separated URLs)</FormLabel>
                                <Textarea
                                    name="images"
                                    value={formData.images}
                                    onChange={handleInputChange}
                                    placeholder="e.g., https://image1.jpg, https://image2.jpg"
                                    bg="gray.800"
                                    border="1px solid"
                                    borderColor="gray.700"
                                    rows={3}
                                />
                            </FormControl>
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <HStack spacing={3}>
                            <Button variant="ghost" onClick={onClose}>
                                Cancel
                            </Button>
                            <Button
                                colorScheme="red"
                                onClick={handleSubmit}
                                _hover={{ bg: 'red.600' }}
                            >
                                {editingId ? 'Update Product' : 'Add Product'}
                            </Button>
                        </HStack>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            {/* Products Table */}
            <Box bg="rgb(38, 38, 38)" p={6} borderRadius="lg" shadow="xl" border="1px" borderColor="gray.700" overflowX="auto">
                <Table variant="simple" colorScheme="whiteAlpha">
                    <Thead>
                        <Tr>
                            <Th color="gray.400">Name</Th>
                            <Th color="gray.400">Price</Th>
                            <Th color="gray.400">Category</Th>
                            <Th color="gray.400">Discount</Th>
                            <Th color="gray.400">Rating</Th>
                            <Th color="gray.400">Actions</Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        {paginatedProducts.map((product) => (
                            <Tr key={product.id} _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}>
                                <Td fontWeight="bold">{product.name}</Td>
                                <Td>₹ {product.price.toFixed(2)}</Td>
                                <Td>
                                    <Badge colorScheme="blue" px={2} py={1} borderRadius="full">
                                        {product.category}
                                    </Badge>
                                </Td>
                                <Td>{product.discount}%</Td>
                                <Td>{product.rating.toFixed(1)} ⭐</Td>
                                <Td>
                                    <HStack spacing={2}>
                                        <IconButton
                                            icon={<FiEdit />}
                                            size="sm"
                                            colorScheme="blue"
                                            variant="ghost"
                                            onClick={() => handleEdit(product)}
                                            aria-label="Edit"
                                        />
                                        <IconButton
                                            icon={<FiTrash2 />}
                                            size="sm"
                                            colorScheme="red"
                                            variant="ghost"
                                            onClick={() => handleDelete(product.id)}
                                            aria-label="Delete"
                                        />
                                    </HStack>
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
                {filteredProducts.length === 0 && (
                    <Box textAlign="center" py={10} color="gray.500">
                        {products.length === 0
                            ? 'No products found. Click "Add New Product" to create one.'
                            : 'No products match your search.'}
                    </Box>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <Flex justify="space-between" align="center" mt={5} flexWrap="wrap" gap={2}>
                        <Text color="gray.500" fontSize="sm">
                            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
                            {Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)} of{' '}
                            {filteredProducts.length} products
                        </Text>
                        <HStack spacing={1}>
                            <Button
                                size="sm"
                                variant="outline"
                                colorScheme="gray"
                                isDisabled={currentPage === 1}
                                onClick={() => setCurrentPage(currentPage - 1)}
                            >
                                ← Prev
                            </Button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter(
                                    (p) =>
                                        p === 1 ||
                                        p === totalPages ||
                                        Math.abs(p - currentPage) <= 1
                                )
                                .reduce((acc, p, idx, arr) => {
                                    if (idx > 0 && p - arr[idx - 1] > 1) {
                                        acc.push('...');
                                    }
                                    acc.push(p);
                                    return acc;
                                }, [])
                                .map((item, idx) =>
                                    item === '...' ? (
                                        <Text key={`ellipsis-${idx}`} color="gray.500" px={1}>
                                            …
                                        </Text>
                                    ) : (
                                        <Button
                                            key={item}
                                            size="sm"
                                            variant={currentPage === item ? 'solid' : 'outline'}
                                            colorScheme={currentPage === item ? 'red' : 'gray'}
                                            onClick={() => setCurrentPage(item)}
                                            minW="32px"
                                        >
                                            {item}
                                        </Button>
                                    )
                                )}
                            <Button
                                size="sm"
                                variant="outline"
                                colorScheme="gray"
                                isDisabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(currentPage + 1)}
                            >
                                Next →
                            </Button>
                        </HStack>
                    </Flex>
                )}
            </Box>
        </Box>
    );
};

export default AdminProducts;
