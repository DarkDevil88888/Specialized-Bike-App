import { useEffect, useState } from "react";
import { Box, Button, Flex, Text, Tooltip, Wrap, WrapItem } from "@chakra-ui/react";
import { COLOR_OPTIONS } from "../../Utils/ColorUtils";

export function FilterColor({ setColorFilter }) {
  const [selectedColors, setSelectedColors] = useState([]);

  const toggleColor = (colorName) => {
    if (selectedColors.includes(colorName)) {
      setSelectedColors(selectedColors.filter(c => c !== colorName));
    } else {
      setSelectedColors([...selectedColors, colorName]);
    }
  };

  const handleClearAll = () => {
    setSelectedColors([]);
  };

  useEffect(() => {
    setColorFilter(selectedColors);
  }, [selectedColors, setColorFilter]);

  return (
    <Box my={"20px"} mx="10px">
      <Wrap spacing="8px" maxW="260px">
        {COLOR_OPTIONS.map((option) => (
          <WrapItem key={option.name}>
            <Tooltip label={option.name} placement="top" hasArrow>
              <Box
                as="button"
                onClick={() => toggleColor(option.name)}
                borderRadius="full"
                w="30px"
                h="30px"
                bg={option.css}
                cursor="pointer"
                border={selectedColors.includes(option.name) ? "3px solid white" : "2px solid #555"}
                boxShadow={selectedColors.includes(option.name) ? "0 0 10px rgba(255,255,255,0.6)" : "md"}
                transition="all 0.2s"
                _hover={{ transform: "scale(1.2)", boxShadow: "0 0 12px rgba(255,255,255,0.5)" }}
                aria-label={option.name}
              />
            </Tooltip>
          </WrapItem>
        ))}
      </Wrap>
      {selectedColors.length > 0 && (
        <Box mt={"12px"}>
          <Text fontSize="xs" color="gray.400" mb="2">
            Selected: {selectedColors.join(", ")}
          </Text>
          <Button size="xs" colorScheme="red" variant="outline" onClick={handleClearAll}>
            Clear Colors
          </Button>
        </Box>
      )}
    </Box>
  );
}

export default FilterColor;
