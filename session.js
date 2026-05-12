import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';

const TERMS = [
  {
    title: 'Acceptance',
    text: 'By accessing or using the Musaeid mobile application, you acknowledge that you have read, understood, and agree to be bound by these terms and conditions in their entirety.',
  },
  {
    title: 'Service Description',
    text: 'Musaeid connects customers with independent technicians for home maintenance services.',
  },
  {
    title: 'Services',
    text: 'Services include Electrical, Plumbing, AC, and Appliances maintenance and repair.',
  },
  {
    title: 'Inspection Service',
    text: 'Inspection is a paid diagnostic visit. Repair needs confirmation and payment.',
  },
  {
    title: 'User Responsibilities',
    text: 'Users must provide accurate information, location, and service details.',
  },
  {
    title: 'Technician Responsibilities',
    text: 'Technicians must provide professional service and follow agreed appointment details.',
  },
  {
    title: 'Pricing & Payments',
    text: 'Prices may vary depending on the technician, service type, and final inspection result.',
  },
  {
    title: 'Ratings',
    text: 'Users can rate technicians after completing a service request.',
  },
  {
    title: 'Suspension',
    text: 'Accounts may be suspended if users violate these terms or misuse the platform.',
  },
  {
    title: 'Governing Law',
    text: 'These terms are governed by the laws and regulations of the Kingdom of Saudi Arabia.',
  },
  {
    title: 'Contact',
    text: 'For support, contact us through the Contact Support page inside the application.',
  },
];

export default function TermsConditionsScreen({ navigation }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={28} color={colors.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Terms & Conditions</Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Terms & Conditions</Text>
        <Text style={styles.updated}>Last updated: October 2023</Text>

        <View style={styles.topLine} />

        {TERMS.map((item, index) => {
          const isOpen = openIndex === index;

          return (
            <View key={index} style={styles.termItem}>
              <TouchableOpacity
                style={styles.termHeader}
                activeOpacity={0.8}
                onPress={() => setOpenIndex(isOpen ? null : index)}
              >
                <Text style={styles.termTitle}>
                  {index + 1}. {item.title}
                </Text>

                <Ionicons
                  name={isOpen ? 'chevron-up' : 'chevron-down'}
                  size={22}
                  color={colors.primary}
                />
              </TouchableOpacity>

              {isOpen && <Text style={styles.termText}>{item.text}</Text>}
            </View>
          );
        })}

        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            Musaeid connects customers with independent technicians in KSA. Musaeid is NOT a direct repair provider. Services include Electrical, Plumbing, AC, and Appliances. Inspection is a paid diagnostic visit; repair needs confirmation and payment.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background || '#F7F7FA',
  },
  header: {
    height: 72,
    paddingHorizontal: 18,
    backgroundColor: colors.background || '#F7F7FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E3E6EE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: '#050816',
  },
  headerRight: {
    width: 48,
    height: 48,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 28,
    paddingBottom: 40,
  },
  title: {
    fontSize: 31,
    fontWeight: '800',
    color: '#050816',
  },
  updated: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 12,
  },
  topLine: {
    height: 1,
    backgroundColor: '#DDE3ED',
    marginTop: 36,
  },
  termItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#DDE3ED',
    paddingVertical: 22,
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  termTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#050816',
    flex: 1,
  },
  termText: {
    fontSize: 15.5,
    color: '#35445F',
    lineHeight: 25,
    marginTop: 14,
    paddingRight: 16,
  },
  noteBox: {
    backgroundColor: '#EDEBF3',
    borderRadius: 24,
    padding: 22,
    marginTop: 46,
    borderWidth: 1,
    borderColor: '#D3D0E2',
  },
  noteText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#2F3C55',
    lineHeight: 22,
    fontStyle: 'italic',
  },
});