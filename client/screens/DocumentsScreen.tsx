import React, { useState } from "react";
import { View, FlatList, StyleSheet, Pressable, Image, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, BrandColors } from "@/constants/theme";
import type { Document } from "@/data/mockData";

export default function DocumentsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocType, setSelectedDocType] = useState<"insurance_card" | "id" | "other" | null>(null);

  const addDocument = (uri: string, type: "insurance_card" | "id" | "other") => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    const newDoc: Document = {
      id: `doc-${Date.now()}`,
      userId: "user-1",
      type,
      label: type === "insurance_card" ? "Insurance Card" : type === "id" ? "ID" : "Document",
      imageUri: uri,
      uploadedAt: new Date().toISOString(),
      status: "pending",
    };
    
    setDocuments((prev) => [...prev, newDoc]);
  };

  const takePhoto = async (type: "insurance_card" | "id" | "other") => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow camera access to take photos of documents."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      addDocument(result.assets[0].uri, type);
    }
  };

  const pickFromPhotos = async (type: "insurance_card" | "id" | "other") => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library to upload documents."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      addDocument(result.assets[0].uri, type);
    }
  };

  const pickFromFiles = async (type: "insurance_card" | "id" | "other") => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        addDocument(result.assets[0].uri, type);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick document. Please try again.");
    }
  };

  const showSourceOptions = (type: "insurance_card" | "id" | "other") => {
    const options = [
      { text: "Take Photo", onPress: () => takePhoto(type) },
      { text: "Choose from Photos", onPress: () => pickFromPhotos(type) },
      { text: "Choose from Files", onPress: () => pickFromFiles(type) },
      { text: "Cancel", style: "cancel" as const },
    ];

    Alert.alert(
      "Upload Source",
      "How would you like to upload?",
      options
    );
  };

  const showUploadOptions = () => {
    Alert.alert(
      "Upload Document",
      "Select document type",
      [
        { text: "Insurance Card", onPress: () => showSourceOptions("insurance_card") },
        { text: "ID", onPress: () => showSourceOptions("id") },
        { text: "Other", onPress: () => showSourceOptions("other") },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const getStatusColor = (status: Document["status"]) => {
    switch (status) {
      case "verified":
        return BrandColors.teal;
      case "needs_review":
        return BrandColors.orange;
      default:
        return theme.textSecondary;
    }
  };

  const getStatusText = (status: Document["status"]) => {
    switch (status) {
      case "verified":
        return "Verified";
      case "needs_review":
        return "Needs Review";
      default:
        return "Pending";
    }
  };

  const renderItem = ({ item, index }: { item: Document; index: number }) => {
    const isLeft = index % 2 === 0;
    return (
      <View style={[styles.cardWrapper, isLeft ? styles.leftCard : styles.rightCard]}>
        <View style={[styles.docCard, { backgroundColor: theme.backgroundDefault }]}>
          <Image source={{ uri: item.imageUri }} style={styles.docImage} />
          <View style={styles.docInfo}>
            <ThemedText type="small" numberOfLines={1}>
              {item.label}
            </ThemedText>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(item.status) + "20" },
              ]}
            >
              <ThemedText
                type="caption"
                style={{ color: getStatusColor(item.status) }}
              >
                {getStatusText(item.status)}
              </ThemedText>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      image={require("../../assets/images/empty-documents.png")}
      title="No Documents"
      message="Upload your insurance card or ID for verification."
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl + 70,
          },
          documents.length === 0 && styles.emptyContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        numColumns={2}
        ListEmptyComponent={renderEmpty}
      />
      <View
        style={[
          styles.fabContainer,
          { bottom: insets.bottom + Spacing.lg },
        ]}
      >
        <Pressable
          onPress={showUploadOptions}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: BrandColors.teal, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Feather name="plus" size={24} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.md,
  },
  emptyContent: {
    flexGrow: 1,
  },
  cardWrapper: {
    flex: 1,
    maxWidth: "50%",
  },
  leftCard: {
    paddingRight: Spacing.xs,
    paddingBottom: Spacing.sm,
  },
  rightCard: {
    paddingLeft: Spacing.xs,
    paddingBottom: Spacing.sm,
  },
  docCard: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  docImage: {
    width: "100%",
    aspectRatio: 1.5,
  },
  docInfo: {
    padding: Spacing.md,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.xs,
  },
  fabContainer: {
    position: "absolute",
    right: Spacing.lg,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
});
