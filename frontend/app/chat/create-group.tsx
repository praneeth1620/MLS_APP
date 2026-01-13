/**
 * Create Group Screen
 */

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CreateGroupScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // In a real app, you would load users from your database
  const [availableMembers] = useState([
    { id: '1', name: 'John Doe', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
  ]);

  const toggleMember = (memberId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    if (selectedMembers.length === 0) {
      Alert.alert('Error', 'Please select at least one member');
      return;
    }

    try {
      setLoading(true);
      const groupId = Date.now().toString();
      const members = [user?.uid, ...selectedMembers];

      await firestoreService.create('chats', groupId, {
        name: groupName,
        isGroup: true,
        members,
        createdBy: user?.uid,
        createdAt: new Date(),
        lastMessageTime: new Date(),
      });

      Alert.alert('Success', 'Group created successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('Error creating group:', error);
      Alert.alert('Error', 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Create Group</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Input
          label="Group Name"
          placeholder="Enter group name"
          value={groupName}
          onChangeText={setGroupName}
        />

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Members</Text>

        {availableMembers.map((member) => (
          <Card
            key={member.id}
            style={styles.memberCard}
            onPress={() => toggleMember(member.id)}
          >
            <View style={styles.memberContent}>
              <View style={[styles.memberAvatar, { backgroundColor: colors.tint + '30' }]}>
                <Ionicons name="person" size={24} color={colors.tint} />
              </View>
              <View style={styles.memberInfo}>
                <Text style={[styles.memberName, { color: colors.text }]}>
                  {member.name}
                </Text>
                <Text style={[styles.memberEmail, { color: colors.icon }]}>
                  {member.email}
                </Text>
              </View>
              <Ionicons
                name={selectedMembers.includes(member.id) ? 'checkmark-circle' : 'ellipse-outline'}
                size={24}
                color={selectedMembers.includes(member.id) ? colors.tint : colors.icon}
              />
            </View>
          </Card>
        ))}

        <Button
          title="Create Group"
          onPress={handleCreateGroup}
          loading={loading}
          fullWidth
          style={styles.createButton}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 12,
  },
  memberCard: {
    marginBottom: 12,
  },
  memberContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  memberEmail: {
    fontSize: 14,
  },
  createButton: {
    marginTop: 24,
    marginBottom: 32,
  },
});

