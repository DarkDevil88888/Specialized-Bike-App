import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Heading,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Badge,
    IconButton,
    useToast,
    HStack,
    Text,
    Flex,
    FormControl,
    FormLabel,
    Input,
    Select,
    VStack,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalFooter,
    ModalBody,
    ModalCloseButton,
    useDisclosure
} from '@chakra-ui/react';
import { FiTrash2, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { API_BASE_URL } from '../../Utils/config';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState({
        email: '',
        firstName: '',
        lastName: '',
        contact: '',
        password: '',
        role: 'user'
    });
    const toast = useToast();
    const { isOpen, onOpen, onClose } = useDisclosure();

    // Pagination & search state
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const ITEMS_PER_PAGE = 8;

    useEffect(() => {
        fetchUsers();
    }, []); // Empty dependency array to run only on mount

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/admin/users`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (response.ok && Array.isArray(data)) {
                setUsers(data);
            } else {
                throw new Error(data.error || data.msg || 'Failed to fetch users');
            }
        } catch (error) {
            setUsers([]); // Reset to empty array on error to prevent crashes
            toast({
                title: 'Error',
                description: error.message || 'Failed to fetch users',
                status: 'error',
                duration: 3000,
            });
        }
    };

    const toggleUserStatus = async (id, currentStatus) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ isActive: !currentStatus }),
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: `User ${!currentStatus ? 'activated' : 'deactivated'} successfully`,
                    status: 'success',
                    duration: 3000,
                });
                fetchUsers();
            } else {
                throw new Error('Failed to update user status');
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: error.message,
                status: 'error',
                duration: 3000,
            });
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    toast({
                        title: 'Success',
                        description: 'User deleted successfully',
                        status: 'success',
                        duration: 3000,
                    });
                    fetchUsers();
                } else {
                    throw new Error('Failed to delete user');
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

    // Derived: filtered + paginated users
    const filteredUsers = users.filter((u) => {
        const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
        const matchesSearch =
            fullName.includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === '' || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });
    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };
    const handleRoleChange = (e) => {
        setRoleFilter(e.target.value);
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
                User Management
            </Heading>

            <Flex mb={6} gap={3} direction={{ base: 'column', md: 'row' }} align={{ md: 'center' }}>
                <Button
                    colorScheme="red"
                    onClick={() => {
                        setFormData({
                            email: '',
                            firstName: '',
                            lastName: '',
                            contact: '',
                            password: '',
                            role: 'user'
                        });
                        onOpen();
                    }}
                    _hover={{ bg: 'red.600' }}
                    flexShrink={0}
                >
                    Add New User
                </Button>
                <Input
                    placeholder="Search by name or email..."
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
                    value={roleFilter}
                    onChange={handleRoleChange}
                    bg="gray.800"
                    borderColor="gray.700"
                    color="white"
                    maxW={{ md: '160px' }}
                    sx={{ '> option': { background: '#1a202c' } }}
                >
                    <option value="">All Roles</option>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </Select>
                <Text color="gray.500" fontSize="sm" ml={{ md: 'auto' }} flexShrink={0}>
                    {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
                </Text>
            </Flex>

            <Box bg="rgb(38, 38, 38)" p={6} borderRadius="lg" shadow="xl" border="1px" borderColor="gray.700" overflowX="auto">
                <Table variant="simple" colorScheme="whiteAlpha">
                    <Thead>
                        <Tr>
                            <Th color="gray.400">Name</Th>
                            <Th color="gray.400">Email</Th>
                            <Th color="gray.400">Role</Th>
                            <Th color="gray.400">Status</Th>
                            <Th color="gray.400">Actions</Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        {paginatedUsers.map((user) => (
                            <Tr key={user.id} _hover={{ bg: 'rgba(255, 255, 255, 0.05)' }}>
                                <Td fontWeight="bold">{user.firstName} {user.lastName}</Td>
                                <Td>{user.email}</Td>
                                <Td>
                                    <Badge colorScheme={user.role === 'admin' ? 'purple' : 'blue'}>
                                        {user.role}
                                    </Badge>
                                </Td>
                                <Td>
                                    <Badge colorScheme={user.isActive ? 'green' : 'red'}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </Badge>
                                </Td>
                                <Td>
                                    <HStack spacing={2}>
                                        <IconButton
                                            icon={user.isActive ? <FiXCircle /> : <FiCheckCircle />}
                                            size="sm"
                                            colorScheme={user.isActive ? "orange" : "green"}
                                            variant="ghost"
                                            onClick={() => toggleUserStatus(user.id, user.isActive)}
                                            aria-label={user.isActive ? "Deactivate" : "Activate"}
                                            title={user.isActive ? "Deactivate User" : "Activate User"}
                                        />
                                        <IconButton
                                            icon={<FiTrash2 />}
                                            size="sm"
                                            colorScheme="red"
                                            variant="ghost"
                                            onClick={() => handleDelete(user.id)}
                                            aria-label="Delete"
                                            title="Delete User"
                                        />
                                    </HStack>
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
                {filteredUsers.length === 0 && (
                    <Box textAlign="center" py={10} color="gray.500">
                        {users.length === 0 ? 'No users found.' : 'No users match your search.'}
                    </Box>
                )}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <Flex justify="space-between" align="center" mt={5} flexWrap="wrap" gap={2}>
                        <Text color="gray.500" fontSize="sm">
                            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
                            {Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} of{' '}
                            {filteredUsers.length} users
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
                                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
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

            {/* Modal for Add User */}
            <Modal isOpen={isOpen} onClose={onClose} size="xl">
                <ModalOverlay />
                <ModalContent bg="rgb(38, 38, 38)" border="1px solid" borderColor="black" color={'white'}>
                    <ModalHeader fontFamily="Raleway, sans-serif">Add New User</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <VStack spacing={4} as="form">
                            <FormControl isRequired>
                                <FormLabel>Email</FormLabel>
                                <Input
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    bg="gray.800"
                                    borderColor="gray.700"
                                />
                            </FormControl>
                            <HStack w="full">
                                <FormControl isRequired>
                                    <FormLabel>First Name</FormLabel>
                                    <Input
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                        bg="gray.800"
                                        borderColor="gray.700"
                                    />
                                </FormControl>
                                <FormControl isRequired>
                                    <FormLabel>Last Name</FormLabel>
                                    <Input
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                        bg="gray.800"
                                        borderColor="gray.700"
                                    />
                                </FormControl>
                            </HStack>
                            <FormControl isRequired>
                                <FormLabel>Password</FormLabel>
                                <Input
                                    name="password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    bg="gray.800"
                                    borderColor="gray.700"
                                />
                            </FormControl>
                            <FormControl>
                                <FormLabel>Contact</FormLabel>
                                <Input
                                    name="contact"
                                    value={formData.contact}
                                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                    bg="gray.800"
                                    borderColor="gray.700"
                                />
                            </FormControl>
                            <FormControl isRequired>
                                <FormLabel>Role</FormLabel>
                                <Select
                                    name="role"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    bg="gray.800"
                                    borderColor="gray.700"
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </Select>
                            </FormControl>
                        </VStack>
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="ghost" mr={3} onClick={onClose}>Cancel</Button>
                        <Button colorScheme="red" onClick={async () => {
                            try {
                                const token = localStorage.getItem('token');
                                const response = await fetch(`${API_BASE_URL}/admin/users`, {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                    },
                                    body: JSON.stringify(formData)
                                });
                                if (response.ok) {
                                    toast({ title: 'Success', description: 'User created successfully', status: 'success' });
                                    onClose();
                                    fetchUsers();
                                } else {
                                    const err = await response.json();
                                    throw new Error(err.error || 'Failed to create user');
                                }
                            } catch (error) {
                                toast({ title: 'Error', description: error.message, status: 'error' });
                            }
                        }}>Create User</Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </Box>
    );
};

export default AdminUsers;
