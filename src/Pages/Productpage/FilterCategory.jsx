import { Box, Checkbox, Stack, Text } from "@chakra-ui/react";
import React, { useEffect } from "react";

const FilterCategory = ({
  checkedItems,
  setCheckedItems,
  allChecked,
  isIndeterminate,
  setCategoryFilter,
}) => {
  // Categories mapping
  const CATEGORIES = ['Mountain', 'Road', 'Electric', 'City', 'Hybrid'];

  useEffect(() => {
    const filteredCategories = checkedItems
      .map((isChecked, index) => (isChecked ? CATEGORIES[index] : ""))
      .filter(cat => cat !== "");
    
    setCategoryFilter(filteredCategories);
  }, [checkedItems, setCategoryFilter]);

  const handleAllChange = (e) => {
    setCheckedItems(Array(5).fill(e.target.checked));
  };

  const handleCategoryChange = (index, checked) => {
    const newCheckedItems = [...checkedItems];
    newCheckedItems[index] = checked;
    setCheckedItems(newCheckedItems);
  };

  return (
    <Box>
      <Stack my={1} ml={10} spacing={2}>
        <Text fontWeight="bold" fontSize="lg" mb={2}>
          BIKE TYPE
        </Text>
        
        <Checkbox
          isChecked={allChecked}
          isIndeterminate={isIndeterminate}
          onChange={handleAllChange}
          colorScheme="green"
        >
          <Text fontSize={"md"}>All Products</Text>
        </Checkbox>

        {CATEGORIES.map((category, index) => (
          <Checkbox
            key={index}
            isChecked={checkedItems[index]}
            onChange={(e) => handleCategoryChange(index, e.target.checked)}
            colorScheme="yellow"
          >
            {category.toUpperCase()}
          </Checkbox>
        ))}
      </Stack>
    </Box>
  );
};

export default FilterCategory;
