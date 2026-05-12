import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';

const FAQS = [
  { q: 'How does Inspection Service work?', a: 'A certified technician visits your location to inspect the issue. The inspection fee is shown before confirmation, then you can decide whether to continue repair or end the service.' },
  { q: 'When do I pay for the service?', a: 'Payment is made after the technician confirms the service details and you approve the final price.' },
  { q: 'What areas do you cover?', a: 'Musaeid currently covers the Eastern Province specifically.' },
  { q: 'Are the service providers verified?', a: 'Yes, technicians are reviewed and approved before they appear to customers.' },
];

export default function FAQsScreen({ navigation }) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>FAQs</Text>
        <View style={{ width: 28 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.iconBox}><Ionicons name="help-circle-outline" size={34} color={colors.primary} /></View>
        <Text style={styles.title}>Frequently Asked{'\n'}Questions</Text>
        <Text style={styles.subtitle}>Find answers to common questions about Musaeid’s home services and professional process.</Text>
        {FAQS.map((item, index) => {
          const isOpen = openIndex === index;
          return <TouchableOpacity key={index} activeOpacity={0.8} style={styles.faqCard} onPress={() => setOpenIndex(isOpen ? null : index)}>
            <View style={styles.faqTop}><Text style={[styles.question, isOpen && { color: colors.primary }]}>{item.q}</Text><Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={22} color={colors.primary} /></View>
            {isOpen && <><View style={styles.line} /><Text style={styles.answer}>{item.a}</Text></>}
          </TouchableOpacity>
        })}
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>Still have questions?</Text>
          <Text style={styles.helpText}>Our support team is here to help with any inquiries.</Text>
          <TouchableOpacity style={styles.emailButton} onPress={() => Alert.alert('Email Support', 'support@musaeid.app')}>
            <Ionicons name="mail-outline" size={22} color={colors.white} />
            <Text style={styles.emailText}>Email Us</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 82,
    paddingTop: 35,
    paddingHorizontal: 26,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#050816' },
  content: { padding: 26, paddingBottom: 40 },
  iconBox: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: '#E8E6F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 31, fontWeight: '800', color: '#050816', lineHeight: 42 },
  subtitle: { fontSize: 17, color: '#41506A', lineHeight: 28, marginTop: 10 },
  searchBox: {
    height: 58,
    borderRadius: 28,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#DDE3ED',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 26,
  },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 17, color: colors.text },
  faqCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 22,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#DDE3ED',
  },
  faqTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  question: { fontSize: 16.5, fontWeight: '600', color: '#050816', flex: 1 },
  line: { height: 1, backgroundColor: '#EEF1F6', marginVertical: 18 },
  answer: { fontSize: 15.5, color: '#35445F', lineHeight: 25 },
  helpCard: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    padding: 27,
    marginTop: 40,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  helpTitle: { fontSize: 24, fontWeight: '800', color: colors.white },
  helpText: { fontSize: 15.5, color: '#E8E6FF', lineHeight: 24, marginVertical: 12 },
  liveButton: {
    backgroundColor: colors.white,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  liveText: { fontSize: 17, fontWeight: '700', color: colors.primary },
  emailButton: {
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#7771C9',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  emailText: { fontSize: 17, fontWeight: '700', color: colors.white },
  helpfulText: {
    textAlign: 'center',
    color: '#65758F',
    letterSpacing: 1.5,
    fontSize: 12,
    marginTop: 36,
  },
  feedbackRow: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 16 },
  feedbackBtn: {
    height: 48,
    paddingHorizontal: 22,
    borderRadius: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#DDE3ED',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  feedbackLabel: { fontSize: 16, color: colors.text },
});