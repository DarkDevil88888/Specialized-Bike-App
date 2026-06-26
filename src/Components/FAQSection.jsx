// components/FAQSection.js
import {
  Box,
  Input,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Text,
} from "@chakra-ui/react";
import { useState } from "react";

const faqs = [
  { q: "How do I track my order?", a: "Use the order status tool above." },
  { q: "Can I return an item?", a: "Yes, within 30 days of purchase." },
  { q: "How do I contact support?", a: "Use the contact form below." },
];

export default function FAQSection() {
  const [search, setSearch] = useState("");

  const filtered = faqs.filter(f =>
    f.q.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box w="100%"  p={6} borderRadius="lg" shadow="md">
      <Text fontSize="xl" mb={4} color="Red.600">FAQs</Text>
      <Input
        placeholder="Search FAQs..."
        mb={4}
        onChange={(e) => setSearch(e.target.value)}
      />
      <Accordion allowToggle>
        {filtered.map((faq, i) => (
          <AccordionItem key={i}>
            <AccordionButton>
              <Box flex="1" textAlign="left">{faq.q}</Box>
              <AccordionIcon />
            </AccordionButton>
            <AccordionPanel>{faq.a}</AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </Box>
  );
}
