/**
 * Tabs Layout
 */

import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { Slot, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const MENU = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'cases', label: 'Cases', icon: 'briefcase' },
  { key: 'assigned-cases', label: 'Assigned Cases', icon: 'list' },
  { key: 'files', label: 'Files', icon: 'folder' },
  { key: 'work', label: 'Work', icon: 'checkmark-circle' },
  { key: 'calendar', label: 'Calendar', icon: 'calendar' },
  { key: 'filing-data', label: 'Filing Data', icon: 'document-text' },
  { key: 'chat', label: 'Chat', icon: 'chatbubbles' },
  { key: 'chatbot', label: 'AI Assistant', icon: 'chatbubble-ellipses' },
];

export default function SidebarLayout() {
  const { colors } = useTheme();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const widthAnim = useRef(new Animated.Value(80)).current;

  const toggle = () => {
    const toValue = collapsed ? 80 : 240;
    Animated.timing(widthAnim, { toValue, duration: 240, useNativeDriver: false }).start();
    setCollapsed((s) => !s);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Animated.View style={[styles.sidebar, { backgroundColor: colors.card, width: widthAnim }] as any}>
        <TouchableOpacity style={styles.collapse} onPress={toggle}>
          <Ionicons name={collapsed ? 'chevron-forward' : 'chevron-back'} size={20} color={colors.text} />
        </TouchableOpacity>

        {MENU.map((m) => (
          <TouchableOpacity
            key={m.key}
            style={styles.menuItem}
            onPress={() => router.push(`/tabs/${m.key}` as any)}
          >
            <Ionicons name={m.icon as any} size={24} color={colors.tint} />
            <Animated.View style={{ opacity: collapsed ? 0 : 1, marginTop: 6 }}>
              <Text style={[styles.menuLabel, { color: colors.text }]}>{m.label}</Text>
            </Animated.View>
          </TouchableOpacity>
        ))}
      </Animated.View>

      <View style={styles.content}>
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={toggle} style={styles.hamburger}>
            <Ionicons name="menu" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>MLS App</Text>
        </View>

        <View style={styles.slotContainer}>
          <Slot />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 80, paddingTop: 48, paddingBottom: 16, alignItems: 'center' },
  collapse: { position: 'absolute', right: -12, top: 12, padding: 6, zIndex: 10 },
  menuItem: { width: '100%', paddingVertical: 12, alignItems: 'center' },
  menuLabel: { marginTop: 6, fontSize: 12 },
  content: { flex: 1 },
  headerBar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  hamburger: { padding: 8, marginRight: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  slotContainer: { flex: 1 },
});

