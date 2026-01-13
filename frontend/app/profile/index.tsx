/**
 * Profile Screen
 */

import { FadeInView } from '@/components/animated/FadeInView';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useUserContext } from '@/context/UserContext';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { profile, updateProfile } = useUserContext();
  const { colors } = useTheme();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phoneNumber || '');
  const [bio, setBio] = useState(profile?.bio || '');

  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        displayName,
        phoneNumber,
        bio,
      });
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth/login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <FadeInView>
          <View style={styles.avatarContainer}>
            {profile?.photoURL ? (
              <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: colors.tint + '30' }]}>
                <Ionicons name="person" size={48} color={colors.tint} />
              </View>
            )}
          </View>
          <Text style={[styles.name, { color: colors.text }]}>
            {profile?.displayName || user?.name || 'User'}
          </Text>

          <Text style={[styles.role, { color: colors.tint }]}>
            {profile?.role || 'User'}
          </Text>
        </FadeInView>
      </View>

      <View style={styles.content}>

        <FadeInView delay={100}>
          <Card style={styles.section}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => setEditModalVisible(true)}
            >
              <Ionicons name="person-outline" size={24} color={colors.tint} />
              <Text style={[styles.menuText, { color: colors.text }]}>Edit Profile</Text>
              <Ionicons name="chevron-forward" size={24} color={colors.icon} />
            </TouchableOpacity>
          </Card>
        </FadeInView>

        {(profile?.role === 'admin' || (user as any)?.role === 'admin') && (
          <FadeInView delay={150}>
            <Card style={styles.section}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/admin/create-user' as any)}
              >
                <Ionicons name="person-add-outline" size={24} color={colors.tint} />
                <Text style={[styles.menuText, { color: colors.text }]}>Create User</Text>
                <Ionicons name="chevron-forward" size={24} color={colors.icon} />
              </TouchableOpacity>
            </Card>
          </FadeInView>
        )}

        <FadeInView delay={200}>
          <Card style={styles.section}>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/calls/voice')}>
              <Ionicons name="call-outline" size={24} color={colors.tint} />
              <Text style={[styles.menuText, { color: colors.text }]}>Voice Call</Text>
              <Ionicons name="chevron-forward" size={24} color={colors.icon} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/calls/video')}>
              <Ionicons name="videocam-outline" size={24} color={colors.tint} />
              <Text style={[styles.menuText, { color: colors.text }]}>Video Call</Text>
              <Ionicons name="chevron-forward" size={24} color={colors.icon} />
            </TouchableOpacity>
          </Card>
        </FadeInView>

        <FadeInView delay={300}>
          <Card style={styles.section}>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="settings-outline" size={24} color={colors.tint} />
              <Text style={[styles.menuText, { color: colors.text }]}>Settings</Text>
              <Ionicons name="chevron-forward" size={24} color={colors.icon} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.menuItem}>
              <Ionicons name="help-circle-outline" size={24} color={colors.tint} />
              <Text style={[styles.menuText, { color: colors.text }]}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={24} color={colors.icon} />
            </TouchableOpacity>
          </Card>
        </FadeInView>

        <FadeInView delay={400}>
          <Button
            title="Sign Out"
            variant="outline"
            onPress={handleSignOut}
            style={styles.signOutButton}
          />
        </FadeInView>
      </View>

      <Modal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        title="Edit Profile"
      >
        <Input
          label="Display Name"
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Enter your name"
        />
        <Input
          label="Phone Number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          placeholder="Enter your phone number"
          keyboardType="phone-pad"
        />
        <Input
          label="Bio"
          value={bio}
          onChangeText={setBio}
          placeholder="Tell us about yourself"
          multiline
          numberOfLines={4}
        />
        <View style={styles.modalActions}>
          <Button
            title="Cancel"
            variant="outline"
            onPress={() => setEditModalVisible(false)}
            style={styles.modalButton}
          />
          <Button
            title="Save"
            onPress={handleSaveProfile}
            style={styles.modalButton}
          />
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 32,
    paddingTop: 60,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    marginBottom: 8,
  },
  role: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  signOutButton: {
    marginTop: 24,
    marginBottom: 32,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});

