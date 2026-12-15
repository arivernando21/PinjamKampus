import { RADIUS } from "../../constants/spacing";
import { FONTS } from "../../constants/typography";
import { COLORS } from "../../constants/colors";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { reviewService } from "../../services/review.service";
import type { BorrowingReview } from "../../types/review";
import RatingStars from "./RatingStars";
import { formatBorrowingTimestamp } from "../../utils/borrowing-date";
export default function ReviewCard({ borrowingId, isOwner }: { borrowingId: string; isOwner: boolean }) {
  const router = useRouter();
  const [review, setReview] = useState<BorrowingReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true); setError(""); setReview(null);
    reviewService.getMyReview(borrowingId).then(r => { if(active) setReview(r); }).catch(e => { if(active) setError(e instanceof Error ? e.message : "Gagal memuat ulasan."); }).finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
    // Keep retry/account changes as intentional reload triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [borrowingId, retry]));
  return <View style={s.card}>
    <Text style={s.title}>Rating & ulasan</Text>
    {loading ? <ActivityIndicator color="#167D57" /> : error ? <><Text style={s.body}>{error}</Text><Pressable onPress={() => setRetry(n => n+1)}><Text style={s.green}>Coba lagi</Text></Pressable></> : review ? <>
      <Text style={s.green}>Ulasan kamu sudah dikirim</Text><RatingStars value={review.rating} size={24}/>
      <Text style={s.body}>{review.comment || "Tanpa komentar"}</Text><Text style={s.body}>{formatBorrowingTimestamp(review.created_at)}</Text>
    </> : <><Text style={s.body}>Berikan penilaian kepada {isOwner ? "peminjam" : "pemilik barang"}.</Text><Pressable style={s.button} onPress={() => router.push({pathname:"/review/[id]", params:{id:borrowingId}})}><Text style={s.white}>Berikan ulasan</Text></Pressable></>}
  </View>;
}
const s=StyleSheet.create({card:{backgroundColor:COLORS.surface,borderWidth:1,borderColor:COLORS.cardBorder,borderRadius: RADIUS.lg,padding:18,gap:12},title:{fontFamily:FONTS.bold,fontSize:16,color:COLORS.textPrimary},body:{fontFamily:FONTS.regular,color:COLORS.textSecondary,lineHeight:22},green:{fontFamily:FONTS.semiBold,color:COLORS.primary},button:{backgroundColor:COLORS.primary,borderRadius: RADIUS.md,padding:16,alignItems:"center"},white:{fontFamily:FONTS.bold,color:COLORS.surface}});
