import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';

import { spacing } from '../constants/theme';
import { appColors } from '../theme';

type ListItemProps = {
  title: string;
  leftMeta?: string;
  rightMeta?: string;
  status?: string;
};

function ListItemBase({ title, leftMeta, rightMeta, status }: ListItemProps) {
  return (
    <View style={styles.item}>
      <View style={styles.textBlock}>
        <Text variant="titleSmall" style={styles.title}>
          {title}
        </Text>
        {leftMeta ? <Text style={styles.meta}>{leftMeta}</Text> : null}
      </View>
      <View style={styles.right}>
        {rightMeta ? <Text style={styles.meta}>{rightMeta}</Text> : null}
        {status ? (
          <Chip compact style={styles.chip} textStyle={styles.status}>
            {status}
          </Chip>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderColor: appColors.border,
  },
  textBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  title: {
    color: appColors.text,
  },
  meta: {
    color: appColors.mutedText,
    fontSize: 12,
  },
  chip: {
    backgroundColor: '#E8EEF5',
    height: 26,
  },
  status: {
    color: appColors.primary,
    fontWeight: '700',
    fontSize: 11,
  },
});

export const ListItem = React.memo(ListItemBase);
