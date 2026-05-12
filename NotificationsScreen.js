import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, SafeAreaView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { getCurrentCustomerId } from '../utils/api';
const COLORS={primary:'#292381',bg:'#F7F7FA',white:'#fff',text:'#070A1C',gray:'#7A849B'};
export default function MessagesScreen({navigation}){const[loading,setLoading]=useState(true);const[conversations,setConversations]=useState([]);useEffect(()=>{loadConversations()},[]);const loadConversations=async()=>{try{const customerId=await getCurrentCustomerId();const{data,error}=await supabase.from('app_messages').select('*, technicians(users(full_name,email))').eq('customer_id',customerId).order('created_at',{ascending:false});if(error){setConversations([]);return;}const grouped={};(data||[]).forEach(m=>{const key=m.request_id;if(!grouped[key])grouped[key]={requestId:m.request_id,technicianId:m.technician_id,email:m.technicians?.users?.email,name:m.technicians?.users?.full_name||'Technician',lastMessage:m.message_text,time:m.created_at};});setConversations(Object.values(grouped));}catch(e){setConversations([])}finally{setLoading(false)}};const openChat=(item)=>navigation.navigate('Chat',{requestId:item.requestId,technicianId:item.technicianId,receiverEmail:item.email,receiverName:item.name});if(loading)return <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.primary}/></View>;return <SafeAreaView style={styles.safeArea}><View style={styles.header}><View style={styles.headerBtn}/><Text style={styles.headerTitle}>Messages</Text><View style={styles.headerBtn}/></View><FlatList data={conversations} keyExtractor={(item)=>String(item.requestId)} contentContainerStyle={styles.list} ListEmptyComponent={<View style={styles.empty}><Ionicons name="chatbubbles-outline" size={60} color="#B8C0CF"/><Text style={styles.emptyText}>No conversations yet</Text></View>} renderItem={({item})=><TouchableOpacity style={styles.card} onPress={()=>openChat(item)}><View style={styles.avatar}><Ionicons name="person" size={28} color={COLORS.primary}/></View><View style={{flex:1}}><Text style={styles.name}>{item.name}</Text><Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text></View><Ionicons name="chevron-forward" size={22} color="#A5AFC1"/></TouchableOpacity>}/></SafeAreaView>}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    height: 88,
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
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  list: { padding: 22, paddingBottom: 110 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#EDEBF3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  name: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  lastMessage: { fontSize: 14, color: COLORS.gray, marginTop: 5 },
  empty: { alignItems: 'center', marginTop: 120 },
  emptyText: { marginTop: 14, color: COLORS.gray, fontSize: 17, fontWeight: '700' },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 82,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: '#EEF0F5',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 10,
  },
  navItem: { alignItems: 'center', width: 70 },
  navLabel: { fontSize: 9, color: '#A5AFC1', fontWeight: '800', marginTop: 4 },
  navLabelActive: { color: COLORS.primary },
});