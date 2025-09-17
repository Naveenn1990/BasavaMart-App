import React from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';

const BASE_URL = 'https://basavamart.in/';

const OrderSummaryTab = ({
  addresses,
  selectedAddress,
  billingAddress,
  setBillingAddress,
  products,
  setActiveTab,
}) => {
  return (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Order Summary</Text>

      <View style={styles.addressSummary}>
      <View>
          <Text style={styles.addressSummaryTitle}>Delivery Address</Text>
          {selectedAddress ? (
            <View style={styles.selectedAddressSummary}>
              <Text>
                {addresses.find(a => a._id === selectedAddress._id).firstName}
              </Text>
              <Text>
                {`${
                  addresses.find(a => a._id === selectedAddress._id).addressLine1
                },${
                  addresses.find(a => a._id === selectedAddress._id).addressLine2
                }`}
              </Text>
              <Text>
                {`${addresses.find(a => a._id === selectedAddress._id).city},${
                  addresses.find(a => a._id === selectedAddress._id).state
                }`}
              </Text>
              <Text>
                {`${addresses.find(a => a._id === selectedAddress._id).zipCode}`}
              </Text>
              <TouchableOpacity onPress={() => setActiveTab(0)}>
                <Text style={styles.changeButton}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text>No address selected</Text>
          )}
      </View>

       <View>
            <Text style={styles.addressSummaryTitle}>Billing Address</Text>
          {selectedAddress ? (
            <View style={styles.selectedAddressSummary}>
              <Text>
                {addresses.find(a => a._id === selectedAddress._id).firstName}
              </Text>
              <Text>
                {`${
                  addresses.find(a => a._id === selectedAddress._id).addressLine1
                },${
                  addresses.find(a => a._id === selectedAddress._id).addressLine2
                }`}
              </Text>
              <Text>
                {`${addresses.find(a => a._id === selectedAddress._id).city},${
                  addresses.find(a => a._id === selectedAddress._id).state
                }`}
              </Text>
              <Text>
                {`${addresses.find(a => a._id === selectedAddress._id).zipCode}`}
              </Text>
              <TouchableOpacity onPress={() => setActiveTab(0)}>
                <Text style={styles.changeButton}>Change</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text>No address selected</Text>
          )}
       </View>
      </View>

      {/* Modified Product Section */}
      {products?.map(product => (
        <View key={product?._id} style={styles.productCard}>
          <Image
            source={{uri: `${BASE_URL}${product.productImg}`}}
            style={styles.productImage}
          />
          <View style={styles.productDetails}>
            <Text style={styles.productName}>{product?.productName}</Text>
            <View style={styles.variantDetails}>
              <Text style={styles.variantText}>{product?.variant?.name}</Text>
              {/* <Text style={styles.variantText}>{product?.variant?.hsn}</Text> */}
            </View>
            <View style={styles.priceQtyContainer}>
              <Text style={styles.quantity}>Qty: {product?.variant?.qty}</Text>
              <Text style={styles.totalPrice}>
                ₹{product?.totalPrice.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  tabContent: {
    padding: 15,
  },
  tabTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 3,
  },
  addressSummary: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  addressSummaryTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
    fontSize: 18,
    marginTop: 10,
  },
  changeButton: {
    color: '#ED8019',
    fontWeight: 'bold',
    marginTop: 6,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 15,
  },
  productDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  variantDetails: {
    marginBottom: 5,
  },
  variantText: {
    color: '#666',
    fontSize: 14,
  },
  priceQtyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantity: {
    fontSize: 14,
    color: '#666',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});

export default OrderSummaryTab;
