import React from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';

export function StudentProfileScreen() {
  const userName = useAuthStore(state => state.userName);
  const logout = useAuthStore(state => state.logout);
  const students = useLibraryStore(state => state.students);
  const updateStudentProfile = useLibraryStore(
    state => state.updateStudentProfile,
  );
  const fallback = students[0];
  const profile =
    students.find(student => student.name === userName) ?? fallback;
  const [isEditing, setIsEditing] = React.useState(false);
  const [name, setName] = React.useState(profile?.name ?? userName);
  const [contactNumber, setContactNumber] = React.useState(profile?.contactNumber ?? '');

  React.useEffect(() => {
    setName(profile?.name ?? userName);
    setContactNumber(profile?.contactNumber ?? '');
  }, [profile, userName]);

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <AppHeader
          title="Profile"
          subtitle="Your student details"
          glass={true}
        />
        <Pressable onPress={() => setIsEditing(prev => !prev)}>
          <Ionicons name="create-outline" size={22} color={appColors.text} />
        </Pressable>
      </View>
      <AppCard title={profile?.name ?? userName} glass={true}>
        {isEditing ? (
          <View style={styles.infoBlock}>
              <InputField
                label="Name"
                value={name}
                onChangeText={setName}
                glass={true}
              />
              <InputField
                label="Contact Number"
                value={contactNumber}
                onChangeText={setContactNumber}
                glass={true}
              />
              <View style={styles.actions}>
              <CustomButton
                label="Save"
                onPress={() => {
                  updateStudentProfile(profile?.id ?? '', {
                    name,
                    contactNumber,
                  });
                  setIsEditing(false);
                }}
                style={styles.saveButton}
              />
              <CustomButton
                label="Cancel"
                mode="outlined"
                onPress={() => {
                  setName(profile?.name ?? userName);
                  setContactNumber(profile?.contactNumber ?? '');
                  setIsEditing(false);
                }}
                style={styles.cancelButton}
              />
            </View>
          </View>
        ) : (
          <View style={styles.infoBlock}>
            <Text variant="bodyMedium">ID: {profile?.id ?? 'N/A'}</Text>
            <Text variant="bodyMedium">
              Department: {profile?.department ?? 'N/A'}
            </Text>
            <Text variant="bodyMedium">
              Semester: {profile?.semester ?? 'N/A'}
            </Text>
            <Text variant="bodyMedium">
              Contact: {profile?.contactNumber ?? '--'}
            </Text>
          </View>
        )}
      </AppCard>
      <CustomButton
        label="Logout"
        mode="outlined"
        onPress={() =>
          Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: () => logout() },
          ])
        }
        style={styles.logoutButton}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoBlock: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  saveButton: {
    backgroundColor: appColors.accent,
    marginVertical: 8,
  },
  cancelButton: {
    marginVertical: 8,
    borderColor: appColors.border,
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: appColors.accent,
  },
});
