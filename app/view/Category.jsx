// import React, {useState, useEffect} from 'react';
// import {
//   View,
//   Text,
//   Image,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   Dimensions,
//   SafeAreaView,
// } from 'react-native';
// import {ArrowLeft} from 'lucide-react-native';
// import api from '../utils/api';
// import {useRoute} from '@react-navigation/native';

// const BASE_URL = 'https://basavamart.in/';

// const Category = ({navigation}) => {
//   const route = useRoute();
//   const {brand, brandName} = route.params;
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [categories, setCategories] = useState([]);
//   const [subCategories, setSubCategories] = useState([]);
//   const [filteredSubcategories, setFilteredSubcategories] = useState([]);
//   const [selectedSubcategory, setSelectedSubcategory] = useState(null);

//   const handleSelection = subcategory => {
//     setSelectedSubcategory(subcategory);
//   };

//   useEffect(() => {
//     if (selectedCategory && selectedSubcategory) {
//       navigation.navigate('FilteredProducts', {
//         brand: brand,
//         category: selectedCategory._id,
//         subcategory: selectedSubcategory._id,
//         brandName: brandName,
//         categoryName: selectedCategory.name,
//         subcategoryName: selectedSubcategory.name,
//       });
//     } // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [selectedSubcategory, brand, brandName, navigation]);

//   const fetchCategories = async () => {
//     try {
//       const response = await api.get('/product/getcategory');
//       setCategories(response.data);
//       if (response.data.length > 0) {
//         setSelectedCategory(response.data[0]);
//       }
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const fetchSubcategories = async () => {
//     try {
//       const response = await api.get('/product/getsubcategory');
//       setSubCategories(response.data);
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   useEffect(() => {
//     fetchCategories();
//     fetchSubcategories();
//   }, []);

//   useEffect(() => {
//     if (selectedCategory) {
//       const filtered = subCategories.filter(
//         subcategory => subcategory.category._id === selectedCategory._id,
//       );
//       setFilteredSubcategories(filtered);
//     }
//   }, [selectedCategory, subCategories]);

//   const handleCategoryPress = category => {
//     setSelectedCategory(category);
//   };

//   const handleGoBack = () => {
//     navigation.goBack();
//   };

//   const renderCategoryCircle = (item, isSelected, onPress) => (
//     <TouchableOpacity
//       key={item._id}
//       style={[
//         styles.categoryCircle,
//         isSelected && styles.selectedCategoryCircle,
//       ]}
//       onPress={() => onPress(item)}>
//       <Image
//         source={{
//           uri: item.img
//             ? `${BASE_URL}${item.img}`
//             : require('../assets/placeholder.png'),
//         }}
//         style={[styles.circleImage, isSelected && styles.selectedImageBorder]}
//         resizeMode="cover"
//       />
//       <Text style={styles.categoryName} numberOfLines={1}>
//         {item.name}
//       </Text>
//     </TouchableOpacity>
//   );

//   const renderSubcategoryCircle = subcategory => (
//     <TouchableOpacity
//       key={subcategory._id}
//       style={styles.subcategoryCircle}
//       onPress={() => handleSelection(subcategory)}>
//       <Image
//         source={{
//           uri: subcategory.img
//             ? `${BASE_URL}${subcategory.img}`
//             : require('../assets/placeholder.png'),
//         }}
//         style={styles.circleImage}
//         resizeMode="cover"
//       />
//       <Text style={styles.subcategoryName} numberOfLines={2}>
//         {subcategory.name}
//       </Text>
//     </TouchableOpacity>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
//           <ArrowLeft size={24} color="#000" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>
//           {selectedCategory ? selectedCategory.name : 'Categories'}
//         </Text>
//       </View>

//       <View style={styles.mainContent}>
//         {/* Categories Sidebar */}
//         <ScrollView
//           style={styles.categoriesSidebar}
//           contentContainerStyle={styles.categoriesContainer}>
//           {categories.map(category =>
//             renderCategoryCircle(
//               category,
//               selectedCategory && selectedCategory._id === category._id,
//               handleCategoryPress,
//             ),
//           )}
//         </ScrollView>

//         {/* Subcategories Panel */}
//         <View style={styles.subcategoriesPanel}>
//           {selectedCategory ? (
//             <ScrollView contentContainerStyle={styles.subcategoriesContainer}>
//               {filteredSubcategories.map(renderSubcategoryCircle)}
//             </ScrollView>
//           ) : (
//             <View style={styles.noSelectionView}>
//               <Text style={styles.noSelectionText}>
//                 Select a category to view subcategories
//               </Text>
//             </View>
//           )}
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// };

// const {width} = Dimensions.get('window');

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 15,
//     backgroundColor: '#ffffff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e0e0e0',
//   },
//   backButton: {
//     marginRight: 15,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//   },
//   mainContent: {
//     flex: 1,
//     flexDirection: 'row',
//   },
//   categoriesSidebar: {
//     width: width * 0.25,
//     backgroundColor: '#ffffff',
//     borderRightWidth: 1,
//     borderRightColor: '#e0e0e0',
//   },
//   categoriesContainer: {
//     paddingVertical: 20,
//     alignItems: 'center',
//   },
//   subcategoriesPanel: {
//     width: width * 0.75,
//     backgroundColor: '#f9f9f9',
//   },
//   subcategoriesContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     justifyContent: 'space-around',
//     padding: 10,
//   },
//   categoryCircle: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     marginVertical: 10,
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 2,
//     borderColor: 'transparent',
//   },
//   subcategoryCircle: {
//     width: width * 0.2, // Fit 3 subcategories in a row with padding
//     aspectRatio: 1,
//     margin: 5,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   circleImage: {
//     width: '80%',
//     height: '80%',
//     borderRadius: 50,
//     padding: 3,
//   },
//   selectedImageBorder: {
//     borderWidth: 2,
//     borderColor: '#007bff', // Add your desired border color
//   },
//   categoryName: {
//     marginTop: 5,
//     fontSize: 12,
//     textAlign: 'center',
//   },
//   subcategoryName: {
//     marginTop: 5,
//     fontSize: 12,
//     textAlign: 'center',
//   },
//   noSelectionView: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   noSelectionText: {
//     color: '#888',
//     fontSize: 16,
//   },
// });

// export default Category;








// [Imports remain unchanged]
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import {ArrowLeft} from 'lucide-react-native';
import api from '../utils/api';
import {useRoute} from '@react-navigation/native';

const BASE_URL = 'https://basavamart.in/';

const Category = ({navigation}) => {
  const route = useRoute();
  const {brand, brandName} = route.params;
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [filteredSubcategories, setFilteredSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const handleSelection = subcategory => {
    setSelectedSubcategory(subcategory);
  };

  useEffect(() => {
    if (selectedCategory && selectedSubcategory) {
      navigation.navigate('FilteredProducts', {
        brand,
        category: selectedCategory._id,
        subcategory: selectedSubcategory._id,
        brandName,
        categoryName: selectedCategory.name,
        subcategoryName: selectedSubcategory.name,
      });
    }
  }, [selectedSubcategory]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/product/getcategory');
      setCategories(response.data);
      if (response.data.length > 0) {
        setSelectedCategory(response.data[0]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchSubcategories = async () => {
    try {
      const response = await api.get('/product/getsubcategory');
      setSubCategories(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchSubcategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      const filtered = subCategories.filter(
        subcategory => subcategory.category._id === selectedCategory._id,
      );
      setFilteredSubcategories(filtered);
    }
  }, [selectedCategory, subCategories]);

  const handleCategoryPress = category => {
    setSelectedCategory(category);
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  const renderCategoryCircle = (item, isSelected, onPress) => (
    <TouchableOpacity
      key={item._id}
      style={[
        styles.categoryCircle,
        isSelected && styles.selectedCategoryCircle,
      ]}
      onPress={() => onPress(item)}>
      <Image
        source={{
          uri: item.img ? `${BASE_URL}${item.img}` : require('../assets/placeholder.png'),
        }}
        style={styles.circleImage}
        resizeMode="cover"
      />
      <Text style={[styles.categoryName, isSelected && styles.activeText]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSubcategoryCircle = subcategory => (
    <TouchableOpacity
      key={subcategory._id}
      style={styles.subcategoryCard}
      onPress={() => handleSelection(subcategory)}>
      <Image
        source={{
          uri: subcategory.img ? `${BASE_URL}${subcategory.img}` : require('../assets/placeholder.png'),
        }}
        style={styles.subcategoryImage}
        resizeMode="cover"
      />
      <Text style={styles.subcategoryName} numberOfLines={2}>
        {subcategory.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {selectedCategory ? selectedCategory.name : 'Categories'}
        </Text>
      </View>

      {/* Main */}
      <View style={styles.mainContent}>
        <ScrollView
          style={styles.categoriesSidebar}
          contentContainerStyle={styles.categoriesContainer}
          showsVerticalScrollIndicator={false}>
          {categories.map(category =>
            renderCategoryCircle(
              category,
              selectedCategory && selectedCategory._id === category._id,
              handleCategoryPress,
            ),
          )}
        </ScrollView>

        <View style={styles.subcategoriesPanel}>
          {selectedCategory ? (
            <ScrollView
              contentContainerStyle={styles.subcategoriesContainer}
              showsVerticalScrollIndicator={false}>
              {filteredSubcategories.map(renderSubcategoryCircle)}
            </ScrollView>
          ) : (
            <View style={styles.noSelectionView}>
              <Text style={styles.noSelectionText}>
                Select a category to view subcategories
              </Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const {width} = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 2},
  },
  backButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  categoriesSidebar: {
    width: width * 0.25,
    backgroundColor: '#f8f8f8',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  categoriesContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  categoryCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedCategoryCircle: {
    borderColor: '#007bff',
    borderWidth: 2,
  },
  circleImage: {
    width: 45,
    height: 45,
    borderRadius: 22,
  },
  categoryName: {
    marginTop: 6,
    fontSize: 11,
    color: '#555',
    textAlign: 'center',
  },
  activeText: {
    color: '#007bff',
    fontWeight: 'bold',
  },
  subcategoriesPanel: {
    flex: 1,
    backgroundColor: '#fafafa',
    padding: 10,
  },
  subcategoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  subcategoryCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 3},
    elevation: 2,
  },
  subcategoryImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  subcategoryName: {
    marginTop: 8,
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
  },
  noSelectionView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noSelectionText: {
    fontSize: 14,
    color: '#888',
  },
  categoriesSidebar: {
  flex: 1, // 1/4 of the space
  maxWidth: width * 0.20,
  backgroundColor: '#ffffff',
  borderRightWidth: 1,
  borderRightColor: '#e0e0e0',
},
subcategoriesPanel: {
  flex: 3, // 3/4 of the space
  backgroundColor: '#f9f9f9',
},

});

export default Category;
