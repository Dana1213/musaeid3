import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';

const SERVICES = [
  { category_id: 1, category_name: 'Electrical Services', title: 'Electrical Inspection', type: 'electrical' },
  { category_id: 2, category_name: 'Plumbing', title: 'Plumbing Inspection', type: 'plumbing' },
  { category_id: 3, category_name: 'HVAC', title: 'AC Inspection', type: 'hvac' },
  { category_id: 4, category_name: 'Appliance Repair', title: 'Appliance Inspection', type: 'appliance' },
];

export default function InspectionCategory({ navigation }) {
  const renderIcon = (type) => {
    if (type === 'electrical') return <FontAwesome5 name="bolt" size={23} color="#292381" />;
    if (type === 'plumbing') return <MaterialIcons name="plumbing" size={27} color="#292381" />;
    if (type === 'hvac') return <Ionicons name="snow" size={27} color="#292381" />;
    return <MaterialIcons name="kitchen" size={27} color="#292381" />;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Inspection Type</Text>
      <Text style={styles.subtitle}>Select the service category for your inspection service</Text>

      {SERVICES.map((item) => (
        <TouchableOpacity
          key={item.category_id}
          style={styles.card}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('NewRequest', {
              service: {
                category_id: item.category_id,
                category_name: item.category_name,
              },
              selectedService: {
                title: item.title,
              },
              requestType: 'inspection',
            })
          }
        >
          <View style={styles.iconBox}>{renderIcon(item.type)}</View>

          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardText}>{item.category_name}</Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color="#9AA6B8" />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F6F8',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#18213A',
  },
  subtitle: {
    color: '#7A849B',
    marginTop: 6,
    marginBottom: 22,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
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
    marginRight: 14,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#18213A',
  },
  cardText: {
    color: '#7A849B',
    marginTop: 3,
  },
});