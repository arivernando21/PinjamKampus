import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { trustService } from "../../services/trust.service";
import type { UserReputation, BorrowingRestriction } from "../../types/trust";
import { useAuth } from "../../providers/AuthProvider";
export function useTrustData<T>(load: () => Promise<T>, key: string) {
 const [state,setState]=useState<{key:string; data:T|null; error:string; loading:boolean}>({key:"",data:null,error:"",loading:true});
 const [retry,setRetry]=useState(0);
 useFocusEffect(useCallback(()=>{let active=true;setState({key,data:null,error:"",loading:true});load().then(data=>{if(active)setState({key,data,error:"",loading:false});}).catch(e=>{if(active)setState({key,data:null,error:e instanceof Error?e.message:"Gagal memuat data",loading:false});});return()=>{active=false;};},[load,key,retry]));
 return {...(state.key===key?state:{data:null,error:"",loading:true}),retry:()=>setRetry(n=>n+1)};
}
export function ReputationPanel({userId,title="Reputasi komunitas"}:{userId:string;title?:string}) {
 const {user}=useAuth(); const load=useCallback(()=>trustService.getUserReputation(userId),[userId]);
 const r=useTrustData<UserReputation>(load,`${user?.id}:${userId}`);
 return <View style={s.card}><Text style={s.title}>{title}</Text>{r.loading?<ActivityIndicator color="#167D57"/>:r.error?<><Text style={s.body}>{r.error}</Text><Text onPress={r.retry} style={s.link}>Coba lagi</Text></>:r.data?<><Text style={s.rating}>{r.data.average_rating===null?"Belum ada rating":`★ ${r.data.average_rating.toFixed(1)} / 5`}</Text><Text style={s.body}>{r.data.total_reviews} ulasan</Text><Text style={s.body}>{r.data.completed_transactions} transaksi selesai</Text><Text style={s.body}>{r.data.completed_as_borrower} sebagai peminjam · {r.data.completed_as_owner} sebagai pemilik</Text></>:null}</View>;
}
export function useRestriction(){const {user}=useAuth();return useTrustData<BorrowingRestriction>(trustService.getMyBorrowingRestriction,user?.id??"");}
export function RestrictionPanel({state}:{state:ReturnType<typeof useRestriction>}){return <View style={s.card}><Text style={s.title}>Status keamanan akun</Text>{state.loading?<ActivityIndicator color="#167D57"/>:state.error?<><Text style={s.body}>{state.error}</Text><Text style={s.link} onPress={state.retry}>Coba lagi</Text></>:state.data?.is_restricted?<><Text style={s.warning}>Peminjaman baru dibatasi</Text><Text style={s.body}>{state.data.reason}</Text><Text style={s.body}>Berakhir: {state.data.ends_at?new Date(state.data.ends_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})+" WIB":"Tidak ditentukan"}</Text><Text style={s.body}>Transaksi berjalan tetap dapat diselesaikan.</Text></>:<Text style={s.link}>Tidak ada pembatasan aktif</Text>}</View>}
const s=StyleSheet.create({card:{backgroundColor:"#FFFFFF",borderRadius:18,borderWidth:1,borderColor:"#DCE5DC",padding:16,gap:9},title:{fontFamily:"PlusJakartaSans_700Bold",fontSize:16,color:"#192D24"},body:{fontFamily:"PlusJakartaSans_400Regular",fontSize:13,color:"#64748B"},rating:{fontFamily:"PlusJakartaSans_800ExtraBold",fontSize:23,color:"#167D57"},link:{color:"#167D57",fontFamily:"PlusJakartaSans_600SemiBold"},warning:{color:"#B91C1C",fontFamily:"PlusJakartaSans_700Bold"}});
