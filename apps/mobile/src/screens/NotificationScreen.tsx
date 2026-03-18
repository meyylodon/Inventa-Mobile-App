import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES } from '../constants/theme';
import { useAuth } from '../contexts';
import { notificationService, handleApiError, Notification, NotificationSettings } from '../services';

export const NotificationScreen: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Initialize settings based on user role
  const [notificationSettings, setNotificationSettings] = useState<Partial<NotificationSettings>>(
    isAdmin
      ? {
          enabled: true,
          newBorrowingRequest: true,
          overdueReminder: true,
          lowStock: true,
          returnNotification: true,
          systemUpdates: false,
        }
      : {
          enabled: true,
          borrowingApproval: true,
          returnReminder: true,
          newItems: true,
          systemUpdates: false,
        }
  );

  useEffect(() => {
    fetchNotifications();
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await notificationService.getSettings();
      setNotificationSettings(settings);
    } catch (error) {
      console.error('Failed to load settings:', handleApiError(error));
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await notificationService.getNotifications({ page: 1, limit: 50 });
      setNotifications(response.data);
    } catch (error) {
      console.error('Failed to fetch notifications:', handleApiError(error));
      // Fallback to dummy data if API fails
      loadDummyData();
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const loadDummyData = () => {
    // Dummy data for fallback or development
    const isAdminUser = user?.role === 'ADMIN';
      
      const adminNotifications: Notification[] = [
        {
          id: '1',
          userId: user?.id || '',
          title: 'Permintaan Peminjaman Baru',
          message: 'John Doe mengajukan peminjaman Laptop ASUS ROG - Menunggu persetujuan',
          type: 'WARNING',
          read: false,
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          relatedId: 'borrowing-123',
          relatedType: 'borrowing',
        },
        {
          id: '2',
          userId: user?.id || '',
          title: 'Permintaan Peminjaman Baru',
          message: 'Jane Smith mengajukan peminjaman Proyektor Epson - Menunggu persetujuan',
          type: 'WARNING',
          read: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          relatedId: 'borrowing-124',
          relatedType: 'borrowing',
        },
        {
          id: '3',
          userId: user?.id || '',
          title: 'Pengembalian Terlambat',
          message: 'Michael Johnson terlambat mengembalikan Kamera Canon (3 hari)',
          type: 'ERROR',
          read: false,
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          relatedId: 'borrowing-125',
          relatedType: 'borrowing',
        },
        {
          id: '4',
          userId: user?.id || '',
          title: 'Barang Dikembalikan',
          message: 'Sarah Williams telah mengembalikan Drone DJI Mavic',
          type: 'SUCCESS',
          read: true,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          relatedId: 'borrowing-126',
          relatedType: 'borrowing',
        },
        {
          id: '5',
          userId: user?.id || '',
          title: 'Stok Barang Menipis',
          message: 'Proyektor Epson - Tersisa 1 unit dari 5 total',
          type: 'WARNING',
          read: true,
          createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
          relatedId: 'item-789',
          relatedType: 'item',
        },
      ];

      const userNotifications: Notification[] = [
        {
          id: '1',
          userId: user?.id || '',
          title: 'Peminjaman Disetujui',
          message: 'Peminjaman Laptop ASUS ROG telah disetujui oleh admin',
          type: 'SUCCESS',
          read: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          userId: user?.id || '',
          title: 'Pengingat Pengembalian',
          message: 'Jangan lupa mengembalikan Proyektor Epson besok',
          type: 'WARNING',
          read: false,
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          userId: user?.id || '',
          title: 'Peminjaman Ditolak',
          message: 'Peminjaman Kamera Canon ditolak. Stok tidak tersedia',
          type: 'ERROR',
          read: false,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '4',
          userId: user?.id || '',
          title: 'Barang Baru Tersedia',
          message: 'Drone DJI Mavic kini tersedia untuk dipinjam',
          type: 'INFO',
          read: true,
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        },
      ];
      
      setNotifications(isAdminUser ? adminNotifications : userNotifications);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchNotifications();
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
  };

  const toggleNotificationSetting = (key: keyof NotificationSettings) => {
    if (key === 'enabled' && notificationSettings.enabled) {
      // Confirm before disabling all notifications
      Alert.alert(
        'Nonaktifkan Notifikasi',
        'Apakah Anda yakin ingin menonaktifkan semua notifikasi? Anda tidak akan menerima pemberitahuan apapun.',
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Nonaktifkan',
            style: 'destructive',
            onPress: () => {
              setNotificationSettings(prev => ({ ...prev, [key]: !prev[key] }));
            },
          },
        ]
      );
    } else {
      setNotificationSettings(prev => ({ ...prev, [key]: !prev[key] }));
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return { name: 'checkmark-circle', color: COLORS.success };
      case 'warning':
        return { name: 'warning', color: COLORS.warning };
      case 'error':
        return { name: 'close-circle', color: COLORS.error };
      default:
        return { name: 'information-circle', color: COLORS.primary };
    }
  };

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Baru saja';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} menit lalu`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} jam lalu`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} hari lalu`;
    return date.toLocaleDateString('id-ID');
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const icon = getNotificationIcon(item.type);
    
    return (
      <TouchableOpacity
        style={[styles.notificationCard, !item.read && styles.unreadCard]}
        onPress={() => markAsRead(item.id)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${icon.color}20` }]}>
          <Ionicons name={icon.name as any} size={24} color={icon.color} />
        </View>
        
        <View style={styles.contentContainer}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, !item.read && styles.unreadText]}>
              {item.title}
            </Text>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
          
          <Text style={styles.message} numberOfLines={2}>
            {item.message}
          </Text>
          
          <Text style={styles.time}>{formatTimeAgo(item.createdAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{notifications.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{unreadCount}</Text>
              <Text style={styles.statLabel}>Belum Dibaca</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Settings Toggle Button */}
      <TouchableOpacity
        style={styles.settingsToggle}
        onPress={() => setShowSettings(!showSettings)}
        activeOpacity={0.7}
      >
        <Ionicons 
          name={showSettings ? "settings" : "settings-outline"} 
          size={18} 
          color={COLORS.primary} 
        />
        <Text style={styles.settingsToggleText}>
          {showSettings ? 'Sembunyikan Pengaturan' : 'Pengaturan Notifikasi'}
        </Text>
        <Ionicons 
          name={showSettings ? "chevron-up" : "chevron-down"} 
          size={18} 
          color={COLORS.gray} 
        />
      </TouchableOpacity>

      {/* Notification Settings Panel */}
      {showSettings && (
        <View style={styles.settingsPanel}>
          {/* Master Toggle - Same for both */}
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={20} color={COLORS.primary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Aktifkan Notifikasi</Text>
                <Text style={styles.settingDescription}>
                  Master control untuk semua notifikasi
                </Text>
              </View>
            </View>
            <Switch
              value={notificationSettings.enabled}
              onValueChange={() => toggleNotificationSetting('enabled')}
              trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={styles.settingsDivider} />

          {/* Admin-specific settings */}
          {isAdmin ? (
            <>
              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="alert-circle-outline" size={20} color={COLORS.warning} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Permintaan Peminjaman Baru</Text>
                    <Text style={styles.settingDescription}>
                      Notif saat ada peminjaman baru yang menunggu approval
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.newBorrowingRequest}
                  onValueChange={() => toggleNotificationSetting('newBorrowingRequest')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.warning }}
                  thumbColor={COLORS.white}
                />
              </View>

              <View style={styles.settingsDivider} />

              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="warning-outline" size={20} color={COLORS.error} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Pengembalian Terlambat</Text>
                    <Text style={styles.settingDescription}>
                      Notif untuk peminjaman yang melewati batas waktu
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.overdueReminder}
                  onValueChange={() => toggleNotificationSetting('overdueReminder')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.error }}
                  thumbColor={COLORS.white}
                />
              </View>

              <View style={styles.settingsDivider} />

              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="checkmark-done-outline" size={20} color={COLORS.success} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Barang Dikembalikan</Text>
                    <Text style={styles.settingDescription}>
                      Notif saat user mengembalikan barang
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.returnNotification}
                  onValueChange={() => toggleNotificationSetting('returnNotification')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.success }}
                  thumbColor={COLORS.white}
                />
              </View>

              <View style={styles.settingsDivider} />

              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="trending-down-outline" size={20} color={COLORS.warning} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Stok Barang Menipis</Text>
                    <Text style={styles.settingDescription}>
                      Peringatan saat stok barang mulai habis
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.lowStock}
                  onValueChange={() => toggleNotificationSetting('lowStock')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.warning }}
                  thumbColor={COLORS.white}
                />
              </View>
            </>
          ) : (
            /* User-specific settings */
            <>
              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.success} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Persetujuan Peminjaman</Text>
                    <Text style={styles.settingDescription}>
                      Notifikasi saat peminjaman disetujui/ditolak
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.borrowingApproval}
                  onValueChange={() => toggleNotificationSetting('borrowingApproval')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.success }}
                  thumbColor={COLORS.white}
                />
              </View>

              <View style={styles.settingsDivider} />

              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="time-outline" size={20} color={COLORS.warning} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Pengingat Pengembalian</Text>
                    <Text style={styles.settingDescription}>
                      Pengingat untuk mengembalikan barang
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.returnReminder}
                  onValueChange={() => toggleNotificationSetting('returnReminder')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.warning }}
                  thumbColor={COLORS.white}
                />
              </View>

              <View style={styles.settingsDivider} />

              <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
                <View style={styles.settingInfo}>
                  <Ionicons name="cube-outline" size={20} color={COLORS.primary} />
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>Barang Baru</Text>
                    <Text style={styles.settingDescription}>
                      Info barang baru yang tersedia
                    </Text>
                  </View>
                </View>
                <Switch
                  value={notificationSettings.newItems}
                  onValueChange={() => toggleNotificationSetting('newItems')}
                  disabled={!notificationSettings.enabled}
                  trackColor={{ false: COLORS.lightGray, true: COLORS.primary }}
                  thumbColor={COLORS.white}
                />
              </View>
            </>
          )}

          <View style={styles.settingsDivider} />

          {/* <View style={[styles.settingItem, !notificationSettings.enabled && styles.disabledSetting]}>
            <View style={styles.settingInfo}>
              <Ionicons name="information-circle-outline" size={20} color={COLORS.textSecondary} />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Pembaruan Sistem</Text>
                <Text style={styles.settingDescription}>
                  Update dan pengumuman sistem
                </Text>
              </View>
            </View>
            <Switch
              value={notificationSettings.systemUpdates}
              onValueChange={() => toggleNotificationSetting('systemUpdates')}
              disabled={!notificationSettings.enabled}
              trackColor={{ false: COLORS.lightGray, true: COLORS.textSecondary }}
              thumbColor={COLORS.white}
            />
          </View> */}
        </View>
      )}

      {/* Mark All Read Button */}
      {unreadCount > 0 && (
        <TouchableOpacity
          style={styles.markAllButton}
          onPress={markAllAsRead}
          activeOpacity={0.7}
        >
          <Ionicons name="checkmark-done-outline" size={18} color={COLORS.primary} />
          <Text style={styles.markAllText}>Tandai Semua Dibaca</Text>
        </TouchableOpacity>
      )}

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="notifications-off-outline" size={64} color={COLORS.textSecondary} />
          <Text style={styles.emptyText}>Belum ada notifikasi</Text>
          <Text style={styles.emptySubtext}>
            Notifikasi tentang peminjaman Anda akan muncul di sini
          </Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SIZES.md,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  headerGradient: {
    paddingHorizontal: SIZES.md,
    paddingTop: SIZES.md,
    paddingBottom: SIZES.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    marginTop: SIZES.sm,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: SIZES.radius,
    padding: SIZES.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.white,
    opacity: 0.9,
  },
  settingsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.md,
    marginTop: SIZES.md,
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  settingsToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: SIZES.sm,
    marginRight: SIZES.sm,
    flex: 1,
  },
  settingsPanel: {
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.md,
    marginTop: SIZES.sm,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SIZES.sm,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SIZES.md,
  },
  settingTextContainer: {
    marginLeft: SIZES.md,
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SIZES.sm,
  },
  disabledSetting: {
    opacity: 0.5,
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: SIZES.md,
    marginTop: SIZES.md,
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.md,
    borderRadius: SIZES.radius,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  markAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: SIZES.xs,
  },
  listContent: {
    paddingHorizontal: SIZES.md,
    paddingTop: SIZES.md,
    paddingBottom: SIZES.lg,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: SIZES.md,
    marginBottom: SIZES.md,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    backgroundColor: '#F8F9FF',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.md,
  },
  contentContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  unreadText: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: SIZES.xs,
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 6,
  },
  time: {
    fontSize: 12,
    color: COLORS.gray,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SIZES.xl,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: SIZES.md,
    marginBottom: SIZES.xs,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
