import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { colors } from '../constants/colors';

export default function ContactSupportScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={28} color={colors.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Contact Support</Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>How can we help you?</Text>

        <Text style={styles.subtitle}>
          Our team is here to assist you with any questions or issues you may
          encounter while using Musaeid.
        </Text>

        <Text style={styles.sectionTitle}>CONTACT OPTIONS</Text>

        <OptionCard
          icon="call"
          title="Call Support"
          subtitle="+966 50 000 0000"
          onPress={() =>
            Alert.alert('Call Support', '+966 50 000 0000')
          }
        />

        <OptionCard
          icon="mail"
          title="Email Support"
          subtitle="support@musaeid.app"
          onPress={() =>
            Alert.alert('Email Support', 'support@musaeid.app')
          }
        />

        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>Need a quick answer?</Text>

          <Text style={styles.helpText}>
            Check our frequently asked questions for instant troubleshooting.
          </Text>

          <TouchableOpacity
            style={styles.helpButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('FAQs')}
          >
            <Text style={styles.helpButtonText}>Visit Help Center</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footerText}>
          Musaeid Support is available 24/7.{'\n'}
          Typical response time for email is within 2 hours.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function OptionCard({ icon, title, subtitle, onPress }) {
  return (
    <TouchableOpacity
      style={styles.optionCard}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={styles.optionIcon}>
        <Ionicons name={icon} size={30} color={colors.primary} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionSubtitle}>{subtitle}</Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={28}
        color="#9AA7BA"
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    height: 72,
    paddingHorizontal: 18,
    backgroundColor: colors.background,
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
    padding: 28,
    paddingBottom: 40,
  },

  title: {
    fontSize: 42,
    lineHeight: 52,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 25,
  },

  subtitle: {
    fontSize: 26,
    lineHeight: 46,
    color: '#41506A',
    marginTop: 20,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#9AA7BA',
    letterSpacing: 1.5,
    marginTop: 55,
    marginBottom: 22,
  },

  optionCard: {
    backgroundColor: colors.white,
    borderRadius: 34,
    padding: 28,
    marginBottom: 26,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  optionIcon: {
    width: 86,
    height: 86,
    borderRadius: 24,
    backgroundColor: '#E8E6F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 28,
  },

  optionTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#050816',
  },

  optionSubtitle: {
    fontSize: 22,
    color: '#64748B',
    marginTop: 5,
  },

  helpCard: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 42,
    marginTop: 45,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 8,
  },

  helpTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.white,
  },

  helpText: {
    fontSize: 22,
    lineHeight: 34,
    color: '#E8E6FF',
    marginTop: 20,
  },

  helpButton: {
    backgroundColor: colors.white,
    borderRadius: 26,
    height: 78,
    width: 295,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 45,
  },

  helpButtonText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
  },

  footerText: {
    textAlign: 'center',
    color: '#9AA7BA',
    fontSize: 20,
    lineHeight: 28,
    marginTop: 80,
  },
});