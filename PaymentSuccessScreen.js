import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

const COLORS = { primary: '#292381', bg: '#F7F7FA', white: '#fff', text: '#18213A', gray: '#7A849B', green: '#20B486' };

export default function OfferComparisonScreen({ route, navigation }) {
  const { requestId } = route.params || {};
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('price');

  useEffect(() => { loadOffers(); }, []);

  const loadOffers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('quotations')
        .select(`quotation_id, request_id, technician_id, quoted_price, estimated_duration, proposal_description, status, technicians(average_rating, experience_years, total_jobs_completed, users(full_name, phone_number))`)
        .eq('request_id', requestId)
        .order('quoted_price');
      if (error) throw error;
      setOffers(data || []);
    } catch (e) { Alert.alert('Error', e.message); } finally { setLoading(false); }
  };

  const list = useMemo(() => {
    const copy = [...offers];
    if (sortBy === 'price') copy.sort((a,b) => Number(a.quoted_price)-Number(b.quoted_price));
    if (sortBy === 'rating') copy.sort((a,b) => Number(b.technicians?.average_rating || 0)-Number(a.technicians?.average_rating || 0));
    if (sortBy === 'experience') copy.sort((a,b) => Number(b.technicians?.experience_years || 0)-Number(a.technicians?.experience_years || 0));
    return copy;
  }, [offers, sortBy]);

  const acceptOffer = async (offer) => {
    try {
      const { error: e1 } = await supabase.from('quotations').update({ status: 'accepted' }).eq('quotation_id', offer.quotation_id);
      if (e1) throw e1;
      const { error: e2 } = await supabase.from('service_requests').update({ selected_technician_id: offer.technician_id, final_price: offer.quoted_price, status: 'accepted' }).eq('request_id', requestId);
      if (e2) throw e2;
      Alert.alert('Offer accepted', 'The technician has been assigned.');
      navigation.replace('RequestTracking', { requestId });
    } catch (e) { Alert.alert('Error', e.message); }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator color={COLORS.primary} size="large" /></View>;

  return <View style={styles.safe}>
    <View style={styles.header}><TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={25} color={COLORS.primary}/></TouchableOpacity><Text style={styles.title}>Compare Offers</Text><View style={{width:25}} /></View>
    <View style={styles.filters}>{['price','rating','experience'].map(x => <TouchableOpacity key={x} onPress={() => setSortBy(x)} style={[styles.filter, sortBy===x && styles.filterActive]}><Text style={[styles.filterText, sortBy===x && {color:'#fff'}]}>{x}</Text></TouchableOpacity>)}</View>
    <FlatList data={list} keyExtractor={(i)=>String(i.quotation_id)} contentContainerStyle={{padding:18}} ListEmptyComponent={<Text style={styles.empty}>No offers yet.</Text>} renderItem={({item}) => <View style={styles.card}>
      <View style={styles.row}><View><Text style={styles.name}>{item.technicians?.users?.full_name || 'Technician'}</Text><Text style={styles.meta}>⭐ {item.technicians?.average_rating || 0} • {item.technicians?.experience_years || 0} years • {item.estimated_duration || '2 hours'}</Text></View><Text style={styles.price}>{Number(item.quoted_price).toFixed(0)} SAR</Text></View>
      <Text style={styles.desc}>{item.proposal_description || 'Professional repair service offer.'}</Text>
      <TouchableOpacity style={styles.button} onPress={() => acceptOffer(item)}><Text style={styles.buttonText}>Accept offer</Text></TouchableOpacity>
    </View>} />
  </View>;
}

const styles = StyleSheet.create({ safe:{flex:1,backgroundColor:COLORS.bg}, center:{flex:1,alignItems:'center',justifyContent:'center'}, header:{height:82,paddingTop:30,paddingHorizontal:20,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',justifyContent:'space-between'}, title:{fontSize:22,fontWeight:'800',color:COLORS.text}, filters:{flexDirection:'row',gap:10,padding:16}, filter:{paddingVertical:10,paddingHorizontal:15,borderRadius:18,backgroundColor:'#EDEBF8'}, filterActive:{backgroundColor:COLORS.primary}, filterText:{color:COLORS.primary,fontWeight:'700',textTransform:'capitalize'}, card:{backgroundColor:'#fff',borderRadius:18,padding:18,marginBottom:14}, row:{flexDirection:'row',justifyContent:'space-between',gap:12}, name:{fontSize:18,fontWeight:'800',color:COLORS.text}, meta:{color:COLORS.gray,marginTop:5}, price:{fontSize:19,fontWeight:'900',color:COLORS.primary}, desc:{marginTop:12,color:'#4B5563',lineHeight:21}, button:{height:48,borderRadius:14,backgroundColor:COLORS.primary,alignItems:'center',justifyContent:'center',marginTop:14}, buttonText:{color:'#fff',fontWeight:'800'}, empty:{textAlign:'center',marginTop:80,color:COLORS.gray,fontSize:16} });
