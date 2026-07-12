import React, {useMemo, useState} from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Chip,
  ConfirmationModal,
  EmptyStateView,
  GlassCard,
  PrimaryGreenButton,
  Screen,
  ScreenHeader,
  SecondaryGraphiteButton,
  textStyles,
} from '../../../shared/design-system/uiKit';
import {SelectionRow, RequestOptionCard} from '../../../shared/design-system/utilityCards';
import {serviceCategories, serviceItems} from '../../../domain/guest-services/dining/diningCatalog';
import {localPreferenceKeys, useLocalPreference} from '../../../shared/persistence/useLocalPreference';
import {palette} from '../../../shared/theme/visualTokens';
import type {ActivityRecord, RequestItem, ServiceCategory} from '../../../domain/guest-services/models';

export function MobileOrderWorkspace() {
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>('Breakfast');
  const [requestQueue, setRequestQueue] = useLocalPreference<RequestItem[]>(localPreferenceKeys.requestQueue, []);
  const [, setActivity] = useLocalPreference<ActivityRecord[]>(localPreferenceKeys.activityHistory, []);
  const [requestPanelVisible, setRequestPanelVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);

  const filteredItems = useMemo(
    () => serviceItems.filter(item => item.category === selectedCategory),
    [selectedCategory],
  );

  const selectionCount = requestQueue.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = requestQueue.reduce((sum, selection) => {
    const serviceOption = serviceItems.find(item => item.id === selection.optionId);
    return sum + (serviceOption?.price ?? 0) * selection.quantity;
  }, 0);

  const addSelection = (optionId: string) => {
    setRequestQueue(current => {
      const existing = current.find(item => item.optionId === optionId);
      if (existing) {
        return current.map(item =>
          item.optionId === optionId
            ? {...item, quantity: item.quantity + 1}
            : item,
        );
      }

      return [...current, {optionId, quantity: 1}];
    });
  };

  const increase = (optionId: string) => {
    setRequestQueue(current =>
      current.map(item =>
        item.optionId === optionId
          ? {...item, quantity: item.quantity + 1}
          : item,
      ),
    );
  };

  const decrease = (optionId: string) => {
    setRequestQueue(current =>
      current
        .map(item =>
          item.optionId === optionId
            ? {...item, quantity: item.quantity - 1}
            : item,
        )
        .filter(item => item.quantity > 0),
    );
  };

  const remove = (optionId: string) => {
    setRequestQueue(current => current.filter(item => item.optionId !== optionId));
  };

  const submitRequest = () => {
    const itemCount = requestQueue.reduce((sum, item) => sum + item.quantity, 0);
    const record: ActivityRecord = {id: `dining-${Date.now()}`, title: 'Dining request', detail: `${itemCount} item${itemCount === 1 ? '' : 's'} · $${subtotal.toFixed(2)}`, status: 'Sent', kind: 'dining', createdAt: new Date().toISOString()};
    setActivity(current => [record, ...current].slice(0, 80));
    setRequestPanelVisible(false);
    setConfirmationVisible(true);
  };

  const finishRequest = () => {
    setConfirmationVisible(false);
    setRequestQueue([]);
  };

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <ScreenHeader
            title="Dining Request"
            subtitle="Filter options and prepare a request for your room."
          />
        </View>
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={() => setRequestPanelVisible(true)}
          style={styles.cartButton}>
          <Text style={styles.cartIcon}>🛒</Text>
          <Text style={styles.selectionCount}>{selectionCount}</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}>
        {serviceCategories.map(category => (
          <Chip
            key={category}
            label={category}
            active={selectedCategory === category}
            onPress={() => setSelectedCategory(category)}
          />
        ))}
      </ScrollView>
      <View style={styles.menuList}>
        {filteredItems.map(item => (
          <RequestOptionCard
            key={item.id}
            item={item}
            onAdd={() => addSelection(item.id)}
          />
        ))}
      </View>
      <Modal
        visible={requestPanelVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setRequestPanelVisible(false)}>
        <View style={styles.sheetBackdrop}>
          <View style={styles.cartSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Your Request</Text>
              <TouchableOpacity onPress={() => setRequestPanelVisible(false)} style={styles.closeButton}>
                <Text style={styles.closeText}>×</Text>
              </TouchableOpacity>
            </View>
            {requestQueue.length === 0 ? (
              <EmptyStateView
                title="Nothing selected"
                message="Choose an option to begin a new dining request."
              />
            ) : (
              <>
                <ScrollView showsVerticalScrollIndicator={false} style={styles.cartList}>
                  {requestQueue.map(selection => {
                    const item = serviceItems.find(
                      serviceOption => serviceOption.id === selection.optionId,
                    );

                    if (!item) {
                      return null;
                    }

                    return (
                      <SelectionRow
                        key={selection.optionId}
                        selection={selection}
                        item={item}
                        onIncrease={() => increase(selection.optionId)}
                        onDecrease={() => decrease(selection.optionId)}
                        onRemove={() => remove(selection.optionId)}
                      />
                    );
                  })}
                </ScrollView>
                <GlassCard style={styles.subtotalCard}>
                  <View style={styles.subtotalRow}>
                    <Text style={textStyles.cardTitle}>Request total</Text>
                    <Text style={styles.subtotal}>${subtotal.toFixed(2)}</Text>
                  </View>
                  <PrimaryGreenButton title="Send Request" onPress={submitRequest} />
                  <SecondaryGraphiteButton
                    title="Continue Browsing"
                    onPress={() => setRequestPanelVisible(false)}
                    style={styles.continueButton}
                  />
                </GlassCard>
              </>
            )}
          </View>
        </View>
      </Modal>
      <ConfirmationModal
        visible={confirmationVisible}
        title="Request Sent"
        message="Lonestar Guest Connect Casino sent your dining request to the service team."
        primaryLabel="Done"
        secondaryLabel="Review"
        onPrimary={finishRequest}
        onClose={() => setConfirmationVisible(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  cartButton: {
    width: 58,
    height: 58,
    borderRadius: 19,
    backgroundColor: palette.greenGlass,
    borderWidth: 1,
    borderColor: palette.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartIcon: {
    fontSize: 22,
  },
  selectionCount: {
    position: 'absolute',
    right: 8,
    top: 6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: palette.emerald,
    color: palette.background,
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 20,
  },
  chips: {
    paddingBottom: 16,
  },
  menuList: {
    marginTop: 2,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  cartSheet: {
    maxHeight: '86%',
    backgroundColor: palette.darkCard,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 138, 0.18)',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  sheetHandle: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: palette.divider,
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sheetTitle: {
    color: palette.textPrimary,
    fontSize: 24,
    fontWeight: '900',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.graphite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: palette.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  cartList: {
    maxHeight: 360,
  },
  subtotalCard: {
    padding: 14,
    marginTop: 14,
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  subtotal: {
    color: palette.emerald,
    fontSize: 22,
    fontWeight: '900',
  },
  continueButton: {
    marginTop: 10,
  },
});
