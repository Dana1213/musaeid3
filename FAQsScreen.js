import React,{useEffect,useState}from'react';
import{View,Text,TouchableOpacity,TextInput,FlatList,KeyboardAvoidingView,Platform,SafeAreaView,ActivityIndicator,StyleSheet}from'react-native';
import{Ionicons}from'@expo/vector-icons';
import{supabase}from'../lib/supabase';
import{getCurrentCustomerId,createNotification}from'../utils/api';
const COLORS={primary:'#292381',bg:'#F7F7FA',white:'#fff',text:'#070A1C',gray:'#7A849B'};
export default function ChatScreen({navigation,route}){const{receiverEmail,receiverName,requestId,technicianId}=route.params||{};const[customerId,setCustomerId]=useState(null);const[messages,setMessages]=useState([]);const[text,setText]=useState('');const[loading,setLoading]=useState(true);useEffect(()=>{load();const i=setInterval(loadMessagesOnly,3000);return()=>clearInterval(i)},[]);const load=async()=>{const id=await getCurrentCustomerId();setCustomerId(id);await loadMessages(id);setLoading(false)};const loadMessagesOnly=async()=>{const id=customerId||await getCurrentCustomerId();if(id)loadMessages(id)};const loadMessages=async(id)=>{let q=supabase.from('app_messages').select('*').eq('customer_id',id).order('created_at',{ascending:true});if(requestId)q=q.eq('request_id',requestId);if(technicianId)q=q.eq('technician_id',technicianId);const{data}=await q;setMessages(data||[])};const sendMessage=async()=>{if(!text.trim()||!customerId||!requestId||!technicianId)return;const messageText=text.trim();setText('');await supabase.from('app_messages').insert([{request_id:requestId,customer_id:customerId,technician_id:technicianId,sender_type:'customer',message_text:messageText}]);await createNotification(customerId,'message_received','Message sent','Your message was saved in the conversation.',requestId);loadMessages(customerId)};if(loading)return <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.primary}/></View>;return <SafeAreaView style={styles.safeArea}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><View style={styles.header}><TouchableOpacity style={styles.headerBtn} onPress={()=>navigation.goBack()}><Ionicons name="arrow-back" size={28} color={COLORS.primary}/></TouchableOpacity><View style={{flex:1}}><Text style={styles.headerTitle}>{receiverName||'Technician'}</Text><Text style={styles.subTitle}>{receiverEmail||'Service conversation'}</Text></View><View style={styles.headerBtn}/></View><FlatList data={messages} keyExtractor={(item)=>String(item.message_id)} contentContainerStyle={styles.messagesList} renderItem={({item})=>{const mine=item.sender_type==='customer';return <View style={[styles.bubble,mine?styles.myBubble:styles.otherBubble]}><Text style={[styles.messageText,mine&&{color:COLORS.white}]}>{item.message_text}</Text></View>}}/><View style={styles.inputRow}><TextInput style={styles.input} placeholder="Type a message..." placeholderTextColor="#9AA6B8" value={text} onChangeText={setText}/><TouchableOpacity style={styles.sendBtn} onPress={sendMessage}><Ionicons name="send" size={22} color={COLORS.white}/></TouchableOpacity></View></KeyboardAvoidingView></SafeAreaView>}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    height: 78,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E3E6EE',
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  subTitle: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 2,
  },
  messagesList: {
    padding: 18,
    paddingBottom: 20,
  },
  bubble: {
    maxWidth: '78%',
    padding: 14,
    borderRadius: 18,
    marginBottom: 12,
  },
  myBubble: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: COLORS.white,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 21,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#E3E6EE',
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F1F2F6',
    paddingHorizontal: 18,
    fontSize: 15,
    color: COLORS.text,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
});