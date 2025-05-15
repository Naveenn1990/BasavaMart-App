import {useNavigation} from '@react-navigation/native';
import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import api from '../utils/api';

const BASE_URL = 'https://basavamart.in/';

const Brands = () => {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [brands, setBrands] = useState([]);

  const fetchBrands = async () => {
    try {
      const response = await api.get('/product/getbrand');
      setBrands(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchBrands();
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchBrands();
  }, []);

  const renderBrandItem = ({item}) => (
    <TouchableOpacity
      style={styles.brandContainer}
      onPress={() =>
        navigation.navigate('Category', {brand: item._id, brandName: item.name})
      }>
      <View style={styles.brandImgContainer}>
        <Image
          source={{
            uri: item.img
              ? `${BASE_URL}${item.img}`
              : require('../assets/placeholder.png'),
          }}
          style={styles.brandImage}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.brandName}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Shop By Brands</Text>
      <FlatList
        data={brands}
        renderItem={renderBrandItem}
        keyExtractor={item => item._id}
        numColumns={4}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </SafeAreaView>
  );
};

const {width} = Dimensions.get('window');
const imageSize = (width - 6) / 4; // 4 brands in a row with some padding

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContainer: {
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  brandContainer: {
    alignItems: 'center',
    width: imageSize,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 15,
  },
  brandImgContainer: {
    width: imageSize - 20,
    height: imageSize - 20,
    borderRadius: (imageSize - 20) / 2,
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 2,
    marginBottom: 8,
  },
  brandImage: {
    width: imageSize - 20,
    height: imageSize - 20,
    borderRadius: (imageSize - 20) / 2, // Circular image
  },
  brandName: {
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
  },
});

export default Brands;
