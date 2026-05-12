//new request 
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
 ScrollView,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { supabase } from '../lib/supabase';
import { getCurrentCustomerId as getLoggedCustomerId, getSavedAddresses, addSavedAddress, createNotification } from '../utils/api';
let MapView = null;
let Marker = null;

if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default || Maps;
  Marker = Maps.Marker;
}
export default function NewRequest({ route, navigation }) {
  const service = route.params?.service;
  const selectedService = route.params?.selectedService;
  const requestType = route.params?.requestType || 'direct_booking';

  const [page, setPage] = useState(route.params?.startPage || 1);

  const draft = route.params?.requestDraft || {};
  const selectedTechnician = route.params?.technician || null;
  const [issueTitle, setIssueTitle] = useState(draft.issueTitle || selectedService?.title || '');
  const [description, setDescription] = useState(draft.description || '');
  const [images, setImages] = useState(draft.images || []);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [appointmentType, setAppointmentType] = useState('schedule');
  const [monthDate, setMonthDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState('11:30:00');
  const [notes, setNotes] = useState('');

  const [city, setCity] = useState('Dammam');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [building, setBuilding] = useState('');

  const [latitude, setLatitude] = useState(26.4207);
  const [longitude, setLongitude] = useState(50.0888);

  const [loading, setLoading] = useState(false);

  const times = [
    { label: '09:00 AM', value: '09:00:00' },
    { label: '11:30 AM', value: '11:30:00' },
    { label: '02:00 PM', value: '14:00:00' },
    { label: '04:30 PM', value: '16:30:00' },
  ];

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const prevMonth = () => {
    setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1));
  };

  const getMonthDays = () => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const daysCount = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 1; i <= daysCount; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const addImageUri = (uri) => {
    if (images.length >= 6) {
      Alert.alert('Limit', 'You can add up to 6 photos');
      return;
    }
    setImages((prev) => [...prev, uri]);
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission Required', 'Please allow access to your photo library');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        addImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Image Error', error.message);
    }
  };

  const openCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission Required', 'Please allow camera access');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length > 0) {
        addImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Camera Error', error.message);
    }
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const getCurrentLocation = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission Required', 'Please allow location access');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});

      setLatitude(loc.coords.latitude);
      setLongitude(loc.coords.longitude);

      const address = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (address.length > 0) {
        setCity(address[0].city || address[0].subregion || 'Dammam');
        setArea(address[0].district || address[0].region || '');
        setStreet(address[0].street || '');
      }

      Alert.alert('Location Selected', 'Your current location has been added');
    } catch (error) {
      Alert.alert('Location Error', error.message);
    }
  };

  const goNextFromStep1 = () => {
    if (!issueTitle.trim() || !description.trim()) {
      Alert.alert('Missing Data', 'Please fill issue title and description');
      return;
    }
    navigation.navigate('ChooseTechnician', {
      categoryId: service?.category_id,
      requestType,
      service,
      selectedService,
      requestDraft: { issueTitle, description, images },
    });
  };

  React.useEffect(() => {
    if (page === 3) {
      (async () => {
        try {
          const customerId = await getLoggedCustomerId();
          const list = await getSavedAddresses(customerId);
          setSavedAddresses(list);
        } catch (e) {}
      })();
    }
  }, [page]);

  const applySavedAddress = (addr) => {
    setSelectedAddressId(addr.address_id);
    setCity(addr.city || 'Dammam');
    setArea(addr.area || '');
    setStreet(addr.street || addr.full_address || '');
    setBuilding(addr.building || '');
  };

  const getCurrentCustomerId = async () => {
    return getLoggedCustomerId();
  };

  const sendRequest = async () => {
    if (!city.trim() || !area.trim() || !street.trim()) {
      Alert.alert('Missing Location', 'Please fill city, area, and street');
      return;
    }

    try {
      setLoading(true);

      const customerId = await getCurrentCustomerId();

      const fullLocation =
  `${city}, ${area}, ${street}${building ? ', Building: ' + building : ''}`;

if (!service?.category_id || service?.category_id === 0) {
  Alert.alert('Error', 'Please choose a valid service category');
  return;
}

      const requestData = {
        customer_id: customerId,
        category_id: service?.category_id,
        selected_technician_id: selectedTechnician?.technician_id || null,
        request_type: requestType,
        description:
          `Service: ${selectedService?.title || service?.category_name || 'General Request'}\n` +
          `Issue Title: ${issueTitle}\n` +
          `Description: ${description}` +
          `${notes ? `\nNotes: ${notes}` : ''}` +
          `\nAppointment Type: ${appointmentType}`,
        problem_images_urls: images,
        severity_level: 'medium',
        location: fullLocation,
        scheduled_date:
          appointmentType === 'asap' ? formatDate(new Date()) : formatDate(selectedDate),
        scheduled_time: appointmentType === 'asap' ? null : selectedTime,
        final_price: null,
        status: selectedTechnician ? 'accepted' : 'pending',
        promo_code: null,
      };

      const { data, error } = await supabase
        .from('service_requests')
        .insert([requestData])
        .select('request_id')
        .single();

      if (error) throw error;

      if (!selectedAddressId) {
        await addSavedAddress(customerId, { label: 'Service Location', city, area, street, building, full_address: fullLocation });
      }
      await createNotification(customerId, 'request_created', 'Request submitted', 'Your request was submitted and is waiting for technician confirmation.', data.request_id);
      if (selectedTechnician?.technician_id) {
        await createNotification(customerId, 'request_accepted', 'Technician selected', `${selectedTechnician.users?.full_name || 'Technician'} has been assigned to your request.`, data.request_id);
      }

  if (requestType === 'inspection') {
    const chosenTechId = selectedTechnician?.technician_id;
    const { data: techs } = chosenTechId ? { data: [{ technician_id: chosenTechId }] } : await supabase
      .from('technicians')
      .select('technician_id')
      .eq('verification_status', 'approved')
      .limit(1);
    if (techs?.[0]?.technician_id) {
      await supabase.from('inspection_requests').insert([{
        customer_id: customerId,
        technician_id: techs[0].technician_id,
        category_id: service?.category_id,
        scheduled_date: requestData.scheduled_date,
        scheduled_time: requestData.scheduled_time || '09:00:00',
        location: fullLocation,
        problem_description: requestData.description,
        inspection_fee: 75,
        linked_service_request_id: data.request_id,
        status: selectedTechnician ? 'confirmed' : 'pending',
      }]);
    }
    navigation.replace('RequestSubmitted', { requestId: data.request_id });
  } else {
    navigation.replace('RequestSubmitted', { requestId: data.request_id });
  }
    } catch (error) {
      Alert.alert('Database Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const Header = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => (page === 1 ? navigation.goBack() : setPage(page - 1))}>
        <Ionicons name="arrow-back" size={25} color="#18213A" />
      </TouchableOpacity>

      <View style={styles.headerText}>
        <Text style={styles.title}>
          {page === 1 ? selectedService?.title || 'New Request' : page === 2 ? 'Schedule' : 'Location'}
        </Text>
        {page === 1 && <Text style={styles.subtitle}>New repair request</Text>}
      </View>

      <Text style={styles.stepTop}>STEP {page} OF 3</Text>
    </View>
  );

  const StepRow = ({ label }) => (
    <>
      <View style={styles.row}>
        <Text style={styles.stepText}>{label}</Text>
        <Text style={styles.gray}>
          {page === 1 ? 'Details' : page === 2 ? 'Schedule' : 'Location'}
        </Text>
      </View>

      <View style={styles.progress}>
        <View
          style={[
            styles.progressFill,
            { width: page === 1 ? '33%' : page === 2 ? '66%' : '100%' },
          ]}
        />
      </View>
    </>
  );

  return (
    <View style={styles.container}>
      <Header />

      {page === 1 && (
        <ScrollView contentContainerStyle={styles.content}>
          <StepRow label="Step 1 of 3" />

          <Text style={styles.label}>Issue title</Text>
          <TextInput
            style={styles.input}
            placeholder="Water leak under sink"
            placeholderTextColor="#B8C1D1"
            value={issueTitle}
            onChangeText={setIssueTitle}
          />

          <Text style={styles.label}>Describe the problem</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Provide as much detail as possible about the issue..."
            placeholderTextColor="#B8C1D1"
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <View style={styles.row}>
            <Text style={styles.label}>Add photos</Text>
            <Text style={styles.optional}>Optional up to 6</Text>
          </View>

          <View style={styles.photos}>
            <TouchableOpacity style={styles.addPhoto} onPress={openCamera}>
              <Ionicons name="camera" size={25} color="#292381" />
              <Text style={styles.addText}>CAMERA</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.addPhoto} onPress={pickImage}>
              <Ionicons name="image" size={25} color="#292381" />
              <Text style={styles.addText}>GALLERY</Text>
            </TouchableOpacity>

            {images.map((img, index) => (
              <View key={index} style={styles.imageBox}>
                <Image source={{ uri: img }} style={styles.photo} />
                <TouchableOpacity style={styles.removeBtn} onPress={() => removeImage(index)}>
                  <Ionicons name="close" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={goNextFromStep1}>
            <Text style={styles.buttonText}>Next</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {page === 2 && (
        <ScrollView contentContainerStyle={styles.content}>
          <StepRow label="Step 2 of 3" />
          {selectedTechnician && (
            <View style={styles.addressCard}>
              <Ionicons name="person" size={24} color="#292381" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.optionTitle}>{selectedTechnician.users?.full_name || 'Selected technician'}</Text>
                <Text style={styles.gray}>⭐ {selectedTechnician.average_rating || '-'} • {selectedTechnician.experience_years || 0}+ years</Text>
              </View>
            </View>
          )}

          <Text style={styles.section}>APPOINTMENT TYPE</Text>

          <TouchableOpacity
            style={[styles.option, appointmentType === 'asap' && styles.activeOption]}
            onPress={() => setAppointmentType('asap')}
          >
            <View style={[styles.radio, appointmentType === 'asap' && styles.radioOn]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>ASAP (Earliest available)</Text>
              <Text style={styles.gray}>Technician typically arrives within 2-4 hours</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.option, appointmentType === 'schedule' && styles.activeOption]}
            onPress={() => setAppointmentType('schedule')}
          >
            <View style={[styles.radio, appointmentType === 'schedule' && styles.radioOn]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>Choose date & time</Text>
              <Text style={styles.gray}>Select a specific window that fits your schedule</Text>
            </View>
          </TouchableOpacity>

          {appointmentType === 'schedule' && (
            <View style={styles.calendar}>
              <View style={styles.monthRow}>
                <Text style={styles.calendarTitle}>Select Date</Text>

                <View style={styles.monthControl}>
                  <TouchableOpacity onPress={prevMonth}>
                    <Ionicons name="chevron-back" size={22} color="#292381" />
                  </TouchableOpacity>

                  <Text style={styles.calendarTitle}>
                    {monthNames[monthDate.getMonth()]} {monthDate.getFullYear()}
                  </Text>

                  <TouchableOpacity onPress={nextMonth}>
                    <Ionicons name="chevron-forward" size={22} color="#292381" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.week}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <Text key={i} style={styles.weekText}>{d}</Text>
                ))}
              </View>

              <View style={styles.days}>
                {getMonthDays().map((date) => {
                  const isSelected = formatDate(date) === formatDate(selectedDate);

                  return (
                    <TouchableOpacity
                      key={date.toString()}
                      style={[styles.day, isSelected && styles.selectedDay]}
                      onPress={() => setSelectedDate(date)}
                    >
                      <Text style={[styles.dayText, isSelected && styles.selectedDayText]}>
                        {date.getDate()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.line} />

              <Text style={styles.timeTitle}>Available Time Slots</Text>

              <View style={styles.times}>
                {times.map((time) => (
                  <TouchableOpacity
                    key={time.value}
                    style={[styles.time, selectedTime === time.value && styles.selectedTime]}
                    onPress={() => setSelectedTime(time.value)}
                  >
                    <Text style={[styles.timeText, selectedTime === time.value && styles.selectedTimeText]}>
                      {time.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <Text style={styles.section}>NOTES FOR TECHNICIAN (OPTIONAL)</Text>
          <TextInput
            style={styles.notes}
            placeholder="e.g., Door code is 1234, please call 5 minutes before arrival..."
            placeholderTextColor="#B8C1D1"
            value={notes}
            onChangeText={setNotes}
            multiline
          />

          <TouchableOpacity style={styles.button} onPress={() => setPage(3)}>
            <Text style={styles.buttonText}>Next</Text>
            <Ionicons name="arrow-forward" size={22} color="#fff" />
          </TouchableOpacity>
        </ScrollView>
      )}

      {page === 3 && (
        <ScrollView contentContainerStyle={styles.content}>
          <StepRow label="Step 3 of 3" />

          {savedAddresses.length > 0 && (
            <View style={{ marginBottom: 18 }}>
              <Text style={styles.section}>SAVED ADDRESSES</Text>
              {savedAddresses.map((addr) => (
                <TouchableOpacity key={addr.address_id} style={[styles.addressCard, selectedAddressId === addr.address_id && styles.activeOption]} onPress={() => applySavedAddress(addr)}>
                  <Ionicons name="location" size={22} color="#292381" />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.optionTitle}>{addr.label}</Text>
                    <Text style={styles.gray}>{addr.full_address}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <TouchableOpacity style={styles.locationButton} onPress={getCurrentLocation}>
            <Ionicons name="locate" size={20} color="#FFFFFF" />
            <Text style={styles.locationButtonText}>Use Current Location</Text>
          </TouchableOpacity>

          <View style={styles.addressCard}>
            <Ionicons name="home" size={24} color="#292381" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.optionTitle}>Home</Text>
              <Text style={styles.gray}>
                {city || 'City'}, {area || 'Area'}, {street || 'Street'}
              </Text>
            </View>
            <Ionicons name="create" size={22} color="#292381" />
          </View>

      <View style={styles.mapBox}>
  {Platform.OS === 'web' || !MapView || !Marker ? (
    <View style={styles.mapFallback}>
      <Ionicons name="location" size={42} color="#292381" />
      <Text style={styles.gray}>
        Map preview works on mobile only
      </Text>
    </View>
  ) : (
    <MapView
      style={styles.map}
      initialRegion={{
        latitude: latitude || 26.4207,
        longitude: longitude || 50.0888,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
    >
      <Marker
        coordinate={{
          latitude: latitude || 26.4207,
          longitude: longitude || 50.0888,
        }}
      />
    </MapView>
  )}
</View>

          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="Dammam" />

          <Text style={styles.label}>Area</Text>
          <TextInput style={styles.input} value={area} onChangeText={setArea} placeholder="Business Bay" />

          <View style={styles.twoCols}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.label}>Street</Text>
              <TextInput style={styles.input} value={street} onChangeText={setStreet} placeholder="Al Safa St." />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Building</Text>
              <TextInput style={styles.input} value={building} onChangeText={setBuilding} placeholder="Villa 24" />
            </View>
          </View>

          <TouchableOpacity style={styles.button} onPress={sendRequest} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.buttonText}>Submit Repair Request</Text>
                <Ionicons name="arrow-forward" size={22} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

const purple = '#292381';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

  header: {
    height: 112,
    paddingTop: 52,
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF0F5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerText: { flex: 1, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#18213A' },
  subtitle: { fontSize: 13, color: '#9AA6B8', marginTop: 3 },

  stepTop: {
    width: 85,
    fontSize: 11,
    color: '#7A849B',
    fontWeight: 'bold',
    textAlign: 'right',
  },

  content: { padding: 22, paddingBottom: 48 },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  stepText: { color: purple, fontWeight: 'bold' },
  gray: { color: '#7A849B', fontSize: 13 },

  progress: {
    height: 7,
    backgroundColor: '#EEF0F7',
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 25,
  },

  progressFill: {
    height: 7,
    backgroundColor: purple,
    borderRadius: 10,
  },

  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#5F687A',
    marginTop: 18,
    marginBottom: 10,
  },

  input: {
    height: 58,
    borderRadius: 22,
    backgroundColor: '#FAFBFD',
    borderWidth: 1,
    borderColor: '#E8ECF3',
    paddingHorizontal: 18,
    fontSize: 15,
  },

  textArea: {
    height: 120,
    borderRadius: 22,
    backgroundColor: '#FAFBFD',
    borderWidth: 1,
    borderColor: '#E8ECF3',
    padding: 18,
    fontSize: 15,
    textAlignVertical: 'top',
  },

  optional: {
    color: '#B8C1D1',
    fontSize: 12,
    marginTop: 18,
  },

  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  addPhoto: {
    width: 90,
    height: 90,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#DDE3ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginBottom: 12,
  },

  addText: {
    color: purple,
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 5,
  },

  imageBox: { position: 'relative' },

  photo: {
    width: 90,
    height: 90,
    borderRadius: 22,
    marginRight: 12,
    marginBottom: 12,
  },

  removeBtn: {
    position: 'absolute',
    top: 5,
    right: 17,
    backgroundColor: '#EF3D4A',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  button: {
    height: 58,
    backgroundColor: purple,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 35,
    flexDirection: 'row',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginRight: 8,
  },

  section: {
    color: '#7A849B',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 14,
  },

  option: {
    borderWidth: 1,
    borderColor: '#E2E6EF',
    borderRadius: 24,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },

  activeOption: {
    borderColor: purple,
    backgroundColor: '#FAFAFF',
    borderWidth: 2,
  },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#D2D9E6',
    marginRight: 16,
  },

  radioOn: {
    borderColor: purple,
    backgroundColor: purple,
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18213A',
  },

  calendar: {
    borderWidth: 1,
    borderColor: '#E5EAF2',
    borderRadius: 24,
    padding: 18,
    backgroundColor: '#FAFBFD',
    marginTop: 8,
    marginBottom: 24,
  },

  monthRow: {
    marginBottom: 10,
  },

  monthControl: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  calendarTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18213A',
    marginBottom: 12,
  },

  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
  },

  weekText: {
    width: '14.28%',
    textAlign: 'center',
    color: '#9AA6B8',
    fontWeight: 'bold',
  },

  days: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  day: {
    width: '14.28%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  selectedDay: {
    backgroundColor: purple,
    borderRadius: 19,
  },

  dayText: {
    color: '#18213A',
    fontWeight: 'bold',
  },

  selectedDayText: {
    color: '#FFFFFF',
  },

  line: {
    height: 1,
    backgroundColor: '#E5EAF2',
    marginVertical: 14,
  },

  timeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18213A',
    marginBottom: 12,
  },

  times: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  time: {
    backgroundColor: '#F1F3F8',
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 16,
    marginRight: 9,
    marginBottom: 10,
  },

  selectedTime: { backgroundColor: purple },

  timeText: {
    color: '#7A849B',
    fontWeight: 'bold',
  },

  selectedTimeText: { color: '#FFFFFF' },

  notes: {
    height: 85,
    borderRadius: 18,
    backgroundColor: '#FAFBFD',
    borderWidth: 1,
    borderColor: '#E8ECF3',
    padding: 15,
    textAlignVertical: 'top',
  },

  locationButton: {
    height: 48,
    backgroundColor: '#292381',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },

  locationButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },

  addressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEF0F5',
    marginBottom: 14,
  },

  mapBox: {
    height: 150,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#EAF7FA',
    marginBottom: 8,
  },

  map: {
    width: '100%',
    height: '100%',
  },
  mapFallback: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
},

  twoCols: {
    flexDirection: 'row',
  },
});