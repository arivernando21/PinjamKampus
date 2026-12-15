import { RADIUS } from "../../../constants/spacing";
import { FONTS } from "../../../constants/typography";
import { COLORS } from "../../../constants/colors";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import DateTimePicker from
  "@react-native-community/datetimepicker";

import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Package,
  ShieldCheck,
} from "lucide-react-native";

import {
  useAuth,
} from "../../../providers/AuthProvider";

import {
  itemService,
} from "../../../services/item.service";

import {
  borrowingService,
} from "../../../services/borrowing.service";

import type {
  Item,
} from "../../../types/item";

import {
  MAX_BORROWING_DAYS,
  type BorrowingAgreement,
} from "../../../types/borrowing";

import {
  addDays,
  calculateBorrowingDays,
  formatBorrowingDate,
  getTodayWib,
  parseDateString,
  toDateString,
} from "../../../utils/borrowing-date";

import { RestrictionPanel, useRestriction } from "../../../components/trust/TrustPanels";

const PRIMARY = COLORS.primary;

export default function BorrowingRequestScreen() {
  const router = useRouter();
  const restriction = useRestriction();

  const { id } =
    useLocalSearchParams<{ id: string }>();

  const { session } = useAuth();

  const [item, setItem] =
    useState<Item | null>(null);

  const [agreement, setAgreement] =
    useState<BorrowingAgreement | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  const [step, setStep] =
    useState<1 | 2>(1);

  const [startDate, setStartDate] =
    useState(getTodayWib);

  const [dueDate, setDueDate] =
    useState(() =>
      addDays(getTodayWib(), 1),
    );

  const [purpose, setPurpose] =
    useState("");

  const [accepted, setAccepted] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const submittingRef = useRef(false);

  const [picker, setPicker] =
    useState<"start" | "due" | null>(null);

  const duration =
    calculateBorrowingDays(
      startDate,
      dueDate,
    );

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        if (!id) {
          throw new Error(
            "ID barang tidak valid.",
          );
        }

        const [itemData, agreementData] =
          await Promise.all([
            itemService.getItemById(id),
            borrowingService.getAgreement(),
          ]);

        if (cancelled) return;

        setItem(itemData);
        setAgreement(agreementData);
        setAccepted(false);
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : "Gagal memuat data.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [id, retry, session?.user.id]);

  function validateForm(): boolean {
    if (startDate < getTodayWib()) {
      Alert.alert(
        "Tanggal tidak valid",
        "Tanggal pinjam tidak boleh sudah lewat.",
      );

      return false;
    }

    if (
      !Number.isFinite(duration) ||
      duration < 1 ||
      duration > MAX_BORROWING_DAYS
    ) {
      Alert.alert(
        "Durasi tidak valid",
        "Durasi peminjaman harus 1-14 hari.",
      );

      return false;
    }

    if (
      purpose.trim().length < 10 ||
      purpose.trim().length > 500
    ) {
      Alert.alert(
        "Alasan peminjaman",
        "Masukkan alasan 10-500 karakter.",
      );

      return false;
    }

    return true;
  }

  function handleNext() {
    if (!validateForm()) return;

    setAccepted(false);
    setStep(2);
  }

  function handleBack() {
    if (submitting) return;

    if (step === 2) {
      setStep(1);
      setAccepted(false);
    } else {
      router.back();
    }
  }

  async function handleSubmit() {
    if (
      !item ||
      !agreement ||
      !accepted ||
      submittingRef.current
    ) {
      return;
    }

    if (restriction.loading || restriction.error || restriction.data?.is_restricted !== false) return;
    if (!validateForm()) return;

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const borrowingId =
        await borrowingService.createRequest({
          item_id: item.id,
          start_date: startDate,
          due_date: dueDate,
          purpose,
          agreement_accepted: accepted,
          agreement_version:
            agreement.version,
        });

      Alert.alert(
        "Pengajuan berhasil!",
        "Permintaanmu menunggu persetujuan pemilik.",
        [
          {
            text: "Lihat transaksi",
            onPress: () =>
              router.replace({
                pathname: "/borrowing/[id]",
                params: {
                  id: borrowingId,
                },
              }),
          },
        ],
        { cancelable: false },
      );
    } catch (e) {
      Alert.alert(
        "Pengajuan gagal",
        e instanceof Error
          ? e.message
          : "Silakan coba kembali.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const unavailable =
    item?.status !== "available";

  const ownItem =
    item?.owner_id === session?.user.id;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <Pressable
          onPress={handleBack}
          disabled={submitting}
          style={styles.backButton}
        >
          <ArrowLeft
            size={24}
            color="#192D24"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          {step === 1
            ? "Ajukan peminjaman"
            : "Perjanjian digital"}
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={PRIMARY}
          />
        </View>
      ) : error || !item || !agreement ? (
        <View style={styles.center}>
          <Text style={styles.body}>
            {error || "Data tidak tersedia."}
          </Text>

          <Pressable
            style={styles.button}
            onPress={() =>
              setRetry((n) => n + 1)
            }
          >
            <Text style={styles.buttonText}>
              Coba lagi
            </Text>
          </Pressable>
        </View>
      ) : restriction.loading || restriction.error || restriction.data?.is_restricted !== false ? (
        <View style={styles.content}><RestrictionPanel state={restriction} /></View>
      ) : unavailable || ownItem ? (
        <View style={styles.center}>
          <Package
            size={48}
            color={PRIMARY}
          />

          <Text style={styles.body}>
            {ownItem
              ? "Kamu tidak dapat meminjam barang sendiri."
              : "Barang sedang tidak tersedia."}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.step}>
            LANGKAH {step} DARI 2
          </Text>

          <View style={styles.card}>
            <View style={styles.itemRow}>
              <Package
                size={30}
                color={PRIMARY}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.title}>
                  {item.name}
                </Text>

                <Text style={styles.green}>
                  Gratis dipinjam
                </Text>

                <Text style={styles.body}>
                  {item.pickup_location}
                </Text>
              </View>
            </View>
          </View>

          {step === 1 ? (
            <>
              <Text style={styles.label}>
                Tanggal peminjaman
              </Text>

              <Pressable
                style={styles.dateField}
                onPress={() =>
                  setPicker("start")
                }
              >
                <CalendarDays
                  size={20}
                  color={PRIMARY}
                />

                <Text style={styles.body}>
                  {formatBorrowingDate(
                    startDate,
                  )}
                </Text>
              </Pressable>

              <Text style={styles.label}>
                Tanggal pengembalian
              </Text>

              <Pressable
                style={styles.dateField}
                onPress={() =>
                  setPicker("due")
                }
              >
                <CalendarDays
                  size={20}
                  color={PRIMARY}
                />

                <Text style={styles.body}>
                  {formatBorrowingDate(
                    dueDate,
                  )}
                </Text>
              </Pressable>

              {picker && (
                <>
                  <DateTimePicker
                    value={parseDateString(
                      picker === "start"
                        ? startDate
                        : dueDate,
                    )}
                    mode="date"
                    minimumDate={
                      parseDateString(
                        picker === "start"
                          ? getTodayWib()
                          : addDays(
                              startDate,
                              1,
                            ),
                      )
                    }
                    maximumDate={
                      picker === "due"
                        ? parseDateString(
                            addDays(
                              startDate,
                              14,
                            ),
                          )
                        : undefined
                    }
                    onChange={(event, date) => {
                      const target = picker;

                      if (
                        Platform.OS === "android"
                      ) {
                        setPicker(null);
                      }

                      if (
                        event.type !== "set" ||
                        !date
                      ) {
                        return;
                      }

                      const value =
                        toDateString(date);

                      if (target === "start") {
                        setStartDate(value);

                        const days =
                          calculateBorrowingDays(
                            value,
                            dueDate,
                          );

                        if (
                          days < 1 ||
                          days > 14
                        ) {
                          setDueDate(
                            addDays(value, 1),
                          );
                        }
                      } else {
                        setDueDate(value);
                      }
                    }}
                  />

                  {Platform.OS === "ios" && (
                    <Pressable
                      onPress={() =>
                        setPicker(null)
                      }
                    >
                      <Text style={styles.green}>
                        Selesai
                      </Text>
                    </Pressable>
                  )}
                </>
              )}

              <View style={styles.info}>
                <Clock
                  size={20}
                  color={PRIMARY}
                />

                <Text style={styles.green}>
                  Durasi: {duration} hari
                </Text>
              </View>

              <Text style={styles.label}>
                Alasan peminjaman
              </Text>

              <TextInput
                style={styles.input}
                value={purpose}
                onChangeText={setPurpose}
                multiline
                maxLength={500}
                textAlignVertical="top"
                placeholder="Ceritakan kebutuhan peminjamanmu..."
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.counter}>
                {purpose.length}/500
              </Text>

              <Pressable
                style={styles.button}
                onPress={handleNext}
              >
                <Text style={styles.buttonText}>
                  Lanjut ke perjanjian
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={styles.agreementHero}>
                <ShieldCheck
                  size={52}
                  color={PRIMARY}
                />

                <Text style={styles.title}>
                  Pinjam dengan aman
                </Text>

                <Text
                  style={[
                    styles.body,
                    { textAlign: "center" },
                  ]}
                >
                  Jaga barang dan kepercayaan
                  teman kampusmu.
                </Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.label}>
                  Ringkasan peminjaman
                </Text>

                <Text style={styles.body}>
                  {formatBorrowingDate(startDate)}
                  {" - "}
                  {formatBorrowingDate(dueDate)}
                </Text>

                <Text style={styles.green}>
                  {duration} hari
                </Text>

                <Text style={styles.body}>
                  {purpose}
                </Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.label}>
                  Perjanjian v{agreement.version}
                </Text>

                <Text style={styles.terms}>
                  {agreement.terms.trim()}
                </Text>
              </View>

              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: accepted,
                }}
                disabled={submitting}
                onPress={() =>
                  setAccepted(!accepted)
                }
                style={styles.checkboxRow}
              >
                <View
                  style={[
                    styles.checkbox,
                    accepted &&
                      styles.checkboxActive,
                  ]}
                >
                  {accepted && (
                    <Check
                      size={17}
                      color="#FFFFFF"
                    />
                  )}
                </View>

                <Text
                  style={[
                    styles.body,
                    { flex: 1 },
                  ]}
                >
                  Saya telah membaca dan
                  menyetujui seluruh ketentuan
                  peminjaman.
                </Text>
              </Pressable>

              <Pressable
                disabled={
                  !accepted || submitting
                }
                onPress={handleSubmit}
                style={[
                  styles.button,
                  (!accepted || submitting) &&
                    styles.disabled,
                ]}
              >
                {submitting ? (
                  <ActivityIndicator
                    color="#FFFFFF"
                  />
                ) : (
                  <Text
                    style={styles.buttonText}
                  >
                    Setujui & kirim pengajuan
                  </Text>
                )}
              </Pressable>
            </>
          )}
        </ScrollView>
      )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 14,
  },
  backButton: {
    padding: 8,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  headerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  content: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 40,
    gap: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 18,
  },
  step: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: PRIMARY,
    letterSpacing: 1.2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 10,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
  green: {
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: PRIMARY,
  },
  dateField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.md,
    padding: 16,
    gap: 12,
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  input: {
    minHeight: 130,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.md,
    padding: 16,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  counter: {
    textAlign: "right",
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  button: {
    backgroundColor: PRIMARY,
    minHeight: 54,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonText: {
    color: COLORS.surface,
    fontFamily: FONTS.bold,
    fontSize: 14,
  },
  disabled: {
    opacity: 0.45,
  },
  agreementHero: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  terms: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 23,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: PRIMARY,
  },
});
