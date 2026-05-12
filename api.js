import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function TechnicianProfileScreen({
  route,
  navigation,
}) {
  const { technician, requestId, requestDraft, service, selectedService, requestType } = route.params;

  const getPrice = () => {
    return 80 + technician.experience_years * 10;
  };

  const roleTitle = (specialization) => {
    if (specialization === 'plumbing')
      return 'Master Plumber';

    if (specialization === 'electrical')
      return 'Master Electrician';

    if (specialization === 'hvac')
      return 'HVAC Specialist';

    return 'Expert Technician';
  };

  const handleSelectTechnician = async () => {
    try {
      if (!requestId) {
        navigation.navigate('Schedule', {
          requestDraft,
          technician,
          service,
          selectedService,
          requestType,
        });
        return;
      }
      const { error } = await supabase
        .from('service_requests')
        .update({
          selected_technician_id: technician.technician_id,
          status: 'accepted',
        })
        .eq('request_id', requestId);

      if (error) throw error;

      Alert.alert('Success', 'Technician selected successfully');

      navigation.navigate('RequestSubmitted', {
        requestId,
      });
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons
              name="arrow-back"
              size={25}
              color="#18213A"
            />
          </TouchableOpacity>

          <Ionicons
            name="share-social-outline"
            size={23}
            color="#18213A"
          />
        </View>

        <View style={styles.avatar}>
          <Ionicons
            name="person"
            size={65}
            color="#292381"
          />
        </View>

        <Text style={styles.name}>
          {technician.users?.full_name}
        </Text>

        <Text style={styles.role}>
          {roleTitle(technician.specialization)}
        </Text>

        <View style={styles.ratingRow}>
          <Ionicons
            name="star"
            size={18}
            color="#F59E0B"
          />

          <Text style={styles.rating}>
            {technician.average_rating}
            {'  '}
            ({technician.total_jobs_completed} reviews)
          </Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {technician.experience_years}+
            </Text>

            <Text style={styles.statLabel}>
              EXP YEARS
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {technician.total_jobs_completed}
            </Text>

            <Text style={styles.statLabel}>
              JOBS DONE
            </Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              25m
            </Text>

            <Text style={styles.statLabel}>
              AVG RESPONSE
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>
          About technician
        </Text>

        <Text style={styles.about}>
          Experienced technician specializing in
          residential and commercial services with
          over {technician.experience_years} years
          of expertise.
        </Text>

        <Text style={styles.sectionTitle}>
          Services & Pricing
        </Text>

        <View style={styles.serviceCard}>
          <View>
            <Text style={styles.serviceName}>
              Main Service
            </Text>

            <Text style={styles.serviceDesc}>
              Professional repair service
            </Text>
          </View>

          <Text style={styles.price}>
            {getPrice()} SAR
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          Ratings & Reviews
        </Text>

        <View style={styles.reviewCard}>
          <Text style={styles.reviewName}>
            Sarah Ahmed
          </Text>

          <Text style={styles.reviewText}>
            “Very professional technician and
            arrived on time. Highly recommended!”
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalLabel}>
            ESTIMATED TOTAL
          </Text>

          <Text style={styles.totalPrice}>
            {getPrice()} SAR
          </Text>
        </View>

        <TouchableOpacity
          style={styles.selectButton}
          onPress={handleSelectTechnician}
        >
          <Text style={styles.selectText}>
            Select this technician
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const purple = '#292381';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F8',
    paddingTop: 55,
  },

  header: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#EFEFF8',
    alignSelf: 'center',
    marginTop: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  name: {
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
    color: '#18213A',
    marginTop: 20,
  },

  role: {
    textAlign: 'center',
    color: purple,
    fontWeight: 'bold',
    marginTop: 6,
    fontSize: 17,
  },

  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },

  rating: {
    marginLeft: 6,
    color: '#475569',
    fontSize: 15,
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 28,
    paddingHorizontal: 20,
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '31%',
    paddingVertical: 18,
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: purple,
  },

  statLabel: {
    marginTop: 6,
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: 'bold',
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#18213A',
    marginTop: 30,
    marginBottom: 14,
    paddingHorizontal: 20,
  },

  about: {
    paddingHorizontal: 20,
    color: '#64748B',
    lineHeight: 24,
    fontSize: 16,
  },

  serviceCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  serviceName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#18213A',
  },

  serviceDesc: {
    color: '#94A3B8',
    marginTop: 4,
  },

  price: {
    color: purple,
    fontSize: 22,
    fontWeight: 'bold',
  },

  reviewCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 22,
    padding: 18,
    marginBottom: 120,
  },

  reviewName: {
    fontWeight: 'bold',
    fontSize: 17,
    color: '#18213A',
  },

  reviewText: {
    marginTop: 10,
    color: '#64748B',
    lineHeight: 24,
  },

  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#EEF0F5',
  },

  totalLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: 'bold',
  },

  totalPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#18213A',
    marginTop: 4,
  },

  selectButton: {
    backgroundColor: purple,
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderRadius: 18,
  },

  selectText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});