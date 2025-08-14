import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  PermissionsAndroid,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import api from '../utils/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useDispatch} from 'react-redux';
import {addToCart} from '../redux/slices/cartReducer';
import Toast from 'react-native-toast-message';
import RNFetchBlob from 'react-native-blob-util';
import RenderHtml from 'react-native-render-html';

const BASE_URL = 'https://basavamart.in/';

const {width} = Dimensions.get('window');

const ProductDetails = ({navigation, route}) => {
  const dispatch = useDispatch();
  const {productId} = route.params;
  const [selectedVariants, setSelectedVariants] = useState([]);
  const [activeTab, setActiveTab] = useState('description');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [product, setProduct] = useState([]);

  const handleVariantToggle = variant => {
    const existingVariantIndex = selectedVariants.findIndex(
      v => v.variant._id === variant._id,
    );

    if (existingVariantIndex > -1) {
      // Remove variant if already selected
      const updatedVariants = [...selectedVariants];
      updatedVariants.splice(existingVariantIndex, 1);
      setSelectedVariants(updatedVariants);
    } else {
      // Add new variant with initial quantity
      setSelectedVariants([...selectedVariants, {variant, quantity: 1}]);
    }
  };

  const handleQuantityChange = (variantId, change) => {
    const updatedVariants = selectedVariants.map(item => {
      if (item.variant._id === variantId) {
        const newQuantity = item.quantity + change;
        // Ensure quantity is between 1 and available stock
        return {
          ...item,
          quantity: Math.max(1, Math.min(newQuantity, item.variant.stock)),
        };
      }
      return item;
    });

    setSelectedVariants(updatedVariants);
  };

  const calculateTotalPrice = () => {
    return selectedVariants.reduce((total, item) => {
      return total + item.variant.finalPrice * item.quantity;
    }, 0);
  };

  const handleAddToCart = async () => {
    const cartItems = selectedVariants.map(item => ({
      productId: product._id,
      productName: product.productName,
      productImg: product.images[0],
      variant: {
        hsn: item.variant.hsn,
        name: item.variant.name,
        price: item.variant.finalPrice,
        qty: item.quantity,
        tax: item.variant.tax,
      },
      totalPrice: item.variant.finalPrice * item.quantity, // Calculate using `item.variant`
    }));
    const token = await AsyncStorage.getItem('Token');
    if (token) {
      const resultAction = await dispatch(addToCart({token, cartItems}));

      if (addToCart.fulfilled.match(resultAction)) {
        Toast.show({
          message: 'Product added to cart successfully',
          type: 'success',
          text1: 'Product added to cart successfully',
        });
      } else {
        Toast.show({
          message: 'Failed to add product to cart',
          type: 'error',
          text1: 'Failed to add product to cart',
        });
      }
    } else {
      Toast.show({
        message: 'Please login to add items to cart',
        type: 'error',
        text1: 'Please login to add items to cart',
        duration: 6000,
      });
      navigation.navigate('Account');
    }
  };

  const handleDownloadCatalog = async () => {
    try {
      const url = `https://basavamart.in//api/product/download/${productId}`;

      // Define the path in the app's private directory
      const filePath = `${RNFetchBlob.fs.dirs.DownloadDir}/catalog-${productId}.pdf`;

      // Download the file
      const res = await RNFetchBlob.config({
        fileCache: true,
        path: filePath, // Path where the file will be saved
        addAndroidDownloads: {
          useDownloadManager: true, // Use Android's download manager
          notification: true, // Show a notification
          title: `Catalog-${productId}.pdf`,
          description: 'Downloading file...',
          mime: 'application/pdf',
          mediaScannable: true,
        },
      }).fetch('GET', url);

      console.log('File downloaded to:', res.path());
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Catalog downloaded successfully.',
      });
    } catch (error) {
      console.log('Download error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to download catalog.',
      });
    }
  };

  // const openAppSettings = async () => {
  //   try {
  //     const canOpenSettings = await Linking.openSettings();
  //     if (!canOpenSettings) {
  //       console.warn('Unable to open app settings');
  //     }
  //   } catch (err) {
  //     console.error('Failed to open app settings:', err);
  //   }
  // };

  // const requestStoragePermission = async () => {
  //   try {
  //     if (Platform.OS === 'android') {
  //       if (Platform.Version >= 30) {
  //         console.log('Requesting READ_EXTERNAL_STORAGE permission');
  //         const permission = await PermissionsAndroid.request(
  //           PermissionsAndroid.PERMISSIONS.MANAGE_EXTERNAL_STORAGE,
  //           {
  //             title: 'Manage Storage Permission Required',
  //             message:
  //               'This app needs manage storage permission to download and manage files.',
  //             buttonPositive: 'OK',
  //             buttonNegative: 'Cancel',
  //           },
  //         );

  //         console.log('Permission response:', permission);
  //         if (permission === PermissionsAndroid.RESULTS.GRANTED) {
  //           console.log('Storage permission granted for API 30+');
  //           return true;
  //         } else if (
  //           permission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
  //         ) {
  //           console.warn('Storage permission set to never ask again');
  //           Alert.alert(
  //             'Permission Required',
  //             'Storage permission is required for this feature. Please enable it in app settings.',
  //             [
  //               {text: 'Cancel', style: 'cancel'},
  //               {text: 'Open Settings', onPress: openAppSettings},
  //             ],
  //           );
  //           return false;
  //         } else {
  //           console.log('Storage permission denied');
  //           return false;
  //         }
  //       } else {
  //         console.log('Requesting WRITE_EXTERNAL_STORAGE permission');
  //         const permission = await PermissionsAndroid.request(
  //           PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //           {
  //             title: 'Storage Permission Required',
  //             message:
  //               'This app needs access to your storage to download files.',
  //             buttonPositive: 'OK',
  //             buttonNegative: 'Cancel',
  //           },
  //         );

  //         if (permission === PermissionsAndroid.RESULTS.GRANTED) {
  //           console.log('Storage permission granted for API <30');
  //           return true;
  //         } else if (
  //           permission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
  //         ) {
  //           console.warn('Storage permission set to never ask again');
  //           Alert.alert(
  //             'Permission Required',
  //             'Storage permission is required for this feature. Please enable it in app settings.',
  //             [
  //               {text: 'Cancel', style: 'cancel'},
  //               {text: 'Open Settings', onPress: openAppSettings},
  //             ],
  //           );
  //           return false;
  //         } else {
  //           console.log('Storage permission denied');
  //           return false;
  //         }
  //       }
  //     }
  //     return true; // iOS does not require storage permission
  //   } catch (err) {
  //     console.warn('Permission error:', err);
  //     return false;
  //   }
  // };

  // const handlePress = async () => {
  //   const hasPermission = await requestStoragePermission();
  //   if (hasPermission) {
  //     handleDownloadCatalog();
  //   } else {
  //     console.log('Permission denied');
  //   }
  // };

  const fetchProduct = useCallback(async () => {
    try {
      const response = await api.get(`/product/getproduct/${productId}`);
      setProduct(response.data);
    } catch (error) {
      console.log(error);
    }
  }, [productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return (
    <LinearGradient colors={['#f0f4f8', '#ffffff']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{product.productName}</Text>
      </View>

      {/* Image Gallery */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {!product?.images || product?.images?.length === 0 ? (
          <View style={styles.imageContainer}>
            <Image
              source={require('../assets/placeholder.png')}
              style={styles.mainImage}
            />
            <Text>No images available</Text>
          </View>
        ) : (
          <View style={styles.imageContainer}>
            <Image
              source={{
                uri:
                  typeof product?.images?.[selectedImageIndex] === 'string'
                    ? `${BASE_URL}${product?.images[selectedImageIndex]}`
                    : require('../assets/placeholder.png'),
              }}
              style={styles.mainImage}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailContainer}>
              {product?.images?.map((image, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedImageIndex(index)}>
                  <Image
                    source={{
                      uri:
                        typeof image === 'string'
                          ? `${BASE_URL}${image}`
                          : require('../assets/placeholder.png'),
                    }}
                    style={[
                      styles.thumbnailImage,
                      selectedImageIndex === index && styles.selectedThumbnail,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
        <View style={styles.sectionContainer}>
          <Text style={styles.headerTitle}>{product.productName}</Text>
        </View>

        {/* Variant Selection */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Select Variants</Text>
          {product?.variants?.map(variant => (
            <View key={variant?._id} style={styles.variantContainer}>
              <TouchableOpacity
                style={[
                  styles.variantCard,
                  selectedVariants.some(v => v.variant?._id === variant?._id) &&
                    styles.selectedVariantCard,
                ]}
                onPress={() => handleVariantToggle(variant)}>
                <View style={styles.variantHeader}>
                  <Text style={styles.variantName}>{variant?.name}</Text>
                  <Text style={styles.variantPrice}>
                    ₹{variant?.finalPrice.toFixed(2)}
                  </Text>
                </View>

                {/* Quantity Control for Selected Variants */}
                {selectedVariants.some(
                  v => v.variant?._id === variant?._id,
                ) && (
                  <View style={styles.quantityControl}>
                    <TouchableOpacity
                      onPress={() => handleQuantityChange(variant?._id, -1)}
                      style={styles.quantityButton}>
                      <Icon name="remove" size={20} color="#2c3e50" />
                    </TouchableOpacity>
                    <Text style={styles.quantityText}>
                      {selectedVariants.find(
                        v => v.variant?._id === variant?._id,
                      )?.quantity || 0}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleQuantityChange(variant?._id, 1)}
                      style={styles.quantityButton}>
                      <Icon name="add" size={20} color="#2c3e50" />
                    </TouchableOpacity>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Total Price */}
        {selectedVariants.length > 0 && (
          <View style={styles.totalPriceContainer}>
            <Text style={styles.totalPriceText}>
              Total: ₹{calculateTotalPrice().toFixed(2)}
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtonContainer}>
          <TouchableOpacity
            style={styles.addToCartButton}
            onPress={handleAddToCart}
            disabled={selectedVariants.length === 0}>
            <LinearGradient
              colors={['#EC5112', '#ED8019']}
              style={styles.buttonGradient}>
              <Icon name="cart" size={25} color="#2c3e50" />
              <Text style={styles.buttonText}>Add to Cart</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.downloadCatalogButton}
            onPress={handleDownloadCatalog}>
            <LinearGradient
              colors={['#3498db', '#2980b9']}
              style={styles.buttonGradient}>
              <Icon name="download" size={25} color="#2c3e50" />
              <Text style={styles.buttonText}>Download Catalog</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'description' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('description')}>
            <Text style={styles.tabText}>Description</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'specification' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('specification')}>
            <Text style={styles.tabText}>Specification</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContentContainer}>
          {activeTab === 'description' ? (
            <View style={styles.specContainer}>
              {/* <Text style={styles.descriptionText}>
                {product?.productDescription}
              </Text> */}
              <RenderHtml
                contentWidth={width}
                source={{html: product?.productDescription}}
              />
            </View>
          ) : (
            <View style={styles.specContainer}>
              <View style={styles.specItem}>
                <Icon name="cube" size={20} color="#3498db" />
                <Text style={styles.specLabel}>
                  Brand: {product?.brand?.name ?? 'N/A'}
                </Text>
              </View>
              <View style={styles.specItem}>
                <Icon name="list" size={20} color="#3498db" />
                <Text style={styles.specLabel}>
                  Category: {product?.category?.name ?? 'N/A'}
                </Text>
              </View>
              <View style={styles.specItem}>
                <Icon name="folder" size={20} color="#3498db" />
                <Text style={styles.specLabel}>
                  Subcategory: {product?.subcategory?.name ?? 'N/A'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.videoLinkContainer}
                onPress={() => {
                  /* Implement video opening logic */
                }}>
                <Icon name="videocam" size={20} color="#e74c3c" />
                <Text style={styles.videoLink}>View Product Video</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    // backgroundColor: 'rgba(255,255,255,0.9)',
    backgroundColor: '#ED8019',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
    color: '#fff',
  },
  imageContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  mainImage: {
    width: width * 0.9,
    height: 300,
    borderRadius: 15,
    resizeMode: 'contain',
  },
  thumbnailContainer: {
    marginTop: 10,
    flexDirection: 'row',
  },
  thumbnailImage: {
    width: 60,
    height: 60,
    marginHorizontal: 5,
    borderRadius: 10,
    opacity: 0.6,
    resizeMode: 'contain',
  },
  selectedThumbnail: {
    opacity: 1,
    borderWidth: 2,
    borderColor: '#ED8019',
  },
  sectionContainer: {
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#2c3e50',
  },
  variantContainer: {
    marginBottom: 10,
  },
  variantCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedVariantCard: {
    borderWidth: 2,
    borderColor: '#ED8019',
  },
  variantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  variantName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
  },
  variantPrice: {
    fontSize: 16,
    fontWeight: '600',
    // color: '#27ae60',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  quantityButton: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
  },
  quantityText: {
    marginHorizontal: 20,
    fontSize: 16,
    fontWeight: '500',
  },
  totalPriceContainer: {
    alignItems: 'center',
    padding: 15,
  },
  totalPriceText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2c3e50',
  },
  actionButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
  },
  addToCartButton: {
    flex: 1,
    marginRight: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  downloadCatalogButton: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 6,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    backgroundColor: '#ffffff',
  },
  tab: {
    padding: 10,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#ED8019',
  },
  tabText: {
    fontSize: 16,
    color: '#2c3e50',
    width:100
  },
  tabContentContainer: {
    padding: 15,
    backgroundColor: '#ffffff',
  },
  descriptionText: {
    color: '#7f8c8d',
    lineHeight: 22,
  },
  specContainer: {
    backgroundColor: '#f7f9fc',
    borderRadius: 10,
    padding: 15,
  },
  specItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    width:'100%'
  },
  specLabel: {
    marginLeft: 10,
    color: '#2c3e50',
    width:'100%'

  },
  videoLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  videoLink: {
    color: '#e74c3c',
    marginLeft: 5,
    fontWeight: '600',
  },
});

export default ProductDetails;
