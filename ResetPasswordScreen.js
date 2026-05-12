import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../constants/colors';

const CATEGORIES = [
  'Technical issue',
  'Payment issue',
  'Technician problem',
  'Request problem',
  'Account issue',
  'Other',
];

export default function ReportProblemScreen({ navigation }) {
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access to your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const submitReport = () => {
    if (!category) {
      Alert.alert('Missing category', 'Please select a problem category.');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Missing description', 'Please describe what happened.');
      return;
    }

    Alert.alert('Report submitted', 'Your report has been sent successfully.');
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={30} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report a Problem</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            We're sorry you’re having trouble. Please provide details below and our team will look into it as soon as possible.
          </Text>
        </View>

        <Text style={styles.label}>Problem Category</Text>
        <TouchableOpacity style={styles.selectBox} onPress={() => setModalVisible(true)}>
          <Text style={[styles.selectText, !category && { color: '#050816' }]}>
            {category || 'Select a category'}
          </Text>
          <Ionicons name="chevron-down" size={28} color={colors.primary} />
        </TouchableOpacity>

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Please describe what happened in detail..."
          placeholderTextColor="#7A849B"
          multiline
          textAlignVertical="top"
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.label}>Upload Screenshots (Optional)</Text>
        <View style={styles.uploadRow}>
          <TouchableOpacity style={styles.addPhotoBox} onPress={pickImage}>
            <Ionicons name="image-outline" size={38} color="#9AA7BA" />
            <Text style={styles.addPhotoText}>Add photo</Text>
          </TouchableOpacity>

          {image && (
            <View style={styles.previewWrapper}>
              <Image source={{ uri: image }} style={styles.previewImage} />
              <TouchableOpacity style={styles.removeBtn} onPress={() => setImage(null)}>
                <Ionicons name="close" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={submitReport}>
          <Text style={styles.submitText}>Submit report</Text>
          <Ionicons name="send" size={28} color={colors.white} />
        </TouchableOpacity>

        <Text style={styles.footerText}>
          By submitting this report, you agree to share diagnostic information about your device with the Musaeid support team.
        </Text>
      </ScrollView>

      <Modal transparent visible={modalVisible} animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <View style={styles.modalBox}>
            {CATEGORIES.map(item => (
              <TouchableOpacity
                key={item}
                style={styles.modalItem}
                onPress={() => {
                  setCategory(item);
                  setModalVisible(false);
                }}
              >
                <Text style={styles.modalText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    height: 95,
    paddingTop: 40,
    paddingHorizontal: 28,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { fontSize: 30, fontWeight: '800', color: '#050816' },
  content: { padding: 28, paddingBottom: 35 },
  noticeBox: { backgroundColor: '#EDEBF3', borderRadius: 34, padding: 28, marginBottom: 45 },
  noticeText: { fontSize: 24, color: '#2F3C55', lineHeight: 40 },
  label: { fontSize: 24, fontWeight: '600', color: '#050816', marginBottom: 16, marginTop: 20 },
  selectBox: {
    height: 92,
    borderRadius: 36,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#DDE3ED',
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: { fontSize: 25, color: colors.text },
  textArea: {
    height: 270,
    backgroundColor: colors.white,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: '#DDE3ED',
    padding: 28,
    fontSize: 25,
    color: colors.text,
  },
  uploadRow: { flexDirection: 'row', gap: 24, marginTop: 8 },
  addPhotoBox: {
    width: 200,
    height: 200,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#DDE3ED',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  addPhotoText: { fontSize: 17, color: '#9AA7BA', marginTop: 8 },
  previewWrapper: { width: 200, height: 200 },
  previewImage: { width: 200, height: 200, borderRadius: 24 },
  removeBtn: {
    position: 'absolute',
    top: -12,
    right: -12,
    backgroundColor: '#EF4444',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    height: 92,
    borderRadius: 36,
    backgroundColor: colors.primary,
    marginTop: 80,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  submitText: { fontSize: 27, fontWeight: '800', color: colors.white },
  footerText: {
    textAlign: 'center',
    fontSize: 20,
    color: '#7A849B',
    lineHeight: 28,
    marginTop: 30,
    paddingHorizontal: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    justifyContent: 'center',
    padding: 28,
  },
  modalBox: { backgroundColor: colors.white, borderRadius: 24, paddingVertical: 10 },
  modalItem: { paddingVertical: 18, paddingHorizontal: 22 },
  modalText: { fontSize: 20, color: colors.text },
});