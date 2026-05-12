import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

export default function ServiceCategory({ route, navigation }) {
  const { service, requestType } = route.params;
  const [search, setSearch] = useState('');

  const title = service?.category_name || 'Service';

  const servicesByCategory = {
    'Electrical Services': [
      { id: 1, title: 'Light Repair', price: 'Starting from $35', icon: 'bolt' },
      { id: 2, title: 'Socket Installation', price: 'Starting from $50', icon: 'power' },
      { id: 3, title: 'Wiring Repair', price: 'Starting from $90', icon: 'cable' },
      { id: 4, title: 'Breaker Service', price: 'Starting from $80', icon: 'settings' },
    ],
    Plumbing: [
      { id: 1, title: 'Leak Repair', price: 'Starting from $45', icon: 'water' },
      { id: 2, title: 'Pipe Installation', price: 'Starting from $120', icon: 'tools' },
      { id: 3, title: 'Toilet Repair', price: 'Starting from $65', icon: 'restroom' },
      { id: 4, title: 'Water Heater Service', price: 'Starting from $85', icon: 'hot-tub' },
      { id: 5, title: 'Drain Cleaning', price: 'Starting from $55', icon: 'waves' },
      { id: 6, title: 'Faucet Replacement', price: 'Starting from $40', icon: 'faucet' },
    ],
    HVAC: [
      { id: 1, title: 'AC Repair', price: 'Starting from $70', icon: 'snow' },
      { id: 2, title: 'AC Installation', price: 'Starting from $180', icon: 'build' },
      { id: 3, title: 'Filter Cleaning', price: 'Starting from $45', icon: 'air' },
      { id: 4, title: 'Gas Refill', price: 'Starting from $60', icon: 'cloud' },
    ],
    'Appliance Repair': [
      { id: 1, title: 'Washing Machine Repair', price: 'Starting from $75', icon: 'local-laundry-service' },
      { id: 2, title: 'Refrigerator Repair', price: 'Starting from $85', icon: 'kitchen' },
      { id: 3, title: 'Oven Repair', price: 'Starting from $70', icon: 'microwave' },
      { id: 4, title: 'Dishwasher Repair', price: 'Starting from $65', icon: 'countertops' },
    ],
  };

  const list = useMemo(() => {
    const base = servicesByCategory[service?.category_name] || [];
    return base.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()));
  }, [search, service]);

  const showIcon = (item) => {
    if (item.icon === 'water') return <Ionicons name="water" size={25} color="#292381" />;
    if (item.icon === 'tools') return <FontAwesome5 name="tools" size={22} color="#292381" />;
    if (item.icon === 'restroom') return <MaterialIcons name="wc" size={25} color="#292381" />;
    if (item.icon === 'hot-tub') return <FontAwesome5 name="hot-tub" size={22} color="#292381" />;
    if (item.icon === 'waves') return <MaterialIcons name="waves" size={25} color="#292381" />;
    if (item.icon === 'faucet') return <MaterialIcons name="plumbing" size={25} color="#292381" />;
    if (item.icon === 'bolt') return <FontAwesome5 name="bolt" size={23} color="#292381" />;
    if (item.icon === 'power') return <Ionicons name="power" size={24} color="#292381" />;
    if (item.icon === 'cable') return <MaterialIcons name="cable" size={25} color="#292381" />;
    if (item.icon === 'settings') return <Ionicons name="settings" size={24} color="#292381" />;
    if (item.icon === 'snow') return <Ionicons name="snow" size={25} color="#292381" />;
    if (item.icon === 'build') return <Ionicons name="build" size={24} color="#292381" />;
    if (item.icon === 'air') return <MaterialIcons name="air" size={25} color="#292381" />;
    if (item.icon === 'cloud') return <Ionicons name="cloud" size={24} color="#292381" />;
    return <MaterialIcons name={item.icon} size={25} color="#292381" />;
  };

 const openRequest = (selectedService) => {
  navigation.navigate('NewRequest', {
    service,
    selectedService,
    requestType: requestType || 'direct_booking',
  });
};

  return (
    <View style={styles.container}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={25} color="#292381" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 25 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={22} color="#9AA6B8" />
          <TextInput
            placeholder="Search services"
            style={styles.searchInput}
            placeholderTextColor="#9AA6B8"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <Text style={styles.sectionTitle}>COMMON SERVICES</Text>

        {list.map((item) => (
          <TouchableOpacity key={item.id} style={styles.serviceCard} onPress={() => openRequest(item)}>
            <View style={styles.iconBox}>{showIcon(item)}</View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>{item.title}</Text>
              <Text style={styles.servicePrice}>{item.price}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#9AA6B8" />
          </TouchableOpacity>
        ))}

        <View style={styles.guarantee}>
          <Ionicons name="information-circle" size={28} color="#292381" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.guaranteeTitle}>Professional Guarantee</Text>
            <Text style={styles.guaranteeText}>
              All Musaeid services are performed by certified professionals and covered by our service guarantee.
            </Text>
          </View>
        </View>

      <TouchableOpacity
        style={styles.outlineButton}
        onPress={() => navigation.navigate('CustomService')}
      >
        <Text style={styles.outlineButtonText}>Request service not listed</Text>
        <Ionicons name="add" size={22} color="#292381" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.mainButton}
        onPress={() =>
        navigation.navigate('NewRequest', {
        service,
        selectedService: { title: title },
        requestType: requestType || 'open_request',
      })
  }
>
      <Text style={styles.mainButtonText}>Request this category</Text>
     <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
      </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F8' },
  topHeader: {
    height: 82,
    paddingTop: 30,
    paddingHorizontal: 22,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E8EAF0',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#18213A' },
  scroll: { padding: 18, paddingBottom: 35 },
  searchBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    height: 56,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#E9ECF3',
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16 },
  sectionTitle: { color: '#7A849B', fontSize: 14, fontWeight: 'bold', marginBottom: 14 },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#EFEFF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceInfo: { flex: 1, marginLeft: 14 },
  serviceTitle: { fontSize: 17, fontWeight: 'bold', color: '#18213A' },
  servicePrice: { fontSize: 14, color: '#7A849B', marginTop: 3 },
  guarantee: {
    backgroundColor: '#EFEFF8',
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    marginTop: 15,
    marginBottom: 18,
  },
  guaranteeTitle: { color: '#292381', fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  guaranteeText: { color: '#7A849B', fontSize: 14, lineHeight: 20 },
  outlineButton: {
    height: 54,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#292381',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  outlineButtonText: { color: '#292381', fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  mainButton: {
    height: 58,
    backgroundColor: '#292381',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  mainButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold', marginRight: 8 },
});