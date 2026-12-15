import { FONTS } from "../constants/typography";
import { COLORS } from "../constants/colors";
import { ActivityIndicator, Pressable, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAuth } from "../providers/AuthProvider";
import { reportService } from "../services/report.service";
import { useTrustData } from "../components/trust/TrustPanels";
import { ReportRows } from "../components/trust/ReportPanel";
export default function ReportsScreen(){const router=useRouter();const {user}=useAuth();const r=useTrustData(reportService.getMyReports,user?.id??"");return <SafeAreaView style={{flex:1,backgroundColor:COLORS.background}}><ScrollView contentContainerStyle={{padding:20,gap:16}}><Pressable onPress={()=>router.canGoBack()?router.back():router.replace("/profile")}><Text style={{color:COLORS.primary}}>‹ Kembali</Text></Pressable><Text style={{fontFamily:FONTS.extraBold,fontSize:24,color:COLORS.textPrimary}}>Laporan saya</Text>{r.loading?<ActivityIndicator/>:r.error?<Text onPress={r.retry}>{r.error} — Coba lagi</Text>:<ReportRows reports={r.data??[]}/>}</ScrollView></SafeAreaView>}
