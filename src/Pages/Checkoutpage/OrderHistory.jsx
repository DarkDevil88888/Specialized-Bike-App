import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Button,
  Input,
  Select,
  Spinner,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Heading,
  VStack,
  HStack,
  Image,
  Divider
} from '@chakra-ui/react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FiEye, FiDownload, FiStar } from 'react-icons/fi';
import Breadcrumbs from '../../Components/Breadcrumb';
import RatingModal from '../../Components/RatingModal';

const OrderHistory = () => {
  const toast = useToast();
  const currUser = useSelector((store) => store.accountReducer.currUser);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { isOpen: isRatingOpen, onOpen: onRatingOpen, onClose: onRatingClose } = useDisclosure();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedOrderForRating, setSelectedOrderForRating] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/payment/user-orders/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch order history',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    onOpen();
  };

  const handleDownloadInvoice = (order) => {
    // Generate simple invoice
    const invoiceText = `
ORDER INVOICE
========================================
Order ID: ${order.orderId}
Tracking ID: ${order.trackingId}
Date: ${new Date(order.createdAt).toLocaleDateString()}
----------------------------------------
Product: ${order.Product?.name || 'N/A'}
Quantity: ${order.quantity}
Unit Price: ₹${order.price}
Total: ₹${order.total}
----------------------------------------
Status: ${order.status}
Payment Method: ${order.paymentMethod || 'N/A'}
Shipping Address: ${order.shippingAddress || 'N/A'}
    `;
    
    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(invoiceText)
    );
    element.setAttribute(
      'download',
      `Invoice_${order.orderId}.txt`
    );
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    toast({
      title: 'Success',
      description: 'Invoice downloaded successfully',
      status: 'success',
      duration: 2000,
      isClosable: true
    });
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.trackingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.Product?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const getStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      processing: 'blue',
      completed: 'green',
      delivered: 'green',
      cancelled: 'red'
    };
    return colors[status] || 'gray';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minH="100vh" bg="rgb(38, 38, 38)">
        <Spinner color="yellow.400" size="lg" />
      </Box>
    );
  }

  return (
    <Box color="white" bg="rgb(38, 38, 38)" minH="100vh">
      <Breadcrumbs />
      <Box maxW="7xl" mx="auto" px={{ base: 4, md: 8 }} py={8}>
        <Heading
          fontSize="3xl"
          fontWeight="bold"
          mb={8}
          fontFamily="Raleway, sans-serif"
          color="white"
        >
          ORDER HISTORY
        </Heading>

        {/* Search and Filter */}
        <Flex
          gap={4}
          mb={6}
          flexDirection={{ base: 'column', md: 'row' }}
          wrap="wrap"
        >
          <Input
            placeholder="Search by Order ID, Tracking ID, or Product..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            bg="rgb(28, 28, 28)"
            border="1px solid"
            borderColor="gray.600"
            color="white"
            flex={1}
            minW="200px"
            _focus={{ borderColor: 'yellow.400', boxShadow: '0 0 0 1px #d69e2e' }}
          />
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            bg="rgb(28, 28, 28)"
            border="1px solid"
            borderColor="gray.600"
            color="white"
            w={{ base: 'full', md: '200px' }}
            _focus={{ borderColor: 'yellow.400', boxShadow: '0 0 0 1px #d69e2e' }}
          >
            <option value="all" style={{ backgroundColor: '#1c1c1c', color: 'white' }}>All Status</option>
            <option value="pending" style={{ backgroundColor: '#1c1c1c', color: 'white' }}>Pending</option>
            <option value="processing" style={{ backgroundColor: '#1c1c1c', color: 'white' }}>Processing</option>
            <option value="completed" style={{ backgroundColor: '#1c1c1c', color: 'white' }}>Completed</option>
            <option value="delivered" style={{ backgroundColor: '#1c1c1c', color: 'white' }}>Delivered</option>
            <option value="cancelled" style={{ backgroundColor: '#1c1c1c', color: 'white' }}>Cancelled</option>
          </Select>
          <Button
            colorScheme="yellow"
            bg="yellow.400"
            color="black"
            fontWeight="bold"
            onClick={fetchOrders}
            maxW={{ base: 'full', md: '150px' }}
          >
            Refresh
          </Button>
        </Flex>

        {/* Orders Table */}
        {filteredOrders.length === 0 ? (
          <Box
            textAlign="center"
            py={16}
            bg="rgb(28, 28, 28)"
            borderRadius="lg"
            border="1px solid"
            borderColor="gray.700"
          >
            <Text fontSize="lg" color="gray.400">
              No orders found. Start shopping now!
            </Text>
            <Button
              colorScheme="yellow"
              bg="yellow.400"
              color="black"
              fontWeight="bold"
              mt={4}
              onClick={() => window.location.href = '/productPage'}
            >
              Shop Now
            </Button>
          </Box>
        ) : (
          <>
            <Box
              overflowX="auto"
              bg="rgb(28, 28, 28)"
              borderRadius="lg"
              border="1px solid"
              borderColor="gray.700"
            >
              <Table variant="simple">
                <Thead bg="rgb(38, 38, 38)" borderBottom="2px solid" borderColor="gray.700">
                  <Tr>
                    <Th color="gray.400">Order ID</Th>
                    <Th color="gray.400">Product</Th>
                    <Th color="gray.400" isNumeric>Amount</Th>
                    <Th color="gray.400">Status</Th>
                    <Th color="gray.400">Date</Th>
                    <Th color="gray.400">Actions</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {currentOrders.map((order) => (
                    <Tr key={order.id} _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}>
                      <Td>
                        <VStack align="start" spacing={0}>
                          <Text fontWeight="bold" color="yellow.400">{order.orderId}</Text>
                          <Text fontSize="xs" color="gray.500">{order.trackingId}</Text>
                        </VStack>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={1}>
                          <Text>{order.Product?.name || 'N/A'}</Text>
                          <Text fontSize="sm" color="gray.400">Qty: {order.quantity}</Text>
                        </VStack>
                      </Td>
                      <Td isNumeric fontWeight="bold">₹{order.total?.toLocaleString('en-IN') || '0'}</Td>
                      <Td>
                        <Badge
                          colorScheme={getStatusColor(order.status)}
                          textTransform="capitalize"
                          px={3}
                          py={1}
                          borderRadius="full"
                        >
                          {order.status}
                        </Badge>
                      </Td>
                      <Td fontSize="sm">{new Date(order.createdAt).toLocaleDateString()}</Td>
                      <Td>
                        <HStack spacing={2}>
                          <Button
                            size="sm"
                            colorScheme="yellow"
                            variant="ghost"
                            leftIcon={<FiEye />}
                            onClick={() => handleViewDetails(order)}
                            fontWeight="bold"
                            color="yellow.400"
                            _hover={{ bg: 'rgba(212, 175, 55, 0.1)' }}
                          >
                            Details
                          </Button>
                          {order.status === 'delivered' && (
                            <Button
                              size="sm"
                              colorScheme="yellow"
                              variant="ghost"
                              leftIcon={<FiStar />}
                              onClick={() => {
                                setSelectedOrderForRating(order);
                                onRatingOpen();
                              }}
                              fontWeight="bold"
                              color="orange.400"
                              _hover={{ bg: 'rgba(255, 152, 0, 0.1)' }}
                            >
                              Rate
                            </Button>
                          )}
                          <Button
                            size="sm"
                            colorScheme="gray"
                            variant="ghost"
                            leftIcon={<FiDownload />}
                            onClick={() => handleDownloadInvoice(order)}
                            fontWeight="bold"
                            color="gray.300"
                            _hover={{ bg: 'rgba(200, 200, 200, 0.1)' }}
                          >
                            Invoice
                          </Button>
                        </HStack>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>

            {/* Pagination */}
            {totalPages > 1 && (
              <Flex justify="space-between" align="center" mt={4} gap={4} flexWrap="wrap">
                <Text color="gray.400" fontSize="sm">
                  Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredOrders.length)} of {filteredOrders.length}
                </Text>
                <HStack spacing={2}>
                  <Button
                    size="sm"
                    colorScheme="gray"
                    variant="outline"
                    isDisabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => (
                    <Button
                      key={i + 1}
                      size="sm"
                      variant={currentPage === i + 1 ? 'solid' : 'outline'}
                      colorScheme={currentPage === i + 1 ? 'yellow' : 'gray'}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    colorScheme="gray"
                    variant="outline"
                    isDisabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </HStack>
              </Flex>
            )}
          </>
        )}
      </Box>

      {/* Order Details Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay bg="rgba(0, 0, 0, 0.7)" />
        <ModalContent bg="rgb(28, 28, 28)" border="1px solid" borderColor="gray.700">
          <ModalHeader color="white" fontFamily="Raleway, sans-serif">
            Order Details
          </ModalHeader>
          <ModalCloseButton color="white" />
          <Divider borderColor="gray.700" />
          <ModalBody color="white">
            {selectedOrder && (
              <VStack align="start" spacing={4}>
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={1}>Order ID</Text>
                  <Text>{selectedOrder.orderId}</Text>
                </Box>
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={1}>Tracking ID</Text>
                  <Text fontFamily="monospace" fontSize="sm" bg="rgba(255,255,255,0.05)" p={2} borderRadius="md">
                    {selectedOrder.trackingId}
                  </Text>
                </Box>
                <Divider borderColor="gray.700" />
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={2}>Product Details</Text>
                  <HStack spacing={4} align="start">
                    {selectedOrder.Product?.images && (
                      <Image
                        src={selectedOrder.Product.images[0]}
                        alt={selectedOrder.Product.name}
                        maxW="100px"
                        maxH="100px"
                        borderRadius="md"
                      />
                    )}
                    <VStack align="start" spacing={2}>
                      <Text fontWeight="bold">{selectedOrder.Product?.name || 'N/A'}</Text>
                      <Text color="gray.400">Quantity: {selectedOrder.quantity}</Text>
                      <Text color="yellow.400" fontWeight="bold">Price: ₹{selectedOrder.price?.toLocaleString('en-IN')}</Text>
                    </VStack>
                  </HStack>
                </Box>
                <Divider borderColor="gray.700" />
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={1}>Order Total</Text>
                  <Text fontSize="2xl" fontWeight="bold">₹{selectedOrder.total?.toLocaleString('en-IN')}</Text>
                </Box>
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={1}>Status</Text>
                  <Badge colorScheme={getStatusColor(selectedOrder.status)} textTransform="capitalize" px={3} py={1}>
                    {selectedOrder.status}
                  </Badge>
                </Box>
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={1}>Shipping Address</Text>
                  <Text color="gray.300">{selectedOrder.shippingAddress || 'N/A'}</Text>
                </Box>
                <Box w="full">
                  <Text fontWeight="bold" color="yellow.400" mb={1}>Order Date</Text>
                  <Text>{new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}</Text>
                </Box>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter gap={3}>
            <Button colorScheme="gray" bg="yellow.400" variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              colorScheme="yellow"
              bg="yellow.400"
              color="black"
              fontWeight="bold"
              onClick={() => {
                handleDownloadInvoice(selectedOrder);
                onClose();
              }}
              leftIcon={<FiDownload />}
            >
              Download Invoice
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Rating Modal */}
      <RatingModal
        isOpen={isRatingOpen}
        onClose={onRatingClose}
        order={selectedOrderForRating}
        onSuccess={() => {
          fetchOrders();
          toast({
            title: 'Thank you for your review!',
            description: 'Your feedback helps us improve.',
            status: 'success',
            duration: 3000,
            isClosable: true,
          });
        }}
      />
    </Box>
  );
};

export default OrderHistory;
