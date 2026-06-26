import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  SimpleGrid,
  Card,
  CardBody,
  Button,
  useToast,
  Badge,
  Progress,
  Icon,
  Tooltip,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Input,
  FormControl,
  FormLabel,
  Textarea,
  Select,
} from '@chakra-ui/react';
import { CalendarIcon, CheckCircleIcon, WarningIcon } from '@chakra-ui/icons';
import { FiTool, FiClock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import Breadcrumbs from '../../Components/Breadcrumb';

const BikeMaintenanceTracker = () => {
  const toast = useToast();
  const currUser = useSelector((store) => store.accountReducer.currUser);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [maintenanceData, setMaintenanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedBike, setSelectedBike] = useState(null);
  const [formData, setFormData] = useState({
    taskName: '',
    description: '',
    nextDue: '',
    bikeName: '',
  });

  useEffect(() => {
    fetchMaintenanceData();
  }, []);

  const fetchMaintenanceData = async () => {
    try {
      setLoading(true);
      // Mock data - in production this would come from the backend
      setMaintenanceData({
        bikes: [
          {
            id: 1,
            name: 'Mountain Pro X',
            type: 'Mountain Bike',
            purchaseDate: '2023-06-15',
            color: '#FF6B6B',
          },
          {
            id: 2,
            name: 'Urban Cruiser',
            type: 'Hybrid Bike',
            purchaseDate: '2023-12-20',
            color: '#4ECDC4',
          },
        ],
        tasks: [
          {
            id: 1,
            bikeId: 1,
            name: 'Chain Lubrication',
            description: 'Lubricate the bike chain with premium oil',
            frequency: 'Every 500 km or monthly',
            lastDone: '2024-02-10',
            nextDue: '2024-03-10',
            status: 'overdue',
            priority: 'high',
            estimatedTime: '15 minutes',
            estimatedCost: '₹200',
          },
          {
            id: 2,
            bikeId: 1,
            name: 'Brake Inspection',
            description: 'Check brake pads and ensure proper braking',
            frequency: 'Every 2000 km or quarterly',
            lastDone: '2024-01-15',
            nextDue: '2024-04-15',
            status: 'due-soon',
            priority: 'medium',
            estimatedTime: '30 minutes',
            estimatedCost: '₹500-1000',
          },
          {
            id: 3,
            bikeId: 1,
            name: 'Tire Pressure Check',
            description: 'Check and adjust tire pressure to recommended PSI',
            frequency: 'Weekly',
            lastDone: '2024-02-18',
            nextDue: '2024-02-25',
            status: 'pending',
            priority: 'low',
            estimatedTime: '5 minutes',
            estimatedCost: 'Free',
          },
          {
            id: 4,
            bikeId: 2,
            name: 'Chain Lubrication',
            description: 'Lubricate the bike chain with premium oil',
            frequency: 'Every 500 km or monthly',
            lastDone: '2024-02-15',
            nextDue: '2024-03-15',
            status: 'pending',
            priority: 'medium',
            estimatedTime: '15 minutes',
            estimatedCost: '₹200',
          },
        ],
      });
    } catch (error) {
      console.error('Error fetching maintenance data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load maintenance data',
        status: 'error',
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'overdue': return 'red';
      case 'due-soon': return 'orange';
      case 'pending': return 'blue';
      case 'completed': return 'green';
      default: return 'gray';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'overdue': return <Icon as={FiAlertCircle} />;
      case 'due-soon': return <Icon as={WarningIcon} />;
      case 'pending': return <Icon as={FiClock} />;
      case 'completed': return <Icon as={FiCheckCircle} />;
      default: return null;
    }
  };

  const handleAddTask = async () => {
    if (!formData.taskName || !formData.bikeName || !formData.nextDue) {
      toast({
        title: 'Validation Error',
        description: 'Please fill all required fields',
        status: 'warning',
        isClosable: true,
      });
      return;
    }

    try {
      // In production, this would be a POST request to the backend
      toast({
        title: 'Task Added',
        description: 'Maintenance task added successfully',
        status: 'success',
        isClosable: true,
      });
      setFormData({ taskName: '', description: '', nextDue: '', bikeName: '' });
      onClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add task',
        status: 'error',
        isClosable: true,
      });
    }
  };

  const handleMarkCompleted = async (taskId) => {
    try {
      toast({
        title: 'Task Completed',
        description: 'Maintenance task marked as completed',
        status: 'success',
        isClosable: true,
      });
      fetchMaintenanceData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to mark task as completed',
        status: 'error',
        isClosable: true,
      });
    }
  };

  const bikes = maintenanceData?.bikes || [];
  const tasks = maintenanceData?.tasks || [];

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  const overdueCount = getTasksByStatus('overdue').length;
  const dueCount = getTasksByStatus('due-soon').length;

  return (
    <Box bg="rgb(38, 38, 38)" color="white" minH="100vh" pb={20}>
      <Breadcrumbs />
      <Container maxW="6xl" pt={10}>
        {/* Header */}
        <VStack align="start" mb={12}>
          <Heading fontSize="4xl" fontFamily="Raleway, sans-serif" mb={4}>
            🔧 Bike Maintenance Tracker
          </Heading>
          <Text color="gray.300" fontSize="lg">
            Keep your bike in perfect condition with personalized maintenance reminders
          </Text>
        </VStack>

        {/* Quick Stats */}
        <SimpleGrid columns={{ base: 1, md: 4 }} spacing={6} mb={12}>
          <Card bg="rgb(28, 28, 28)" border="1px" borderColor="gray.700">
            <CardBody>
              <VStack spacing={2}>
                <Icon as={FiTool} boxSize={8} color="yellow.400" />
                <Text color="gray.300" fontSize="sm">Total Bikes</Text>
                <Text fontSize="2xl" fontWeight="bold">{bikes.length}</Text>
              </VStack>
            </CardBody>
          </Card>
          <Card bg="linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)" cursor="pointer" _hover={{ transform: 'scale(1.05)' }}>
            <CardBody>
              <VStack spacing={2}>
                <Icon as={FiAlertCircle} boxSize={8} color="white" />
                <Text color="white" fontSize="sm" fontWeight="600">Overdue</Text>
                <Text fontSize="2xl" fontWeight="bold" color="white">{overdueCount}</Text>
              </VStack>
            </CardBody>
          </Card>
          <Card bg="linear-gradient(135deg, #FFA500 0%, #FFB84D 100%)" cursor="pointer" _hover={{ transform: 'scale(1.05)' }}>
            <CardBody>
              <VStack spacing={2}>
                <Icon as={FiClock} boxSize={8} color="white" />
                <Text color="white" fontSize="sm" fontWeight="600">Due Soon</Text>
                <Text fontSize="2xl" fontWeight="bold" color="white">{dueCount}</Text>
              </VStack>
            </CardBody>
          </Card>
          <Card bg="rgb(28, 28, 28)" border="1px" borderColor="gray.700">
            <CardBody>
              <VStack spacing={2}>
                <Icon as={FiCheckCircle} boxSize={8} color="green.400" />
                <Text color="gray.300" fontSize="sm">Completed</Text>
                <Text fontSize="2xl" fontWeight="bold">{getTasksByStatus('completed').length}</Text>
              </VStack>
            </CardBody>
          </Card>
        </SimpleGrid>

        {/* Add New Task Button */}
        <Button
          colorScheme="yellow"
          size="lg"
          mb={12}
          leftIcon={<Icon as={FiTool} />}
          onClick={onOpen}
        >
          Add New Maintenance Task
        </Button>

        {/* My Bikes Section */}
        <Heading size="lg" mb={6} fontFamily="Raleway, sans-serif">My Bikes</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} mb={12}>
          {bikes.map((bike) => {
            const bikeTasks = tasks.filter(t => t.bikeId === bike.id);
            const completedTasks = bikeTasks.filter(t => t.status === 'completed').length;
            const completionPercentage = bikeTasks.length > 0 ? (completedTasks / bikeTasks.length) * 100 : 0;

            return (
              <Card key={bike.id} bg="rgb(28, 28, 28)" border="1px" borderColor="gray.700" _hover={{ borderColor: 'yellow.400' }}>
                <CardBody>
                  <VStack align="start" spacing={4} width="100%">
                    <HStack spacing={3} width="100%">
                      <Box
                        width="12"
                        height="12"
                        borderRadius="full"
                        bg={bike.color}
                        opacity={0.2}
                        borderWidth="2"
                        borderColor={bike.color}
                      />
                      <VStack align="start" spacing={0} flex={1}>
                        <Text fontSize="lg" fontWeight="bold">{bike.name}</Text>
                        <Text color="gray.400" fontSize="sm">{bike.type}</Text>
                      </VStack>
                    </HStack>

                    <Box width="100%">
                      <HStack justify="space-between" mb={2}>
                        <Text fontSize="sm" color="gray.300">Maintenance Completion</Text>
                        <Text fontSize="sm" fontWeight="bold" color="yellow.400">{completionPercentage.toFixed(0)}%</Text>
                      </HStack>
                      <Progress value={completionPercentage} colorScheme="yellow" borderRadius="full" />
                    </Box>

                    <HStack spacing={2} width="100%">
                      <Button size="sm" variant="outline" colorScheme="gray" flex={1}>View Details</Button>
                      <Button size="sm" colorScheme="yellow" flex={1}>Schedule Service</Button>
                    </HStack>
                  </VStack>
                </CardBody>
              </Card>
            );
          })}
        </SimpleGrid>

        {/* Maintenance Tasks by Bike */}
        {bikes.map((bike) => {
          const bikeTasks = tasks.filter(t => t.bikeId === bike.id)
            .sort((a, b) => {
              const statusOrder = { overdue: 0, 'due-soon': 1, pending: 2, completed: 3 };
              return statusOrder[a.status] - statusOrder[b.status];
            });

          return (
            <Box key={bike.id} mb={12}>
              <Heading size="md" mb={4} fontFamily="Raleway, sans-serif" color="white">
                {bike.name} - Maintenance Schedule
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                {bikeTasks.map((task) => (
                  <Card
                    key={task.id}
                    bg="rgb(28, 28, 28)"
                    border="2px"
                    borderColor={task.status !== 'completed' ? 'gray.700' : 'green.700'}
                    opacity={task.status === 'completed' ? 0.7 : 1}
                  >
                    <CardBody>
                      <VStack align="start" spacing={3} width="100%">
                        <HStack justify="space-between" width="100%">
                          <HStack spacing={2}>
                            {getStatusIcon(task.status)}
                            <Text fontSize="lg" fontWeight="bold">{task.name}</Text>
                          </HStack>
                          <Badge colorScheme={getStatusColor(task.status)} textTransform="capitalize">
                            {task.status.replace('-', ' ')}
                          </Badge>
                        </HStack>

                        <Text color="gray.300" fontSize="sm">{task.description}</Text>

                        <SimpleGrid columns={2} spacing={2} width="100%">
                          <Box>
                            <Text color="gray.400" fontSize="xs">Frequency</Text>
                            <Text color="white" fontSize="sm">{task.frequency}</Text>
                          </Box>
                          <Box>
                            <Text color="gray.400" fontSize="xs">Priority</Text>
                            <Badge colorScheme={task.priority === 'high' ? 'red' : task.priority === 'medium' ? 'orange' : 'blue'}>
                              {task.priority.toUpperCase()}
                            </Badge>
                          </Box>
                          <Box>
                            <Text color="gray.400" fontSize="xs">Est. Time</Text>
                            <Text color="white" fontSize="sm">{task.estimatedTime}</Text>
                          </Box>
                          <Box>
                            <Text color="gray.400" fontSize="xs">Est. Cost</Text>
                            <Text color="yellow.400" fontSize="sm" fontWeight="bold">{task.estimatedCost}</Text>
                          </Box>
                        </SimpleGrid>

                        <Box width="100%" borderTop="1px" borderColor="gray.700" pt={2}>
                          <HStack justify="space-between" fontSize="xs" color="gray.400">
                            <Text>Last Done: {new Date(task.lastDone).toLocaleDateString()}</Text>
                            <Text>Due: {new Date(task.nextDue).toLocaleDateString()}</Text>
                          </HStack>
                        </Box>

                        {task.status !== 'completed' && (
                          <Button
                            width="100%"
                            colorScheme="yellow"
                            size="sm"
                            onClick={() => handleMarkCompleted(task.id)}
                          >
                            Mark as Completed
                          </Button>
                        )}
                      </VStack>
                    </CardBody>
                  </Card>
                ))}
              </SimpleGrid>
            </Box>
          );
        })}

        {/* Expert Tips */}
        <Card bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)" mt={12} mb={12}>
          <CardBody>
            <VStack spacing={4} align="start">
              <Heading size="md" color="white">💡 Maintenance Tips for Your Bike</Heading>
              <VStack spacing={2} align="start" color="white">
                <Text>• Keep your bike chain clean and well-lubricated for smooth performance</Text>
                <Text>• Check tire pressure regularly (recommended PSI is usually printed on the tire sidewall)</Text>
                <Text>• Inspect brake pads monthly to ensure safe braking</Text>
                <Text>• Clean your bike regularly to prevent rust and corrosion</Text>
                <Text>• Get professional servicing at least once a year</Text>
              </VStack>
            </VStack>
          </CardBody>
        </Card>
      </Container>

      {/* Add Task Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay bg="rgba(0, 0, 0, 0.7)" />
        <ModalContent bg="rgb(28, 28, 28)" border="1px solid" borderColor="gray.700">
          <ModalHeader color="white" fontFamily="Raleway, sans-serif">Add Maintenance Task</ModalHeader>
          <ModalCloseButton color="white" />
          <ModalBody color="white">
            <VStack spacing={4}>
              <FormControl>
                <FormLabel>Bike Name</FormLabel>
                <Select
                  bg="gray.700"
                  borderColor="gray.600"
                  value={formData.bikeName}
                  onChange={(e) => setFormData({ ...formData, bikeName: e.target.value })}
                >
                  <option value="">Select a bike</option>
                  {bikes.map(bike => (
                    <option key={bike.id} value={bike.name}>{bike.name}</option>
                  ))}
                </Select>
              </FormControl>
              <FormControl>
                <FormLabel>Task Name</FormLabel>
                <Input
                  bg="gray.700"
                  borderColor="gray.600"
                  placeholder="e.g., Chain Lubrication"
                  value={formData.taskName}
                  onChange={(e) => setFormData({ ...formData, taskName: e.target.value })}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Description</FormLabel>
                <Textarea
                  bg="gray.700"
                  borderColor="gray.600"
                  placeholder="Describe the maintenance task..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </FormControl>
              <FormControl>
                <FormLabel>Next Due Date</FormLabel>
                <Input
                  type="date"
                  bg="gray.700"
                  borderColor="gray.600"
                  value={formData.nextDue}
                  onChange={(e) => setFormData({ ...formData, nextDue: e.target.value })}
                />
              </FormControl>
            </VStack>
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
              onClick={handleAddTask}
            >
              Add Task
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default BikeMaintenanceTracker;
