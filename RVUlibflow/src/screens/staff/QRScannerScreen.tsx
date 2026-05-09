import React, { useState, useEffect } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import {
  Camera,
  useCameraPermission,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';
import { Text } from 'react-native-paper';

import { CustomButton } from '../../components/CustomButton';
import { spacing } from '../../constants/theme';
import { appColors } from '../../theme';

const USN_REGEX = /^1RUA\d{2}[A-Z]{2,5}\d{3,4}$/;

type QRScannerScreenProps = {
  visible: boolean;
  onClose: () => void;
  onScanned: (usn: string) => void;
  onInvalid: () => void;
};

export function QRScannerScreen({ visible, onClose, onScanned, onInvalid }: QRScannerScreenProps) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13'],
    onCodeScanned: (codes) => {
      if (locked || codes.length === 0) {
        return;
      }

      const data = codes[0].value;
      if (!data) return;

      setLocked(true);
      const trimmedData = data.trim();

      try {
        let validUsn: string | null = null;

        if (USN_REGEX.test(trimmedData)) {
          validUsn = trimmedData.toUpperCase();
        } else {
          try {
            const parsed = JSON.parse(data);
            if (parsed?.usn && USN_REGEX.test(parsed.usn)) {
              validUsn = String(parsed.usn).toUpperCase();
            } else if (parsed?.studentId && USN_REGEX.test(parsed.studentId)) {
              validUsn = String(parsed.studentId).toUpperCase();
            }
          } catch {
            // Not JSON, ignore
          }
        }

        if (validUsn) {
          onScanned(validUsn);
        } else {
          onInvalid();
        }
      } finally {
        setTimeout(() => {
          setLocked(false);
          onClose();
        }, 1500);
      }
    },
  });

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        {!hasPermission || device == null ? (
          <View style={styles.permission}>
            <Text style={styles.text}>Camera permission or device is unavailable</Text>
            <CustomButton label="Allow Camera" onPress={requestPermission} />
            <CustomButton label="Close" mode="outlined" onPress={onClose} />
          </View>
        ) : (
          <>
            <Camera
              style={StyleSheet.absoluteFill}
              device={device}
              isActive={visible}
              codeScanner={codeScanner}
            />
            <View style={styles.overlay}>
              <View style={styles.scanBox} />
              <Text style={styles.scanText}>Align QR inside the box</Text>
              <CustomButton label="Close Scanner" mode="outlined" onPress={onClose} />
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  permission: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: appColors.background,
  },
  text: { color: appColors.text, textAlign: 'center' },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: spacing.lg,
  },
  scanBox: {
    width: 240,
    height: 240,
    borderColor: '#fff',
    borderWidth: 2,
    borderRadius: 16,
  },
  scanText: {
    color: '#fff',
    fontWeight: '700',
  },
});
