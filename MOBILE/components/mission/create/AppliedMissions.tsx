// AppliedMissions.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useThemeStore } from '@/stores/theme';
import { Briefcase, ExternalLink, MapPin, Calendar } from 'lucide-react-native';
import { router } from 'expo-router';
import { SectionHeader } from '@/components/SectionHeader';
import { supabase } from '@/lib/supabase';
import { Mission } from '@/types/mission';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface AppliedMissionsProps {
  userId?: string;
}

export default function AppliedMissions({
  userId: propUserId,
}: AppliedMissionsProps) {
  const { colors } = useThemeStore();
  const [appliedMissions, setAppliedMissions] = useState<Mission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(propUserId || null);

  const fetchAppliedMissions = async (currentUserId: string) => {
    try {
      // Query missions where the current user ID appears in the applicants column
      // Assuming applicants is stored as a JSON array or comma-separated string
      const { data, error } = await supabase
        .from('missions')
        .select('*')
        .or(
          `applicants.cs.{${currentUserId}},applicants.ilike.%${currentUserId}%`
        )
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching applied missions:', error);
        return [];
      }

      // Additional filtering in case the database query isn't precise enough
      const filteredMissions =
        data?.filter((mission) => {
          if (!mission.applicants) return false;

          // Handle different formats of applicants storage
          let applicantsList: string[] = [];

          if (typeof mission.applicants === 'string') {
            try {
              // Try parsing as JSON array first
              applicantsList = JSON.parse(mission.applicants);
            } catch {
              // If not JSON, treat as comma-separated string
              applicantsList = mission.applicants
                .split(',')
                .map((id: string) => id.trim());
            }
          } else if (Array.isArray(mission.applicants)) {
            applicantsList = mission.applicants;
          }

          return applicantsList.includes(currentUserId);
        }) || [];

      return filteredMissions;
    } catch (error) {
      console.error('Unexpected error fetching applied missions:', error);
      return [];
    }
  };

  const loadData = async (currentUserId: string) => {
    setLoading(true);
    try {
      const missions = await fetchAppliedMissions(currentUserId);
      setAppliedMissions(missions);
    } catch (error) {
      console.error('Error loading applied missions:', error);
      Alert.alert('Erreur', 'Impossible de charger vos candidatures');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      let currentUserId = userId;

      if (!currentUserId) {
        try {
          const {
            data: { user },
            error,
          } = await supabase.auth.getUser();
          if (error || !user) {
            console.error('Error fetching user:', error?.message);
            return;
          }
          currentUserId = user.id;
          setUserId(currentUserId);
        } catch (error) {
          console.error('Unexpected error getting user:', error);
          return;
        }
      }

      if (currentUserId) {
        await loadData(currentUserId);
      }
    };

    initializeData();
  }, [userId]);

  const handleRefresh = async () => {
    if (!userId) return;

    setRefreshing(true);
    try {
      await loadData(userId);
    } catch (error) {
      console.error('Error refreshing applied missions:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleViewDetails = (missionId: string) => {
    router.push(`/mission/${missionId}`);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR');
    } catch {
      return dateString;
    }
  };

  const getStatusColor = (status: string) => {
    const statusColors: Record<string, string> = {
      in_review: '#f59e0b',
      accepted: '#10b981',
      online: '#3b82f6',
      rejected: '#ef4444',
      completed: '#8b5cf6',
      removed: '#6b7280',
    };
    return statusColors[status] || colors.muted;
  };

  const getStatusLabel = (status: string) => {
    const statusLabels: Record<string, string> = {
      in_review: 'En révision',
      accepted: 'Accepté',
      online: 'En ligne',
      rejected: 'Rejeté',
      completed: 'Terminé',
      removed: 'Supprimé',
    };
    return statusLabels[status] || status;
  };

  const renderMissionItem = ({
    item,
    index,
  }: {
    item: Mission;
    index: number;
  }) => (
    <Animated.View
      entering={FadeInDown.delay(100 + index * 50)}
      style={[styles.missionCard, { backgroundColor: colors.card }]}
    >
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text
            style={[styles.missionTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.mission_title}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) + '20' },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(item.status) },
              ]}
            >
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.cardDetails}>
          {item.location && (
            <View style={styles.detailRow}>
              <MapPin size={14} color={colors.muted} />
              <Text style={[styles.detailText, { color: colors.muted }]}>
                {item.location}
              </Text>
            </View>
          )}

          {item.start_date && (
            <View style={styles.detailRow}>
              <Calendar size={14} color={colors.muted} />
              <Text style={[styles.detailText, { color: colors.muted }]}>
                {formatDate(item.start_date)}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.viewButton, { backgroundColor: colors.primary }]}
          onPress={() => handleViewDetails(item.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.viewButtonText}>Voir Plus</Text>
          <ExternalLink size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>
          Chargement de vos candidatures...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SectionHeader title="Mes Candidatures" colors={colors} />

      <FlatList
        data={appliedMissions}
        keyExtractor={(item) => item.id}
        renderItem={renderMissionItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
            title="Actualisation..."
            titleColor={colors.text}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Briefcase size={48} color={colors.muted} />
            <Text style={[styles.emptyStateText, { color: colors.text }]}>
              Aucune candidature trouvée
            </Text>
            <Text style={[styles.emptyStateSubtext, { color: colors.muted }]}>
              Vous n'avez postulé à aucune mission pour le moment
            </Text>
            <TouchableOpacity
              style={[
                styles.exploreButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={() => router.push('/')}
            >
              <Text style={styles.exploreButtonText}>
                Explorer les missions
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  missionCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  missionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-SemiBold',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
  },
  cardDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    marginLeft: 8,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  viewButtonText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyStateText: {
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  exploreButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  exploreButtonText: {
    color: '#fff',
    fontFamily: 'Inter-SemiBold',
    fontSize: 16,
  },
});
