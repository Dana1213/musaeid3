// Home
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';

import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { getCurrentAppUser } from '../utils/api';

export default function Home({ navigation, route }) {
  const defaultServices = [
    { category_id: 1, category_name: 'Electrical Services', category_name_ar: 'خدمات كهربائية' },
    { category_id: 2, category_name: 'Plumbing', category_name_ar: 'سباكة' },
    { category_id: 3, category_name: 'HVAC', category_name_ar: 'تكييف هواء' },
    { category_id: 4, category_name: 'Appliance Repair', category_name_ar: 'صيانة أجهزة' },
  ];

  const [services, setServices] = useState(defaultServices);
  const [name, setName] = useState(route?.params?.fullName || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCurrentUser();
    loadServices();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const user = await getCurrentAppUser();
      if (user?.full_name) setName(user.full_name);
    } catch (err) {
      console.log(err);
      setName(route?.params?.fullName || 'User');
    } finally {
      setLoading(false);
    }
  };

  const loadServices = async () => {
    const { data, error } = await supabase
      .from('service_categories')
      .select('category_id, category_name, category_name_ar')
      .order('category_id', { ascending: true });

    if (!error && data?.length > 0) setServices(data);
  };

  const serviceName = (s) => {
    if (s.category_name === 'Electrical Services') return 'Electrical';
    if (s.category_name === 'HVAC') return 'Air\nConditioning';
    if (s.category_name === 'Appliance Repair') return 'Home\nAppliances';
    return s.category_name;
  };

  const iconBg = (s) => {
    if (s.category_name === 'Electrical Services') return '#FFF9D9';
    if (s.category_name === 'Plumbing') return '#EEF5FF';
    if (s.category_name === 'HVAC') return '#E9FCFF';
    return '#F8EAFE';
  };

  const serviceIcon = (s) => {
    if (s.category_name === 'Electrical Services')
      return <FontAwesome5 name="bolt" size={23} color="#D99A00" />;
    if (s.category_name === 'Plumbing')
      return <MaterialIcons name="plumbing" size={28} color="#3268F5" />;
    if (s.category_name === 'HVAC')
      return <Ionicons name="snow" size={28} color="#00A9C7" />;
    return <MaterialIcons name="kitchen" size={27} color="#8B36F5" />;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#292381" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.header}>
          <View style={styles.profile}>
            <MaterialIcons name="assignment" size={26} color="#F0A58F" />
          </View>

          <View style={styles.nameArea}>
            <Text style={styles.welcome}>Welcome back</Text>
            <Text style={styles.name}>Hi, {name || 'User'}</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications" size={24} color="#18213A" />
            <View style={styles.redDot} />
          </TouchableOpacity>
        </View>

        <View style={styles.line} />

        <View style={styles.titleRow}>
          <Text style={styles.title}>Services</Text>
          <View />
        </View>

        <View style={styles.grid}>
          {services.map((service) => (
            <TouchableOpacity
              key={service.category_id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('ServiceCategory', { service })}
            >
              <View style={[styles.iconCircle, { backgroundColor: iconBg(service) }]}>
                {serviceIcon(service)}
              </View>

              <Text style={styles.cardTitle}>{serviceName(service)}</Text>
              <Text style={styles.requestText}>Request now</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.promo}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PROMOTION</Text>
          </View>

          <Text style={styles.promoTitle}>Inspection Service</Text>

          <Text style={styles.promoText}>
            Book a paid technician visit to inspect and diagnose the issue
          </Text>

          <TouchableOpacity
            style={styles.promoButton}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('InspectionCategory')}
          >
            <Text style={styles.promoButtonText}>Book inspection</Text>
          </TouchableOpacity>

          <View style={styles.workerIcon}>
            <FontAwesome5 name="hard-hat" size={48} color="rgba(255,255,255,0.25)" />
            <MaterialIcons name="settings" size={38} color="rgba(255,255,255,0.25)" />
          </View>
        </View>

        <View style={{ height: 16 }} />
      </ScrollView>

      <View style={{ height: 16 }} />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F6F8',
  },
  container: {
    flex: 1,
    backgroundColor: '#F6F6F8',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6F6F8',
  },
  header: {
    paddingTop: 24,
    paddingHorizontal: 22,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  profile: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFE4DA',
    borderWidth: 3,
    borderColor: '#E8ECF7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameArea: {
    flex: 1,
    marginLeft: 14,
  },
  welcome: {
    fontSize: 14,
    color: '#7A849B',
    marginBottom: 3,
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#292381',
  },
  redDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF3D4A',
    position: 'absolute',
    right: 0,
    top: 1,
  },
  line: {
    height: 1,
    backgroundColor: '#E4E6ED',
  },
  titleRow: {
    marginTop: 22,
    marginBottom: 15,
    paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#18213A',
  },
  viewAll: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#292381',
  },
  grid: {
    paddingHorizontal: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '47%',
    minHeight: 142,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 14,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#18213A',
    lineHeight: 21,
  },
  requestText: {
    marginTop: 4,
    fontSize: 15,
    color: '#292381',
  },
  promo: {
    marginHorizontal: 22,
    marginTop: 12,
    marginBottom: 18,
    backgroundColor: '#28227F',
    borderRadius: 24,
    padding: 22,
    minHeight: 240,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 5,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 14,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  promoTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  promoText: {
    color: '#D8D7FF',
    fontSize: 16,
    lineHeight: 25,
    width: '75%',
  },
  promoButton: {
    backgroundColor: '#FFFFFF',
    width: 200,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 16,
  },
  promoButtonText: {
    color: '#292381',
    fontSize: 16,
    fontWeight: 'bold',
  },
  workerIcon: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    alignItems: 'center',
  },
  bottomNav: {
    height: 68,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E3E6EE',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: {
    alignItems: 'center',
  },
  navText: {
    fontSize: 11,
    color: '#9AA6B8',
    fontWeight: 'bold',
    marginTop: 4,
  },
  activeNavText: {
    color: '#292381',
  },
});