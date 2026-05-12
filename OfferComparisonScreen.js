import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { getCurrentAppUser } from '../utils/api';

const COLORS = {
  primary: '#292381',
  background: '#F7F7FA',
  white: '#FFFFFF',
  text: '#070A1C',
  gray: '#7A849B',
  lightGray: '#E3E6EE',
  green: '#20B486',
  yellow: '#F5B93F',
};

export default function MyRequestsScreen({ navigation }) {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('active');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, activeTab, search]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const userData = await getCurrentAppUser();

      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          request_id,
          description,
          severity_level,
          location,
          scheduled_date,
          scheduled_time,
          final_price,
          status,
          created_at,
          category_id,
          selected_technician_id,
          service_categories (
            category_name,
            category_name_ar
          )
        `)
        .eq('customer_id', userData.user_id)
        .order('created_at', { ascending: false });

      if (error) {
        console.log('Requests error:', error.message);
        setRequests([]);
        return;
      }

      setRequests(data || []);
    } catch (err) {
      console.log(err);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let list = [...requests];

    if (activeTab === 'active') {
      list = list.filter(
        item =>
          item.status === 'pending' ||
          item.status === 'accepted' ||
          item.status === 'in_progress'
      );
    } else {
      list = list.filter(
        item =>
          item.status === 'completed' ||
          item.status === 'cancelled'
      );
    }

    if (search.trim()) {
      const keyword = search.toLowerCase();
      list = list.filter(item => {
        const serviceName = item.service_categories?.category_name || '';
        const location = item.location || '';
        const id = String(item.request_id || '');

        return (
          serviceName.toLowerCase().includes(keyword) ||
          location.toLowerCase().includes(keyword) ||
          id.includes(keyword)
        );
      });
    }

    setFilteredRequests(list);
  };

  const getServiceTitle = item => {
    const name = item.service_categories?.category_name || 'Service';

    if (name === 'Electrical Services') return 'ELECTRICAL REPAIR';
    if (name === 'Plumbing') return 'PLUMBING INSPECTION';
    if (name === 'HVAC') return 'AC REPAIR';
    if (name === 'Appliance Repair') return 'APPLIANCE REPAIR';

    return name.toUpperCase();
  };

  const getCategoryText = item => {
    return item.service_categories?.category_name || 'General';
  };

  const getIcon = item => {
    const name = item.service_categories?.category_name;

    if (name === 'Electrical Services') {
      return <FontAwesome5 name="bolt" size={24} color={COLORS.primary} />;
    }

    if (name === 'Plumbing') {
      return <MaterialIcons name="plumbing" size={28} color={COLORS.primary} />;
    }

    if (name === 'HVAC') {
      return <Ionicons name="snow" size={28} color={COLORS.primary} />;
    }

    return <MaterialIcons name="kitchen" size={27} color={COLORS.primary} />;
  };

  const getStatusStyle = status => {
    if (status === 'completed') {
      return {
        text: 'COMPLETED',
        bg: '#D8F8EA',
        color: '#159B6C',
      };
    }

    if (status === 'pending') {
      return {
        text: 'PENDING',
        bg: '#FFF1C7',
        color: '#D29000',
      };
    }

    if (status === 'accepted') {
      return {
        text: 'TECHNICIAN ASSIGNED',
        bg: '#ECEAF8',
        color: COLORS.primary,
      };
    }

    if (status === 'in_progress') {
      return {
        text: 'IN PROGRESS',
        bg: '#D8F8EA',
        color: '#159B6C',
      };
    }

    if (status === 'cancelled') {
      return {
        text: 'CANCELLED',
        bg: '#FFE1E1',
        color: '#E53935',
      };
    }

    return {
      text: status?.toUpperCase() || 'PENDING',
      bg: '#ECEAF8',
      color: COLORS.primary,
    };
  };

  const formatDateTime = item => {
    if (!item.scheduled_date) {
      return 'No scheduled date';
    }

    return `${item.scheduled_date} - ${item.scheduled_time || ''}`;
  };

  const actionText = status => {
    if (status === 'accepted') return 'Track Request';
    if (status === 'in_progress') return 'Track Live';
    return 'View Details';
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIcon}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={28} color={COLORS.primary} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>My Requests</Text>

        <View style={styles.headerIcon}>
          <Ionicons name="search" size={26} color={COLORS.primary} />
        </View>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={20} color="#9AA6B8" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search requests..."
          placeholderTextColor="#9AA6B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.activeTab]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
            Active
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.activeTab]}
          onPress={() => setActiveTab('completed')}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredRequests.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="document-text-outline" size={60} color="#B7C0CE" />
            <Text style={styles.emptyText}>No requests found</Text>
          </View>
        ) : (
          filteredRequests.map(item => {
            const statusStyle = getStatusStyle(item.status);

            return (
              <TouchableOpacity
                key={item.request_id}
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => {
                  // لاحقًا تقدرين تربطينها بصفحة تفاصيل الطلب
                  console.log('Request ID:', item.request_id);
                }}
              >
                <View style={styles.cardTop}>
                  <View style={styles.iconBox}>{getIcon(item)}</View>

                  <View style={styles.requestInfo}>
                    <Text style={styles.serviceTitle}>{getServiceTitle(item)}</Text>
                    <Text style={styles.requestId}>#MS-{item.request_id}</Text>
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                    <Text style={[styles.statusText, { color: statusStyle.color }]}>
                      {statusStyle.text}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="calendar" size={17} color="#7A849B" />
                  <Text style={styles.infoText}>{formatDateTime(item)}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Ionicons name="location" size={17} color="#7A849B" />
                  <Text style={styles.infoText}>{item.location || 'No location'}</Text>
                </View>

                <View style={styles.line} />

                <View style={styles.cardBottom}>
                  <Text style={styles.categoryText}>
                    Category: <Text style={styles.categoryBold}>{getCategoryText(item)}</Text>
                  </Text>

                  <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate(item.status === 'completed' ? 'RequestDetails' : 'RequestTracking', { requestId: item.request_id })}>
                    <Text style={styles.detailsText}>
                      {actionText(item.status)}  ›
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loading: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    height: 72,
    paddingHorizontal: 18,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  searchBox: {
    marginHorizontal: 22,
    marginTop: 14,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: COLORS.text,
  },
  tabs: {
    flexDirection: 'row',
    marginTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8B96A8',
  },
  activeTabText: {
    color: COLORS.primary,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 22,
    paddingBottom: 110,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 20,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#EDEBF3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  requestInfo: {
    flex: 1,
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  requestId: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  infoText: {
    fontSize: 15,
    color: '#7A849B',
    marginLeft: 10,
    flex: 1,
  },
  line: {
    height: 1,
    backgroundColor: COLORS.lightGray,
    marginTop: 16,
  },
  cardBottom: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 13,
    color: '#A5AFC1',
    flex: 1,
  },
  categoryBold: {
    color: '#64748B',
    fontWeight: '700',
  },
  detailsText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 90,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#9AA6B8',
    marginTop: 16,
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 10,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
  },
  navLabel: {
    fontSize: 9,
    color: '#A5AFC1',
    fontWeight: '800',
    marginTop: 4,
  },
  navLabelActive: {
    color: COLORS.primary,
  },
});