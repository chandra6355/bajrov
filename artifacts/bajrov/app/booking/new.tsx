import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useBookings } from "@/context/BookingContext";
import { workers } from "@/data/mockData";
import { useColors } from "@/hooks/useColors";

export default function NewBookingScreen() {
  const colors = useColors();
  const { t, locationText } = useApp();
  const { createBooking } = useBookings();
  const router = useRouter();
  const { workerId } = useLocalSearchParams<{ workerId: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const worker = workers.find((w) => w.id === workerId);

  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [location, setLocation] = useState(locationText || "Jaipur, Rajasthan");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [descError, setDescError] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [editingLocation, setEditingLocation] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (locationText) setLocation(locationText);
  }, [locationText]);

  if (!worker) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>Worker not found</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn2, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtn2Text}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  async function handleAddPhoto() {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
      allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const uris = result.assets.map((a) => a.uri);
      setPhotos((prev) => [...prev, ...uris].slice(0, 8));
      setPhotoError(false);
    }
  }

  function removePhoto(index: number) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    let hasError = false;
    if (!description.trim()) {
      setDescError(true);
      hasError = true;
    }
    if (photos.length === 0) {
      setPhotoError(true);
      hasError = true;
    }
    if (hasError) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      await createBooking({
        workerId: worker.id,
        workerName: worker.name,
        workerCategory: worker.categoryName,
        workerDailyCharge: worker.dailyCharge,
        description: description.trim(),
        photos,
        location,
        notes: notes.trim(),
      });
      setSuccess(true);
      setTimeout(() => {
        router.replace("/(tabs)/bookings");
      }, 1600);
    } catch {
      Alert.alert("Error", "Failed to submit booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <View style={[styles.successWrap, { backgroundColor: colors.background }]}>
        <View style={[styles.successIcon, { backgroundColor: "#e8f5e9" }]}>
          <Feather name="check-circle" size={56} color="#2e7d32" />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>Booking Submitted!</Text>
        <Text style={[styles.successBody, { color: colors.mutedForeground }]}>
          Your booking has been submitted successfully.{"\n"}You can track it in My Bookings.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: topPad + 8, backgroundColor: colors.primary }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={10}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.topBarTitle}>{t("bookingForm")}</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Worker summary strip */}
      <View style={[styles.workerStrip, { backgroundColor: colors.primary }]}>
        <View style={[styles.workerStripIcon, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
          <Feather name="tool" size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.workerStripName}>{worker.name}</Text>
          <Text style={styles.workerStripCat}>{worker.categoryName}</Text>
        </View>
        <View style={[styles.chargeTag, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
          <Text style={styles.chargeTagText}>₹{worker.dailyCharge}/day</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: botPad + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Work Description */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldLabelRow}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
              {t("workDescription")}
            </Text>
            <View style={[styles.requiredBadge, { backgroundColor: "#fef2f2" }]}>
              <Text style={styles.requiredText}>Required</Text>
            </View>
          </View>
          <View
            style={[
              styles.textAreaWrap,
              {
                borderColor: descError ? "#ef4444" : description ? colors.primary : colors.border,
                backgroundColor: colors.card,
              },
            ]}
          >
            <TextInput
              style={[styles.textArea, { color: colors.foreground }]}
              placeholder="Describe the work you need done (e.g., tile laying in bathroom, 200 sq ft)"
              placeholderTextColor={colors.mutedForeground}
              value={description}
              onChangeText={(v) => { setDescription(v); setDescError(false); }}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
          {descError && (
            <View style={styles.errorRow}>
              <Feather name="alert-circle" size={13} color="#ef4444" />
              <Text style={styles.errorText}>{t("descriptionRequired")}</Text>
            </View>
          )}
        </View>

        {/* Upload Work Photos */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldLabelRow}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
              {t("workPhotos")}
            </Text>
            <View style={[styles.requiredBadge, { backgroundColor: "#fef2f2" }]}>
              <Text style={styles.requiredText}>Min. 1 required</Text>
            </View>
          </View>
          <Text style={[styles.fieldHint, { color: colors.mutedForeground }]}>
            Upload photos of the work area (up to 8 photos)
          </Text>

          {photoError && (
            <View style={[styles.errorRow, { marginBottom: 8 }]}>
              <Feather name="alert-circle" size={13} color="#ef4444" />
              <Text style={styles.errorText}>{t("photoRequired")}</Text>
            </View>
          )}

          <View style={styles.photoGrid}>
            {photos.map((uri, idx) => (
              <View key={idx} style={styles.photoItem}>
                <Image source={{ uri }} style={styles.photoThumb} />
                <Pressable
                  onPress={() => removePhoto(idx)}
                  style={styles.photoRemove}
                  hitSlop={6}
                >
                  <Feather name="x" size={12} color="#fff" />
                </Pressable>
              </View>
            ))}
            {photos.length < 8 && (
              <Pressable
                onPress={handleAddPhoto}
                style={[
                  styles.addPhotoBtn,
                  {
                    borderColor: photoError ? "#ef4444" : colors.border,
                    backgroundColor: colors.card,
                  },
                ]}
              >
                <Feather name="camera" size={22} color={photoError ? "#ef4444" : colors.mutedForeground} />
                <Text style={[styles.addPhotoText, { color: photoError ? "#ef4444" : colors.mutedForeground }]}>
                  Add Photo
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* Work Location */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldLabelRow}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{t("workLocation")}</Text>
            <Pressable
              onPress={() => setEditingLocation(!editingLocation)}
              style={styles.editLocBtn}
            >
              <Feather name={editingLocation ? "check" : "edit-2"} size={13} color={colors.secondary} />
              <Text style={[styles.editLocText, { color: colors.secondary }]}>
                {editingLocation ? "Done" : "Edit"}
              </Text>
            </Pressable>
          </View>
          <View style={[styles.locationWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <View style={[styles.locationIconBox, { backgroundColor: colors.lightBlue }]}>
              <Feather name="map-pin" size={15} color={colors.primary} />
            </View>
            {editingLocation ? (
              <TextInput
                style={[styles.locationInput, { color: colors.foreground }]}
                value={location}
                onChangeText={setLocation}
                placeholder="Enter work location"
                placeholderTextColor={colors.mutedForeground}
                autoFocus
              />
            ) : (
              <Text style={[styles.locationText, { color: colors.foreground }]}>{location}</Text>
            )}
          </View>
        </View>

        {/* Additional Notes */}
        <View style={styles.fieldGroup}>
          <View style={styles.fieldLabelRow}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{t("additionalNotes")}</Text>
            <Text style={[styles.optionalTag, { color: colors.mutedForeground }]}>Optional</Text>
          </View>
          <View
            style={[
              styles.textAreaWrap,
              { borderColor: notes ? colors.primary : colors.border, backgroundColor: colors.card },
            ]}
          >
            <TextInput
              style={[styles.textArea, { color: colors.foreground }]}
              placeholder="Any additional instructions for the worker..."
              placeholderTextColor={colors.mutedForeground}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Summary before submit */}
        <View style={[styles.summaryCard, { backgroundColor: colors.lightBlue, borderColor: `${colors.primary}30` }]}>
          <Feather name="info" size={15} color={colors.primary} />
          <Text style={[styles.summaryText, { color: colors.primary }]}>
            A unique Booking ID (BJV-XXXXXX) will be generated automatically upon submission.
          </Text>
        </View>

        {/* Submit */}
        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: colors.secondary, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="send" size={18} color="#fff" />
              <Text style={styles.submitBtnText}>{t("submitBooking")}</Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  backBtn2: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  backBtn2Text: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  successWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 40, gap: 16 },
  successIcon: { width: 100, height: 100, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center" },
  successBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backBtn: { width: 36, height: 36, justifyContent: "center" },
  topBarTitle: { flex: 1, textAlign: "center", color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },

  workerStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  workerStripIcon: { width: 42, height: 42, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  workerStripName: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  workerStripCat: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
  chargeTag: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  chargeTagText: { color: "#fff", fontSize: 13, fontFamily: "Inter_700Bold" },

  form: { paddingHorizontal: 16, paddingTop: 20 },

  fieldGroup: { marginBottom: 22 },
  fieldLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  fieldLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  requiredBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  requiredText: { color: "#ef4444", fontSize: 11, fontFamily: "Inter_500Medium" },
  optionalTag: { fontSize: 12, fontFamily: "Inter_400Regular" },
  fieldHint: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 10, marginTop: -4 },

  textAreaWrap: { borderWidth: 1.5, borderRadius: 12, padding: 12, minHeight: 100 },
  textArea: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 21, minHeight: 80 },

  errorRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 5 },
  errorText: { color: "#ef4444", fontSize: 12, fontFamily: "Inter_400Regular" },

  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  photoItem: { width: 88, height: 88, borderRadius: 12, overflow: "visible" },
  photoThumb: { width: 88, height: 88, borderRadius: 12 },
  photoRemove: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#ef4444",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  addPhotoBtn: {
    width: 88,
    height: 88,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  addPhotoText: { fontSize: 11, fontFamily: "Inter_500Medium" },

  locationWrap: { flexDirection: "row", alignItems: "center", borderWidth: 1.5, borderRadius: 12, overflow: "hidden" },
  locationIconBox: { width: 44, height: 50, alignItems: "center", justifyContent: "center" },
  locationInput: { flex: 1, paddingHorizontal: 10, fontSize: 14, fontFamily: "Inter_400Regular", height: 50 },
  locationText: { flex: 1, paddingHorizontal: 10, fontSize: 14, fontFamily: "Inter_400Regular" },
  editLocBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  editLocText: { fontSize: 13, fontFamily: "Inter_500Medium" },

  summaryCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, borderRadius: 12, borderWidth: 1, padding: 14, marginBottom: 20 },
  summaryText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },

  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 16, paddingVertical: 18, gap: 10 },
  submitBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
});
