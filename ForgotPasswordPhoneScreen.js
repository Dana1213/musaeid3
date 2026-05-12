import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { fetchTechniciansWithPrices } from '../utils/api';

export default function ChooseTechnicianScreen({ route, navigation }) {
  const { requestId, categoryId, scheduledDate, scheduledTime, requestDraft, service, selectedService, requestType } = route.params || {};

  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [priceOrder, setPriceOrder] = useState(null);
  const [ratingMin, setRatingMin] = useState(null);
  const [nearestSort, setNearestSort] = useState(false);

  useEffect(() => {
    fetchTechnicians();
  }, []);

  const fetchTechnicians = async () => {
    try {
      setLoading(true);
      const list = await fetchTechniciansWithPrices(categoryId, scheduledDate, scheduledTime);
      setTechnicians(list || []);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const getPrice = (item) => Number(item.calculated_price || 0);

  const getEta = (years) => {
    if (years >= 7) return 15;
    if (years >= 5) return 25;
    return 40;
  };

  const roleTitle = (specialization) => {
    if (specialization === 'plumbing') return 'CERTIFIED PLUMBER';
    if (specialization === 'electrical') return 'MASTER ELECTRICIAN';
    if (specialization === 'hvac') return 'HVAC SPECIALIST';
    return 'EXPERT TECHNICIAN';
  };

  const filteredTechnicians = technicians
    .filter((item) => {
      if (!ratingMin) return true;
      return Number(item.average_rating) >= ratingMin;
    })
    .sort((a, b) => {
      if (priceOrder === 'low') return getPrice(a) - getPrice(b);
      if (priceOrder === 'high') return getPrice(b) - getPrice(a);
      if (nearestSort) return getEta(a.experience_years) - getEta(b.experience_years);
      return 0;
    });

  const handleSelectTechnician = async (technicianId) => {
    try {
      const technician = technicians.find(t => t.technician_id === technicianId);
      if (!requestId) {
        navigation.navigate('TechnicianProfile', { technician, requestDraft, service, selectedService, requestType });
        return;
      }
      const { error } = await supabase
        .from('service_requests')
        .update({
          selected_technician_id: technicianId,
          final_price: getPrice(technician),
          status: 'accepted',
        })
        .eq('request_id', requestId);

      if (error) throw error;

      Alert.alert('Success', 'Technician selected successfully');

      navigation.navigate('RequestSubmitted', { requestId });
    } catch (error) {
      Alert.alert('Error', error.message);
    }
  };

  const FilterButton = ({ type, label, icon }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        openDropdown === type && styles.activeFilter,
      ]}
      onPress={() => setOpenDropdown(openDropdown === type ? null : type)}
    >
      <Text style={styles.filterText}>{label}</Text>
      <Ionicons name={icon} size={16} color="#292381" />
    </TouchableOpacity>
  );

  const renderTechnician = ({ item }) => {
    const price = getPrice(item);
    const eta = getEta(item.experience_years);

    return (
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={32} color="#292381" />
          </View>

          <View style={styles.info}>
            <Text style={styles.name}>{item.users?.full_name || 'Technician'}</Text>
            <Text style={styles.specialization}>{roleTitle(item.specialization)}</Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={17} color="#F59E0B" />
              <Text style={styles.rating}>
                {item.average_rating} • {item.total_jobs_completed} jobs
              </Text>
            </View>

            <Text style={styles.experience}>
              Experience: {item.experience_years} years
            </Text>
          </View>
        </View>

        <View style={styles.priceRow}>
          <Ionicons name="cash-outline" size={18} color="#64748B" />
          <Text style={styles.servicePrice}>
            Service price: <Text style={styles.bold}>{price} SAR</Text>
          </Text>
        </View>

        <View style={styles.priceRow}>
          <Ionicons name="time" size={18} color="#64748B" />
          <Text style={styles.servicePrice}>
            ETA: <Text style={styles.bold}>{eta} mins</Text>
          </Text>
        </View>

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() =>
              navigation.navigate('TechnicianProfile', {
                technician: item,
                requestId,
                  requestDraft,
                  service,
                  selectedService,
                  requestType,
              })
            }
          >
            <Text style={styles.profileText}>View profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => handleSelectTechnician(item.technician_id)}
          >
            <Text style={styles.selectText}>Select</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#292381" />
        <Text style={styles.loadingText}>Loading technicians...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backCircle} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#292381" />
        </TouchableOpacity>

        <View>
          <Text style={styles.header}>Choose Technician</Text>
          <Text style={styles.subtitle}>Select an available technician for your request</Text>
        </View>
      </View>

      <View style={styles.filters}>
        <FilterButton type="price" label="Price" icon="chevron-down" />
        <FilterButton type="rating" label="Rating" icon="star" />
        <FilterButton type="nearest" label="Nearest" icon="location" />
      </View>

      {openDropdown === 'price' && (
        <View style={styles.dropdown}>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setPriceOrder('low');
              setNearestSort(false);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>Lowest price first</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setPriceOrder('high');
              setNearestSort(false);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>Highest price first</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setPriceOrder(null);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>All prices</Text>
          </TouchableOpacity>
        </View>
      )}

      {openDropdown === 'rating' && (
        <View style={styles.dropdown}>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setRatingMin(4);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>Rating 4.0 and above</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setRatingMin(3);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>Rating 3.0 and above</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setRatingMin(null);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>All ratings</Text>
          </TouchableOpacity>
        </View>
      )}

      {openDropdown === 'nearest' && (
        <View style={styles.dropdown}>
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setNearestSort(true);
              setPriceOrder(null);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>Nearest first</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              setNearestSort(false);
              setOpenDropdown(null);
            }}
          >
            <Text style={styles.dropdownText}>Default order</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filteredTechnicians}
        keyExtractor={(item) => item.technician_id.toString()}
        renderItem={renderTechnician}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No technicians available for this filter.</Text>
        }
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      />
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

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },

  backCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#18213A',
  },

  subtitle: {
    color: '#7A849B',
    marginTop: 4,
    fontSize: 15,
  },

  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 12,
  },

  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#DDE3ED',
  },

  activeFilter: {
    backgroundColor: '#ECEBFA',
    borderColor: '#D7D5F1',
  },

  filterText: {
    fontSize: 15,
    color: '#292381',
    fontWeight: 'bold',
    marginRight: 6,
  },

  dropdown: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    paddingVertical: 8,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5EAF2',
  },

  dropdownItem: {
    paddingVertical: 13,
    paddingHorizontal: 16,
  },

  dropdownText: {
    fontSize: 15,
    color: '#18213A',
    fontWeight: '600',
  },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 24,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  topRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#EFEFF8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },

  info: {
    flex: 1,
  },

  name: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#18213A',
  },

  specialization: {
    color: purple,
    marginTop: 4,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },

  rating: {
    marginLeft: 5,
    color: '#475569',
    fontSize: 15,
  },

  experience: {
    color: '#64748B',
    marginTop: 7,
    fontSize: 15,
  },

  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 86,
    marginBottom: 10,
  },

  servicePrice: {
    marginLeft: 10,
    fontSize: 16,
    color: '#64748B',
  },

  bold: {
    fontWeight: 'bold',
    color: '#18213A',
  },

  buttonsRow: {
    flexDirection: 'row',
    marginTop: 16,
  },

  profileButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: purple,
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
    marginRight: 12,
  },

  profileText: {
    color: purple,
    fontWeight: 'bold',
    fontSize: 16,
  },

  selectButton: {
    flex: 1,
    backgroundColor: purple,
    paddingVertical: 13,
    borderRadius: 16,
    alignItems: 'center',
  },

  selectText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  center: {
    flex: 1,
    backgroundColor: '#F6F6F8',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 10,
    color: '#64748B',
  },

  emptyText: {
    textAlign: 'center',
    marginTop: 60,
    color: '#94A3B8',
    fontSize: 16,
  },
});