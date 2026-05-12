import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../lib/supabase';
import { getCurrentAppUser } from '../utils/api';
import { clearCurrentUser } from '../utils/session';

const COLORS = {
  primary: '#262078',
  background: '#F7F7FA',
  white: '#FFFFFF',
  text: '#070A1C',
  gray: '#7A849B',
  lightGray: '#EEF0F5',
  danger: '#FF4D4F',
};

export default function ProfileScreen({ navigation }) {
  const [name, setName] = useState('User');
  const [email, setEmail] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [loadingImage, setLoadingImage] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const user = await getCurrentAppUser();
      setName(user.full_name || 'User');
      setEmail(user.email || '');
      setProfileImage(user.profile_image_url || null);
    } catch (error) {
      console.log(error);
    }
  };

  const pickProfileImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert('Permission required', 'Please allow access to your photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const imageUri = result.assets[0].uri;
      setProfileImage(imageUri);
      setLoadingImage(true);

      const user = await getCurrentAppUser();

      const { error } = await supabase
        .from('users')
        .update({ profile_image_url: imageUri })
        .eq('user_id', user.user_id);

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }

      Alert.alert('Saved', 'Profile photo updated successfully.');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoadingImage(false);
    }
  };

  const handleLogout = async () => {
    clearCurrentUser();
    await supabase.auth.signOut();

    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>Profile</Text>

        <View style={styles.avatarContainer}>
          <Image
            source={
              profileImage
                ? { uri: profileImage }
                : { uri: 'https://via.placeholder.com/300/EEE/262078?text=User' }
            }
            style={styles.avatar}
          />

          <TouchableOpacity style={styles.editAvatar} onPress={pickProfileImage}>
            {loadingImage ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Ionicons name="pencil" size={20} color={COLORS.white} />
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{email || 'No email found'}</Text>

        <View style={styles.accountBadge}>
          <Text style={styles.accountText}>ACCOUNT ID: #MS-8821</Text>
        </View>

        <Text style={styles.sectionTitle}>GENERAL SETTINGS</Text>

        <MenuItem
          icon="person"
          title="Personal Information"
          subtitle="Manage your name and contact data"
          onPress={() => navigation.navigate('PersonalInformation')}
        />

        <MenuItem
          icon="location"
          title="Saved Addresses"
          subtitle="Home, office and other locations"
          onPress={() => navigation.navigate('SavedAddresses')}
        />


        <MenuItem
          icon="star"
          title="My Ratings"
          subtitle="Your completed service reviews"
          onPress={() => navigation.navigate('MyRatings')}
        />

        <Text style={styles.sectionTitle}>SUPPORT & LEGAL</Text>

        <MenuItem
          icon="help-circle"
          title="Help & Support"
          subtitle="FAQs and customer service"
          onPress={() => navigation.navigate('HelpSupport')}
        />

        <MenuItem
          icon="shield-checkmark"
          title="Terms & Privacy"
          subtitle="Legal documents and data usage"
          onPress={() => navigation.navigate('TermsConditions')}
        />

        <TouchableOpacity style={styles.logoutCard} onPress={handleLogout}>
          <View style={[styles.iconBox, styles.logoutIcon]}>
            <Ionicons name="log-out-outline" size={24} color={COLORS.danger} />
          </View>

          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>


    </View>
  );
}

function MenuItem({ icon, title, subtitle, onPress }) {
  return (
    <TouchableOpacity style={styles.menuCard} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={24} color={COLORS.primary} />
      </View>

      <View style={styles.menuTextBox}>
        <Text style={styles.menuTitle}>{title}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={22} color="#C3CAD6" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: {
    paddingHorizontal: 24,
    paddingTop: 74,
    paddingBottom: 110,
  },
  headerTitle: {
    textAlign: 'center',
    color: COLORS.primary,
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 28,
  },
  avatarContainer: {
    alignSelf: 'center',
    position: 'relative',
  },
  avatar: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 4,
    borderColor: COLORS.white,
    backgroundColor: '#E8E6F1',
  },
  editAvatar: {
    position: 'absolute',
    right: 2,
    bottom: 8,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  name: {
    textAlign: 'center',
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 18,
  },
  email: {
    textAlign: 'center',
    fontSize: 15,
    color: COLORS.gray,
    marginTop: 6,
  },
  accountBadge: {
    alignSelf: 'center',
    backgroundColor: '#ECEAF8',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 14,
  },
  accountText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    color: '#A0A9BB',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 34,
    marginBottom: 14,
  },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    padding: 17,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 22,
    backgroundColor: '#F0F1F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuTextBox: { flex: 1 },
  menuTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  menuSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 4,
    lineHeight: 18,
  },
  logoutCard: {
    backgroundColor: '#FFF0F0',
    borderRadius: 26,
    padding: 17,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutIcon: { backgroundColor: '#FFDCDC' },
  logoutText: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.danger,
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
  navLabelActive: { color: COLORS.primary },
});