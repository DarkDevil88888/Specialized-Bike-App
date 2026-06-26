import bicycle0 from "../Images/bicycle0.png";
import bicycle1 from "../Images/bicycle1.png";
import bicycle2 from "../Images/bicycle2.png";
import bicycle3 from "../Images/bicycle3.png";
import bicycle4 from "../Images/bicycle4.png";
import BikeImage1 from "../Images/BikeImage1.jpg";
import BikeImage2 from "../Images/BikeImage2.png";

// Backend server base URL for product images
const SERVER_URL = process.env.REACT_APP_SERVER_URL || "http://localhost:5000";

// Map image filenames to imported images (legacy local images)
const imageMap = {
    'bicycle0.png': bicycle0,
    'bicycle1.png': bicycle1,
    'bicycle2.png': bicycle2,
    'bicycle3.png': bicycle3,
    'bicycle4.png': bicycle4,
    'BikeImage1.jpg': BikeImage1,
    'BikeImage2.png': BikeImage2,
};

export const getImageUrl = (imageName) => {
    if (!imageName) return bicycle0; // Return default image
    
    // If it's already a full URL (http/https), return it directly
    if (typeof imageName === 'string' && (imageName.startsWith('http://') || imageName.startsWith('https://'))) {
        return imageName;
    }
    
    // If it's a data URL, return it directly
    if (typeof imageName === 'string' && imageName.startsWith('data:')) {
        return imageName;
    }
    
    // If it's a specialized_bike image, load from server static endpoint
    if (typeof imageName === 'string' && imageName.startsWith('specialized_bike_')) {
        return `${SERVER_URL}/images/${imageName}`;
    }
    
    // Try to find in local imports map
    const localImage = imageMap[imageName];
    if (localImage) return localImage;
    
    // Fallback to default
    return bicycle0;
};
