import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  Dimensions,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../utils/api';
import {useSelector} from 'react-redux';
import {selectCartLength} from '../redux/slices/cartReducer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useRoute} from '@react-navigation/native';
import axios from 'axios';

const BASE_URL = 'https://basavamart.in/';

const {height} = Dimensions.get('window');

const Shop = ({navigation}) => {
  const [searchText, setSearchText] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [sortOrder, setSortOrder] = useState(null);
  const [brandSearchText, setBrandSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [user, setUser] = useState();
  const [role, setRole] = useState();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const cartLength = useSelector(selectCartLength);

  const [authToken, setAuthToken] = useState(null);

  
// useEffect(() => {
//   const loadAuthData = async () => {
//     const token = await AsyncStorage.getItem('Token');
//     const userId = await AsyncStorage.getItem('User');
//     console.log("userId,,,,,,,,,,,,,,,,,,,,,,,,,",userId)
//     console.log("token console",token)
//     setAuthToken(token);
//      if (token && userId) {
//         const response = await axios.get(
//           `https://basavamart.in/api/auth/getuserbyid/${userId}`,
//         );
//         setUser(response.data);
//         const roleRes = response.data.role?.toLowerCase();
//         setRole(roleRes);
        
//       }

//   };
//   loadAuthData();
// }, []);


console.log("user,,,,,,,,,,,,,,,,,,,,,,,,,,,,," , user)
console.log("auth token........................",authToken)


  // Clear all filters function
  const clearAllFilters = () => {
    setSearchText('');
    setSelectedBrands([]);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSortOrder(null);
  };

  const filteredProducts = products
    ?.filter(product => {
      const searchMatch = product?.productName
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const brandMatch =
        selectedBrands.length === 0 ||
        selectedBrands.includes(product?.brand?.name);
      const categoryMatch =
        !selectedCategory || product?.category?.name === selectedCategory;
      const subcategoryMatch =
        !selectedSubcategory ||
        product?.subcategory?.name === selectedSubcategory;

      return (
        searchMatch &&
        // searchMatch1 &&
        brandMatch &&
        categoryMatch &&
        subcategoryMatch
      );
    })
    .sort((a, b) => {
      if (sortOrder === 'highToLow') {
        return b.variants[0]?.finalPrice - a.variants[0]?.finalPrice;
      }
      if (sortOrder === 'lowToHigh') {
        return a.variants[0]?.finalPrice - b.variants[0]?.finalPrice;
      }
      return 0;
    });

  const token = AsyncStorage.getItem('Token');
  const userId = AsyncStorage.getItem('User');

  console.log('token', token);
  console.log('userId', userId);

  const fetchUser = async () => {
    try {
      const token = await AsyncStorage.getItem('Token');
      const userId = await AsyncStorage.getItem('User');
      console.log('user id.............', userId);
      if (token && userId) {
        const response = await axios.get(
          `https://basavamart.in/api/auth/getuserbyid/${userId}`,
        );
        setUser(response.data);
        setRole(response.data.role?.toLowerCase());
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      setIsLoggedIn(false);
    }
  };

  console.log('user..........................', user);
  console.log("token..........................",token)
  console.log('roleeeeeeeeeeeeee..........................',role)

  const fetchProducts = async () => {
    const token = await AsyncStorage.getItem('Token');
    try {
      const response = await api.get('/product/getProduct');
      console.log(response,"product response..................................")
      setProducts(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await api.get('/product/getbrand');
      setBrands(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  const fetchCategories = async () => {
    try {
      const response = await api.get('/product/getcategory');
      setCategories(response.data);
    } catch (error) {
      console.log(error);
    }
  };
  const fetchSubCategories = async () => {
    try {
      const response = await api.get('/product/getsubcategory');
      setSubcategories(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchBrands();
    fetchCategories();
    fetchSubCategories();
   
  }, []);

  useEffect(() => {
    fetchUser();
  }, [authToken]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  }, []);

  const handleGoBack = () => {
    navigation.goBack();
  };

  const renderFilterChips = () => {
    const chips = [];

    // Clear All Filters Chip
    if (selectedBrands.length > 0 || selectedCategory || searchText) {
      chips.push(
        <TouchableOpacity
          key="clear-filters"
          style={styles.clearFilterChip}
          onPress={clearAllFilters}>
          <Text style={styles.chipText}>Clear All ✕</Text>
        </TouchableOpacity>,
      );
    }

    selectedBrands.forEach(brand => {
      chips.push(
        <TouchableOpacity
          key={`brand-${brand}`}
          style={styles.chipContainer}
          onPress={() =>
            setSelectedBrands(selectedBrands.filter(b => b !== brand))
          }>
          <Text style={styles.chipText}>{brand} ✕</Text>
        </TouchableOpacity>,
      );
    });

    if (selectedCategory) {
      chips.push(
        <TouchableOpacity
          key="category"
          style={styles.chipContainer}
          onPress={() => setSelectedCategory(null)}>
          <Text style={styles.chipText}>{selectedCategory} ✕</Text>
        </TouchableOpacity>,
      );
    }

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScrollView}>
        {chips}
      </ScrollView>
    );
  };

  console.log("role.111111111111111111111111111111111111",role)

  // Render product cards in a 2-column grid
  const renderProductGrid = () => (
    <View style={styles.productGridContainer}>
      {filteredProducts
        .filter(item => {
          const itemAccess = item.access?.toLowerCase();
          const userRole = (authToken ?  role : 'user');
          // const userRole = 'member';

          if (userRole === 'user') {
            return itemAccess === 'user';
          } else if (userRole === 'member') {
            return itemAccess === 'user' || itemAccess === 'member';
          } else if (userRole === 'specialmember') {
            return itemAccess === 'specialmember';
          }
          return false;
        })
        .map(product => (
          <TouchableOpacity
            key={product._id}
            style={styles.productCardContainer}
            onPress={() => {
              if (product?.available === 'Yes') {
                navigation.navigate('ProductDetails', {productId: product._id});
              } else {
                navigation.navigate('Enquiry');
              }
            }}>
            <Image
              source={{
                uri: product.images
                  ? `${BASE_URL}${product.images[0]}`
                  : require('../assets/placeholder.png'),
              }}
              style={styles.productImage}
            />
            <View style={styles.productDetails}>
              <Text style={styles.productName} numberOfLines={2}>
                {product?.productName}
              </Text>
              <Text style={styles.productPrice}>
                ₹{product?.variants[0]?.finalPrice.toFixed(2)}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
    </View>
  );

  // const subcategoriesDict = subcategories.reduce((acc, subcategory) => {
  //   const {category, name} = subcategory;
  //   if (!acc[category]) {
  //     acc[category] = [];
  //   }
  //   acc[category].push(name);
  //   return acc;
  // }, {});

  const renderFilterModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={filterModalVisible}
      onRequestClose={() => setFilterModalVisible(false)}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Filters</Text>
          <ScrollView
            style={styles.filterScrollView}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {/* Brand Search */}
            <TextInput
              style={styles.brandSearchInput}
              placeholder="Search Brands"
              value={brandSearchText}
              onChangeText={setBrandSearchText}
            />

            {/* Brand Selection */}
            <Text style={styles.sectionTitle}>Brands</Text>
            {brands
              .filter(brand =>
                brand.name
                  .toLowerCase()
                  .includes(brandSearchText.toLowerCase()),
              )
              .map(brand => (
                <TouchableOpacity
                  key={brand._id}
                  style={styles.filterOption}
                  onPress={() => {
                    setSelectedBrands(prev =>
                      prev.includes(brand.name)
                        ? prev.filter(b => b !== brand.name)
                        : [...prev, brand.name],
                    );
                  }}>
                  <Text style={styles.filterOptionText}>{brand.name}</Text>
                  {selectedBrands.includes(brand.name) && <Text>✓</Text>}
                </TouchableOpacity>
              ))}

            {/* Category Selection */}
            <Text style={styles.sectionTitle}>Categories</Text>
            {categories.map(category => (
              <TouchableOpacity
                key={category._id}
                style={styles.filterOption}
                onPress={() => {
                  setSelectedCategory(category.name);
                  setSelectedSubcategory(null);
                }}>
                <Text style={styles.filterOptionText}>{category.name}</Text>
                {selectedCategory === category.name && <Text>✓</Text>}
              </TouchableOpacity>
            ))}

            {/* Subcategory Selection */}
            {selectedCategory && (
              <>
                <Text style={styles.sectionTitle}>Subcategories</Text>
                {subcategories
                  .filter(
                    subCategory =>
                      subCategory.category.name === selectedCategory,
                  )
                  .map(subcategory => {
                    return (
                      <TouchableOpacity
                        key={subcategory._id}
                        style={styles.filterOption}
                        onPress={() =>
                          setSelectedSubcategory(subcategory.name)
                        }>
                        <Text>{subcategory.name}</Text>
                        {selectedSubcategory === subcategory.name && (
                          <Text>✓</Text>
                        )}
                      </TouchableOpacity>
                    );
                  })}
              </>
            )}
            {/* {selectedCategory && subcategoriesDict[selectedCategory] && (
              <>
                <Text style={styles.sectionTitle}>Subcategories</Text>
                {subcategoriesDict[selectedCategory].map(subcategory => (
                  <TouchableOpacity
                    key={subcategory._id}
                    style={styles.filterOption}
                    onPress={() => setSelectedSubcategory(subcategory)}>
                    <Text>{subcategory.name}</Text>
                    {selectedSubcategory === subcategory.name && <Text>✓</Text>}
                  </TouchableOpacity>
                ))}
              </>
            )} */}
          </ScrollView>

          <View style={styles.modalButtonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setFilterModalVisible(false)}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={() => setFilterModalVisible(false)}>
              <Text style={styles.applyButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderSortModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={sortModalVisible}
      onRequestClose={() => setSortModalVisible(false)}>
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Sort By Price</Text>
          <TouchableOpacity
            style={styles.sortOption}
            onPress={() => {
              setSortOrder('highToLow');
              setSortModalVisible(false);
            }}>
            <Text>Price: High to Low</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sortOption}
            onPress={() => {
              setSortOrder('lowToHigh');
              setSortModalVisible(false);
            }}>
            <Text>Price: Low to High</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shop</Text>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Cart')}
          style={styles.iconContainer}>
          <Icon name="cart" size={27} color="white" />
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{cartLength}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#888"
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText('')}>
            <Icon
              name="close-circle"
              size={20}
              color="#888"
              style={styles.clearSearchIcon}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Icons and Filter Chips */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setFilterModalVisible(true)}>
          <Icon name="filter" size={18} color="black" />
          <Text style={styles.actionButtonText}>Filters</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setSortModalVisible(true)}>
          <Icon name="swap-vertical" size={18} color="black" />
          <Text style={styles.actionButtonText}>Sort</Text>
        </TouchableOpacity>
      </View>

      {/* Selected Filters */}
      {(selectedBrands.length > 0 || selectedCategory || searchText) &&
        renderFilterChips()}

      {/* Products Grid */}
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {renderProductGrid()}
      </ScrollView>

      {renderFilterModal()}
      {renderSortModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  backButton: {
  marginRight: 12,
  padding: 6,
  borderRadius: 8,
  backgroundColor: 'rgba(255,255,255,0.1)',
},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 6,
    // backgroundColor: '#f8f8f8',
    backgroundColor: '#ED8019',

    alignItems: 'center',
    paddingHorizontal: 21,
  },
  headerTitle: {
    fontSize: 27,
    fontWeight: 'bold',
    backgroundColor: '#ED8019',
    color: 'white',
    letterSpacing: 1,
  },
  iconContainer: {
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: 'red',
    borderRadius: 12,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: 'white',
    fontSize: 9,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    margin: 6,
    paddingHorizontal: 15,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  clearSearchIcon: {
    marginLeft: 10,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
  actionButton: {
    alignItems: 'center',
  },
  actionButtonText: {
    marginTop: 5,
    fontSize: 12,
    width: 35,
  },
  chipScrollView: {
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  chipContainer: {
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 5,
    height: 30,
    justifyContent: 'center',
    marginBottom: 20,
  },
  clearFilterChip: {
    backgroundColor: '#ff6b6b',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 10,
    height: 30,
    justifyContent: 'center',
    marginBottom: 15,
  },
  chipText: {
    fontSize: 12,
  },
  productGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  productCardContainer: {
    width: '48%',
    margin: '1%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  productImage: {
    width: '100%',
    height: 120,
    resizeMode: 'contain',
  },
  productDetails: {
    padding: 10,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  productPrice: {
    color: '#ED8019',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8, // 80% of screen height
    paddingBottom: 20,
  },
  filterScrollView: {
    maxHeight: height * 0.45, // 60% of screen height for scrollable content
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    padding: 20,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  brandSearchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 10,
    margin: 15,
  },
  filterOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  filterOptionText: {
    fontSize: 14,
    width: '100%',
  },
  sectionTitle: {
    fontWeight: 'bold',
    padding: 15,
    backgroundColor: '#F17D01',
    color: 'white',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },
  cancelButton: {
    flex: 1,
    marginRight: 10,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: 'black',
    fontWeight: 'bold',
  },
  applyButton: {
    flex: 1,
    padding: 15,
    backgroundColor: '#ED8019',
    borderRadius: 10,
    alignItems: 'center',
  },
  applyButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  sortOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
});

export default Shop;
