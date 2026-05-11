import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Edit3 } from 'lucide-react-native';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { scale } from '../../utils/responsive';

export function StudentProfileScreen() {
  const { colors } = useTheme();
  const userName = useAuthStore(state => state.userName);
  const logout = useAuthStore(state => state.logout);
  const students = useLibraryStore(state => state.students);
  const updateStudentProfile = useLibraryStore(state => state.updateStudentProfile);
  const fallback = students[0];
  const profile = students.find(student => student.name === userName) ?? fallback;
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
        <View style={styles.brand}>
          <View style={[styles.accentBar, { backgroundColor: colors.accent }]} />
          <View>
            <Text style={[fonts.display, styles.headerTitle, { color: colors.text }]}>Profile</Text>
            <Text style={[fonts.body, styles.headerSubtitle, { color: colors.mutedText }]}>Your student details</Text>
          </View>
        </View>
        <Pressable onPress={() => setIsEditing(prev => !prev)} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Edit3 size={scale(20)} color={colors.accent} />
        </Pressable>
      </View>

      <AppCard title={profile?.name ?? userName} glass>
        {isEditing ? (
          <View style={styles.infoBlock}>
            <InputField label="Name" value={name} onChangeText={setName} glass />
            <InputField label="Contact Number" value={contactNumber} onChangeText={setContactNumber} glass />
            <View style={styles.actions}>
              <CustomButton label="Save" onPress={() => {
                updateStudentProfile(profile?.id ?? '', { name, contactNumber });
                setIsEditing(false);
              }} mode="primary" style={{ flex: 1 }} />
              <CustomButton label="Cancel" mode="outline" onPress={() => {
                setName(profile?.name ?? userName);
                setContactNumber(profile?.contactNumber ?? '');
                setIsEditing(false);
              }} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <View style={styles.infoBlock}>
            {[
              { label: 'ID', value: profile?.id ?? 'N/A' },
              { label: 'Department', value: profile?.department ?? 'N/A' },
              { label: 'Semester', value: profile?.semester ?? 'N/A' },
              { label: 'Contact', value: profile?.contactNumber ?? '--' },
            ].map(({ label, value }) => (
              <View key={label} style={styles.infoRow}>
                <Text style={[fonts.caption, styles.infoLabel, { color: colors.mutedText }]}>
                  {label.toUpperCase()}
                </Text>
                <Text style={[fonts.bodyMedium, styles.infoValue, { color: colors.text }]}>
                  {value}
                </Text>
              </View>
            ))}
          </View>
        )}
      </AppCard>

      <View style={{ marginTop: spacing.xl }}>
        <CustomButton label="Logout" mode="outline" onPress={() =>
          Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: () => logout() },
          ])
        } />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accentBar: {
    width: 4,
    height: 32,
    borderRadius: 2,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  infoBlock: {
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  infoLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: fontSize.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
