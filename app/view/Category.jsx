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

  console.log(brand, brandName);

  const handleSelection = subcategory => {
    setSelectedSubcategory(subcategory);
  };

  

  useEffect(() => {
    if (selectedCategory && selectedSubcategory) {
      navigation.navigate('FilteredProducts', {
        brand,
        category: selectedCategory?._id,
        subcategory: selectedSubcategory?._id,
        brandName,
        categoryName: selectedCategory?.name,
        subcategoryName: selectedSubcategory?.name,
      });
    }
  }, [selectedSubcategory]);

  //   useEffect(() => {
  //   if (selectedCategory && selectedSubcategory) {
  //     console.log(selectedSubcategory._id)
  //     navigation.navigate('ProductDetails', {
  //       // brand,
  //       // category: selectedCategory?._id,
  //       // subcategory: selectedSubcategory?._id,
  //       // brandName,
  //       // categoryName: selectedCategory?.name,
  //       // subcategoryName: selectedSubcategory?.name,
  //       productId: selectedSubcategory?._id
  //     });
  //   }
  // }, [selectedSubcategory]);

const fetchCategories = async () => {
  try {
    const response = await api.get('/product/getcategory');
    console.log("response categories............................", response);

    const allCategories = response?.data || [];

    // Filter categories by matching brand._id
    const filtered = allCategories.filter(
      (item) => item.brand?._id === brand // <-- use the brandId you want to filter by
    );

    setCategories(filtered);

    if (filtered.length > 0) {
      setSelectedCategory(filtered[0]);
    }
  } catch (error) {
    console.log(error);
  }
};


  const fetchSubcategories = async () => {
    try {
      const response = await api.get('/product/getsubcategory');
      console.log("response subcategories............................", response);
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
        subcategory => subcategory.category?._id === selectedCategory?._id,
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
      key={item?._id}
      style={[
        styles.categoryCircle,
        isSelected && styles.selectedCategoryCircle,
      ]}
      onPress={() => onPress(item)}>
      <Image
        source={{
          uri: item.img
            ? `${BASE_URL}${item.img}`
            : require('../assets/placeholder.png'),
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
      onPress={() => handleSelection(subcategory)}
      >
      <Image
        source={{
          uri: subcategory.img
            ? `${BASE_URL}${subcategory.img}`
            : require('../assets/placeholder.png'),
        }}
        style={styles.subcategoryImage}
        resizeMode="cover"
      />
      <Text style={styles.subcategoryName} numberOfLines={2}>
        {subcategory.name}
      </Text>
    </TouchableOpacity>
  );

  const renderProduct = product =>(
    <TouchableOpacity
      key={product._id}
      style={styles.productCard}
      onPress={() => handleSelection(product)}>
      <Image
        source={{
          uri: product.img
            ? `${BASE_URL}${product.img}`
            : require('../assets/placeholder.png'),
        }}
        style={styles.productImage}
        resizeMode="cover"
      />
      <Text style={styles.productName} numberOfLines={2}>
        {product.name}
      </Text>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#fff" />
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
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#ED8019',
    elevation: 3,
  },
  backButton: {
    marginRight: 12,
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },

  mainContent: {
    flex: 1,
    flexDirection: 'row',
    gap: 15,
  },

  categoriesSidebar: {
    flex: 1,
    maxWidth: width * 0.25,
    backgroundColor: '#ffffff',
    borderRightWidth: 1,
    borderRightColor: '#f0f0f0',
  },
  categoriesContainer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  categoryCircle: {
    width: 80,
    height: 100,
    marginBottom: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
    elevation: 1,
  },
  circleImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  categoryName: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 6,
    color: '#555',
  },
  selectedCategoryCircle: {
    backgroundColor: '#FFF5EC',
    borderColor: '#ED8019',
    borderWidth: 0.5,
    padding: 10,
    height:100,
    borderRadius: 12,
  },
  activeText: {
    color: '#ED8019',
    fontWeight: '600',
  },


  subcategoriesPanel: {
    flex: 3,
    // backgroundColor: '#fafafa',
    padding: 12,
  },
  subcategoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  subcategoryCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: {width: 0, height: 3},
    elevation: 3,
  },
  subcategoryImage: {
    width: 55,
    height: 55,
    borderRadius: 28,
    marginBottom: 6,
  },
  subcategoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    textAlign: 'center',
  },
  noSelectionText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#aaa',
  },
  noSelectionView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  categoriesSidebar: {
    flex: 1, // 1/4 of the space
    maxWidth: width * 0.4,
    backgroundColor: '#ffffff',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    gap:10
  },
  subcategoriesPanel: {
    flex: 3, // 3/4 of the space
    // backgroundColor: '#f9f9f9',
  },
});

export default Category;
