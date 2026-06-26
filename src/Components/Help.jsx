// components/HelpCategories.js
import { Box, SimpleGrid, Text } from "@chakra-ui/react";

const categories = [
  { title: "Shipping", desc: "Delivery, tracking, delays" },
  { title: "Payments", desc: "Billing & refunds" },
  { title: "Account", desc: "Login & security" },
  { title: "Returns", desc: "Return policies" },
];

export default function Help() {
  return (
    <Box w="100%"
     bg={"#262626"}
    >
      <Text fontSize="xl" mb={15} color="blue.600">Help Topics</Text>
      <SimpleGrid columns={[1, 2, 4]} spacing={4}>
        {categories.map((c, i) => (
          <Box key={i}bg ={ "#3e3e3e"}  p={15} borderRadius="15px" shadow="md">
            <Text fontWeight="bold">{c.title}</Text>
            <Text fontSize="sm">{c.desc}</Text>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  );
}
