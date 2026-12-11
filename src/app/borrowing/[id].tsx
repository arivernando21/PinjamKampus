import {
  useCallback,
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  ArrowLeft,
  CheckCircle2,
  FileCheck,
  MapPin,
  Package,
  ShieldCheck,
} from "lucide-react-native";

import {
  useAuth,
} from "../../providers/AuthProvider";

import {
  borrowingService,
} from "../../services/borrowing.service";

import type {
  BorrowingWithItem,
} from "../../types/borrowing";

import {
  formatBorrowingDate,
  getTodayWib,
} from "../../utils/borrowing-date";

import BorrowingStatusBadge from
  "../../components/borrowing/BorrowingStatusBadge";

import BorrowingTracker from "../../components/borrowing/BorrowingTracker";
import BorrowingTimeline from "../../components/borrowing/BorrowingTimeline";

const PRIMARY = "#167D57";

export default function BorrowingDetailScreen() {
  const router = useRouter();

  const { id } =
    useLocalSearchParams<{ id: string }>();

  const { session } = useAuth();

  const [borrowing, setBorrowing] =
    useState<BorrowingWithItem | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  const busyRef = useRef(false);

  const [showReject, setShowReject] =
    useState(false);

  const [reason, setReason] =
    useState("");

  const [showAgreement, setShowAgreement] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        setLoading(true);
        setError("");

        try {
          if (!id) {
            throw new Error(
              "ID transaksi tidak valid.",
            );
          }

          const result =
            await borrowingService
              .getBorrowingById(id);

          if (!cancelled) {
            setBorrowing(result);
          }
        } catch (e) {
          if (!cancelled) {
            setBorrowing(null);

            setError(
              e instanceof Error
                ? e.message
                : "Gagal memuat transaksi.",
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
    }, [id, retry, session?.user.id]),
  );

  const userId = session?.user.id;

  const isOwner =
    borrowing?.owner_id === userId;

  const isBorrower =
    borrowing?.borrower_id === userId;

  const today = getTodayWib();

  const canPickup =
    borrowing &&
    today >= borrowing.start_date &&
    today < borrowing.due_date;

  async function runAction(
    action: () => Promise<void>,
    message: string,
  ) {
    if (busyRef.current) return;

    busyRef.current = true;
    setBusy(true);

    try {
      await action();

      setShowReject(false);
      setReason("");

      Alert.alert("Berhasil", message);
    } catch (e) {
      Alert.alert(
        "Tindakan gagal",
        e instanceof Error
          ? e.message
          : "Silakan coba lagi.",
      );
    } finally {
      setRetry((n) => n + 1);
      busyRef.current = false;
      setBusy(false);
    }
  }

  function confirmApprove() {
    if (!borrowing) return;

    Alert.alert(
      "Setujui peminjaman?",
      "Barang akan direservasi dan permintaan lain untuk barang ini akan ditolak.",
      [
        { text: "Kembali", style: "cancel" },
        {
          text: "Setujui",
          onPress: () =>
            void runAction(
              () =>
                borrowingService
                  .approveRequest(
                    borrowing.id,
                  ),
              "Permintaan berhasil disetujui.",
            ),
        },
      ],
    );
  }

  function confirmReject() {
    if (!borrowing) return;

    if (reason.trim().length < 3) {
      Alert.alert(
        "Alasan wajib diisi",
        "Masukkan minimal 3 karakter.",
      );

      return;
    }

    void runAction(
      () =>
        borrowingService.rejectRequest(
          borrowing.id,
          reason,
        ),
      "Permintaan berhasil ditolak.",
    );
  }

  function confirmCancel() {
    if (!borrowing) return;

    Alert.alert(
      "Batalkan pengajuan?",
      "Permintaan peminjaman akan dibatalkan.",
      [
        { text: "Kembali", style: "cancel" },
        {
          text: "Batalkan",
          style: "destructive",
          onPress: () =>
            void runAction(
              () =>
                borrowingService
                  .cancelRequest(
                    borrowing.id,
                  ),
              "Pengajuan berhasil dibatalkan.",
            ),
        },
      ],
    );
  }

  function confirmPickup() {
    if (!borrowing) return;

    Alert.alert(
      "Barang sudah diterima?",
      "Konfirmasi hanya jika barang benar-benar telah kamu terima.",
      [
        { text: "Belum", style: "cancel" },
        {
          text: "Sudah diterima",
          onPress: () =>
            void runAction(
              () =>
                borrowingService
                  .confirmPickup(
                    borrowing.id,
                  ),
              "Peminjaman sekarang aktif.",
            ),
        },
      ],
    );
  }

  function handleReturn() {
    if (!borrowing || !isBorrower || borrowing.status !== "active") return;
    Alert.alert("Ajukan pengembalian?", "Ajukan setelah barang diserahkan kepada pemilik. Barang tetap berstatus dipinjam sampai pemilik mengonfirmasi.", [
      { text: "Kembali", style: "cancel" },
      { text: "Ajukan", onPress: () => void runAction(() => borrowingService.requestReturn(borrowing.id), "Pengembalian diajukan. Menunggu konfirmasi pemilik.") },
    ]);
  }

  function handleConfirmReturn() {
    if (!borrowing || !isOwner || borrowing.status !== "return_requested") return;
    Alert.alert("Barang sudah kembali?", "Pastikan barang benar-benar diterima dan kondisinya sudah diperiksa. Konfirmasi akan menyelesaikan transaksi dan membuka kembali barang di katalog.", [
      { text: "Belum", style: "cancel" },
      { text: "Konfirmasi", onPress: () => void runAction(() => borrowingService.confirmReturn(borrowing.id), "Peminjaman selesai. Barang tersedia kembali.") },
    ]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          disabled={busy}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/activity");
            }
          }}
        >
          <ArrowLeft
            size={24}
            color="#192D24"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Detail transaksi
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={PRIMARY}
          />
        </View>
      ) : error || !borrowing ||
        (!isOwner && !isBorrower) ? (
        <View style={styles.center}>
          <Text style={styles.body}>
            {error || "Transaksi tidak tersedia."}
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
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <BorrowingStatusBadge
              status={borrowing.status}
            />

            <Text style={styles.caption}>
              ID: {borrowing.id}
            </Text>

            <Text style={styles.green}>
              {isOwner
                ? "Kamu adalah pemilik barang"
                : "Kamu adalah peminjam"}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.row}>
              <Package
                size={34}
                color={PRIMARY}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.title}>
                  {borrowing.item?.name ??
                    "Barang peminjaman"}
                </Text>

                <Text style={styles.green}>
                  Gratis dipinjam
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <MapPin
                size={20}
                color={PRIMARY}
              />

              <Text
                style={[
                  styles.body,
                  { flex: 1 },
                ]}
              >
                {borrowing.item
                  ?.pickup_location ??
                  "Lokasi tidak tersedia"}
              </Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>
              Informasi peminjaman
            </Text>

            <Text style={styles.label}>
              Tanggal pinjam
            </Text>

            <Text style={styles.body}>
              {formatBorrowingDate(
                borrowing.start_date,
              )}
            </Text>

            <Text style={styles.label}>
              Tanggal kembali
            </Text>

            <Text style={styles.body}>
              {formatBorrowingDate(
                borrowing.due_date,
              )}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>
              Alasan peminjaman
            </Text>

            <Text style={styles.body}>
              {borrowing.purpose}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.row}>
              <FileCheck
                size={26}
                color={PRIMARY}
              />

              <View style={{ flex: 1 }}>
                <Text style={styles.title}>
                  Perjanjian digital
                </Text>

                <Text style={styles.green}>
                  Disetujui - v
                  {borrowing.agreement_version}
                </Text>
              </View>
            </View>

            <Text style={styles.caption}>
              Waktu persetujuan:{" "}
              {new Date(
                borrowing.agreement_accepted_at,
              ).toLocaleString("id-ID", {
                timeZone: "Asia/Jakarta",
              })} WIB
            </Text>

            <Pressable
              onPress={() =>
                setShowAgreement(
                  !showAgreement,
                )
              }
            >
              <Text style={styles.green}>
                {showAgreement
                  ? "Sembunyikan perjanjian"
                  : "Lihat isi perjanjian"}
              </Text>
            </Pressable>

            {showAgreement && (
              <Text style={styles.body}>
                {borrowing.agreement_text.trim()}
              </Text>
            )}
          </View>

          <BorrowingTracker borrowing={borrowing} />
          <BorrowingTimeline borrowing={borrowing} />

          {borrowing.rejection_reason && (
            <View style={styles.card}>
              <Text style={styles.label}>
                Alasan penolakan
              </Text>

              <Text style={styles.body}>
                {borrowing.rejection_reason}
              </Text>
            </View>
          )}

          {borrowing.status === "pending" &&
            isOwner && (
              <View style={styles.card}>
                <Text style={styles.title}>
                  Kelola permintaan
                </Text>

                <Text style={styles.body}>
                  Pastikan kamu siap menyerahkan
                  barang pada tanggal yang
                  disepakati.
                </Text>

                <Pressable
                  disabled={busy}
                  style={styles.button}
                  onPress={confirmApprove}
                >
                  <Text
                    style={styles.buttonText}
                  >
                    Setujui peminjaman
                  </Text>
                </Pressable>

                <Pressable
                  disabled={busy}
                  style={styles.dangerButton}
                  onPress={() =>
                    setShowReject(!showReject)
                  }
                >
                  <Text
                    style={styles.dangerText}
                  >
                    Tolak permintaan
                  </Text>
                </Pressable>

                {showReject && (
                  <>
                    <TextInput
                      value={reason}
                      onChangeText={setReason}
                      maxLength={300}
                      multiline
                      editable={!busy}
                      placeholder="Alasan penolakan..."
                      placeholderTextColor="#94A3B8"
                      style={styles.input}
                    />

                    <Pressable
                      disabled={busy}
                      style={styles.dangerButton}
                      onPress={confirmReject}
                    >
                      <Text
                        style={styles.dangerText}
                      >
                        Konfirmasi penolakan
                      </Text>
                    </Pressable>
                  </>
                )}
              </View>
            )}

          {borrowing.status === "pending" &&
            isBorrower && (
              <Pressable
                disabled={busy}
                style={styles.dangerButton}
                onPress={confirmCancel}
              >
                <Text style={styles.dangerText}>
                  Batalkan pengajuan
                </Text>
              </Pressable>
            )}

          {borrowing.status === "approved" && (
            <View style={styles.card}>
              <ShieldCheck
                size={34}
                color={PRIMARY}
              />

              <Text style={styles.title}>
                Siap serah terima
              </Text>

              <Text style={styles.body}>
                {isBorrower
                  ? "Temui pemilik di titik pengambilan yang telah ditentukan."
                  : "Menunggu peminjam mengonfirmasi penerimaan barang."}
              </Text>

              {isBorrower && (
                <>
                  {!canPickup && (
                    <Text style={styles.body}>
                      Konfirmasi hanya tersedia
                      dalam periode peminjaman.
                    </Text>
                  )}

                  <Pressable
                    disabled={
                      busy || !canPickup
                    }
                    onPress={confirmPickup}
                    style={[
                      styles.button,
                      !canPickup &&
                        { opacity: 0.45 },
                    ]}
                  >
                    <Text
                      style={styles.buttonText}
                    >
                      Konfirmasi barang diterima
                    </Text>
                  </Pressable>
                </>
              )}
            </View>
          )}

          {borrowing.status === "active" && (
            <View style={styles.activeCard}>
              <CheckCircle2 size={34} color={PRIMARY} />
              <Text style={styles.title}>Peminjaman aktif</Text>
              <Text style={styles.body}>{isBorrower ? "Serahkan barang kepada pemilik, lalu ajukan pengembalian." : "Menunggu peminjam mengembalikan barang."}</Text>
              {isBorrower && <Pressable disabled={busy} style={[styles.button, busy && { opacity: 0.5 }]} onPress={handleReturn}><Text style={styles.buttonText}>Ajukan pengembalian</Text></Pressable>}
            </View>
          )}
          {borrowing.status === "return_requested" && (
            <View style={styles.card}>
              <Text style={styles.title}>Menunggu konfirmasi pengembalian</Text>
              <Text style={styles.body}>{isOwner ? "Periksa barang yang dikembalikan sebelum mengonfirmasi." : "Pemilik perlu mengonfirmasi penerimaan barang."}</Text>
              {isOwner && <Pressable disabled={busy} style={[styles.button, busy && { opacity: 0.5 }]} onPress={handleConfirmReturn}><Text style={styles.buttonText}>Konfirmasi pengembalian</Text></Pressable>}
            </View>
          )}
          {borrowing.status === "completed" && (
            <View style={styles.activeCard}>
              <CheckCircle2 size={34} color={PRIMARY} />
              <Text style={styles.title}>Peminjaman selesai!</Text>
              <Text style={styles.body}>Pengembalian telah dikonfirmasi oleh pemilik.</Text>
            </View>
          )}

          {busy && (
            <ActivityIndicator
              color={PRIMARY}
            />
          )}

          <Pressable
            disabled={busy}
            onPress={() =>
              setRetry((n) => n + 1)
            }
          >
            <Text
              style={[
                styles.green,
                { textAlign: "center" },
              ]}
            >
              Perbarui status transaksi
            </Text>
          </Pressable>

          <Pressable
            disabled={busy}
            onPress={() =>
              router.replace("/activity")
            }
          >
            <Text
              style={[
                styles.green,
                { textAlign: "center" },
              ]}
            >
              Kembali ke aktivitas
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F3",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    gap: 14,
  },
  backButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 8,
  },
  headerTitle: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 20,
    color: "#192D24",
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
    gap: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 18,
    padding: 18,
    gap: 12,
  },
  activeCard: {
    backgroundColor: "#E7F0E5",
    borderRadius: 18,
    padding: 20,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 16,
    color: "#192D24",
  },
  label: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: "#192D24",
  },
  body: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    lineHeight: 22,
    color: "#64748B",
  },
  caption: {
    fontSize: 11,
    lineHeight: 18,
    color: "#64748B",
  },
  green: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: PRIMARY,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5EAE5",
  },
  button: {
    minHeight: 52,
    backgroundColor: PRIMARY,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: "#FFFFFF",
  },
  dangerButton: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#DC2626",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  dangerText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: "#DC2626",
  },
  input: {
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 12,
    minHeight: 100,
    padding: 14,
    textAlignVertical: "top",
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#192D24",
  },
});
