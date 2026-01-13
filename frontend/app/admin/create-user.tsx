import { FadeInView } from '@/components/animated/FadeInView';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { API_BASE_URL } from '@/constants/config';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function CreateUserScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { colors } = useTheme();

    const [employeeId, setEmployeeId] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [role, setRole] = useState('staff');
    const [adminPassword, setAdminPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!employeeId.trim()) newErrors.employeeId = 'Employee ID is required';
        if (!password) newErrors.password = 'Password is required';
        if (password.length < 4) newErrors.password = 'Password too short';
        if (!name.trim()) newErrors.name = 'Name is required';
        if (!adminPassword) newErrors.adminPassword = 'Admin password is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleCreate = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            // Logic to find the correct backend URL (similar to auth service)
            // API_BASE_URL is now dynamically resolved for devices/emulators
            const uniq = [API_BASE_URL];

            let success = false;
            let lastError;

            for (const urlBase of uniq) {
                try {
                    const res = await fetch(`${urlBase}/auth/create-user`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            adminId: (user as any)?.employeeId,
                            adminPassword,
                            user: {
                                employeeId,
                                password,
                                name,
                                role
                            }
                        })
                    });

                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed to create user');

                    success = true;
                    break;
                } catch (e) {
                    lastError = e;
                }
            }

            if (success) {
                Alert.alert('Success', `User ${name} (${employeeId}) created successfully`, [
                    { text: 'OK', onPress: () => router.back() }
                ]);
            } else {
                throw lastError || new Error('Failed to reach server');
            }

        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to create user');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <FadeInView style={styles.content}>
                    <Text style={[styles.title, { color: colors.text }]}>Create New User</Text>
                    <Text style={[styles.subtitle, { color: colors.icon }]}>
                        Add a new employee to the system
                    </Text>

                    <View style={styles.form}>
                        <Input
                            label="New Employee ID"
                            placeholder="e.g. 7320"
                            value={employeeId}
                            onChangeText={setEmployeeId}
                            error={errors.employeeId}
                            autoCapitalize="none"
                        />

                        <Input
                            label="New Password"
                            placeholder="User password"
                            value={password}
                            onChangeText={setPassword}
                            error={errors.password}
                            autoCapitalize="none"
                        />

                        <Input
                            label="Full Name"
                            placeholder="e.g. John Doe"
                            value={name}
                            onChangeText={setName}
                            error={errors.name}
                        />

                        <Input
                            label="Role"
                            placeholder="staff or admin"
                            value={role}
                            onChangeText={setRole}
                            autoCapitalize="none"
                        />

                        <View style={styles.divider} />

                        <Input
                            label="Admin Password (Verification)"
                            placeholder="Enter YOUR admin password"
                            value={adminPassword}
                            onChangeText={setAdminPassword}
                            secureTextEntry
                            error={errors.adminPassword}
                        />

                        <Button
                            title="Create User"
                            onPress={handleCreate}
                            loading={loading}
                            fullWidth
                            style={styles.button}
                        />

                        <Button
                            title="Cancel"
                            variant="outline"
                            onPress={() => router.back()}
                            fullWidth
                            style={styles.cancelButton}
                        />
                    </View>
                </FadeInView>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 24,
    },
    content: {
        width: '100%',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 32,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    divider: {
        height: 20,
    },
    button: {
        marginTop: 24,
    },
    cancelButton: {
        marginTop: 12,
    }
});
