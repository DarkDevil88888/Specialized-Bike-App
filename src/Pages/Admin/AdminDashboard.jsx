import React, { useState, useEffect } from 'react';
import { Box, SimpleGrid, Stat, StatLabel, StatNumber, StatHelpText, StatArrow, Heading, Text, Table, Thead, Tbody, Tr, Th, Td, Badge, Button, Flex, Input, Select, IconButton, HStack, Spinner, Tabs, TabList, TabPanels, Tab, TabPanel, useToast, Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter, useDisclosure, VStack, Progress, Grid, GridItem, Divider,
} from '@chakra-ui/react';
import { FiMoreVertical, FiStar, FiCheck, FiEdit, FiDownload, FiTrendingUp, FiUsers, FiPackage } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { verifyReview, getAdminOrders, updateOrderStatus } from '../../Redux/action';
import AdminReviews from './AdminReviews';

const StatCard = ({ label, number, percentage, type }) => (
    <Stat
        px={{ base: 2, md: 4 }}
        py={'5'}
        shadow={'xl'}
        border={'1px solid'}
        borderColor={'gray.700'}
        rounded={'lg'}
        bg="rgb(38, 38, 38)"
        color="white"
    >
        <Flex justifyContent={'space-between'}>
            <Box pl={{ base: 2, md: 4 }}>
                <StatLabel fontWeight={'medium'} isTruncated color="gray.400">{label}</StatLabel>
                <StatNumber fontSize={'2xl'} fontWeight={'medium'} fontFamily="Raleway, sans-serif">{number}</StatNumber>
                <StatHelpText>
                    <StatArrow type={type} />
                    {percentage} Since last month
                </StatHelpText>
            </Box>
        </Flex>
    </Stat>
);

const FeedbackCard = ({ feedback, onApprove }) => (
    <Box
        p={4}
        bg="rgb(28, 28, 28)"
        border="1px solid"
        borderColor="gray.700"
        borderRadius="lg"
        mb={3}
    >
        <Flex justify="space-between" align="start" mb={2}>
            <Box>
                <Text fontWeight="bold" color="white">{feedback.Product?.name || feedback.productName}</Text>
                <Text fontSize="sm" color="gray.400">
                    by {feedback.User ? `${feedback.User.firstName} ${feedback.User.lastName}` : feedback.userName}
                </Text>
            </Box>
            <Flex align="center" gap={2}>
                <Badge colorScheme="yellow" display="flex" alignItems="center" gap={1}>
                    <FiStar size={12} /> {feedback.rating}/5
                </Badge>
                {!feedback.verified && (
                    <Button
                        size="xs"
                        colorScheme="green"
                        leftIcon={<FiCheck />}
                        onClick={() => onApprove(feedback.id)}
                    >
                        Approve
                    </Button>
                )}
                {feedback.verified && (
                    <Badge colorScheme="green">Approved</Badge>
                )}
            </Flex>
        </Flex>
        <Text fontSize="sm" color="gray.300" mb={2}>"{feedback.comment}"</Text>
        <Text fontSize="xs" color="gray.500">
            {new Date(feedback.createdAt || feedback.date).toLocaleDateString()}
        </Text>
    </Box>
);

const AdminDashboard = () => {
    const dispatch = useDispatch();
    const toast = useToast();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [currentUsersPage, setCurrentUsersPage] = useState(1);
    const [itemsPerPage] = useState(5);
    const [sortOrder, setSortOrder] = useState('asc');
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [secondsSince, setSecondsSince] = useState(0);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState(0);
    const [analytics, setAnalytics] = useState({
        revenue: '₹ 0',
        revenueChange: '0%',
        activeUsers: '0',
        usersChange: '0%',
        activeSessions: '0',
        sessionsChange: '0%',
        totalProducts: '0',
        totalOrders: '0',
        averageOrderValue: '₹ 0',
        customerSatisfaction: '0%',
    });
    const [orders, setOrders] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [newStatus, setNewStatus] = useState('');

    useEffect(() => {
        const fetchAll = async (isRefresh = false) => {
            if (!isRefresh) setLoading(true);
            try {
                const token = localStorage.getItem('token');
                const analyticsResult = await fetch(`${process.env.REACT_APP_API_URL}/analytics/dashboard`, {
                    headers: { authorization: `Bearer ${token}` }
                }).then(r => r.json()).catch(() => null);

                if (analyticsResult) {
                    setAnalytics({
                        revenue: `₹ ${Number(analyticsResult.revenue?.total || 0).toLocaleString('en-IN')}`,
                        revenueChange: `${Math.abs(analyticsResult.revenue?.change || 0)}%`,
                        revenueType: (analyticsResult.revenue?.change || 0) >= 0 ? 'increase' : 'decrease',
                        activeUsers: String(analyticsResult.activeUsers?.total || 0),
                        usersChange: `${Math.abs(analyticsResult.activeUsers?.change || 0)}%`,
                        usersType: (analyticsResult.activeUsers?.change || 0) >= 0 ? 'increase' : 'decrease',
                        activeSessions: String(analyticsResult.activeSessions?.total || 0),
                        sessionsChange: `${Math.abs(analyticsResult.activeSessions?.change || 0)}%`,
                        sessionsType: (analyticsResult.activeSessions?.change || 0) >= 0 ? 'increase' : 'decrease',
                        totalProducts: String(analyticsResult.totalProducts || 0),
                        totalOrders: String(analyticsResult.totalOrders || 0),
                        averageOrderValue: `₹ ${Number(analyticsResult.averageOrderValue || 0).toLocaleString('en-IN')}`,
                        customerSatisfaction: `${analyticsResult.customerSatisfaction ?? 0}%`,
                        totalReviews: String(analyticsResult.totalReviews || 0),
                    });
                }

                // Fetch users
                const usersResult = await fetch(`${process.env.REACT_APP_API_URL}/admin/users`, {
                    headers: { authorization: `Bearer ${token}` }
                }).then(r => r.json()).catch(() => []);

                if (Array.isArray(usersResult)) setUsers(usersResult);

                // Fetch all reviews for the feedback tab (admin endpoint)
                const token2 = localStorage.getItem('token');
                const reviewsResult = await fetch(`${process.env.REACT_APP_API_URL}/reviews`, {
                    headers: { authorization: `Bearer ${token2}` }
                }).then(r => r.json()).catch(() => null);
                if (reviewsResult?.reviews) setFeedbacks(reviewsResult.reviews);

                const ordersResult = await dispatch(getAdminOrders());
                if (ordersResult && Array.isArray(ordersResult)) setOrders(ordersResult);

                setLastUpdated(new Date());
                setSecondsSince(0);
            } catch { } finally {
                setLoading(false);
            }
        };

        fetchAll();
        const refreshInterval = setInterval(() => fetchAll(true), 30000);
        return () => clearInterval(refreshInterval);
    }, [dispatch]);

    // Tick the "last updated" counter
    useEffect(() => {
        const ticker = setInterval(() => setSecondsSince((s) => s + 1), 1000);
        return () => clearInterval(ticker);
    }, []);

    const handleApproveReview = async (reviewId) => {
        const result = await dispatch(verifyReview(reviewId));
        if (result) {
            setFeedbacks(prev => prev.map(f => f.id === reviewId ? { ...f, verified: true } : f));
            toast({ title: 'Review Approved', status: 'success', isClosable: true, position: 'top' });
        } else {
            toast({ title: 'Failed to approve review', status: 'error', isClosable: true, position: 'top' });
        }
    };

    const handleUpdateOrderStatus = async () => {
        if (!selectedOrder || !newStatus) {
            toast({ title: 'Please select a status', status: 'warning', isClosable: true });
            return;
        }

        const result = await dispatch(updateOrderStatus(selectedOrder.id, newStatus));
        if (result?.success) {
            setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: newStatus } : o));
            setSelectedOrder(null);
            setNewStatus('');
            onClose();
            toast({ title: 'Order status updated successfully', status: 'success', isClosable: true, position: 'top' });
        } else {
            toast({ title: 'Failed to update order status', status: 'error', isClosable: true });
        }
    };

    const handleOpenUpdateModal = (order) => {
        setSelectedOrder(order);
        setNewStatus(order.status);
        onOpen();
    };

    const filteredData = orders.filter((item) => {
        const user = item.User ? `${item.User.firstName} ${item.User.lastName}` : (item.user || '');
        const matchesSearch = user.toLowerCase().includes(searchQuery.toLowerCase()) ||
            String(item.id).toLowerCase().includes(searchQuery.toLowerCase());
        const statusVal = (item.status || '').toLowerCase();
        const matchesStatus = statusFilter === 'all' || statusVal === statusFilter.toLowerCase();
        return matchesSearch && matchesStatus;
    });

    const sortedData = [...filteredData].sort((a, b) => {
        const valA = parseFloat(a.total || 0);
        const valB = parseFloat(b.total || 0);
        return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = sortedData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(sortedData.length / itemsPerPage);

    const handleSort = () => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minH="100vh" bg="rgb(38, 38, 38)">
                <Spinner color="red.500" size="lg" />
            </Box>
        );
    }

    return (
        <Box maxW="7xl" mx={'auto'} pt={5} px={{ base: 2, sm: 12, md: 17 }} color="white" bg="rgb(38, 38, 38)" minH="100vh">
            <Flex justify="space-between" align="center" py={10} direction={{ base: 'column', md: 'row' }} gap={2}>
                <Heading
                    textAlign={'left'}
                    fontSize={'3xl'}
                    fontWeight={'bold'}
                    fontFamily="Raleway, sans-serif"
                    color="white"
                >
                    Dashboard Overview
                </Heading>
                {lastUpdated && (
                    <Text fontSize="sm" color="gray.500">
                        🔄 Auto-refresh • Last updated {secondsSince}s ago
                    </Text>
                )}
            </Flex>

            {/* Analytics Cards */}
            <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={{ base: 5, lg: 8 }}>
                <StatCard label={'Total Revenue'} number={analytics.revenue} percentage={analytics.revenueChange} type={analytics.revenueType || 'increase'} />
                <StatCard label={'Active Users'} number={analytics.activeUsers} percentage={analytics.usersChange} type={analytics.usersType || 'increase'} />
                <StatCard label={'Total Orders'} number={analytics.totalOrders} percentage={analytics.sessionsChange} type={analytics.sessionsType || 'increase'} />
                <StatCard label={'Avg Order Value'} number={analytics.averageOrderValue} percentage="Per order" type="increase" />
            </SimpleGrid>

            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={{ base: 5, lg: 8 }} mt={8}>
                <StatCard label={'Total Products'} number={analytics.totalProducts} percentage="In catalog" type="increase" />
                <StatCard label={'Active Sessions'} number={analytics.activeSessions} percentage={analytics.sessionsChange} type={analytics.sessionsType || 'increase'} />
                <StatCard label={'Customer Satisfaction'} number={analytics.customerSatisfaction} percentage="From verified reviews" type="increase" />
            </SimpleGrid>

            {/* Tabs for Orders, Users and Feedback */}
            <Tabs variant="soft-rounded" colorScheme="red" mt={10} defaultIndex={activeTab} onChange={setActiveTab}>
                <TabList>
                    <Tab color="white">Recent Orders</Tab>
                    <Tab color="white">User Management</Tab>
                    <Tab color="white">Product Feedback & Ratings</Tab>
                    <Tab color="white">Reviews Management</Tab>
                </TabList>

                <TabPanels>
                    {/* Recent Orders Tab */}
                    <TabPanel>
                        <Box bg="rgb(38, 38, 38)" p={6} borderRadius="lg" shadow="xl" border="1px" borderColor="gray.700">
                            <Flex mb={4} justify="space-between" align="center" direction={{ base: 'column', md: 'row' }}>
                                <Heading size="md" mb={{ base: 4, md: 0 }} fontFamily="Raleway, sans-serif">Recent Orders</Heading>
                                <HStack>
                                    <Input
                                        placeholder="Search orders..."
                                        variant="filled"
                                        bg="gray.800"
                                        _hover={{ bg: 'gray.700' }}
                                        _placeholder={{ color: 'gray.500' }}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        w={{ base: '100%', md: '200px' }}
                                    />
                                    <Select
                                        w={{ base: '100%', md: '150px' }}
                                        defaultValue="all"
                                        bg="gray.800"
                                        borderColor="transparent"
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                    >
                                        <option value="all">All Status</option>
                                        <option value="completed">Completed</option>
                                        <option value="pending">Pending</option>
                                        <option value="processing">Processing</option>
                                        <option value="cancelled">Cancelled</option>
                                    </Select>
                                </HStack>
                            </Flex>

                            {orders.length === 0 ? (
                                <Text color="gray.500" textAlign="center" py={10}>No orders yet</Text>
                            ) : (
                                <Box overflowX="auto">
                                    <Table variant="simple" colorScheme="whiteAlpha">
                                        <Thead>
                                            <Tr>
                                                <Th color="gray.400">Order ID</Th>
                                                <Th color="gray.400">Tracking ID</Th>
                                                <Th color="gray.400">User</Th>
                                                <Th color="gray.400">Product</Th>
                                                <Th color="gray.400">Date</Th>
                                                <Th color="gray.400" cursor="pointer" onClick={handleSort}>Total {sortOrder === 'asc' ? '↑' : '↓'}</Th>
                                                <Th color="gray.400">Status</Th>
                                                <Th color="gray.400">Actions</Th>
                                            </Tr>
                                        </Thead>
                                        <Tbody>
                                            {currentItems.map((row) => {
                                                const userName = row.User ? `${row.User.firstName} ${row.User.lastName}` : (row.user || '-');
                                                const productName = row.Product?.name || '-';
                                                const statusColor = row.status === 'completed' || row.status === 'delivered' ? 'green'
                                                    : row.status === 'pending' ? 'yellow'
                                                        : row.status === 'processing' ? 'blue' : 'red';
                                                return (
                                                    <Tr key={row.id} _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}>
                                                        <Td fontWeight="bold" fontSize="sm">{row.orderId || `#${row.id}`}</Td>
                                                        <Td fontSize="xs" fontFamily="monospace" color="yellow.400">{row.trackingId || '-'}</Td>
                                                        <Td>{userName}</Td>
                                                        <Td>{productName}</Td>
                                                        <Td>{new Date(row.createdAt).toLocaleDateString()}</Td>
                                                        <Td fontWeight="bold">₹{Number(row.total || 0).toLocaleString('en-IN')}</Td>
                                                        <Td>
                                                            <Badge colorScheme={statusColor} px={2} py={1} borderRadius="full" textTransform="capitalize">
                                                                {row.status}
                                                            </Badge>
                                                        </Td>
                                                        <Td>
                                                            <IconButton
                                                                icon={<FiEdit />}
                                                                size="sm"
                                                                colorScheme="yellow"
                                                                variant="ghost"
                                                                onClick={() => handleOpenUpdateModal(row)}
                                                                title="Update Status"
                                                            />
                                                        </Td>
                                                    </Tr>
                                                );
                                            })}
                                        </Tbody>
                                    </Table>
                                </Box>
                            )}

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <Flex justify="space-between" align="center" mt={4}>
                                    <Text color="gray.500" fontSize="sm">
                                        Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} results
                                    </Text>
                                    <HStack>
                                        <Button size="sm" variant="outline" colorScheme="gray" isDisabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>Previous</Button>
                                        {Array.from({ length: totalPages }, (_, i) => (
                                            <Button key={i + 1} size="sm" variant={currentPage === i + 1 ? "solid" : "outline"} colorScheme={currentPage === i + 1 ? "red" : "gray"} onClick={() => handlePageChange(i + 1)}>{i + 1}</Button>
                                        ))}
                                        <Button size="sm" variant="outline" colorScheme="gray" isDisabled={currentPage === totalPages || totalPages === 0} onClick={() => handlePageChange(currentPage + 1)}>Next</Button>
                                    </HStack>
                                </Flex>
                            )}
                        </Box>
                    </TabPanel>

                    {/* User Management Tab */}
                    <TabPanel>
                        <Box bg="rgb(38, 38, 38)" p={6} borderRadius="lg" shadow="xl" border="1px" borderColor="gray.700">
                            <Flex mb={4} justify="space-between" align="center" direction={{ base: 'column', md: 'row' }}>
                                <Heading size="md" mb={{ base: 4, md: 0 }} fontFamily="Raleway, sans-serif">User Management</Heading>
                                <Input
                                    placeholder="Search users..."
                                    variant="filled"
                                    bg="gray.800"
                                    _hover={{ bg: 'gray.700' }}
                                    _placeholder={{ color: 'gray.500' }}
                                    w={{ base: '100%', md: '200px' }}
                                />
                            </Flex>

                            {users.length === 0 ? (
                                <Text color="gray.500" textAlign="center" py={10}>No users found</Text>
                            ) : (
                                <Box overflowX="auto">
                                    <Table variant="simple" colorScheme="whiteAlpha">
                                        <Thead>
                                            <Tr>
                                                <Th color="gray.400">User ID</Th>
                                                <Th color="gray.400">Name</Th>
                                                <Th color="gray.400">Email</Th>
                                                <Th color="gray.400">Contact</Th>
                                                <Th color="gray.400">Status</Th>
                                                <Th color="gray.400">Joined</Th>
                                            </Tr>
                                        </Thead>
                                        <Tbody>
                                            {users.slice((currentUsersPage - 1) * itemsPerPage, currentUsersPage * itemsPerPage).map((user) => {
                                                const status = user.isActive ? 'Active' : 'Inactive';
                                                const statusColor = user.isActive ? 'green' : 'red';
                                                return (
                                                    <Tr key={user.id} _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}>
                                                        <Td fontWeight="bold" fontSize="sm">#{user.id}</Td>
                                                        <Td>{`${user.firstName} ${user.lastName}`}</Td>
                                                        <Td fontSize="xs">{user.email}</Td>
                                                        <Td>{user.contact || '-'}</Td>
                                                        <Td>
                                                            <Badge colorScheme={statusColor} px={2} py={1} borderRadius="full">
                                                                {status}
                                                            </Badge>
                                                        </Td>
                                                        <Td fontSize="sm">{new Date(user.createdAt).toLocaleDateString()}</Td>
                                                    </Tr>
                                                );
                                            })}
                                        </Tbody>
                                    </Table>
                                </Box>
                            )}

                            {/* Pagination for Users */}
                            {users.length > itemsPerPage && (
                                <Flex justify="space-between" align="center" mt={4}>
                                    <Text color="gray.500" fontSize="sm">
                                        Showing {((currentUsersPage - 1) * itemsPerPage) + 1}-{Math.min(currentUsersPage * itemsPerPage, users.length)} of {users.length} users
                                    </Text>
                                    <HStack>
                                        <Button size="sm" variant="outline" colorScheme="gray" isDisabled={currentUsersPage === 1} onClick={() => setCurrentUsersPage(currentUsersPage - 1)}>Previous</Button>
                                        {Array.from({ length: Math.ceil(users.length / itemsPerPage) }, (_, i) => (
                                            <Button key={i + 1} size="sm" variant={currentUsersPage === i + 1 ? "solid" : "outline"} colorScheme={currentUsersPage === i + 1 ? "red" : "gray"} onClick={() => setCurrentUsersPage(i + 1)}>{i + 1}</Button>
                                        ))}
                                        <Button size="sm" variant="outline" colorScheme="gray" isDisabled={currentUsersPage >= Math.ceil(users.length / itemsPerPage)} onClick={() => setCurrentUsersPage(currentUsersPage + 1)}>Next</Button>
                                    </HStack>
                                </Flex>
                            )}
                        </Box>
                    </TabPanel>

                    {/* Product Feedback & Ratings Tab */}
                    <TabPanel>
                        <Box bg="rgb(38, 38, 38)" p={6} borderRadius="lg" shadow="xl" border="1px" borderColor="gray.700">
                            <Flex justify="space-between" align="center" mb={6}>
                                <Heading size="md" fontFamily="Raleway, sans-serif">Product Feedback & Ratings</Heading>
                                <HStack>
                                    <Badge colorScheme="orange" px={2} py={1} borderRadius="md">
                                        {feedbacks.filter(f => !f.verified).length} Pending
                                    </Badge>
                                    <Badge colorScheme="green" px={2} py={1} borderRadius="md">
                                        {feedbacks.filter(f => f.verified).length} Approved
                                    </Badge>
                                </HStack>
                            </Flex>
                            <Box maxH="600px" overflowY="auto">
                                {feedbacks.length > 0 ? (
                                    feedbacks.map((feedback) => (
                                        <FeedbackCard key={feedback.id} feedback={feedback} onApprove={handleApproveReview} />
                                    ))
                                ) : (
                                    <Text color="gray.500" textAlign="center" py={10}>
                                        No feedback available yet
                                    </Text>
                                )}
                            </Box>
                        </Box>
                    </TabPanel>

                    {/* Reviews Management Tab */}
                    <TabPanel>
                        <AdminReviews />
                    </TabPanel>
                </TabPanels>
            </Tabs>

            {/* Update Order Status Modal */}
            <Modal isOpen={isOpen} onClose={onClose} isCentered>
                <ModalOverlay bg="rgba(0, 0, 0, 0.7)" />
                <ModalContent bg="rgb(28, 28, 28)" border="1px solid" borderColor="gray.700">
                    <ModalHeader color="white" fontFamily="Raleway, sans-serif">Update Order Status</ModalHeader>
                    <ModalCloseButton color="white" />
                    <ModalBody color="white">
                        {selectedOrder && (
                            <VStack align="start" spacing={4}>
                                <Box w="full">
                                    <Text fontWeight="bold" color="yellow.400" mb={1}>Order ID</Text>
                                    <Text>{selectedOrder.orderId || `#${selectedOrder.id}`}</Text>
                                </Box>
                                <Box w="full">
                                    <Text fontWeight="bold" color="yellow.400" mb={1}>Tracking ID</Text>
                                    <Text fontSize="sm" fontFamily="monospace">{selectedOrder.trackingId || 'N/A'}</Text>
                                </Box>
                                <Box w="full">
                                    <Text fontWeight="bold" color="yellow.400" mb={1}>Current Status</Text>
                                    <Badge colorScheme="blue" textTransform="capitalize">{selectedOrder.status}</Badge>
                                </Box>
                                <Box w="full">
                                    <Text fontWeight="bold" color="yellow.400" mb={2}>New Status</Text>
                                    <Select
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        bg="gray.700"
                                        border="1px solid"
                                        borderColor="gray.600"
                                        color="white"
                                    >
                                        <option value="pending" style={{ backgroundColor: '#1c1c1c' }}>Pending</option>
                                        <option value="processing" style={{ backgroundColor: '#1c1c1c' }}>Processing</option>
                                        <option value="completed" style={{ backgroundColor: '#1c1c1c' }}>Completed</option>
                                        <option value="delivered" style={{ backgroundColor: '#1c1c1c' }}>Delivered</option>
                                        <option value="cancelled" style={{ backgroundColor: '#1c1c1c' }}>Cancelled</option>
                                    </Select>
                                </Box>
                            </VStack>
                        )}
                    </ModalBody>
                    <ModalFooter gap={3}>
                        <Button colorScheme="gray" variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="yellow"
                            bg="yellow.400"
                            color="black"
                            fontWeight="bold"
                            onClick={handleUpdateOrderStatus}
                        >
                            Update Status
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Box>
    );
};

export default AdminDashboard;
