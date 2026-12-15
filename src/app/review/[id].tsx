import { RADIUS } from "../../constants/spacing";
import { FONTS } from "../../constants/typography";
import { COLORS } from "../../constants/colors";
import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useAuth } from "../../providers/AuthProvider";
import { borrowingService } from "../../services/borrowing.service";
import { reviewService } from "../../services/review.service";
import type { BorrowingWithItem } from "../../types/borrowing";
import type { BorrowingReview } from "../../types/review";
import RatingStars from "../../components/trust/RatingStars";
export default function ReviewScreen() {
  const router=useRouter(); const {id}=useLocalSearchParams<{id:string}>(); const {session}=useAuth(); const userId=session?.user.id;
  const [transaction,setTransaction]=useState<BorrowingWithItem|null>(null);
  const [existing,setExisting]=useState<BorrowingReview|null>(null);
  const [rating,setRating]=useState(0); const [comment,setComment]=useState("");
  const [loading,setLoading]=useState(true); const [busy,setBusy]=useState(false); const lock=useRef(false);
  const [error,setError]=useState(""); const [retry,setRetry]=useState(0);
  useFocusEffect(useCallback(()=>{
    let active=true; setLoading(true); setError(""); setTransaction(null); setExisting(null); setRating(0); setComment("");
    async function load(){try{
      if(!userId || typeof id!=="string") throw new Error("Transaksi tidak valid.");
      const b=await borrowingService.getBorrowingById(id);
      if(b.owner_id!==userId && b.borrower_id!==userId) throw new Error("Akses ditolak.");
      if(b.status!=="completed" || !b.completed_at) throw new Error("Ulasan hanya tersedia setelah transaksi selesai.");
      const r=await reviewService.getMyReview(id);
      if(active){setTransaction(b);setExisting(r);}
    }catch(e){if(active)setError(e instanceof Error?e.message:"Gagal memuat transaksi.");}finally{if(active)setLoading(false);}}
    void load(); return ()=>{active=false;};
    // Keep retry/account changes as intentional reload triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[id,userId,retry]));
  function back(){if(router.canGoBack())router.back();else router.replace("/activity");}
  async function submit(){
    if(lock.current || !transaction || existing || rating<1 || rating>5 || !userId || (transaction.owner_id!==userId && transaction.borrower_id!==userId))return;
    lock.current=true;setBusy(true);
    try{await reviewService.submitReview({borrowing_id:transaction.id,rating,comment}); Alert.alert("Berhasil","Ulasan berhasil dikirim.");router.replace({pathname:"/borrowing/[id]",params:{id:transaction.id}});}
    catch(e){Alert.alert("Gagal",e instanceof Error?e.message:"Silakan coba lagi.");setRetry(n=>n+1);}
    finally{lock.current=false;setBusy(false);}
  }
  return <SafeAreaView style={s.root}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS === "ios" ? "padding" : undefined}><View style={s.header}><Pressable disabled={busy} onPress={back} accessibilityLabel="Kembali"><ArrowLeft color="#192D24" size={24}/></Pressable><Text style={s.heading}>Berikan ulasan</Text></View>
  {loading?<ActivityIndicator color="#167D57" size="large"/>:error||!transaction?<View style={s.card}><Text style={s.body}>{error||"Transaksi tidak tersedia."}</Text><Pressable style={s.button} onPress={()=>setRetry(n=>n+1)}><Text style={s.white}>Coba lagi</Text></Pressable></View>:<ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
  <View style={s.card}><Text style={s.title}>Transaksi selesai</Text><Text style={s.body}>{transaction.item?.name??"Barang peminjaman"}</Text><Text style={s.body}>Ulasan untuk {transaction.owner_id===userId?"peminjam":"pemilik barang"}</Text></View>
  <View style={s.card}>{existing?<><Text style={s.title}>Ulasan sudah dikirim</Text><RatingStars value={existing.rating}/><Text style={s.body}>{existing.comment||"Tanpa komentar"}</Text></>:<><Text style={s.title}>Bagaimana pengalamanmu?</Text><RatingStars value={rating} onChange={setRating} disabled={busy}/><Text style={s.body}>{["Pilih rating","Sangat buruk","Kurang baik","Cukup baik","Baik","Sangat baik"][rating]}</Text><Text style={s.title}>Komentar (opsional)</Text><TextInput style={s.input} multiline maxLength={500} editable={!busy} value={comment} onChangeText={setComment} accessibilityLabel="Komentar ulasan" placeholder="Ceritakan pengalamanmu..." placeholderTextColor="#94A3B8"/><Text style={s.body}>{comment.length}/500</Text><Text style={s.body}>Ulasan dapat dibaca oleh penerima dan tidak dapat diubah setelah dikirim.</Text><Pressable disabled={busy||rating===0} style={[s.button,(busy||rating===0)&&{opacity:0.5}]} onPress={()=>void submit()}>{busy?<ActivityIndicator color="#FFFFFF"/>:<Text style={s.white}>Kirim ulasan</Text>}</Pressable></>}</View></ScrollView>}</KeyboardAvoidingView></SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:COLORS.background},header:{flexDirection:"row",alignItems:"center",gap:14,padding:20},heading:{fontFamily:FONTS.extraBold,fontSize:20,color:COLORS.textPrimary},content:{padding:20,gap:16,paddingBottom:40},card:{backgroundColor:COLORS.surface,borderRadius: RADIUS.lg,borderWidth:1,borderColor:COLORS.cardBorder,padding:18,gap:14},title:{fontFamily:FONTS.bold,fontSize:16,color:COLORS.textPrimary},body:{fontFamily:FONTS.regular,color:COLORS.textSecondary,lineHeight:22},input:{borderWidth:1,borderColor:COLORS.cardBorder,borderRadius:12,minHeight:120,padding:14,textAlignVertical:"top",color:COLORS.textPrimary,fontFamily:FONTS.regular},button:{backgroundColor:COLORS.primary,borderRadius: RADIUS.md,padding:16,alignItems:"center"},white:{color:COLORS.surface,fontFamily:FONTS.bold}});
