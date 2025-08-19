/* import React, {useEffect, useState, useCallback} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../utils/api';
import RNFetchBlob from 'react-native-blob-util';
import {jsPDF} from 'jspdf';
import 'jspdf-autotable';
import axios from 'axios';
import Toast from 'react-native-toast-message';

const BASE_URL = 'https://basavamart.in/';

const OrderDetails = ({navigation, route}) => {
  const orderId = route.params.orderId;
  const [refreshing, setRefreshing] = useState(false);
  const [orderData, setOrderData] = useState([]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  // const handleInvoiceDownload = async orderId => {
  //   try {
  //     console.log(orderId);
  //     const response = await axios.get(
  //       `https://basavamart.in//api/order/downloadInvoice/${orderId}`,
  //       {
  //         responseType: 'arraybuffer', // Use arraybuffer for binary data
  //       },
  //     );
  //     const base64Data = Buffer.from(response.data, 'binary').toString(
  //       'base64',
  //     );
  //     const pdfPath = `${RNFetchBlob.fs.dirs.DocumentDir}/Invoice_${orderId}.pdf`;
  //     await RNFetchBlob.fs.writeFile(pdfPath, base64Data, 'base64');
  //     Toast.show({
  //       type: 'success',
  //       text1: 'Success',
  //       text2: 'Invoice downloaded',
  //     });
  //   } catch (error) {
  //     console.error('Error downloading invoice:', error);
  //     Toast.show({
  //       type: 'error',
  //       text1: 'Error',
  //       text2: 'Failed to download the invoice. Please try again.',
  //     });
  //   }
  // };

  const downloadInvoice = async order => {
    // const logo = require('../img/logo1.png');
    const date = new Date().toLocaleDateString();
    const doc = new jsPDF();

    // Draw the border
    doc.rect(5, 5, 200, 287);
    doc.setLineWidth(0.5);

    // Add the logo
    // const logoData = await RNFetchBlob.fs.readFile(logo, 'base64');
    // doc.addImage(`data:image/png;base64,${logoData}`, 'PNG', 15, 10, 30, 30);

    doc.setFontSize(16);
    doc.text('Invoice', 155, 20);
    doc.setFontSize(10);
    doc.text(`Date: ${date}`, 155, 25);
    doc.text(`OL: ${order._id.slice(-5)}`, 155, 30);

    // Horizontal line after the header
    doc.line(10, 45, 200, 45);

    // Consignee (buyer) section
    doc.text('Consignee (Buyer)', 15, 55);
    doc.setFont('helvetica', 'bold');
    doc.text(`${order?.userid?.firstname} ${order.userid?.lastname}`, 15, 60);
    doc.text(`${order?.userid?.phone}`, 15, 65);
    doc.text(`${order?.userid?.email}`, 15, 70);
    doc.text('GST No: ', 15, 75);
    doc.text(`${order?.userid?.gst || 'N/A'}`, 15, 80);

    // Consignee (ship to) section
    doc.setFont('helvetica', 'normal');
    doc.text('Consignee (Ship to)', 75, 55);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `${order?.address?.firstName} ${order?.address?.lastName}`,
      75,
      60,
    );
    doc.text(`${order?.address?.addressLine1}`, 75, 65);
    doc.text(`${order?.address?.addressLine2 || ''}`, 75, 70);
    doc.text(`${order?.address?.city}, ${order?.address?.state}`, 75, 75);
    doc.text(`${order?.address?.zipCode}, ${order?.address?.country}`, 75, 80);

    // Payment details section
    doc.setFont('helvetica', 'normal');
    doc.text('Payment Details', 135, 55);
    doc.setFont('helvetica', 'bold');
    const orderDate = new Date(order?.orderDate).toISOString().split('T')[0];
    doc.text(`Payment Terms: ${order?.paymentTerm}`, 135, 60);
    doc.text(`Paid Through: ${order?.type || 'N/A'}`, 135, 65);
    doc.text(`Total: Rs.${order?.price.toFixed(2)}`, 135, 70);
    doc.text(`Order Date: ${orderDate}`, 135, 75);

    // Vertical lines to separate the three sections
    doc.setLineWidth(0.5);
    doc.line(70, 50, 70, 82); // Between Consignee (buyer) and (ship to)
    doc.line(130, 50, 130, 82); // Between (ship to) and Payment Details

    // Horizontal line below sections
    doc.line(10, 83, 200, 83);

    // Table for order items
    const tableColumnHeaders = [
      'Sr.No',
      'Products',
      'Variants',
      'HSN',
      'Quantity',
      'Tax (%)',
      'Amount (INR)',
    ];
    const tableData = order?.items?.map((product, index) => [
      index + 1,
      product?.productName,
      product?.variant?.name,
      product?.variant?.hsn,
      product?.variant?.qty,
      product?.variant?.tax,
      product?.totalPrice.toFixed(2),
    ]);

    doc.autoTable({
      startX: 10,
      startY: 85,
      head: [tableColumnHeaders],
      body: tableData,
      theme: 'grid',
      headStyles: {fillColor: [22, 160, 133]},
    });

    // Total in words
    const totalAmountInWords = 'Thousands'; //converter.toWords(order?.price);
    doc.text(
      `Total (in words): ${totalAmountInWords} Only`,
      15,
      doc.lastAutoTable.finalY + 10,
    );
    doc.setFontSize(14);
    doc.text(
      `Total Amount: Rs.${order.price.toFixed(2)}`,
      15,
      doc.lastAutoTable.finalY + 20,
    );

    // Footer
    const footerStartY = 270;
    doc.line(10, footerStartY - 6, 200, footerStartY - 6);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Remarks:', 10, footerStartY);
    doc.text('Thank you for your business!', 10, footerStartY + 5);
    doc.text(`${date}`, 10, footerStartY + 10);

    doc.text('Company Name', 140, footerStartY);
    doc.text('Address Line 1', 140, footerStartY + 5);
    doc.text('Address Line 2', 140, footerStartY + 10);
    doc.text('Contact: +91-1234567890', 140, footerStartY + 15);
    doc.text('Email: contact@company.com', 140, footerStartY + 20);

    // Save the PDF
    const pdfBase64 = doc.output('datauristring').split(',')[1];

    // Save the file in the app's internal storage
    const filePath = `${RNFetchBlob.fs.dirs.DownloadDir}/Invoice_${order._id}.pdf`;
    await RNFetchBlob.fs.writeFile(filePath, pdfBase64, 'base64');
    const fileExists = await RNFetchBlob.fs.exists(filePath);

    if (fileExists) {
      console.log('PDF downloaded and saved successfully:', filePath);
    } else {
      console.error('Failed to save the PDF.');
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrderById();
    setRefreshing(false);
  }, [fetchOrderById]);

  const fetchOrderById = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('Token');
      // console.log(orderId);
      const response = await api.get(`/order/getOrderById/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setOrderData(response.data);
    } catch (error) {
      console.log(error);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderById();
  }, [fetchOrderById]);

  return (
    <View style={styles.container}>
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <Text style={styles.orderId}>
          ORD-{orderId.slice(-5).toUpperCase()}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        
        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>Order Status</Text>
          <Text style={styles.statusValue}>{orderData?.status}</Text>
          <Text style={styles.orderDate}>
            Ordered on - {orderData?.orderDate?.split('T')[0]}
          </Text>
        </View>

      
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Ordered Item</Text>
          {orderData?.items?.map(item => {
            return (
              <View style={styles.itemCard} key={item?._id}>
                <Image
                  source={{
                    uri:
                      typeof item?.productImg === 'string' && item?.productImg
                        ? `${BASE_URL}${item?.productImg}`
                        : Image.resolveAssetSource(
                            require('../assets/placeholder.png'),
                          ).uri,
                  }}
                  style={styles.itemImage}
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item?.productName}</Text>
                  <Text style={styles.itemVariant}>{item?.variant?.name}</Text>
                  <View style={styles.itemRow}>
                    <Text>Quantity: {item?.variant?.qty}</Text>
                    <Text>₹{item?.totalPrice?.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

       
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Payment Details</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text>Payment Type</Text>
              <Text>{orderData?.type}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text>Payment Terms</Text>
              <Text>{orderData?.paymentTerm}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.totalLabel}>Total Price</Text>
              <Text style={styles.totalValue}>
                ₹{orderData?.price?.toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.invoiceButton}
              onPress={() => downloadInvoice(orderData)}>
              <Text style={styles.invoiceButtonText}>Download Invoice</Text>
            </TouchableOpacity>
          </View>
        </View>

        
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressName}>
              {orderData?.address?.firstName} {orderData?.address?.lastName}
            </Text>
            <Text>{orderData?.address?.addressLine1}</Text>
            <Text>{orderData?.address?.addressLine2}</Text>
            <Text>
              {orderData?.address?.city}, {orderData?.address?.state}{' '}
              {orderData?.address?.zipCode}
            </Text>
            <Text>{orderData?.address?.country}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'white',
    elevation: 2,
  },
backButton: {
  marginRight: 12,
  padding: 6,
  borderRadius: 8,
  backgroundColor: 'rgba(255,255,255,0.1)',
},
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  orderId: {
    color: '#666',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 15,
    marginTop: 10,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusValue: {
    color: '#4CAF50',
    fontSize: 16,
    marginTop: 5,
  },
  orderDate: {
    color: '#666',
    marginTop: 5,
  },
  sectionContainer: {
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  itemCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
  },
  itemImage: {
    width: 80,
    height: 80,
    marginRight: 15,
    borderRadius: 10,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemVariant: {
    color: '#666',
    marginVertical: 5,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailCard: {
    backgroundColor: 'white',
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontWeight: 'bold',
  },
  totalValue: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  invoiceButton: {
    backgroundColor: '#ED8019',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
  invoiceButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  addressCard: {
    backgroundColor: 'white',
    padding: 15,
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
});

export default OrderDetails;
 */



import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Platform,
  Linking,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../utils/api';
import RNFetchBlob from 'react-native-blob-util';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import Toast from 'react-native-toast-message';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const BASE_URL = 'https://basavamart.in/';

const OrderDetails = ({ navigation, route }) => {
  const orderId = route.params.orderId;
  const [refreshing, setRefreshing] = useState(false);
  const [orderData, setOrderData] = useState([]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  const requestStoragePermission = async () => {
    try {
      // Check Android version
      const androidVersion = parseInt(Platform.Version, 10);
      console.log('Android Version:', androidVersion);

      // For Android 9 (API 28) and below, request WRITE_EXTERNAL_STORAGE
      if (Platform.OS === 'android' && androidVersion <= 28) {
        const permissionStatus = await check(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
        console.log('Permission Status:', permissionStatus);

        if (permissionStatus === RESULTS.DENIED) {
          const result = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
          console.log('Permission Request Result:', result);
          if (result === RESULTS.GRANTED) {
            return true;
          } else if (result === RESULTS.DENIED || result === RESULTS.BLOCKED) {
            Alert.alert(
              'Storage Permission Required',
              'Please enable storage permission in Settings to save the invoice.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
              ],
            );
            return false;
          }
        } else if (permissionStatus === RESULTS.GRANTED) {
          return true;
        } else if (permissionStatus === RESULTS.BLOCKED) {
          Alert.alert(
            'Storage Permission Blocked',
            'Storage permission is blocked. Please enable it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ],
          );
          return false;
        }
      }
      // For Android 10+ (API 29+), no permission needed for scoped storage
      return true;
    } catch (err) {
      console.error('Permission request error:', err);
      Toast.show({
        type: 'error',
        text1: 'Permission Error',
        text2: 'Failed to request storage permission. Please try again.',
      });
      return false;
    }
  };

  const downloadInvoice = async order => {
    try {
      // Request storage permission (Android only)
      if (Platform.OS === 'android') {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) {
          Toast.show({
            type: 'error',
            text1: 'Permission Denied',
            text2: 'Storage permission is required to save the invoice.',
          });
          return;
        }
      }

      const date = new Date().toLocaleDateString();
      const doc = new jsPDF();

      // Draw the border
      doc.rect(5, 5, 200, 287);
      doc.setLineWidth(0.5);

      // Add the logo (commented out as it requires a valid logo file)
      // const logoData = await RNFetchBlob.fs.readFile(logo, 'base64');
      // doc.addImage(`data:image/png;base64,${logoData}`, 'PNG', 15, 10, 30, 30);

      doc.setFontSize(16);
      doc.text('Invoice', 155, 20);
      doc.setFontSize(10);
      doc.text(`Date: ${date}`, 155, 25);
      doc.text(`OL: ${order._id.slice(-5)}`, 155, 30);

      // Horizontal line after the header
      doc.line(10, 45, 200, 45);

      // Consignee (buyer) section
      doc.text('Consignee (Buyer)', 15, 55);
      doc.setFont('helvetica', 'bold');
      doc.text(`${order?.userid?.firstname || ''} ${order?.userid?.lastname || ''}`, 15, 60);
      doc.text(`${order?.userid?.phone || ''}`, 15, 65);
      doc.text(`${order?.userid?.email || ''}`, 15, 70);
      doc.text('GST No: ', 15, 75);
      doc.text(`${order?.userid?.gst || 'N/A'}`, 15, 80);

      // Consignee (ship to) section
      doc.setFont('helvetica', 'normal');
      doc.text('Consignee (Ship to)', 75, 55);
      doc.setFont('helvetica', 'bold');
      doc.text(
        `${order?.address?.firstName || ''} ${order?.address?.lastName || ''}`,
        75,
        60,
      );
      doc.text(`${order?.address?.addressLine1 || ''}`, 75, 65);
      doc.text(`${order?.address?.addressLine2 || ''}`, 75, 70);
      doc.text(`${order?.address?.city || ''}, ${order?.address?.state || ''}`, 75, 75);
      doc.text(`${order?.address?.zipCode || ''}, ${order?.address?.country || ''}`, 75, 80);

      // Payment details section
      doc.setFont('helvetica', 'normal');
      doc.text('Payment Details', 135, 55);
      doc.setFont('helvetica', 'bold');
      const orderDate = order?.orderDate ? new Date(order?.orderDate).toISOString().split('T')[0] : 'N/A';
      doc.text(`Payment Terms: ${order?.paymentTerm || 'N/A'}`, 135, 60);
      doc.text(`Paid Through: ${order?.type || 'N/A'}`, 135, 65);
      doc.text(`Total: Rs.${order?.price?.toFixed(2) || '0.00'}`, 135, 70);
      doc.text(`Order Date: ${orderDate}`, 135, 75);

      // Vertical lines to separate the three sections
      doc.setLineWidth(0.5);
      doc.line(70, 50, 70, 82); // Between Consignee (buyer) and (ship to)
      doc.line(130, 50, 130, 82); // Between (ship to) and Payment Details

      // Horizontal line below sections
      doc.line(10, 83, 200, 83);

      // Table for order items
      const tableColumnHeaders = [
        'Sr.No',
        'Products',
        'Variants',
        'HSN',
        'Quantity',
        'Tax (%)',
        'Amount (INR)',
      ];
      const tableData = order?.items?.map((product, index) => [
        index + 1,
        product?.productName || '',
        product?.variant?.name || '',
        product?.variant?.hsn || '',
        product?.variant?.qty || 0,
        product?.variant?.tax || 0,
        product?.totalPrice?.toFixed(2) || '0.00',
      ]) || [];

      doc.autoTable({
        startY: 85,
        head: [tableColumnHeaders],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [22, 160, 133] },
      });

      // Total in words
      const totalAmountInWords = 'Thousands'; // Replace with actual conversion logic if needed
      doc.text(
        `Total (in words): ${totalAmountInWords} Only`,
        15,
        doc.lastAutoTable.finalY + 10,
      );
      doc.setFontSize(14);
      doc.text(
        `Total Amount: Rs.${order?.price?.toFixed(2) || '0.00'}`,
        15,
        doc.lastAutoTable.finalY + 20,
      );

      // Footer
      const footerStartY = 270;
      doc.line(10, footerStartY - 6, 200, footerStartY - 6);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('Remarks:', 10, footerStartY);
      doc.text('Thank you for your business!', 10, footerStartY + 5);
      doc.text(`${date}`, 10, footerStartY + 10);

      doc.text('Company Name', 140, footerStartY);
      doc.text('Address Line 1', 140, footerStartY + 5);
      doc.text('Address Line 2', 140, footerStartY + 10);
      doc.text('Contact: +91-1234567890', 140, footerStartY + 15);
      doc.text('Email: contact@company.com', 140, footerStartY + 20);

      // Save the PDF
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      console.log('Base64 string length:', pdfBase64.length);
      if (!pdfBase64) {
        throw new Error('Empty base64 data generated for PDF.');
      }

      // Use Downloads directory for Android 10+ for user accessibility
      const filePath = Platform.OS === 'android' && parseInt(Platform.Version, 10) >= 29
        ? `${RNFetchBlob.fs.dirs.DownloadDir}/Invoice_${order._id}.pdf`
        : `${RNFetchBlob.fs.dirs.DocumentDir}/Invoice_${order._id}.pdf`;

      await RNFetchBlob.fs.writeFile(filePath, pdfBase64, 'base64');
      const fileExists = await RNFetchBlob.fs.exists(filePath);

      if (fileExists) {
        console.log('PDF downloaded and saved successfully:', filePath);
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: `Invoice saved to ${filePath}`,
        });

        if (Platform.OS === 'android') {
          RNFetchBlob.android.actionViewIntent(filePath, 'application/pdf');
        } else if (Platform.OS === 'ios') {
          RNFetchBlob.ios.openDocument(filePath);
        }
      } else {
        console.error('Failed to save the PDF.');
        throw new Error('File does not exist after writing.');
      }
    } catch (error) {
      console.error('Error in downloadInvoice:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An error occurred while downloading the invoice.',
      });
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrderById();
    setRefreshing(false);
  }, []);

  const fetchOrderById = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('Token');
      const response = await api.get(`/order/getOrderById/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setOrderData(response.data);
    } catch (error) {
      console.log('Error fetching order:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to fetch order details. Please try again.',
      });
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderById();
  }, [fetchOrderById]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <Text style={styles.orderId}>
          ORD-{orderId.slice(-5).toUpperCase()}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* Order Status */}
        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>Order Status</Text>
          <Text style={styles.statusValue}>{orderData?.status || 'N/A'}</Text>
          <Text style={styles.orderDate}>
            Ordered on - {orderData?.orderDate?.split('T')[0] || 'N/A'}
          </Text>
        </View>

        {/* Ordered Item */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Ordered Item</Text>
          {orderData?.items?.map(item => (
            <View style={styles.itemCard} key={item?._id}>
              <Image
                source={{
                  uri:
                    typeof item?.productImg === 'string' && item?.productImg
                      ? `${BASE_URL}${item?.productImg}`
                      : Image.resolveAssetSource(
                          require('../assets/placeholder.png'),
                        ).uri,
                }}
                style={styles.itemImage}
              />
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item?.productName || 'N/A'}</Text>
                <Text style={styles.itemVariant}>{item?.variant?.name || 'N/A'}</Text>
                <View style={styles.itemRow}>
                  <Text>Quantity: {item?.variant?.qty || 0}</Text>
                  <Text>₹{item?.totalPrice?.toFixed(2) || '0.00'}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Payment Details */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Payment Details</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text>Payment Type</Text>
              <Text>{orderData?.type || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text>Payment Terms</Text>
              <Text>{orderData?.paymentTerm || 'N/A'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.totalLabel}>Total Price</Text>
              <Text style={styles.totalValue}>
                ₹{orderData?.price?.toFixed(2) || '0.00'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.invoiceButton}
              onPress={() => downloadInvoice(orderData)}>
              <Text style={styles.invoiceButtonText}>Download Invoice</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressName}>
              {orderData?.address?.firstName || ''} {orderData?.address?.lastName || ''}
            </Text>
            <Text>{orderData?.address?.addressLine1 || ''}</Text>
            <Text>{orderData?.address?.addressLine2 || ''}</Text>
            <Text>
              {orderData?.address?.city || ''}, {orderData?.address?.state || ''}{' '}
              {orderData?.address?.zipCode || ''}
            </Text>
            <Text>{orderData?.address?.country || ''}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'white',
    elevation: 2,
  },
  backButton: {
    marginRight: 12,
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  orderId: {
    color: '#666',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 15,
    marginTop: 10,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusValue: {
    color: '#4CAF50',
    fontSize: 16,
    marginTop: 5,
  },
  orderDate: {
    color: '#666',
    marginTop: 5,
  },
  sectionContainer: {
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  itemCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
  },
  itemImage: {
    width: 80,
    height: 80,
    marginRight: 15,
    borderRadius: 10,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemVariant: {
    color: '#666',
    marginVertical: 5,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailCard: {
    backgroundColor: 'white',
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontWeight: 'bold',
  },
  totalValue: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  invoiceButton: {
    backgroundColor: '#ED8019',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
  invoiceButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  addressCard: {
    backgroundColor: 'white',
    padding: 15,
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
});

export default OrderDetails;