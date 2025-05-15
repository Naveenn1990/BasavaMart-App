import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import ContentLoader, {Rect, Circle} from 'react-content-loader/native';
import api from '../utils/api';
import Icon from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';

const {width: screenWidth} = Dimensions.get('window');

const BASE_URL = 'https://basavamart.in/';

const BrandsSection = () => {
  const navigation = useNavigation();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await api.get('/product/getbrand');
        setBrands(response.data.slice(0, 18));
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, []);

  const renderSkeleton = () => (
    <ContentLoader viewBox="0 0 60 90">
      <Circle cx="30" cy="30" r="30" />
      <Rect x="5" y="70" rx="4" ry="4" width="50" height="15" />
    </ContentLoader>
  );

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Search By Brands</Text>
        <TouchableOpacity onPress={() => navigation?.navigate('Brands')}>
          <Icon name="arrow-forward" size={24} color="#333" />
        </TouchableOpacity>
      </View>
      <View style={styles.brandRow}>
        {loading
          ? Array(6)
              .fill({})
              .map((_, index) => (
                <View key={index} style={styles.brandItem}>
                  {renderSkeleton()}
                </View>
              ))
          : brands.map(brand => (
              <TouchableOpacity key={brand._id} style={styles.brandItem}>
                <View style={styles.brandCircle}>
                  <Image
                    source={{
                      uri: brand.img
                        ? `${BASE_URL}${brand.img}`
                        : require('../assets/placeholder.png'),
                    }}
                    style={styles.brandImage}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.brandName}>{brand.name}</Text>
              </TouchableOpacity>
            ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  brandRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  brandItem: {
    alignItems: 'center',
    marginHorizontal: 3,
    width: screenWidth * 0.15,
  },
  brandCircle: {
    width: 60,
    height: 60,
    borderRadius: 21,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  brandImage: {
    width: 60,
    height: 60,
    borderRadius: 21,
    resizeMode: 'contain',
  },
  brandName: {
    marginTop: 10,
    fontSize: 14,
    color: '#333',
  },
  arrowIconWrapper: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BrandsSection;
