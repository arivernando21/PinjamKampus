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
  }, [borrowingId, retry]));
  return <View style={s.card}>
    <Text style={s.title}>Rating & ulasan</Text>
    {loading ? <ActivityIndicator color="#167D57" /> : error ? <><Text style={s.body}>{error}</Text><Pressable onPress={() => setRetry(n => n+1)}><Text style={s.green}>Coba lagi</Text></Pressable></> : review ? <>
      <Text style={s.green}>Ulasan kamu sudah dikirim</Text><RatingStars value={review.rating} size={24}/>
      <Text style={s.body}>{review.comment || "Tanpa komentar"}</Text><Text style={s.body}>{formatBorrowingTimestamp(review.created_at)}</Text>
    </> : <><Text style={s.body}>Berikan penilaian kepada {isOwner ? "peminjam" : "pemilik barang"}.</Text><Pressable style={s.button} onPress={() => router.push({pathname:"/review/[id]", params:{id:borrowingId}})}><Text style={s.white}>Berikan ulasan</Text></Pressable></>}
  </View>;
}
const s=StyleSheet.create({card:{backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#DCE5DC",borderRadius:18,padding:18,gap:12},title:{fontFamily:"PlusJakartaSans_700Bold",fontSize:16,color:"#192D24"},body:{fontFamily:"PlusJakartaSans_400Regular",color:"#64748B",lineHeight:22},green:{fontFamily:"PlusJakartaSans_600SemiBold",color:"#167D57"},button:{backgroundColor:"#167D57",borderRadius:14,padding:16,alignItems:"center"},white:{fontFamily:"PlusJakartaSans_700Bold",color:"#FFFFFF"}});
