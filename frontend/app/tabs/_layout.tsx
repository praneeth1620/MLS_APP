/**
 * Tabs Layout
 */

import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { Slot, usePathname, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';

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

const SIDEBAR_WIDTH = 280;

export default function SidebarLayout() {
  const { colors, theme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width: windowWidth } = useWindowDimensions();
  const isLargeScreen = windowWidth >= 1024;

  // 0 = Closed, 1 = Open
  const [isOpen, setIsOpen] = useState(isLargeScreen);
  const animValue = useRef(new Animated.Value(isLargeScreen ? 1 : 0)).current;

  // Sync state when screen size changes drastically (optional, but good for UX)
  useEffect(() => {
    if (isLargeScreen) {
      setIsOpen(true);
      Animated.timing(animValue, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      setIsOpen(false);
      Animated.timing(animValue, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [isLargeScreen]);

  const contentFadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    contentFadeAnim.setValue(0);
    Animated.timing(contentFadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [pathname]);

  const toggleSidebar = () => {
    const toValue = isOpen ? 0 : 1;
    setIsOpen(!isOpen);

    Animated.timing(animValue, {
      toValue,
      duration: 300,
      // Use Easing for better aesthetics
      // easing: Easing.bezier(0.25, 0.1, 0.25, 1), 
      useNativeDriver: false,
    }).start();
  };

  const closeSidebar = () => {
    if (isOpen) {
      setIsOpen(false);
      Animated.timing(animValue, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
    }
  };

  const handleNavigation = (key: string) => {
    router.push(`/tabs/${key}` as any);
    if (!isLargeScreen) {
      closeSidebar();
    }
  };

  // --- Interpolations ---

  // Mobile: Slide from -Width to 0
  const mobileTranslateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-SIDEBAR_WIDTH, 0],
  });

  // Desktop: Width from 0 to SIDEBAR_WIDTH
  // OR MarginLeft from 0 to 0 (if valid width)
  // We want the sidebar to physically take space on desktop.
  const desktopWidth = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SIDEBAR_WIDTH],
  });

  const desktopOpacity = animValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  // Overlay Opacity
  const overlayOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const activeItemColor = theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      {/* Sidebar - Conditional Styling based on Screen Size */}
      <Animated.View
        style={[
          styles.sidebar,
          {
            backgroundColor: colors.card,
            borderRightColor: colors.border,
          },
          isLargeScreen ? {
            // Desktop Styles (Relative, pushing content)
            position: 'relative',
            width: desktopWidth,
            borderRightWidth: isOpen ? 1 : 0,
            overflow: 'hidden', // Hide content when closed
            zIndex: 1, // Lower z-index than modal but higher than content background?
          } : {
            // Mobile Styles (Absolute, overlay)
            position: 'absolute',
            width: SIDEBAR_WIDTH,
            transform: [{ translateX: mobileTranslateX }],
            zIndex: 100, // Top level
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 10,
          }
        ]}
      >
        <Animated.View style={{ flex: 1, width: SIDEBAR_WIDTH, opacity: isLargeScreen ? desktopOpacity : 1 }}>
          <View style={styles.sidebarHeader}>
            <Text style={[styles.sidebarTitle, { color: colors.text }]}>Menu</Text>
            {/* Show Close Button only on Mobile or if User wants to toggle on Desktop */}
            <TouchableOpacity onPress={closeSidebar} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.menuContainer}>
            {MENU.map((m) => {
              const isActive = pathname.includes(m.key);
              return (
                <TouchableOpacity
                  key={m.key}
                  style={[
                    styles.menuItem,
                    isActive && { backgroundColor: activeItemColor, borderLeftColor: colors.tint }
                  ]}
                  onPress={() => handleNavigation(m.key)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.iconContainer, isActive && { backgroundColor: colors.tint }]}>
                    <Ionicons
                      name={m.icon as any}
                      size={20}
                      color={isActive ? '#FFF' : colors.text}
                    />
                  </View>
                  <Text
                    style={[
                      styles.menuLabel,
                      { color: isActive ? colors.text : colors.icon || '#666', fontWeight: isActive ? '700' : '400' }
                    ]}
                    numberOfLines={1}
                  >
                    {m.label}
                  </Text>
                  {isActive && (
                    <View style={[styles.activeIndicator, { backgroundColor: colors.tint }]} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.sidebarFooter, { borderTopColor: colors.border }]}>
            <Text style={{ color: colors.icon || '#999', fontSize: 12 }}>v1.0.0</Text>
          </View>
        </Animated.View>
      </Animated.View>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={[styles.headerBar, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            onPress={toggleSidebar}
            style={[styles.hamburger, { backgroundColor: theme === 'dark' ? '#333' : '#F3F4F6' }]}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="menu" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>MLS App</Text>
        </View>

        <View style={styles.slotContainer}>
          <Animated.View style={{ flex: 1, opacity: contentFadeAnim }}>
            <Slot />
          </Animated.View>
        </View>

        {/* Mobile Overlay (Backdrop) */}
        {!isLargeScreen && isOpen && (
          <Animated.View
            style={[
              styles.overlay,
              {
                opacity: overlayOpacity,
                backgroundColor: 'rgba(0,0,0,0.5)',
              }
            ]}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={closeSidebar} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  content: {
    flex: 1,
    zIndex: 1,
    position: 'relative',
  },
  headerBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  hamburger: {
    padding: 8,
    marginRight: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  slotContainer: {
    flex: 1,
  },
  // Sidebar Styling
  sidebar: {
    top: 0,
    bottom: 0,
  },
  sidebarHeader: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sidebarTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  closeBtn: {
    padding: 8,
    borderRadius: 8,
  },
  menuContainer: {
    flex: 1,
    paddingHorizontal: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  menuLabel: {
    fontSize: 15,
  },
  activeIndicator: {
    position: 'absolute',
    right: 16,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sidebarFooter: {
    padding: 20,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
  },
});


